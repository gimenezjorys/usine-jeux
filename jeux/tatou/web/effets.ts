// Les effets de casse de Tatou : fissures, grains, case qui éclate, minerai qui jaillit, pépite géante, combos,
// pièces de la vente, achat, dynamite et dalle. Tous les chiffres sont dans apparence.json, section effets.
// Les particules viennent d'une réserve d'images réutilisées (au plus E.maxParticules vivantes) et bougent avec le
// temps écoulé : le jeu est pareil à 60, 120 ou 144 images par seconde. Le monde peut se figer (arrêt sur image)
// ou ralentir (pépite) : mettreAJour renvoie l'échelle du temps, que la scène applique au temps du jeu.
// Chaque effet accepte un rappel facultatif quandSon(nom) : les sons s'y brancheront (B6), ce fichier n'en joue aucun.
import Phaser from "phaser";
import { vibrer } from "../../../commun/web/joystick.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import { couleur, styleTexte } from "./bois.ts";
import { TAILLE_MINERAI } from "./textures.ts";

const E = apparence.effets;
const T = apparence.case;
export type QuandSon = (nom: string) => void;
type Point = { x: number; y: number };

// Ce que la scène prête aux effets.
export interface LiensEffets {
  versEcran(x: number, y: number): Point; // un point du monde, en coordonnées de l'écran
  zoom(): number; // le zoom de la caméra du monde
  tatou(): Point; // où est Tatou dans le monde (le compteur de combos le suit)
}

interface Particule {
  image: Phaser.GameObjects.Image;
  ecran: boolean; // attachée à l'écran (interface) : elle ignore l'arrêt sur image et le ralenti
  vivante: boolean;
  x: number; y: number; vx: number; vy: number; va: number; // position, vitesse (px/s), rotation (degrés/s)
  gravite: number; sol: number; rebonds: number; amorti: number;
  age: number; vie: number; fondu: number; // fondu : la part de la vie où l'effacement commence
  base: number; echelle0: number; echelle1: number; alpha: number;
  vol: { de: Point; vers: Point; hauteur: number } | undefined; // un trajet en arc au lieu de la gravité
  trainee: number; prochainFantome: number;
  fin: ((ou: Point) => void) | undefined;
}

interface Anim { age: number; duree: number; monde: boolean; maj: (k: number) => void; fin?: () => void }

const hasard = (a: number, b: number): number => a + Math.random() * (b - a);
const entier = ([a, b]: number[]): number => Math.floor(hasard(a!, b! + 1));
// Les tons d'une couche pour ses éclats : surtout clairs, pour se voir sur la terre.
const teintesCouche = (couche: number): number[] => {
  const t = apparence.couches[Math.min(couche, apparence.couches.length - 1)]!;
  return [t.clair, t.moyen, t.clair, t.sombre].map(couleur);
};
export const couleurRarete = (id: string): string =>
  E.rarete.couleurs[(E.rarete.minerais as Record<string, number>)[id] ?? 0]!;

