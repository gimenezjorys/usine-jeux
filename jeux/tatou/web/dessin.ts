// Ce qui se dessine dans le monde : le puits en coupe (cases en images, mises à jour seulement quand une case
// change), la surface et son marchand, Tatou et ses poses, et les effets (terre, minerais, « +n », lueur).
import Phaser from "phaser";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { coucheDe, etatCase } from "../coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur, styleTexte } from "./bois.ts";
import { CENTRE_BOULE, TAILLE_MINERAI, VARIANTES, cleCase, enImage } from "./textures.ts";

export const T = apparence.case;

export function marge(eq: EquilibrageTatou): number {
  return (reglages.largeur - eq.creusage.largeurPuits * T) / 2;
}
export const centreX = (eq: EquilibrageTatou, x: number): number => marge(eq) + x * T + T / 2;

// La colonne de la rangée du haut où se tient le marchand : Tatou y entre dans la boutique.
export function colonneMarchand(eq: EquilibrageTatou): number {
  const n = eq.creusage.largeurPuits;
  if (!enImage("surface")) return n - 2;
  return Math.min(n - 1, Math.max(0, Math.floor((apparence.images.marchandX - marge(eq)) / T)));
}
export const centreY = (y: number): number => y * T + T / 2;

// Un petit nombre tiré de la graine pour la case (x, y) : le dessin varie sans rien garder.
function bruit(graine: number, x: number, y: number): number {
  let h = (graine ^ Math.imul(x + 101, 374761393) ^ Math.imul(y + 7, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

interface CaseDessinee {
  fond: Phaser.GameObjects.Image;
  niche: Phaser.GameObjects.Image;
  minerai: Phaser.GameObjects.Image;
  fissure: Phaser.GameObjects.Image;
  runes: Phaser.GameObjects.Image;
  signature: string;
}

// Le puits : une réserve de cases pour les rangées visibles. Une rangée qui entre à l'écran prend une place libre ;
// une case n'est redessinée que si ce qu'elle montre a changé (rafraichir après chaque geste).
export class Puits {
  private rangees: Array<{ y: number; cases: CaseDessinee[] }> = [];
  private toutRevoir = true;
  private eq: EquilibrageTatou;
  private partie: () => Partie;

  constructor(scene: Phaser.Scene, eq: EquilibrageTatou, partie: () => Partie) {
    this.eq = eq;
    this.partie = partie;
    const nombre = Math.ceil(reglages.hauteur / T) + 3;
    for (let r = 0; r < nombre; r++) {
      const cases: CaseDessinee[] = [];
      for (let x = 0; x < eq.creusage.largeurPuits; x++) {
        const cx = centreX(eq, x);
        cases.push({
          fond: scene.add.image(cx, 0, cleCase(0, 0, false)).setDepth(1).setVisible(false),
          niche: scene.add.image(cx, 0, "niche-0").setDepth(1.05).setVisible(false),
          minerai: scene.add.image(cx, 0, "minerai-galet").setDisplaySize(TAILLE_MINERAI, TAILLE_MINERAI).setDepth(1.1).setVisible(false),
          fissure: scene.add.image(cx, 0, "fissure-0-1").setDepth(1.2).setVisible(false),
          runes: scene.add.image(cx, 0, "runes").setDepth(1.3).setVisible(false),
          signature: "",
        });
      }
      this.rangees.push({ y: Number.NaN, cases });
    }
  }

  private caseEn(x: number, y: number): CaseDessinee | undefined {
    return this.rangees.find((r) => r.y === y)?.cases[x];
  }

  // Un coup de griffe : la case tremble et se tasse un instant.
  secouer(scene: Phaser.Scene, x: number, y: number): void {
    const c = this.caseEn(x, y);
    if (!c) return;
    const cx = centreX(this.eq, x);
    scene.tweens.killTweensOf(c.fond);
    c.fond.setX(cx).setScale(1);
    scene.tweens.add({ targets: [c.fond, c.minerai, c.niche, c.fissure], x: { from: cx + 6, to: cx }, duration: 120, ease: "Elastic.Out" });
    scene.tweens.add({ targets: c.fond, scale: 0.93, duration: 50, yoyo: true, ease: "Quad.Out" });
  }

  // La case cède : une copie de son image gonfle et s'efface, et quatre morceaux en sautent.
  eclater(scene: Phaser.Scene, x: number, y: number): void {
    const c = this.caseEn(x, y);
    if (!c || !c.fond.visible) return;
    const cx = centreX(this.eq, x);
    const cy = centreY(y);
    const copie = scene.add.image(cx, cy, c.fond.texture.key).setDepth(3);
    scene.tweens.add({ targets: copie, scale: 1.25, alpha: 0, duration: 160, ease: "Quad.Out", onComplete: () => copie.destroy() });
    for (let i = 0; i < 4; i++) {
      const morceau = scene.add.image(cx, cy, c.fond.texture.key).setDepth(6).setScale(0.55).setCrop(i % 2 ? 40 : 0, i < 2 ? 0 : 40, 40, 40);
      const dx = (i % 2 ? 1 : -1) * (30 + Math.random() * 40);
      scene.tweens.addCounter({
        from: 0, to: 1, duration: 420, ease: "Linear",
        onUpdate: (tw) => {
          const k = tw.getValue() ?? 0;
          morceau.setPosition(cx + dx * k, cy - 70 * 4 * k * (1 - k) + 60 * k * k).setAngle(dx * 4 * k).setAlpha(1 - k * k);
        },
        onComplete: () => morceau.destroy(),
      });
    }
  }

  // À appeler quand la partie a changé (geste, chargement) : les cases visibles seront comparées.
  rafraichir(): void {
    this.toutRevoir = true;
  }

  // À chaque image : place les rangées visibles, et ne compare les cases que si besoin.
  mettreAJour(haut: number, temps: number): void {
    const n = this.rangees.length;
    const premiere = Math.floor(haut / T) - 1;
    for (let y = premiere; y < premiere + n; y++) {
      const rangee = this.rangees[((y % n) + n) % n]!;
      if (rangee.y !== y || this.toutRevoir) this.dessinerRangee(rangee, y);
    }
    this.toutRevoir = false;
    const lueur = 0.55 + 0.45 * Math.sin(temps / 260);
    for (const rangee of this.rangees) for (const c of rangee.cases) if (c.runes.visible) c.runes.setAlpha(lueur);
  }

  private dessinerRangee(rangee: { y: number; cases: CaseDessinee[] }, y: number): void {
    const nouvelle = rangee.y !== y;
    rangee.y = y;
    rangee.cases.forEach((c, x) => {
      if (nouvelle) c.signature = "";
      this.dessinerCase(c, x, y);
    });
  }

  private dessinerCase(c: CaseDessinee, x: number, y: number): void {
    const p = this.partie();
    const etat = etatCase(p, this.eq, x, y);
    const ratio = etat.solidite > 0 ? etat.degats / etat.solidite : 0;
    const fissure = etat.type === "terre" && etat.degats > 0 ? (ratio >= 0.5 ? 2 : 1) : 0;
    // Au-dessus de la fenêtre gardée par la sauvegarde, le cœur ne sait plus ce qui a été creusé (tout est vide).
    // Tatou n'y revient qu'en rappel : on y dessine de la terre tassée, avec un seul puits au-dessus de lui.
    const tassee = etat.type === "vide" && y < p.videJusque && x !== p.x && !coucheDe(this.eq, y).dalle;
    const signature = `${y}|${etat.type}|${etat.couche}|${etat.minerai ?? ""}|${fissure}|${tassee}`;
    if (signature === c.signature) return;
    c.signature = signature;
    const cy = centreY(y);
    const visible = y >= 0 && etat.type !== "air" && etat.type !== "bord";
    c.fond.setVisible(visible).setY(cy).clearTint().setFlipX(false);
    c.niche.setVisible(false).setY(cy);
    c.minerai.setVisible(false).setY(cy);
    c.fissure.setVisible(false).setY(cy);
    c.runes.setVisible(false).setY(cy);
    if (!visible) return;
    const couche = Math.min(etat.couche, apparence.couches.length - 1);
    if (tassee) {
      c.fond.setTexture(cleCase(couche, bruit(p.graine, x, y) % VARIANTES, y === 0)).setTint(0xb8aca0);
    } else if (etat.type === "vide") {
      c.fond.setTexture(`tunnel-${couche}`);
    } else if (etat.type === "dalle") {
      c.fond.setTexture("dalle");
      c.runes.setVisible(true);
    } else {
      const h = bruit(p.graine, x, y);
      c.fond.setTexture(cleCase(couche, h % VARIANTES, y === 0)).setFlipX(y !== 0 && (h & 16) !== 0);
      if (etat.type === "fermee") c.fond.setTint(0x5a5550);
      if (etat.type === "terre" && etat.minerai !== undefined) {
        c.niche.setTexture(`niche-${couche}`).setVisible(true);
        c.minerai.setTexture(`minerai-${etat.minerai}`).setVisible(true);
      }
      if (fissure > 0) c.fissure.setTexture(`fissure-${couche}-${fissure}`).setVisible(true);
    }
  }
}

// Le ciel, les collines, l'herbe et l'échoppe du marchand (sans aucun texte), au-dessus du puits.
export function dessinerSurface(scene: Phaser.Scene, eq: EquilibrageTatou): void {
  const ciel = apparence.ciel;
  const g = scene.add.graphics().setDepth(0);
  const haut = -reglages.hauteur;
  g.fillGradientStyle(couleur(ciel.haut), couleur(ciel.haut), couleur(ciel.bas), couleur(ciel.bas), 1);
  g.fillRect(0, haut, reglages.largeur, -haut);
  g.fillStyle(couleur(ciel.soleil)).fillCircle(330, -250, 46);
  g.fillStyle(couleur(ciel.soleil), 0.25).fillCircle(330, -250, 70);
  for (const [x, y, l] of [[520, -300, 120], [820, -240, 90], [260, -150, 80]]) {
    g.fillStyle(couleur(ciel.nuage), 0.9).fillEllipse(x!, y!, l!, l! * 0.36).fillEllipse(x! - l! * 0.25, y! + 6, l! * 0.6, l! * 0.3).fillEllipse(x! + l! * 0.28, y! + 6, l! * 0.55, l! * 0.28);
  }
  g.fillStyle(couleur(ciel.collineLoin)).fillEllipse(420, 0, 700, 180).fillEllipse(1000, 10, 600, 150);
  g.fillStyle(couleur(ciel.colline)).fillEllipse(250, 10, 500, 110).fillEllipse(860, 16, 520, 100);
  const herbe = apparence.couches[0] as { herbe: string };
  g.fillStyle(couleur(herbe.herbe)).fillRect(0, -10, reglages.largeur, 10);
  // L'image de la surface (prairie, poulie, échoppe) remplace collines et échoppe dessinées, au-dessus du puits.
  if (enImage("surface")) scene.add.image(marge(eq), 0, "surface").setOrigin(0, 1).setDepth(0.4);
  else dessinerEchoppe(scene, centreX(eq, eq.creusage.largeurPuits - 2));
  if (enImage("marchand")) {
    const x = enImage("surface") ? apparence.images.marchandX : centreX(eq, eq.creusage.largeurPuits - 2);
    scene.add.image(x, 0, "marchand").setOrigin(0.5, 1).setDepth(enImage("surface") ? 0.6 : 0.45);
  }
  dessinerPonton(scene, eq);
}

// La passerelle en planches sous le marchand (le cœur dit où) : par-dessus la terre, elle reste quand on creuse dessous.
function dessinerPonton(scene: Phaser.Scene, eq: EquilibrageTatou): void {
  const { debut, largeur } = eq.creusage.ponton;
  const x0 = marge(eq) + debut * T;
  const g = scene.add.graphics().setDepth(1.4);
  for (let i = 0; i < largeur; i++) {
    const x = x0 + i * T;
    g.fillStyle(0x5a3a1e).fillRect(x + 2, -4, T - 4, 18);
    g.fillStyle(0x9a6a3a).fillRect(x + 4, -2, T - 8, 12);
    g.fillStyle(0xc89a5e).fillRect(x + 4, -2, T - 8, 3);
    g.fillStyle(0x3a2412).fillCircle(x + 10, 4, 2.5).fillCircle(x + T - 10, 4, 2.5);
  }
}

function dessinerEchoppe(scene: Phaser.Scene, x: number): void {
  const m = apparence.marchand;
  const b = apparence.bois;
  const contour = couleur(apparence.contour);
  const g = scene.add.graphics().setDepth(0.5);
  g.fillStyle(couleur(b.planche)).lineStyle(3, contour);
  g.fillRoundedRect(x - 74, -170, 12, 170, 4).strokeRoundedRect(x - 74, -170, 12, 170, 4);
  g.fillRoundedRect(x + 62, -170, 12, 170, 4).strokeRoundedRect(x + 62, -170, 12, 170, 4);
  for (let i = 0; i < 7; i++) {
    g.fillStyle(couleur(i % 2 ? m.rayure : m.toile));
    g.fillRect(x - 88 + i * 25, -190, 25, 36);
    g.fillCircle(x - 75.5 + i * 25, -154, 12.5);
  }
  g.lineStyle(3, contour).strokeRect(x - 88, -190, 175, 36);
  g.fillStyle(couleur(m.comptoir)).fillRoundedRect(x - 82, -64, 164, 64, 8).strokeRoundedRect(x - 82, -64, 164, 64, 8);
  g.fillStyle(couleur(b.planche)).fillRoundedRect(x - 90, -72, 180, 14, 6).strokeRoundedRect(x - 90, -72, 180, 14, 6);
  for (const [dx, r] of [[-40, 11], [-16, 9], [12, 11], [40, 8]]) {
    g.fillStyle(couleur(b.or)).fillCircle(x + dx!, -84, r!).lineStyle(2.5, contour).strokeCircle(x + dx!, -84, r!);
  }
}

// Tatou : une image dans un conteneur (le conteneur suit la case, l'image change de pose et se retourne).
export type Pose = "debout" | "creuse" | "creuseBas" | "roule" | "content" | "fatigue" | "dynamite";
const CLES: Record<Pose, string> = {
  debout: "tatou-0", creuse: "tatou-creuse", creuseBas: "tatou-creuse-bas", roule: "tatou-roule",
  content: "tatou-content", fatigue: "tatou-fatigue", dynamite: "tatou-dynamite",
};

export class Tatou {
  readonly conteneur: Phaser.GameObjects.Container;
  private image: Phaser.GameObjects.Image;
  private pose: Pose = "debout";
  private finCreuse = 0;
  private creuseBas = false;
  private posePassagere: { pose: Pose; fin: number } | undefined;
  marche = false;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.image = scene.add.image(0, -10, "tatou-0");
    this.conteneur = scene.add.container(0, 0, [this.image]).setDepth(5);
    this.placer();
  }

  regarder(gauche: boolean): void {
    this.image.setFlipX(gauche);
  }

  // Glisse jusqu'au point (x, y) : un pas souple, ou une chute qui accélère puis un petit écrasement à l'arrivée.
  aller(x: number, y: number, ms: number, chute: boolean, arrive?: () => void): void {
    const scene = this.scene;
    scene.tweens.killTweensOf(this.conteneur);
    this.marche = !chute;
    scene.tweens.add({
      targets: this.conteneur, x, y, duration: ms, ease: chute ? "Quad.In" : "Sine.InOut",
      onComplete: () => {
        this.marche = false;
        if (chute) this.atterrir();
        arrive?.();
      },
    });
  }

  // Un coup de griffe vers (dx, dy) : Tatou se jette sur la case puis revient.
  coup(dx: number, dy: number, elan: number): void {
    const image = this.image;
    const y0 = enImage(CLES[this.pose]) || enImage("tatou-0") ? apparence.images.tatouY : -10;
    this.scene.tweens.killTweensOf(image);
    image.setPosition(0, y0);
    this.scene.tweens.add({ targets: image, x: dx * elan, y: y0 + dy * elan * 0.7, duration: 55, yoyo: true, ease: "Quad.Out" });
  }

  atterrir(): void {
    this.scene.tweens.killTweensOf(this.image);
    this.image.setScale(1);
    this.scene.tweens.add({ targets: this.image, scaleX: 1.18, scaleY: 0.84, duration: 70, yoyo: true, ease: "Quad.Out" });
  }

  creuser(bas = false): void {
    this.finCreuse = this.scene.time.now + 160;
    this.creuseBas = bas;
  }

  // Une pose de quelques instants (pépite, roche trop dure, dynamite) : seulement avec les images ChatGPT.
  montrer(pose: Pose, ms: number): void {
    if (this.scene.textures.exists(CLES[pose])) this.posePassagere = { pose, fin: this.scene.time.now + ms };
  }

  private placer(): void {
    this.image.setOrigin(0.5).setAngle(0).setPosition(0, enImage(CLES[this.pose]) ? apparence.images.tatouY : -10);
  }

  // À chaque image : la pose (boule pendant le rappel, griffes en avant juste après un coup, pattes qui alternent).
  animer(roule: boolean, temps: number, delta: number): void {
    const passagere = this.posePassagere && temps < this.posePassagere.fin ? this.posePassagere.pose : undefined;
    const creuse: Pose = this.creuseBas && this.scene.textures.exists(CLES.creuseBas) ? "creuseBas" : "creuse";
    const pose: Pose = roule ? "roule" : temps < this.finCreuse ? creuse : passagere ?? "debout";
    if (pose !== this.pose) {
      this.pose = pose;
      if (pose === "roule") {
        const centre = enImage("tatou-roule") ? { x: 0.5, y: 0.5 } : CENTRE_BOULE;
        this.image.setTexture("tatou-roule").setOrigin(centre.x, centre.y).setPosition(4, -6);
      } else this.placer();
    }
    if (pose === "roule") {
      this.image.angle += (this.image.flipX ? -1 : 1) * delta * 0.6;
      return;
    }
    // En marchant : deux dessins qui alternent, ou l'image qui sautille de 3 pixels.
    const pas = this.marche && Math.floor(temps / 125) % 2 === 1;
    const cle = pose === "debout" ? (pas ? "tatou-1" : "tatou-0") : CLES[pose];
    if (this.image.texture.key !== cle) this.image.setTexture(cle);
    if (pose === "debout" && enImage("tatou-0")) this.image.setY(apparence.images.tatouY - (pas ? 3 : 0));
  }
}

// Des grains de terre aux tons de la couche, qui sautent puis retombent (0,4 s).
export function terre(scene: Phaser.Scene, x: number, y: number, couche: number, nombre: number): void {
  const t = apparence.couches[Math.min(couche, apparence.couches.length - 1)]!;
  const contour = couleur(apparence.contour);
  for (let i = 0; i < nombre; i++) {
    const grain = scene.add.circle(x, y, 4 + Math.random() * 4, couleur(i % 2 ? t.moyen : t.sombre)).setStrokeStyle(2, contour).setDepth(6);
    const dx = (Math.random() - 0.5) * 110;
    const saut = 30 + Math.random() * 40;
    scene.tweens.addCounter({
      from: 0, to: 1, duration: 400,
      onUpdate: (tween) => {
        const k = tween.getValue() ?? 0;
        grain.setPosition(x + dx * k, y - saut * 4 * k * (1 - k) + 50 * k * k);
      },
      onComplete: () => grain.destroy(),
    });
  }
}

// Un texte doré qui monte et s'efface (« +n », nom d'un minerai). fixe : attaché à l'écran (pas au monde).
export function texteFlottant(scene: Phaser.Scene, x: number, y: number, texte: string, taille: number, fixe = false): void {
  const b = apparence.bois;
  const objet = scene.add.text(x, y, texte, styleTexte(taille, b.or)).setOrigin(0.5).setDepth(fixe ? 31 : 7)
    .setStroke(b.ombreOr, 6).setShadow(0, 3, b.ombreTexte, 0, true, true);
  if (fixe) objet.setScrollFactor(0);
  scene.tweens.add({ targets: objet, y: y - 70, alpha: 0, delay: 250, duration: 900, onComplete: () => objet.destroy() });
}

// Une image (minerai, pièce) part de l'écran en depart et saute en arc jusqu'à une icône (0,5 s), puis arrive().
export function versLeSac(scene: Phaser.Scene, depart: { x: number; y: number }, arrivee: { x: number; y: number }, texture: string, arrive: () => void): void {
  const image = scene.add.image(depart.x, depart.y, texture).setScrollFactor(0).setDepth(30);
  scene.tweens.addCounter({
    from: 0, to: 1, duration: 500, ease: "Sine.In",
    onUpdate: (tween) => {
      const k = tween.getValue() ?? 0;
      image.setPosition(depart.x + (arrivee.x - depart.x) * k, depart.y + (arrivee.y - depart.y) * k - 140 * Math.sin(Math.PI * k));
      image.setScale(1 - 0.4 * k);
    },
    onComplete: () => {
      image.destroy();
      arrive();
    },
  });
}

// Une couche vient d'ouvrir : elle s'éclaire depuis le bas, de son ton clair, en 1 s.
export function eclairerCouche(scene: Phaser.Scene, eq: EquilibrageTatou, rangee: number, couche: number): void {
  const t = apparence.couches[Math.min(couche, apparence.couches.length - 1)]!;
  const g = scene.add.graphics().setDepth(4);
  const c = couleur(t.clair);
  g.fillGradientStyle(c, c, c, c, 0, 0, 0.75, 0.75);
  g.fillRect(marge(eq), rangee * T, eq.creusage.largeurPuits * T, reglages.hauteur);
  scene.tweens.add({ targets: g, alpha: 0, duration: 1000, onComplete: () => g.destroy() });
}
