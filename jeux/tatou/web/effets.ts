// Les effets de Tatou : ce qui fait sentir chaque coup de griffe, éclater chaque case et briller chaque minerai.
// Purement visuel : aucune règle ne change ici. Tout est dessiné avec des objets créés une fois (réserves) et bougé
// avec le temps écoulé (delta) : le jeu est le même à 60, 120 ou 144 images par seconde. Les chiffres sont dans
// apparence.json, section effets. Chaque effet accepte un rappel facultatif quandSon(nom) : les sons s'y brancheront.
import Phaser from "phaser";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import type { Traducteur } from "../../../commun/web/textes.ts";
import { coucheDe, etatCase } from "../coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur, styleTexte } from "./bois.ts";
import { T, centreX, centreY } from "./dessin.ts";
import type { Puits, Tatou } from "./dessin.ts";
import { ICONE_PIECES, ICONE_SAC } from "./ecran.ts";
import type { Ecran } from "./ecran.ts";
import { TAILLE_MINERAI, enImage } from "./textures.ts";

const E = apparence.effets;
const L = reglages.largeur;
export type QuandSon = (nom: string) => void;
type Point = { x: number; y: number };
type Fondu = "carre" | "lineaire" | "aucun";

// Une particule de la réserve : une image qui vole, tourne, retombe, rebondit et s'efface.
interface Particule {
  image: Phaser.GameObjects.Image;
  monde: boolean; // dans le monde (figée par l'arrêt sur image) ou fixée à l'écran
  vie: number;
  duree: number;
  vx: number;
  vy: number;
  gravite: number;
  vr: number;
  sol: number;
  rebond: number;
  echelle: number;
  echelleFin: number;
  alpha: number;
  fondu: Fondu;
}

// Ce qu'on demande pour lancer une particule (le reste a une valeur par défaut).
interface Jet {
  x: number;
  y: number;
  texture: string;
  teinte?: number;
  duree: number;
  vx?: number;
  vy?: number;
  gravite?: number;
  vr?: number;
  angle?: number;
  sol?: number;
  rebond?: number;
  echelle?: number;
  echelleFin?: number;
  alpha?: number;
  fondu?: Fondu;
  profondeur?: number;
}

// Un objet qui saute puis file vers une icône de l'écran (un minerai vers le sac, une pièce vers le compteur).
interface Vol {
  image: Phaser.GameObjects.Image;
  actif: boolean;
  attente: number;
  phase: "saut" | "vers";
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  vr: number;
  sol: number;
  rebonds: number;
  taille: number;
  depart: Point;
  cible: Point;
  trainee: number | undefined;
  depuisTrainee: number;
  etoile: boolean;
  rayons: boolean;
  arrive: () => void;
}

interface DemandeVol {
  texture: string;
  depart: Point;
  cible: Point;
  attente: number;
  taille: number;
  vx: number;
  vy: number;
  rebonds: number;
  trainee?: number;
  etoile?: boolean;
  rayons?: boolean;
  arrive: () => void;
}

// Ce que la scène donne aux effets.
export interface LiensEffets {
  eq: EquilibrageTatou;
  partie: () => Partie;
  puits: Puits;
  tatou: Tatou;
  ecran: Ecran;
  textes: Traducteur;
  versEcran: (x: number, y: number) => Point; // un point du monde sur l'écran
}

const hasard = (de: number, a: number): number => de + Math.random() * (a - de);