export class Effets {
  readonly scene: Phaser.Scene;
  readonly liens: LiensEffets;
  private reserve: Particule[] = [];
  private anims: Anim[] = [];
  private vivantes = 0;
  private figeJusque = 0;
  private ralentiJusque = 0;
  private echelleActuelle = 1;
  private combo = { n: 0, dernier: -1e9 };
  private texteCombo: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, liens: LiensEffets) {
    this.scene = scene;
    this.liens = liens;
    preparerTextures(scene);
    this.texteCombo = scene.add.text(0, 0, "", styleTexte(E.combo.taille, E.combo.couleur)).setOrigin(0.5).setDepth(7)
      .setStroke(apparence.contour, 6).setAlpha(0);
  }

  // À chaque image (delta en ms réelles) : bouge tout, et renvoie l'échelle du temps du monde (0, ralenti ou 1).
  mettreAJour(delta: number): number {
    const maintenant = this.scene.time.now;
    const echelle = maintenant < this.figeJusque ? 0 : maintenant < this.ralentiJusque ? E.pepite.vitesse : 1;
    if (echelle !== this.echelleActuelle) {
      this.echelleActuelle = echelle;
      this.scene.tweens.timeScale = echelle;
    }
    for (const p of this.reserve) if (p.vivante) this.bouger(p, p.ecran ? delta : delta * echelle);
    for (const a of [...this.anims]) {
      a.age += a.monde ? delta * echelle : delta;
      const k = Math.min(1, a.age / a.duree);
      a.maj(k);
      if (k >= 1) {
        this.anims.splice(this.anims.indexOf(a), 1);
        a.fin?.();
      }
    }
    this.suivreCombo(maintenant);
    return echelle;
  }

  figer(ms: number): void {
    this.figeJusque = Math.max(this.figeJusque, this.scene.time.now + ms);
  }

  ralentir(ms: number): void {
    this.ralentiJusque = Math.max(this.ralentiJusque, this.scene.time.now + ms);
  }

  // Une animation libre : maj(k) avec k de 0 à 1 sur duree ms (du monde : figée et ralentie avec lui).
  animer(duree: number, monde: boolean, maj: (k: number) => void, fin?: () => void): void {
    this.anims.push({ age: 0, duree, monde, maj, fin });
  }

  // Une particule prise dans la réserve (undefined si la limite est atteinte). important : pour un minerai ou une
  // pièce, qui garde une petite part de la réserve pour lui seul.
  particule(ecran: boolean, cle: string, reglage: Partial<Particule>, important = false, taille?: number): Particule | undefined {
    if (this.vivantes >= E.maxParticules - (important ? 0 : E.reserveImportants)) return undefined;
    let p = this.reserve.find((q) => !q.vivante && q.ecran === ecran);
    if (!p) {
      const image = this.scene.add.image(0, 0, cle).setVisible(false);
      if (ecran) image.setScrollFactor(0);
      p = { image, ecran } as Particule;
      this.reserve.push(p);
    }
    p.image.setTexture(cle).setVisible(true).clearTint().setAlpha(1).setAngle(0).setDepth(ecran ? 30 : 6).setFlipX(false);
    Object.assign(p, {
      vivante: true, x: 0, y: 0, vx: 0, vy: 0, va: 0, gravite: 0, sol: Infinity, rebonds: 0, amorti: E.casse.rebond,
      age: 0, vie: 500, fondu: 1, base: taille ? taille / p.image.width : 1, echelle0: 1, echelle1: 1, alpha: 1,
      vol: undefined, trainee: 0, prochainFantome: 0, fin: undefined,
    }, reglage);
    this.vivantes++;
    this.bouger(p, 0);
    return p;
  }

  private bouger(p: Particule, dt: number): void {
    p.age += dt;
    const k = Math.min(1, p.age / p.vie);
    const s = dt / 1000;
    if (p.vol) {
      const e = k * k;
      p.x = p.vol.de.x + (p.vol.vers.x - p.vol.de.x) * e;
      p.y = p.vol.de.y + (p.vol.vers.y - p.vol.de.y) * e - p.vol.hauteur * Math.sin(Math.PI * k);
    } else {
      p.vy += p.gravite * s;
      p.x += p.vx * s;
      p.y += p.vy * s;
      if (p.y > p.sol && p.vy > 0 && p.rebonds > 0) {
        p.rebonds--;
        p.y = p.sol;
        p.vy *= -p.amorti;
        p.vx *= 0.6;
        p.va *= 0.4;
      }
    }
    const efface = k > p.fondu ? 1 - (k - p.fondu) / (1 - p.fondu) : 1;
    p.image.setPosition(p.x, p.y).setAngle(p.image.angle + p.va * s)
      .setScale(p.base * (p.echelle0 + (p.echelle1 - p.echelle0) * k)).setAlpha(p.alpha * efface);
    if (p.trainee > 0 && dt > 0) {
      p.prochainFantome -= dt;
      if (p.prochainFantome <= 0) {
        p.prochainFantome = p.trainee;
        this.particule(p.ecran, p.image.texture.key, {
          x: p.x, y: p.y, vie: E.minerai.traineeVieMs, fondu: 0, alpha: 0.45, base: p.image.scaleX, echelle1: 0.4,
        })?.image.setDepth(p.image.depth - 0.1);
      }
    }
    if (p.age >= p.vie) {
      const fin = p.fin;
      const ou = { x: p.x, y: p.y };
      p.vivante = false;
      p.image.setVisible(false);
      this.vivantes--;
      fin?.(ou);
    }
  }

  // Le compteur de combos suit Tatou et s'efface après le dernier coup.
  private suivreCombo(maintenant: number): void {
    const t = this.texteCombo;
    if (t.alpha <= 0) return;
    const ou = this.liens.tatou();
    t.setPosition(ou.x, ou.y - E.combo.dessus);
    const depuis = maintenant - this.combo.dernier;
    if (depuis > E.combo.effaceMs) t.setAlpha(Math.max(0, 1 - (depuis - E.combo.effaceMs) / 200));
  }

  // Le combo : une case de plus cassée à moins de E.combo.ecartMs de la précédente. Renvoie le nombre d'affilée.
  compter(): number {
    const maintenant = this.scene.time.now;
    this.combo.n = maintenant - this.combo.dernier <= E.combo.ecartMs ? this.combo.n + 1 : 1;
    this.combo.dernier = maintenant;
    return this.combo.n;
  }

  montrerCombo(texte: string, n: number): void {
    const c = E.combo;
    const taille = Math.min(c.tailleMax, c.taille + (n - 2) * c.grandit);
    this.texteCombo.setText(texte).setFontSize(taille).setColor(n >= c.chaud ? c.couleurChaude : c.couleur).setAlpha(1);
    this.animer(160, false, (k) => this.texteCombo.setScale(1.4 - 0.4 * k));
  }

  // Des étoiles qui partent en rond d'un point du monde (palier de combo).
  etoiles(ou: Point, nombre: number, teinte: string): void {
    for (let i = 0; i < nombre; i++) {
      const angle = (i / nombre) * Math.PI * 2;
      this.particule(false, "fx-etoile", {
        x: ou.x, y: ou.y, vx: Math.cos(angle) * 220, vy: Math.sin(angle) * 220, va: 360, vie: 450, fondu: 0.4, echelle0: 1.1, echelle1: 0.3,
      })?.image.setTint(couleur(teinte)).setDepth(7);
    }
  }
}

// ---- Les effets, appelés par la scène ----

export interface LieuCase { x: number; y: number; couche: number } // le centre de la case dans le monde, et sa couche

// D'où part la fissure : le bord de la case tourné vers Tatou (0 gauche, 1 droite, 2 haut, 3 bas).
export function origineDuCoup(dx: number, dy: number): number {
  return dx > 0 ? 0 : dx < 0 ? 1 : dy > 0 ? 2 : 3;
}

// Le stade de fissure (1 à 3) pour la part de solidité retirée ; 0 si la case est intacte.
export function stadeFissure(part: number): number {
  if (!(part > 0)) return 0;
  return Math.max(1, E.coup.stades.filter((s) => part >= s).length);
}

export const cleFissure = (origine: number, variante: number, stade: number): string => `fx-fissure-${origine}-${variante}-${stade}`;

// 1. Un coup de griffe : 2 ou 3 grains de la couche giclent du bord touché vers Tatou.
export function coupDeGriffe(fx: Effets, lieu: LieuCase, dx: number, dy: number, quandSon?: QuandSon): void {
  const teintes = teintesCouche(lieu.couche);
  const bord = { x: lieu.x - (dx * T) / 2, y: lieu.y - (dy * T) / 2 };
  const n = entier(E.coup.grains);
  for (let i = 0; i < n; i++) {
    const v = hasard(E.coup.grainVitesse[0]!, E.coup.grainVitesse[1]!);
    fx.particule(false, "fx-grain", {
      x: bord.x, y: bord.y, vx: -dx * v + hasard(-60, 60), vy: dy < 0 ? hasard(0, 80) : -hasard(E.coup.grainSaut[0]!, E.coup.grainSaut[1]!),
      gravite: E.gravite, vie: E.coup.grainVieMs, fondu: 0.6, echelle0: hasard(0.6, 1), echelle1: 0.5,
    })?.image.setTint(teintes[i % teintes.length]!);
  }
  quandSon?.("coup");
}