// Une suite de nombres entre 0 et 1 tirée d'une graine : le même dessin à chaque image, sans rien garder.
function suite(graine: number): () => number {
  let h = graine >>> 0;
  return () => {
    h = (Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
}

// Les textures des effets, dessinées une fois en blanc (teintées ensuite).
function fabriquer(scene: Phaser.Scene, cle: string, l: number, h: number, dessin: (g: Phaser.GameObjects.Graphics) => void): void {
  if (scene.textures.exists(cle)) return;
  const g = scene.make.graphics({}, false);
  g.fillStyle(0xffffff, 1);
  dessin(g);
  g.generateTexture(cle, l, h);
  g.destroy();
}

function fabriquerTextures(scene: Phaser.Scene): void {
  fabriquer(scene, "fx-carre", 8, 8, (g) => g.fillRect(0, 0, 8, 8));
  fabriquer(scene, "fx-rond", 16, 16, (g) => g.fillCircle(8, 8, 8));
  fabriquer(scene, "fx-eclat", 14, 12, (g) => g.fillTriangle(0, 12, 6, 0, 14, 8));
  fabriquer(scene, "fx-etoile", 24, 24, (g) => g.fillPoints([
    { x: 12, y: 0 }, { x: 15, y: 9 }, { x: 24, y: 12 }, { x: 15, y: 15 }, { x: 12, y: 24 }, { x: 9, y: 15 }, { x: 0, y: 12 }, { x: 9, y: 9 },
  ], true));
  fabriquer(scene, "fx-anneau", 64, 64, (g) => g.lineStyle(5, 0xffffff, 1).strokeCircle(32, 32, 29));
  fabriquer(scene, "fx-rayons", 256, 256, (g) => {
    const n = E.pepite.rayons;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      g.fillTriangle(128, 128, 128 + 128 * Math.cos(a - 0.1), 128 + 128 * Math.sin(a - 0.1), 128 + 128 * Math.cos(a + 0.1), 128 + 128 * Math.sin(a + 0.1));
    }
  });
}

// Le rang de rareté d'un minerai (0 : commun … 4 : légendaire) et sa couleur.
function rangDe(id: string): number {
  return (E.rarete.minerais as Record<string, number>)[id] ?? 0;
}
const couleurRang = (rang: number): string => E.rarete.couleurs[Math.min(rang, E.rarete.couleurs.length - 1)]!;

// Les tons d'une couche (pour les grains et les éclats).
function tons(eq: EquilibrageTatou, y: number): number[] {
  const t = apparence.couches[Math.min(coucheDe(eq, Math.max(0, y)).couche, apparence.couches.length - 1)]!;
  return [couleur(t.clair), couleur(t.moyen), couleur(t.sombre)];
}

// Une vibration courte (réglage commun du joystick, après un premier toucher, là où elle existe). Rien en continu.
function vibrer(ms: number): void {
  if (!reglages.joystick.vibration.actif || ms <= 0 || typeof navigator.vibrate !== "function") return;
  if (navigator.userActivation?.hasBeenActive !== true) return;
  try {
    navigator.vibrate(ms);
  } catch {
    // refusée dans le cadre d'un portail : tant pis
  }
}

// Les réserves et le temps des effets. Une seule par scène ; actualiser(delta) à chaque image.
export class Effets {
  readonly scene: Phaser.Scene;
  readonly l: LiensEffets;
  private particules: Particule[] = [];
  private vivantes = 0;
  private vols: Vol[] = [];
  private sacTextes: Array<{ id: string; n: number; t: number; ligne: number; objet: Phaser.GameObjects.Text | undefined }> = [];
  derriere = false; // la boutique est ouverte : les vols (pièces, minerais) passent derrière elle
  private textes: Phaser.GameObjects.Text[] = [];
  private fissures: Array<{ g: Phaser.GameObjects.Graphics; cle: string; age: number }> = [];
  private rayons: Phaser.GameObjects.Image;
  private texteCombo: Phaser.GameObjects.Text;
  private serie = { n: 0, dernier: -1e9 };
  private gel = 0; // ms réelles restantes d'arrêt sur image
  private lent = 0; // ms réelles restantes de ralenti
  private horloge = 0; // ms réelles depuis le début
  private roulement: Phaser.Tweens.Tween | undefined;

  constructor(scene: Phaser.Scene, liens: LiensEffets) {
    this.scene = scene;
    this.l = liens;
    fabriquerTextures(scene);
    const nouvelle = (monde: boolean): Particule => {
      const image = scene.add.image(0, 0, "fx-rond").setVisible(false);
      if (!monde) image.setScrollFactor(0).setDepth(30);
      return { image, monde, vie: 0, duree: 0, vx: 0, vy: 0, gravite: 0, vr: 0, sol: Infinity, rebond: 0, echelle: 1, echelleFin: 1, alpha: 1, fondu: "carre" };
    };
    for (let i = 0; i < E.reserveMonde; i++) this.particules.push(nouvelle(true));
    for (let i = 0; i < E.reserveEcran; i++) this.particules.push(nouvelle(false));
    for (let i = 0; i < E.vols; i++) {
      const image = scene.add.image(0, 0, "fx-rond").setScrollFactor(0).setDepth(30).setVisible(false);
      this.vols.push({ image, actif: false, attente: 0, phase: "saut", t: 0, x: 0, y: 0, vx: 0, vy: 0, vr: 0, sol: 0, rebonds: 0, taille: 1,
        depart: { x: 0, y: 0 }, cible: { x: 0, y: 0 }, trainee: undefined, depuisTrainee: 0, etoile: false, rayons: false, arrive: () => undefined });
    }
    for (let i = 0; i < E.textes; i++) {
      this.textes.push(scene.add.text(0, 0, "", styleTexte(E.minerai.texteTaille)).setScrollFactor(0).setDepth(31).setVisible(false)
        .setStroke(apparence.contour, 6));
    }
    for (let i = 0; i < E.fissuresGardees; i++) this.fissures.push({ g: scene.add.graphics().setDepth(1.25), cle: "", age: 0 });
    this.rayons = scene.add.image(0, 0, "fx-rayons").setScrollFactor(0).setDepth(29).setVisible(false)
      .setTint(couleur(E.pepite.rayonsCouleur));
    this.texteCombo = scene.add.text(0, 0, "", styleTexte(E.combo.taille, E.combo.couleur, "700")).setOrigin(0.5).setDepth(7)
      .setStroke(apparence.contour, 5).setVisible(false);
  }

  // ---- Le temps : arrêt sur image et ralenti (le monde seulement ; le temps du jeu suit echelle()) ----

  echelle(): number {
    return this.gel > 0 ? 0 : this.lent > 0 ? E.pepite.ralenti : 1;
  }

  private appliquerTemps(): void {
    const e = this.echelle();
    this.scene.tweens.timeScale = e;
    this.scene.time.timeScale = e;
  }

  // Tatou tombe : jamais d'arrêt sur image ni de ralenti pendant une chute.
  private enChute(): boolean {
    return this.scene.tweens.isTweening(this.l.tatou.conteneur) && !this.l.tatou.marche;
  }

  figer(ms: number): void {
    if (this.enChute()) return;
    this.gel = Math.max(this.gel, ms);
    this.appliquerTemps();
  }

  ralentir(ms: number): void {
    if (this.enChute()) return;
    this.lent = Math.max(this.lent, ms);
    this.appliquerTemps();
  }

  // À chaque image : le temps, les particules, les vols, le compteur de combo.
  actualiser(delta: number): void {
    this.horloge += delta;
    const avant = this.echelle();
    if (this.gel > 0) this.gel = Math.max(0, this.gel - delta);
    else this.lent = Math.max(0, this.lent - delta);
    if (this.echelle() !== avant) this.appliquerTemps();
    const monde = delta * this.echelle();
    for (const p of this.particules) if (p.image.visible) this.bouger(p, p.monde ? monde : delta);
    let rayons: Vol | undefined;
    for (const v of this.vols) {
      if (!v.actif) continue;
      this.voler(v, delta, monde);
      if (v.actif && v.rayons) rayons = v;
    }
    this.suivreRayons(rayons, delta);
    this.suivreCombo(delta);
  }

  private bouger(p: Particule, d: number): void {
    p.vie += d;
    if (p.vie >= p.duree) {
      p.image.setVisible(false);
      this.vivantes--;
      return;
    }
    const s = d / 1000;
    p.vy += p.gravite * s;
    let x = p.image.x + p.vx * s;
    let y = p.image.y + p.vy * s;
    if (y > p.sol && p.vy > 0) {
      y = p.sol;
      p.vy = -p.vy * p.rebond;
      p.vx *= 0.6;
      p.vr *= 0.5;
    }
    const k = p.vie / p.duree;
    const alpha = p.fondu === "carre" ? 1 - k * k : p.fondu === "lineaire" ? 1 - k : 1;
    p.image.setPosition(x, y).setAngle(p.image.angle + p.vr * s).setScale(p.echelle + (p.echelleFin - p.echelle) * k).setAlpha(p.alpha * alpha);
  }

  // Lance une particule de la réserve (rien si 80 sont déjà en vie).
  jet(monde: boolean, j: Jet): Particule | undefined {
    if (this.vivantes >= E.maxParticules) return undefined;
    const p = this.particules.find((q) => q.monde === monde && !q.image.visible);
    if (!p) return undefined;
    this.vivantes++;
    Object.assign(p, {
      vie: 0, duree: j.duree, vx: j.vx ?? 0, vy: j.vy ?? 0, gravite: j.gravite ?? 0, vr: j.vr ?? 0, sol: j.sol ?? Infinity,
      rebond: j.rebond ?? 0, echelle: j.echelle ?? 1, echelleFin: j.echelleFin ?? j.echelle ?? 1, alpha: j.alpha ?? 1, fondu: j.fondu ?? "carre",
    });
    p.image.setTexture(j.texture).setPosition(j.x, j.y).setAngle(j.angle ?? 0).setScale(p.echelle).setAlpha(p.alpha)
      .setTint(j.teinte ?? 0xffffff).setVisible(true);
    if (monde) p.image.setDepth(j.profondeur ?? 6);
    return p;
  }

  // ---- Les vols vers une icône ----

  vol(d: DemandeVol): void {
    const v = this.vols.find((w) => !w.actif) ?? this.vols[0]!;
    Object.assign(v, {
      actif: true, attente: d.attente, phase: "saut", t: 0, x: d.depart.x, y: d.depart.y, vx: d.vx, vy: d.vy,
      vr: hasard(-1, 1) * E.minerai.tourne, sol: d.depart.y + E.minerai.solPx, rebonds: d.rebonds, depart: { ...d.depart }, cible: d.cible,
      trainee: d.trainee, depuisTrainee: 0, etoile: d.etoile ?? false, rayons: d.rayons ?? false, arrive: d.arrive,
    });
    v.image.setTexture(d.texture).setAngle(0).setAlpha(1).setVisible(false);
    v.taille = d.taille / Math.max(1, v.image.width);
    v.image.setScale(v.taille).setPosition(v.x, v.y);
  }

  private voler(v: Vol, delta: number, monde: number): void {
    if (v.attente > 0) {
      v.attente -= delta;
      if (v.attente > 0) return;
    }
    v.image.setVisible(true).setDepth(this.derriere ? E.vente.profondeurBoutique : 30);
    const M = E.minerai;
    if (v.phase === "saut") {
      // Le saut est dans le monde : il se fige et ralentit avec lui.
      const s = monde / 1000;
      v.t += monde;
      const descendait = v.vy >= 0;
      v.vy += M.gravite * s;
      v.x += v.vx * s;
      v.y += v.vy * s;
      if (!descendait && v.vy >= 0 && v.etoile) this.scintiller(v.x, v.y, v.trainee);
      if (v.y > v.sol && v.vy > 0 && v.rebonds > 0) {
        v.y = v.sol;
        v.vy = -v.vy * M.rebond;
        v.vx *= 0.5;
        v.rebonds--;
      }
      v.image.setPosition(v.x, v.y).setAngle(v.image.angle + v.vr * s);
      if ((v.rebonds === 0 && v.vy >= 0 && v.t > 50) || v.t > M.sautMaxMs) {
        v.phase = "vers";
        v.t = 0;
        v.depart = { x: v.x, y: v.y };
      }
      return;
    }
    v.t += delta;
    const k = Math.min(1, v.t / M.volMs);
    const e = 1 - Math.cos((k * Math.PI) / 2);
    v.x = v.depart.x + (v.cible.x - v.depart.x) * e;
    v.y = v.depart.y + (v.cible.y - v.depart.y) * e - M.arc * Math.sin(Math.PI * k);
    v.image.setPosition(v.x, v.y).setScale(v.taille * (1 - (1 - M.tailleFin) * k)).setAngle(v.image.angle + v.vr * (delta / 1000));
    if (v.trainee !== undefined) {
      v.depuisTrainee += delta;
      if (v.depuisTrainee >= M.traineeMs) {
        v.depuisTrainee = 0;
        this.jet(false, { x: v.x, y: v.y, texture: "fx-rond", teinte: v.trainee, duree: M.traineeVie, echelle: M.traineeTaille, echelleFin: 0.1, alpha: 0.8, fondu: "lineaire" });
      }
    }
    if (k >= 1) {
      v.actif = false;
      v.image.setVisible(false);
      v.arrive();
    }
  }

  // Une étoile qui scintille à l'écran.
  scintiller(x: number, y: number, teinte = 0xffffff): void {
    const [a, b] = E.minerai.etoileTaille as [number, number];
    this.jet(false, { x, y, texture: "fx-etoile", teinte, duree: E.minerai.etoileMs, echelle: a, echelleFin: b, vr: 360, fondu: "carre" });
  }

  // Les rayons de la pépite tournent derrière elle tant qu'elle vole.
  private suivreRayons(v: Vol | undefined, delta: number): void {
    const P = E.pepite;
    if (!v) {
      this.rayons.setVisible(false);
      return;
    }
    const temps = this.horloge / 1000;
    this.rayons.setVisible(v.image.visible).setPosition(v.x, v.y).setAlpha(P.rayonsOpacite)
      .setScale(P.rayonsTaille * (0.9 + 0.1 * Math.sin(temps * 8))).setAngle(this.rayons.angle + P.rayonsTour * (delta / 1000));
  }

  // ---- Les textes qui montent (« +1 Cuivre », « Niveau 4 ! ») ----

  texte(x: number, y: number, contenu: string, teinte: string, taille: number, reprendre?: Phaser.GameObjects.Text): Phaser.GameObjects.Text {
    const objet = reprendre ?? this.textes.find((o) => !o.visible) ?? this.textes[0]!;
    this.scene.tweens.killTweensOf(objet);
    objet.setText(contenu).setFontSize(taille).setColor(teinte).setOrigin(0.5).setPosition(x, y).setAlpha(1).setScale(0.6).setVisible(true);
    this.scene.tweens.add({ targets: objet, scale: 1, duration: 160, ease: "Back.Out" });
    this.scene.tweens.add({
      targets: objet, y: y - 50, alpha: 0, delay: 400, duration: E.minerai.texteMs, onComplete: () => objet.setVisible(false),
    });
    return objet;
  }

  // « +N Cuivre » près du sac : le même minerai dans la même fenêtre s'additionne dans le même texte ;
  // un autre minerai prend la ligne du dessous (jamais deux textes l'un sur l'autre).
  texteSac(id: string, nom: string, teinte: string): void {
    const M = E.minerai;
    const maintenant = this.scene.time.now;
    this.sacTextes = this.sacTextes.filter((e) => maintenant - e.t < M.fenetreSacMs);
    let e = this.sacTextes.find((u) => u.id === id);
    if (!e) {
      const pris = new Set(this.sacTextes.map((u) => u.ligne));
      let ligne = 0;
      while (pris.has(ligne)) ligne++;
      e = { id, n: 0, t: maintenant, ligne, objet: undefined };
      this.sacTextes.push(e);
    }
    e.n++;
    e.t = maintenant;
    e.objet = this.texte(ICONE_SAC.x + 70, ICONE_SAC.y + 50 + e.ligne * M.ligneSacPx, `+${e.n} ${nom}`, teinte, M.texteTaille, e.objet);
  }

  // Une icône de l'écran gonfle un instant (le sac, le compteur de pièces).
  gonfler(objet: Phaser.GameObjects.Image, facteur: number): void {
    this.scene.tweens.killTweensOf(objet);
    objet.setScale(1.1);
    this.scene.tweens.add({ targets: objet, scale: 1.1 * facteur, duration: E.minerai.sacGonfleMs, yoyo: true });
  }

  // ---- Les fissures d'une case ----

  dessinerFissures(x: number, y: number, impact: Point, dx: number, dy: number, stade: number): void {
    const C = E.coup;
    const cle = `${x},${y}`;
    const place = this.fissures.find((f) => f.cle === cle) ?? this.fissures.reduce((a, b) => (a.age <= b.age ? a : b));
    place.cle = cle;
    place.age = this.horloge;
    const g = place.g.clear();
    const [clair, , sombre] = tons(this.l.eq, y);
    const tirer = suite((this.l.partie().graine ^ Math.imul(x + 31, 73856093) ^ Math.imul(y + 17, 19349663)) >>> 0);
    const cx = centreX(this.l.eq, x);
    const cy = centreY(y);
    const borne = (v: number, c: number): number => Math.min(c + T / 2 - 3, Math.max(c - T / 2 + 3, v));
    const base = Math.atan2(dy, dx);
    const chemins: Point[][] = [];
    for (let i = 0; i < C.rayons[C.rayons.length - 1]!; i++) {
      const angle = base + (tirer() - 0.5) * 2 * C.ecart;
      const longueur = T * C.longueurs[stade - 1]! * (0.6 + 0.4 * tirer());
      const points: Point[] = [impact];
      let a = angle;
      let p = impact;
      for (let s = 1; s <= 3; s++) {
        a += (tirer() - 0.5) * 0.7;
        p = { x: borne(p.x + Math.cos(a) * (longueur / 3), cx), y: borne(p.y + Math.sin(a) * (longueur / 3), cy) };
        points.push(p);
      }
      if (i < C.rayons[stade - 1]!) chemins.push(points);
    }
    for (const [largeur, teinte, opacite] of [[C.ombre, sombre, C.ombreOpacite], [C.trait, clair, 0.95]] as const) {
      g.lineStyle(largeur, teinte!, opacite);
      for (const points of chemins) g.strokePoints(points, false);
    }
  }

  effacerFissures(x: number, y: number): void {
    const f = this.fissures.find((q) => q.cle === `${x},${y}`);
    if (!f) return;
    f.g.clear();
    f.cle = "";
  }

  // ---- Le compteur de combo, près de Tatou ----

  compter(): number {
    const s = this.serie;
    s.n = this.horloge - s.dernier <= E.combo.ecartMs ? s.n + 1 : 1;
    s.dernier = this.horloge;
    return s.n;
  }

  montrerCombo(n: number): Point {
    const C = E.combo;
    const base = 1 + Math.min(n, C.chaud) * C.croissance;
    const o = this.texteCombo;
    this.scene.tweens.killTweensOf(o);
    o.setText(this.l.textes.t("combo.texte", { n })).setColor(n >= C.chaud ? C.couleurChaude : C.couleur).setAlpha(1).setVisible(true).setScale(base * C.pop);
    this.scene.tweens.add({ targets: o, scale: base, duration: C.popMs, ease: "Quad.Out" });
    this.suivreCombo(0);
    return { x: o.x, y: o.y };
  }

  private suivreCombo(delta: number): void {
    const o = this.texteCombo;
    if (!o.visible) return;
    const c = this.l.tatou.conteneur;
    o.setPosition(c.x + E.combo.decalageX, c.y + E.combo.decalageY);
    if (this.horloge - this.serie.dernier < E.combo.effaceMs) return;
    o.setAlpha(o.alpha - delta / E.combo.fonduMs);
    if (o.alpha <= 0) o.setVisible(false);
  }

  // ---- Le compteur de pièces qui roule jusqu'au nouveau total ----

  rouler(avant: number, apres: number): void {
    const ecran = this.l.ecran;
    const de = ecran.piecesAffichees ?? avant;
    this.roulement?.stop();
    this.roulement = this.scene.tweens.addCounter({
      from: de, to: apres, duration: E.vente.rouleMs, ease: "Quad.Out",
      onUpdate: (tw) => { ecran.piecesAffichees = tw.getValue() ?? apres; },
      onComplete: () => { ecran.piecesAffichees = undefined; },
      onStop: () => { ecran.piecesAffichees = undefined; },
    });
  }
}

// ---- Les effets, un par moment du jeu ----

// Des grains de terre aux tons de la couche, qui sautent puis retombent (la case qui s'ouvre, la dynamite, la dalle).
export function grains(fx: Effets, x: number, y: number, nombre: number): void {
  const C = E.coup;
  const couleurs = tons(fx.l.eq, y);
  for (let i = 0; i < nombre; i++) {
    fx.jet(true, {
      x: centreX(fx.l.eq, x), y: centreY(y), texture: "fx-rond", teinte: couleurs[1 + (i % 2)], duree: C.grainMs * 1.1,
      vx: hasard(-1, 1) * C.grainVitesse * 0.6, vy: -hasard(0.4, 1) * C.grainMonte * 1.4, gravite: C.gravite,
      echelle: hasard(C.grainTaille[0]!, C.grainTaille[1]!), fondu: "carre",
    });
  }
}

// Un coup de griffe : la case recule de 3 px dans le sens du coup, des fissures en étoile partent du point touché
// (3 stades selon la solidité retirée, tirées de la graine de la case), et 2 ou 3 grains giclent vers Tatou.
export function coupDeGriffe(fx: Effets, x: number, y: number, dx: number, dy: number, quandSon?: QuandSon): void {
  const C = E.coup;
  const { eq, partie, puits } = fx.l;
  puits.secouer(fx.scene, x, y, dx, dy);
  const etat = etatCase(partie(), eq, x, y);
  const part = etat.solidite > 0 ? etat.degats / etat.solidite : 0;
  const stade = C.stades.filter((s) => part >= s).length;
  const impact = { x: centreX(eq, x) - (dx * T) / 2, y: centreY(y) - (dy * T) / 2 };
  if (stade > 0) fx.dessinerFissures(x, y, impact, dx, dy, stade);
  const couleurs = tons(eq, y);
  const nombre = C.grainsMin + Math.floor(Math.random() * (C.grainsMax - C.grainsMin + 1));
  for (let i = 0; i < nombre; i++) {
    fx.jet(true, {
      x: impact.x, y: impact.y, texture: "fx-rond", teinte: couleurs[1 + (i % 2)], duree: C.grainMs,
      vx: -dx * C.grainVitesse * hasard(0.5, 1) + hasard(-1, 1) * C.grainVitesse * 0.4,
      vy: -dy * C.grainVitesse * hasard(0.5, 1) - C.grainMonte * hasard(0.6, 1), gravite: C.gravite,
      echelle: hasard(C.grainTaille[0]!, C.grainTaille[1]!), fondu: "carre",
    });
  }
  quandSon?.("coup");
}

// La case cède : arrêt sur image, flash blanc, la case gonfle puis éclate en 8 éclats qui rebondissent,
// un nuage de poussière, une onde, la caméra qui tressaute d'1 px, une vibration courte, et le combo qui monte.
export function casePete(fx: Effets, x: number, y: number, dx: number, dy: number, quandSon?: QuandSon): void {
  const C = E.casse;
  const eq = fx.l.eq;
  const cx = centreX(eq, x);
  const cy = centreY(y);
  const couleurs = tons(eq, y);
  fx.effacerFissures(x, y);
  fx.figer(C.figerMs);
  const texture = fx.l.puits.textureEn(x, y);
  const largeur = texture ? fx.scene.textures.getFrame(texture).width : T;
  if (texture) fx.jet(true, { x: cx, y: cy, texture, duree: C.gonfleMs, echelle: T / largeur, echelleFin: (C.gonfle * T) / largeur, fondu: "lineaire", profondeur: 3 });
  fx.jet(true, { x: cx, y: cy, texture: "fx-carre", duree: C.flashMs, echelle: T / 8, alpha: C.flashOpacite, fondu: "lineaire", profondeur: 3.1 });
  for (let i = 0; i < C.eclats; i++) {
    const a = (i / C.eclats) * Math.PI * 2 + hasard(-0.3, 0.3);
    const v = hasard(C.eclatVitesse[0]!, C.eclatVitesse[1]!);
    fx.jet(true, {
      x: cx + Math.cos(a) * T * 0.2, y: cy + Math.sin(a) * T * 0.2, texture: "fx-eclat", teinte: couleurs[i % 3], duree: C.eclatMs,
      vx: Math.cos(a) * v + dx * 60, vy: Math.sin(a) * v - C.eclatMonte, gravite: C.gravite, vr: hasard(-1, 1) * C.eclatTourne,
      angle: hasard(0, 360), sol: cy + T / 2, rebond: C.rebond, echelle: hasard(C.eclatTaille[0]!, C.eclatTaille[1]!), fondu: "carre",
    });
  }
  for (let i = 0; i < C.poussiere; i++) {
    fx.jet(true, {
      x: cx + hasard(-0.3, 0.3) * T, y: cy + T * 0.3, texture: "fx-rond", teinte: couleurs[0], duree: C.poussiereMs,
      vx: hasard(-60, 60), vy: hasard(-40, -10), echelle: C.poussiereTaille[0], echelleFin: C.poussiereTaille[1],
      alpha: C.poussiereOpacite, fondu: "lineaire", profondeur: 2.9,
    });
  }
  fx.jet(true, {
    x: cx, y: cy, texture: "fx-anneau", teinte: couleurs[0], duree: C.ondeMs, echelle: (T * C.ondeTaille[0]!) / 64,
    echelleFin: (T * C.ondeTaille[1]!) / 64, fondu: "lineaire", profondeur: 3.2,
  });
  const camera = fx.scene.cameras.main;
  camera.shake(C.secousseMs, C.secoussePx / (camera.width * camera.zoom));
  vibrer(C.vibrationMs);
  combo(fx, quandSon);
  quandSon?.("casse");
}

// Le minerai jaillit de sa case en arc, tourne, rebondit une fois, scintille, puis file vers le sac avec une traînée
// de la couleur de sa rareté ; le sac gonfle et « +1 Cuivre » s'écrit de cette couleur. Plus il est rare, plus l'éclat est grand.
export function mineraiJaillit(fx: Effets, id: string, x: number, y: number, retard: number, quandSon?: QuandSon): void {
  const M = E.minerai;
  const { eq, ecran, textes } = fx.l;
  const rang = rangDe(id);
  const teinte = couleur(couleurRang(rang));
  const cx = centreX(eq, x);
  const cy = centreY(y);
  for (let i = 0; i < M.eclatBase + rang * M.eclatParRang; i++) {
    const a = hasard(0, Math.PI * 2);
    fx.jet(true, {
      x: cx, y: cy, texture: "fx-etoile", teinte, duree: 420, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160 - 80,
      vr: 300, echelle: 0.6 + rang * 0.15, echelleFin: 0.1, fondu: "lineaire", profondeur: 6.5,
    });
  }
  const zoom = fx.scene.cameras.main.zoom;
  fx.vol({
    texture: `minerai-${id}`, depart: fx.l.versEcran(cx, cy), cible: ICONE_SAC, attente: retard,
    taille: TAILLE_MINERAI * zoom * (1 + rang * M.tailleParRang), vx: hasard(-1, 1) * M.sautLargeur,
    vy: hasard(M.sautVitesse[0]!, M.sautVitesse[1]!), rebonds: 1, trainee: teinte, etoile: true, rayons: id === eq.creusage.pepite.ressource,
    arrive: () => {
      fx.gonfler(ecran.iconeSac, M.sacGonfle);
      fx.texteSac(id, textes.t(`ressources.${id}`), couleurRang(rang));
      quandSon?.("sac");
    },
  });
  quandSon?.(`minerai:${id}`);
}

// La pépite géante : ralenti, rayons qui tournent derrière elle (dans son vol), pluie de confettis dorés, la caméra
// qui tremble, une vibration, Tatou content, et « PÉPITE GÉANTE ! » en grosses lettres dorées qui rebondissent.
export function pepiteGeante(fx: Effets, x: number, y: number, quandSon?: QuandSon): void {
  const P = E.pepite;
  const scene = fx.scene;
  fx.ralentir(P.ralentiMs);
  const centre = fx.l.versEcran(centreX(fx.l.eq, x), centreY(y));
  for (let i = 0; i < P.confettis; i++) {
    fx.jet(false, {
      x: centre.x + hasard(-0.5, 0.5) * P.confettisLargeur, y: hasard(-140, -10), texture: "fx-carre",
      teinte: couleur(P.confettisCouleurs[i % P.confettisCouleurs.length]!), duree: P.confettisMs, vx: hasard(-60, 60),
      vy: hasard(120, 260), gravite: 120, vr: hasard(-400, 400), angle: hasard(0, 360), echelle: hasard(1, 1.6), fondu: "carre",
    });
  }
  scene.cameras.main.shake(P.secousseMs, P.secousse);
  vibrer(P.vibrationMs);
  fx.l.tatou.montrer("content", P.contentMs);
  const lettres = [...fx.l.textes.t("effets.pepite")];
  const b = apparence.bois;
  const objets = lettres.map((c) => scene.add.text(0, P.texteY, c, styleTexte(P.texteTaille, b.or, "700")).setOrigin(0.5)
    .setStroke(b.ombreOr, 8).setShadow(0, 4, b.ombreTexte, 0, true, true).setScrollFactor(0).setDepth(32).setScale(0));
  const largeur = objets.reduce((s, o) => s + o.width * 0.92, 0);
  let gauche = L / 2 - largeur / 2;
  objets.forEach((o, i) => {
    o.setX(gauche + (o.width * 0.92) / 2);
    gauche += o.width * 0.92;
    scene.tweens.add({ targets: o, scale: 1, delay: i * P.texteEcartMs, duration: 220, ease: "Back.Out" });
    scene.tweens.add({ targets: o, y: P.texteY - P.texteSaut, delay: 220 + i * P.texteEcartMs, duration: 160, yoyo: true, repeat: 2, ease: "Quad.Out" });
    scene.tweens.add({ targets: o, alpha: 0, delay: P.texteMs, duration: 300, onComplete: () => o.destroy() });
  });
  quandSon?.("pepite");
}

// Les cases cassées à moins de 0,8 s d'écart font monter « ×3 », « ×4 »… près de Tatou (orange à ×10),
// un éclat d'étoiles à chaque palier de 5, et le compteur s'efface 1 s après le dernier coup. Purement visuel.
export function combo(fx: Effets, quandSon?: QuandSon): void {
  const n = fx.compter();
  if (n < 2) return;
  const place = fx.montrerCombo(n);
  if (n % E.combo.palier === 0) {
    for (let i = 0; i < E.combo.etoiles; i++) {
      const a = (i / E.combo.etoiles) * Math.PI * 2;
      fx.jet(true, {
        x: place.x, y: place.y, texture: "fx-etoile", teinte: couleur(E.combo.couleurChaude), duree: 450,
        vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, vr: 360, echelle: 0.8, echelleFin: 0.2, fondu: "lineaire", profondeur: 7.1,
      });
    }
  }
  quandSon?.(`combo:${n}`);
}

// La vente (ou le coffre) : des pièces jaillissent du comptoir et filent en file vers le compteur (12 au plus),
// qui pulse à chaque arrivée et roule jusqu'au nouveau total.
export function pluieDePieces(fx: Effets, depart: Point, avant: number, apres: number, quandSon?: QuandSon): void {
  const V = E.vente;
  const gain = apres - avant;
  if (gain <= 0) return;
  const nombre = Math.max(V.piecesMin, Math.min(V.piecesMax, Math.round(2 * Math.log2(gain + 1))));
  let premiere = true;
  for (let i = 0; i < nombre; i++) {
    fx.vol({
      texture: "icone-piece", depart: { x: depart.x + hasard(-0.5, 0.5) * V.largeur, y: depart.y }, cible: ICONE_PIECES,
      attente: i * V.ecartMs, taille: V.taille, vx: hasard(-1, 1) * 80, vy: hasard(V.sautVitesse[0]!, V.sautVitesse[1]!), rebonds: 0,
      arrive: () => {
        if (premiere) fx.rouler(avant, apres);
        premiere = false;
        fx.gonfler(fx.l.ecran.iconePieces, E.minerai.sacGonfle);
        quandSon?.("piece");
      },
    });
  }
}

// L'achat dans la boutique : la carte saute, un anneau doré s'ouvre, « Niveau 4 ! ».
export function effetAchat(fx: Effets, carte: Phaser.GameObjects.Container | undefined, niveau: number, quandSon?: QuandSon): void {
  if (!carte) return;
  const A = E.achat;
  const y = carte.y;
  fx.scene.tweens.add({ targets: carte, y: y - A.sautPx, duration: A.sautMs, yoyo: true, ease: "Quad.Out", onComplete: () => carte.setY(y) });
  fx.jet(false, {
    x: carte.x, y, texture: "fx-anneau", teinte: couleur(A.or), duree: A.anneauMs, echelle: A.anneauTaille[0], echelleFin: A.anneauTaille[1], fondu: "lineaire",
  });
  for (let i = 0; i < 3; i++) fx.scintiller(carte.x + hasard(-90, 90), y + hasard(-30, 30), couleur(A.or));
  fx.texte(carte.x, y + A.texteY, fx.l.textes.t("effets.niveau", { n: niveau }), A.or, A.texteTaille);
  quandSon?.("achat");
}

// La dynamite (en plus des secousses de la scène) : un flash orange, 20 éclats et un anneau de fumée.
export function explosionDynamite(fx: Effets, cases: Point[], quandSon?: QuandSon): void {
  if (cases.length === 0) return;
  const D = E.dynamite;
  const eq = fx.l.eq;
  const cx = cases.reduce((s, c) => s + centreX(eq, c.x), 0) / cases.length;
  const ligne = Math.round(cases.reduce((s, c) => s + c.y, 0) / cases.length);
  const cy = centreY(ligne);
  const couleurs = tons(eq, ligne);
  fx.jet(true, { x: cx, y: cy, texture: "fx-rond", teinte: couleur(D.flash), duree: D.flashMs, echelle: (T * D.flashTaille) / 16, alpha: 0.85, fondu: "lineaire", profondeur: 6.5 });
  for (let i = 0; i < D.eclats; i++) {
    const a = hasard(0, Math.PI * 2);
    const v = hasard(E.casse.eclatVitesse[0]!, E.casse.eclatVitesse[1]! * 1.6);
    fx.jet(true, {
      x: cx, y: cy, texture: "fx-eclat", teinte: couleurs[i % 3], duree: E.casse.eclatMs * 1.3, vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - E.casse.eclatMonte, gravite: E.casse.gravite, vr: hasard(-1, 1) * E.casse.eclatTourne, angle: hasard(0, 360),
      echelle: hasard(E.casse.eclatTaille[0]!, E.casse.eclatTaille[1]!), fondu: "carre",
    });
  }
  fx.jet(true, {
    x: cx, y: cy, texture: "fx-anneau", teinte: couleur(D.fumee), duree: D.fumeeMs, echelle: (T * D.fumeeTaille[0]!) / 64,
    echelleFin: (T * D.fumeeTaille[1]!) / 64, alpha: 0.75, fondu: "lineaire", profondeur: 6.4,
  });
  vibrer(D.vibrationMs);
  quandSon?.("dynamite");
}

// La dalle : des fissures courent sur toute la rangée (0,5 s), puis elle éclate ; ensuite() suit l'éclat.
export function brisureDalle(fx: Effets, rangee: number, ensuite: () => void, quandSon?: QuandSon): void {
  const D = E.dalle;
  const { eq } = fx.l;
  const n = eq.creusage.largeurPuits;
  const gauche = centreX(eq, 0) - T / 2;
  const cy = centreY(rangee);
  for (let x = 0; x < n; x++) fx.jet(true, { x: centreX(eq, x), y: cy, texture: enImage("dalle-fendue") ? "dalle-fendue" : "dalle", duree: D.fissuresMs, fondu: "aucun", profondeur: 1.4 });
  // Un trait qui court de gauche à droite en zigzag, et des branches qui en partent.
  const points: Point[] = [{ x: gauche, y: cy + hasard(-0.2, 0.2) * T }];
  for (let i = 1; i <= n * 2; i++) points.push({ x: gauche + (i * T) / 2, y: cy + hasard(-0.3, 0.3) * T });
  const branches = Array.from({ length: D.branches }, () => {
    const depart = points[1 + Math.floor(Math.random() * (points.length - 2))]!;
    return [depart, { x: depart.x + hasard(-0.4, 0.4) * T, y: cy + (Math.random() < 0.5 ? -0.45 : 0.45) * T }];
  });
  const g = fx.scene.add.graphics().setDepth(1.45);
  const teinte = couleur(D.couleur);
  fx.scene.tweens.addCounter({
    from: 0, to: 1, duration: D.fissuresMs, ease: "Quad.In",
    onUpdate: (tw) => {
      const k = tw.getValue() ?? 0;
      const bout = gauche + k * n * T;
      g.clear().lineStyle(D.trait, teinte, 1);
      g.strokePoints(points.filter((p) => p.x <= bout), false);
      for (const b of branches) if (b[0]!.x <= bout) g.strokePoints(b, false);
    },
    onComplete: () => {
      g.destroy();
      const couleurs = [couleur(apparence.dalle.clair), couleur(apparence.dalle.moyen), couleur(apparence.dalle.sombre)];
      for (let x = 0; x < n; x++) {
        for (let i = 0; i < D.eclatsParCase; i++) {
          const a = hasard(Math.PI, Math.PI * 2);
          const v = hasard(E.casse.eclatVitesse[0]!, E.casse.eclatVitesse[1]!);
          fx.jet(true, {
            x: centreX(eq, x), y: cy, texture: "fx-eclat", teinte: couleurs[i % 3], duree: E.casse.eclatMs * 1.4, vx: Math.cos(a) * v,
            vy: Math.sin(a) * v, gravite: E.casse.gravite, vr: hasard(-1, 1) * E.casse.eclatTourne, echelle: 2, fondu: "carre",
          });
        }
      }
      ensuite();
      quandSon?.("dalle");
    },
  });
}