// 2. La case éclate : arrêt sur image, flash blanc, la case gonfle, 8 éclats, poussière, onde, caméra à peine secouée.
export function casePete(fx: Effets, lieu: LieuCase & { cle: string | undefined; figer: boolean }, quandSon?: QuandSon): void {
  const c = E.casse;
  if (lieu.figer) fx.figer(c.arretMs);
  if (lieu.cle) fx.particule(false, lieu.cle, { x: lieu.x, y: lieu.y, vie: c.gonfleMs, fondu: 0.2, echelle1: c.gonfle })?.image.setDepth(3);
  fx.particule(false, "fx-carre", { x: lieu.x, y: lieu.y, vie: c.flashMs, fondu: 0, alpha: 0.9 })?.image.setDepth(6.5);
  eclats(fx, lieu, c.eclats, teintesCouche(lieu.couche), 1);
  const clair = teintesCouche(lieu.couche)[0]!;
  for (let i = 0; i < c.poussiere; i++) {
    fx.particule(false, "fx-rond", {
      x: lieu.x + hasard(-20, 20), y: lieu.y + T * 0.3, vx: hasard(-130, 130), vy: hasard(-60, -10), gravite: -60,
      vie: c.poussiereMs, fondu: 0.2, alpha: 0.55, echelle0: 0.5, echelle1: 1.6,
    })?.image.setTint(clair);
  }
  fx.particule(false, "fx-anneau", { x: lieu.x, y: lieu.y, vie: c.ondeMs, fondu: 0, alpha: 0.8, echelle0: 0.2, echelle1: c.ondeRayon / 64 });
  fx.scene.cameras.main.shake(c.cameraMs, c.cameraForce);
  vibrer(c.vibration);
  quandSon?.("casse");
}

// Des éclats aux tons donnés qui sautent, tournent, rebondissent une fois sur le sol de la case et s'effacent.
function eclats(fx: Effets, lieu: Point, nombre: number, teintes: number[], force: number): void {
  const c = E.casse;
  for (let i = 0; i < nombre; i++) {
    const cote = i % 2 ? 1 : -1;
    fx.particule(false, "fx-eclat", {
      x: lieu.x + hasard(-16, 16), y: lieu.y + hasard(-16, 16), vx: cote * hasard(c.eclatVitesse[0]!, c.eclatVitesse[1]!) * force,
      vy: -hasard(c.eclatSaut[0]!, c.eclatSaut[1]!) * force, va: hasard(-c.rotation, c.rotation), gravite: E.gravite,
      sol: lieu.y + T / 2, rebonds: 1, vie: c.eclatVieMs, fondu: 0.55, echelle0: hasard(0.9, 1.4),
    })?.image.setTint(teintes[i % teintes.length]!);
  }
}

// 3. Le minerai jaillit en arc, rebondit, scintille, puis file vers le sac avec une traînée ; « +1 Nom » à l'arrivée.
export function mineraiJaillit(
  fx: Effets, m: { x: number; y: number; id: string; texte: string; vers: Point; arrive?: () => void }, quandSon?: QuandSon,
): void {
  const r = E.minerai;
  const rarete = (E.rarete.minerais as Record<string, number>)[m.id] ?? 0;
  const grand = 1 + rarete * r.grandParRarete;
  const cle = `minerai-${m.id}`;
  const taille = TAILLE_MINERAI * grand;
  const voler = (ou: Point): void => {
    const zoom = fx.liens.zoom();
    fx.particule(true, cle, {
      vol: { de: fx.liens.versEcran(ou.x, ou.y), vers: m.vers, hauteur: r.hauteurVol }, vie: r.volMs, echelle0: zoom, echelle1: 0.7,
      trainee: r.traineeMs, fin: () => {
        m.arrive?.();
        texteMonte(fx, { x: m.vers.x + 110, y: m.vers.y + 40 }, m.texte, r.texte, couleurRarete(m.id));
        quandSon?.(`minerai-${m.id}`);
      },
    }, true, taille);
  };
  const scintiller = (ou: Point): void => {
    fx.particule(false, "fx-etoile", { x: ou.x + 10, y: ou.y - 12, va: 360, vie: r.scintilleMs * 1.5, fondu: 0.5, echelle0: 0.3, echelle1: 1.3 * grand })
      ?.image.setTint(couleur(couleurRarete(m.id))).setDepth(6.6);
    fx.particule(false, cle, { x: ou.x, y: ou.y, vie: r.scintilleMs, fin: voler }, true, taille);
  };
  fx.particule(false, cle, {
    x: m.x, y: m.y, vx: (Math.random() < 0.5 ? -1 : 1) * hasard(r.ecart * 0.4, r.ecart), vy: -r.saut, va: 540, gravite: E.gravite,
    sol: m.y + T * 0.3, rebonds: 1, amorti: r.rebond, vie: r.arcMs, fin: scintiller,
  }, true, taille);
}

// Un texte (attaché à l'écran) qui grossit, monte et s'efface.
function texteMonte(fx: Effets, ou: Point, texte: string, taille: number, teinte: string): void {
  const objet = fx.scene.add.text(ou.x, ou.y, texte, styleTexte(taille, teinte)).setOrigin(0.5).setDepth(31).setScrollFactor(0)
    .setStroke(apparence.contour, 6);
  fx.animer(900, false, (k) => objet.setY(ou.y - 50 * k).setScale(k < 0.15 ? 0.6 + k * 2.6 : 1).setAlpha(k < 0.6 ? 1 : (1 - k) / 0.4), () => objet.destroy());
}

// 4. La pépite géante : ralenti, rayons qui tournent derrière elle, confettis dorés, caméra qui tremble, vibration,
// et le titre en grosses lettres dorées qui rebondissent.
export function pepiteGeante(fx: Effets, p: { x: number; y: number; titre: string }, quandSon?: QuandSon): void {
  const g = E.pepite;
  fx.ralentir(g.ralentiMs);
  fx.particule(false, "fx-rayons", { x: p.x, y: p.y - 20, va: g.rayonsTour, vie: g.rayonsMs, fondu: 0.6, alpha: 0.85, echelle0: 0.3, echelle1: 1.3 }, true)
    ?.image.setTint(couleur(g.couleurs[0]!)).setDepth(4.5);
  for (let i = 0; i < g.confettis; i++) {
    fx.particule(true, "fx-confetti", {
      x: hasard(0, reglages.largeur), y: hasard(-60, 0), vx: hasard(-60, 60), vy: hasard(60, 260), va: hasard(-500, 500),
      gravite: 420, vie: hasard(1300, 1900), fondu: 0.7,
    })?.image.setTint(couleur(g.couleurs[i % g.couleurs.length]!));
  }
  fx.scene.cameras.main.shake(g.trembleMs, g.trembleForce);
  vibrer(g.vibration);
  titreRebondit(fx, p.titre);
  quandSon?.("pepite");
}

function titreRebondit(fx: Effets, titre: string): void {
  const b = apparence.bois;
  const lettres = [...titre].map((l) => fx.scene.add.text(0, 0, l, styleTexte(E.pepite.taille, b.or)).setOrigin(0.5).setDepth(32)
    .setScrollFactor(0).setStroke(b.ombreOr, 10).setShadow(0, 4, b.ombreTexte, 0, true, true));
  const largeur = lettres.reduce((s, l) => s + l.width, 0);
  let x = (reglages.largeur - largeur) / 2;
  const y = reglages.hauteur * 0.32;
  lettres.forEach((l, i) => {
    l.setPosition(x + l.width / 2, y);
    x += l.width;
    const depart = i * 0.03;
    fx.animer(1700, false, (k) => {
      const t = Math.max(0, Math.min(1, (k - depart) / 0.3));
      l.setY(y - 90 * (1 - Phaser.Math.Easing.Bounce.Out(t))).setAlpha(k < depart ? 0 : k > 0.85 ? (1 - k) / 0.15 : 1);
    }, () => l.destroy());
  });
}

// 5. Les combos : à appeler à chaque case cassée. Un compteur discret près de Tatou dès ×2, orange à ×E.combo.chaud,
// un éclat d'étoiles à chaque palier. Purement visuel : aucune règle ne change.
export function combo(fx: Effets, texte: (n: number) => string, quandSon?: QuandSon): void {
  const n = fx.compter();
  if (n < 2) return;
  fx.montrerCombo(texte(n), n);
  if (n % E.combo.palier === 0) {
    const ou = fx.liens.tatou();
    fx.etoiles({ x: ou.x, y: ou.y - E.combo.dessus }, E.combo.etoiles, n >= E.combo.chaud ? E.combo.couleurChaude : apparence.bois.or);
    quandSon?.("combo");
  }
}

// 6. La vente : les pièces jaillissent (au plus E.vente.maxPieces, peu importe la somme) puis volent en file vers le compteur.
export function pluieDePieces(fx: Effets, v: { depart: Point; vers: Point; nombre: number; arrive: () => void }, quandSon?: QuandSon): void {
  const r = E.vente;
  const n = Math.max(1, Math.min(r.maxPieces, Math.floor(v.nombre)));
  for (let i = 0; i < n; i++) {
    fx.particule(true, "icone-piece", {
      x: v.depart.x, y: v.depart.y, vx: hasard(-180, 180), vy: -hasard(320, 560), va: hasard(-300, 300), gravite: E.gravite,
      vie: r.jaillitMs + i * r.ecartMs, fin: (ou) => fx.particule(true, "icone-piece", {
        vol: { de: ou, vers: v.vers, hauteur: 60 }, vie: r.volMs, echelle1: 0.8, fin: () => {
          v.arrive();
          quandSon?.("piece");
        },
      }, true),
    }, true);
  }
}

const hauteurs = new WeakMap<object, number>(); // la place de repos des cartes de la boutique

// 7. L'achat : la carte de la boutique saute, un anneau doré, « Niveau n ! ».
export function effetAchat(
  fx: Effets, a: { objets: Array<Phaser.GameObjects.Components.Transform>; x: number; y: number; texte: string }, quandSon?: QuandSon,
): void {
  const r = E.achat;
  const departs = a.objets.map((o) => hauteurs.get(o) ?? (hauteurs.set(o, o.y), o.y)); // jamais à partir d'un saut en cours
  fx.animer(r.sautMs * 2, false, (k) => a.objets.forEach((o, i) => o.setY(departs[i]! - r.saut * Math.sin(Math.PI * k))));
  fx.particule(true, "fx-anneau", { x: a.x, y: a.y, vie: r.anneauMs, fondu: 0.3, echelle0: 0.5, echelle1: r.anneau }, true)
    ?.image.setTint(couleur(apparence.bois.or)).setDepth(31);
  texteMonte(fx, { x: a.x, y: a.y - 50 }, a.texte, r.texte, apparence.bois.or);
  quandSon?.("achat");
}

// 8a. La dynamite : flash orange, 20 éclats répartis sur les cases cassées, un anneau de fumée (les secousses restent à la scène).
export function explosion(fx: Effets, cases: LieuCase[], quandSon?: QuandSon): void {
  const d = E.dynamite;
  if (cases.length === 0) return;
  fx.scene.cameras.main.flash(d.flashMs, d.flash[0]!, d.flash[1]!, d.flash[2]!);
  cases.forEach((c, i) => {
    const part = Math.floor(d.eclats / cases.length) + (i < d.eclats % cases.length ? 1 : 0);
    eclats(fx, c, part, teintesCouche(c.couche), 1.2);
  });
  const centre = { x: cases.reduce((s, c) => s + c.x, 0) / cases.length, y: cases.reduce((s, c) => s + c.y, 0) / cases.length };
  for (let i = 0; i < d.fumee; i++) {
    const angle = (i / d.fumee) * Math.PI * 2;
    fx.particule(false, "fx-rond", {
      x: centre.x, y: centre.y, vx: Math.cos(angle) * d.fumeeVitesse, vy: Math.sin(angle) * d.fumeeVitesse, vie: d.fumeeMs, fondu: 0.3,
      alpha: 0.6, echelle0: 0.8, echelle1: 2.4,
    })?.image.setTint(0x8a7f74).setDepth(6.2);
  }
  vibrer(d.vibration);
  quandSon?.("dynamite");
}

// 8b. La dalle : des fissures courent sur toute la dalle (E.dalle.fissuresMs), puis elle éclate et ensuite() est appelé.
export function dalleSeFend(fx: Effets, d: { haut: number; gauche: number; largeur: number }, ensuite: () => void, quandSon?: QuandSon): void {
  const r = E.dalle;
  const teintes = [apparence.dalle.clair, apparence.dalle.moyen, apparence.dalle.sombre].map(couleur);
  const traits: Point[][] = [];
  for (let i = 0; i < r.traits; i++) {
    const trait: Point[] = [{ x: d.gauche + d.largeur / 2 + hasard(-T, T), y: d.haut + hasard(10, T - 10) }];
    const sens = i % 2 ? 1 : -1;
    for (let s = 0; s < 8; s++) {
      const dernier = trait[trait.length - 1]!;
      trait.push({ x: dernier.x + sens * hasard(20, d.largeur / 14), y: Math.max(d.haut + 4, Math.min(d.haut + T - 4, dernier.y + hasard(-18, 18))) });
    }
    traits.push(trait);
  }
  const g = fx.scene.add.graphics().setDepth(1.35);
  quandSon?.("dalleFissure");
  fx.animer(r.fissuresMs, true, (k) => {
    g.clear();
    for (const trait of traits) dessinerTrait(g, trait, k, r.largeurTrait);
  }, () => {
    g.destroy();
    for (let x = d.gauche + T / 2; x < d.gauche + d.largeur; x += T) eclats(fx, { x, y: d.haut + T / 2 }, 3, teintes, 1.1);
    quandSon?.("dalle");
    ensuite();
  });
}

// Un trait de fissure dessiné jusqu'à la part k de sa longueur (sombre dessous, clair dessus).
function dessinerTrait(g: Phaser.GameObjects.Graphics, trait: Point[], k: number, largeur: number): void {
  const n = Math.max(1, Math.floor(k * (trait.length - 1)));
  for (const [l, teinte, alpha] of [[largeur + 2, E.coup.sombre, 0.6], [largeur, E.coup.clair, 0.95]] as const) {
    g.lineStyle(l, couleur(teinte), alpha).beginPath().moveTo(trait[0]!.x, trait[0]!.y);
    for (let i = 1; i <= n; i++) g.lineTo(trait[i]!.x, trait[i]!.y);
    g.strokePath();
  }
}

// ---- Les petites images des effets, dessinées une fois ----

// Un hasard fixe tiré d'une graine : la même fissure à chaque image et à chaque partie.
function graine(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function texture(scene: Phaser.Scene, cle: string, l: number, h: number, dessin: (g: Phaser.GameObjects.Graphics) => void): void {
  if (scene.textures.exists(cle)) return;
  const g = scene.make.graphics({}, false);
  dessin(g);
  g.generateTexture(cle, l, h);
  g.destroy();
}

function preparerTextures(scene: Phaser.Scene): void {
  const blanc = 0xffffff;
  const noir = couleur(apparence.contour);
  texture(scene, "fx-grain", 14, 14, (g) => g.fillStyle(blanc).fillCircle(7, 7, 5).lineStyle(2, noir).strokeCircle(7, 7, 5));
  texture(scene, "fx-eclat", 22, 22, (g) => {
    const pts = [{ x: 3, y: 9 }, { x: 11, y: 2 }, { x: 20, y: 7 }, { x: 15, y: 20 }, { x: 5, y: 17 }];
    g.fillStyle(blanc).fillPoints(pts, true).lineStyle(2, noir).strokePoints(pts, true);
  });
  texture(scene, "fx-etoile", 28, 28, (g) => {
    const pts: Point[] = [];
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 3.5 : 13;
      pts.push({ x: 14 + r * Math.cos((i * Math.PI) / 4), y: 14 + r * Math.sin((i * Math.PI) / 4) });
    }
    g.fillStyle(blanc).fillPoints(pts, true);
  });
  texture(scene, "fx-rond", 32, 32, (g) => {
    for (let r = 16; r > 2; r -= 2) g.fillStyle(blanc, 0.14).fillCircle(16, 16, r);
  });
  texture(scene, "fx-carre", T, T, (g) => g.fillStyle(blanc).fillRect(0, 0, T, T));
  texture(scene, "fx-anneau", 128, 128, (g) => g.lineStyle(6, blanc).strokeCircle(64, 64, 60));
  texture(scene, "fx-confetti", 12, 7, (g) => g.fillStyle(blanc).fillRect(0, 0, 12, 7));
  texture(scene, "fx-rayons", 256, 256, (g) => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      g.fillStyle(blanc, 0.5).fillTriangle(128, 128, 128 + 128 * Math.cos(a - 0.11), 128 + 128 * Math.sin(a - 0.11),
        128 + 128 * Math.cos(a + 0.11), 128 + 128 * Math.sin(a + 0.11));
    }
    for (let r = 40; r > 4; r -= 6) g.fillStyle(blanc, 0.12).fillCircle(128, 128, r);
  });
  for (let o = 0; o < 4; o++) for (let v = 0; v < 2; v++) for (let s = 1; s <= 3; s++) {
    texture(scene, cleFissure(o, v, s), T, T, (g) => dessinerFissure(g, o, v, s));
  }
}

// Des traits en étoile qui partent du bord touché : plus nombreux et plus longs à chaque stade.
function dessinerFissure(g: Phaser.GameObjects.Graphics, origine: number, variante: number, stade: number): void {
  const h = graine(origine * 31 + variante * 7 + 3);
  const decale = (h() - 0.5) * 28;
  const depart = [{ x: 2, y: T / 2 + decale }, { x: T - 2, y: T / 2 + decale }, { x: T / 2 + decale, y: 2 }, { x: T / 2 + decale, y: T - 2 }][origine]!;
  const normale = [0, Math.PI, Math.PI / 2, -Math.PI / 2][origine]!;
  const longueur = E.coup.longueur[stade - 1]!;
  const max = E.coup.traits[E.coup.traits.length - 1]!;
  for (let i = 0; i < max; i++) {
    let angle = normale + (h() - 0.5) * 2.4;
    const facteur = 0.6 + h() * 0.6;
    const coudes = [h(), h(), h()];
    if (i >= E.coup.traits[stade - 1]!) continue; // les mêmes tirages à chaque stade : la fissure grandit
    const trait: Point[] = [depart];
    for (const coude of coudes) {
      angle += (coude - 0.5) * 0.8;
      const p = trait[trait.length - 1]!;
      const pas = (longueur * facteur) / coudes.length;
      trait.push({ x: p.x + Math.cos(angle) * pas, y: p.y + Math.sin(angle) * pas });
    }
    dessinerTrait(g, trait, 1, E.coup.largeurTrait);
  }
}
