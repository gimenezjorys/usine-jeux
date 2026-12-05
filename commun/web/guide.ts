// Le tutoriel guidé, pour tous les jeux (comme celui du Jeu du Royaume, sans personnage) : une étape à la fois,
// sa phrase dans une boîte avec « Étape n/total », un halo qui pulse autour de ce qu'il faut toucher, une flèche qui
// rebondit dessus, et le reste de l'écran un peu assombri. L'ombre ne bloque rien : le joueur peut toujours tout faire.
// Une étape se termine d'elle-même quand le jeu signale son geste (signal), ou par « Suite » pour une étape de parole.
// Un geste fait en avance saute son étape. Une étape d'action montre « Suite » au bout de secoursMs : personne ne reste
// coincé. « Passer » (touché deux fois) finit le tutoriel. Il reprend à la même étape après fermeture du jeu, et se
// rejoue (rejouer) depuis les réglages : alors rien ne se saute et chaque étape a « Suite ».
// Mode obligatoire (par défaut) : tant qu'une étape est à l'écran, seuls le trou du halo et la boîte répondent au doigt
// (guide-blocage.ts) ; une étape « libre » laisse tout l'écran. Une étape cachée (quand, cacher) ne bloque rien.
// Mode d'emploi :
//   const guide = creerGuide(scene, portail, { cle: "usine.zou.guide", textes: {...}, etapes: [
//     { id: "planter", texte: t("guide.planter"), evenement: "planter", cible: () => rectDe(parcelle) },
//     { id: "bravo", texte: t("guide.bravo") },  // sans evenement : une étape de parole, avec « Suite »
//   ] });
//   guide.signal("planter");     // le joueur a planté
//   guide.cacher("titre", true); // caché tant qu'une raison au moins le demande (écran titre, pub…)
//   guide.rejouer();             // depuis le bouton « Revoir le tutoriel »
import Phaser from "phaser";
import type { Portail } from "../portails/portail.ts";
import { brancherBlocage } from "./guide-blocage.ts";
import { coteBoite, ecrireEtat, etapeAMontrer, lireEtat, placerFleche, remplir, signaler, type EtatGuide, type Rect } from "./guide-calcul.ts";
import reglages from "./reglages.json" with { type: "json" };

export type { Rect } from "./guide-calcul.ts";

export interface EtapeGuide {
  id: string;
  texte: string; // déjà traduit
  evenement?: string; // le geste qui termine l'étape (guide.signal) ; sans : une étape de parole, avec « Suite »
  cible?: () => Rect | undefined; // ce qu'il faut toucher, en coordonnées de l'écran (1280 x 720), relu à chaque image
  quand?: () => boolean; // l'étape attend, cachée, que ce soit vrai (assez de pièces, une plante mûre…)
  dejaFait?: () => boolean; // vrai : l'étape se saute (le joueur l'a déjà fait autrement)
  ombre?: boolean; // assombrir autour de la cible (vrai par défaut quand il y a une cible)
  boite?: "haut" | "bas"; // où mettre la boîte (sinon : du côté opposé à la cible)
  libre?: boolean; // le joueur peut toucher tout l'écran pendant cette étape (sinon : seulement la cible)
}

export interface TextesGuide {
  suite: string; // « Suite »
  passer: string; // « Passer »
  confirmer: string; // « Vraiment ? »
  compteur: string; // « Étape {n}/{total} »
}

export interface OptionsGuide {
  cle: string;
  etapes: EtapeGuide[];
  textes: TextesGuide;
  obligatoire?: boolean; // faux : rien n'est jamais bloqué (vrai par défaut)
  dejaFini?: boolean; // une partie d'avant le guide : il ne s'impose pas (il se rejoue depuis les réglages)
  profondeur?: number;
  secoursMs?: number; // une étape d'action montre « Suite » au bout de ce temps (20 s par défaut)
  surEtape?: (id: string) => void; // une étape commence (un son, une caméra qui glisse…)
  surFin?: () => void;
  couleurs?: { papier?: number; encre?: number; contour?: number; halo?: number; bouton?: number };
}

export interface Guide {
  signal(evenement: string): void;
  cacher(raison: string, oui: boolean): void;
  rejouer(): void;
  actif(): boolean; // une étape est à l'écran
  rejoue(): boolean; // le tutoriel est rejoué (alors chaque étape a « Suite » : une étape à `quand` ne doit pas bloquer)
  fini(): boolean;
  etapeEnCours(): string | undefined; // l'id de l'étape en cours (même cachée)
}

const L = reglages.largeur;
const H = reglages.hauteur;
const BOITE = { largeur: 840, hauteur: 150, marge: 14, police: 26, policeMin: 18 };

export function creerGuide(scene: Phaser.Scene, portail: Portail, options: OptionsGuide): Guide {
  const c = { papier: 0xfffbe8, encre: 0x3b2a1a, contour: 0x6b4a2b, halo: 0xffd23f, bouton: 0x4caf50, ...options.couleurs };
  const etat: EtatGuide = lireEtat(portail.lire(options.cle), options.dejaFini === true);
  const raisons = new Set<string>();
  const vues = creerVues(scene, c, options.profondeur ?? 90);
  let debutEtape = scene.time.now;
  let montree = -1; // l'étape dont la boîte est prête
  let confirme = false;
  let permises: Rect[] | undefined; // les zones qui répondent au doigt (undefined : tout l'écran)

  const sauver = (): void => portail.ecrire(options.cle, ecrireEtat(etat));
  const courante = (): EtapeGuide | undefined => (etat.fini ? undefined : options.etapes[etat.etape]);

  const finir = (): void => {
    etat.fini = true;
    etat.rejoue = false;
    sauver();
    vues.tout.forEach((o) => o.setVisible(false));
    options.surFin?.();
  };
  const avancer = (): void => {
    etat.etape += 1;
    caler();
    sauver();
  };
  // Saute les étapes déjà faites ; plus rien : le tutoriel est fini.
  const caler = (): void => {
    etat.etape = etapeAMontrer(etat, options.etapes);
    if (etat.etape >= options.etapes.length && !etat.fini) finir();
  };

  (vues.suite.getData("etiquette") as Phaser.GameObjects.Text).setText(options.textes.suite);
  vues.suite.on("pointerup", () => avancer());
  vues.passer.on("pointerup", () => {
    if (!confirme) {
      confirme = true;
      vues.passer.setText(options.textes.confirmer);
      scene.time.delayedCall(3000, () => { confirme = false; vues.passer.setText(options.textes.passer); });
      return;
    }
    finir();
  });

  const preparer = (etape: EtapeGuide): void => {
    montree = etat.etape;
    debutEtape = scene.time.now;
    confirme = false;
    vues.passer.setText(options.textes.passer);
    ajusterTexte(vues.texte, etape.texte);
    vues.compteur.setText(remplir(options.textes.compteur, { n: etat.etape + 1, total: options.etapes.length }));
    scene.tweens.add({ targets: vues.boite, scale: { from: 0.85, to: 1 }, duration: 220, ease: "Back.easeOut" });
    options.surEtape?.(etape.id);
  };

  const dessiner = (temps: number): void => {
    const etape = courante();
    const visible = etape !== undefined && raisons.size === 0 && (etape.quand?.() ?? true);
    vues.tout.forEach((o) => o.setVisible(visible));
    permises = undefined;
    if (!visible || etape === undefined) return;
    if (montree !== etat.etape) preparer(etape);
    const cible = etape.cible?.();
    const suite = etape.evenement === undefined || etat.rejoue || temps - debutEtape > (options.secoursMs ?? 20000);
    vues.suite.setVisible(suite);
    placerBoite(vues, coteBoite(cible, H, etape.boite));
    dessinerCible(vues, c, cible, etape.ombre ?? true, temps);
    if (options.obligatoire !== false && etape.libre !== true) permises = zonesPermises(vues, cible);
  };

  const chaqueImage = (temps: number): void => dessiner(temps);
  scene.events.on(Phaser.Scenes.Events.UPDATE, chaqueImage);
  const debrancher = brancherBlocage(scene.game.canvas, () => permises);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, chaqueImage);
    debrancher();
  });
  caler();

  return {
    signal: (evenement) => {
      const valide = signaler(etat, evenement, options.etapes);
      if (valide) avancer();
      else sauver();
    },
    cacher: (raison, oui) => { if (oui) raisons.add(raison); else raisons.delete(raison); },
    rejouer: () => {
      etat.etape = 0;
      etat.fini = false;
      etat.rejoue = true;
      montree = -1;
      sauver();
    },
    actif: () => vues.boite.visible,
    rejoue: () => etat.rejoue,
    fini: () => etat.fini,
    etapeEnCours: () => courante()?.id,
  };
}

// ---- Les objets à l'écran : tous fixes (scrollFactor 0), au-dessus du jeu ----

interface Vues {
  ombre: Phaser.GameObjects.Graphics;
  halo: Phaser.GameObjects.Graphics;
  fleche: Phaser.GameObjects.Graphics;
  boite: Phaser.GameObjects.Container;
  texte: Phaser.GameObjects.Text;
  compteur: Phaser.GameObjects.Text;
  suite: Phaser.GameObjects.Container;
  passer: Phaser.GameObjects.Text;
  tout: Array<Phaser.GameObjects.Graphics | Phaser.GameObjects.Container>;
}

type Couleurs = { papier: number; encre: number; contour: number; halo: number; bouton: number };

function creerVues(scene: Phaser.Scene, c: Couleurs, profondeur: number): Vues {
  const fixe = (d: number): Phaser.GameObjects.Graphics => scene.add.graphics().setScrollFactor(0).setDepth(profondeur + d);
  const ombre = fixe(0);
  const halo = fixe(1);
  const fleche = fixe(2);
  const { largeur: lb, hauteur: hb } = BOITE;
  const fond = scene.add.graphics()
    .fillStyle(0x000000, 0.28).fillRoundedRect(-lb / 2, -hb / 2 + 6, lb, hb, 22)
    .fillStyle(c.papier).fillRoundedRect(-lb / 2, -hb / 2, lb, hb, 22)
    .lineStyle(5, c.contour).strokeRoundedRect(-lb / 2, -hb / 2, lb, hb, 22);
  const encre = `#${c.encre.toString(16).padStart(6, "0")}`;
  const style = { fontFamily: reglages.police, color: encre, fontStyle: "bold" };
  const texte = scene.add.text(-lb / 2 + 28, 14, "", { ...style, fontSize: `${BOITE.police}px`, wordWrap: { width: lb - 210 } }).setOrigin(0, 0.5);
  const compteur = scene.add.text(-lb / 2 + 28, -hb / 2 + 8, "", { ...style, fontSize: "17px", color: "#8a6a45" });
  const passer = scene.add.text(lb / 2 - 22, -hb / 2 + 8, "", { ...style, fontSize: "17px", color: "#8a6a45" }).setOrigin(1, 0)
    .setPadding(10, 6, 4, 10).setInteractive({ useHandCursor: true });
  const suite = creerSuite(scene, c, lb / 2 - 92, 16);
  const boite = scene.add.container(L / 2, H - hb / 2 - BOITE.marge, [fond, texte, compteur, passer, suite]).setSize(lb, hb).setInteractive();
  boite.setScrollFactor(0, 0, true).setDepth(profondeur + 3);
  return { ombre, halo, fleche, boite, texte, compteur, suite, passer, tout: [ombre, halo, fleche, boite] };
}

function creerSuite(scene: Phaser.Scene, c: Couleurs, x: number, y: number): Phaser.GameObjects.Container {
  const fond = scene.add.graphics()
    .fillStyle(0x2e6b31).fillRoundedRect(-66, -26 + 5, 132, 52, 16)
    .fillStyle(c.bouton).fillRoundedRect(-66, -26, 132, 52, 16)
    .lineStyle(4, c.contour).strokeRoundedRect(-66, -26, 132, 52, 16);
  const etiquette = scene.add.text(0, 0, "", { fontFamily: reglages.police, fontSize: "24px", color: "#ffffff", fontStyle: "bold", stroke: "#1f3d20", strokeThickness: 4 }).setOrigin(0.5);
  const bouton = scene.add.container(x, y, [fond, etiquette]).setSize(132, 52).setInteractive({ useHandCursor: true });
  bouton.on("pointerdown", () => bouton.setScale(0.94));
  bouton.on("pointerout", () => bouton.setScale(1));
  bouton.on("pointerup", () => bouton.setScale(1));
  bouton.setData("etiquette", etiquette);
  return bouton;
}

// La phrase dans la boîte, sous le compteur : la police rapetisse tant qu'elle déborde.
function ajusterTexte(texte: Phaser.GameObjects.Text, phrase: string): void {
  let taille = BOITE.police;
  texte.setFontSize(taille).setText(insecable(phrase));
  while (texte.height > BOITE.hauteur - 44 && taille > BOITE.policeMin) {
    taille -= 2;
    texte.setFontSize(taille);
  }
}

// Ce qui répond au doigt en mode obligatoire : la boîte, et la cible avec la même marge que le trou de l'ombre.
function zonesPermises(vues: Vues, cible: Rect | undefined): Rect[] {
  const boite = { x: L / 2 - BOITE.largeur / 2, y: vues.boite.y - BOITE.hauteur / 2, largeur: BOITE.largeur, hauteur: BOITE.hauteur };
  if (cible === undefined) return [boite];
  const m = 10;
  return [boite, { x: cible.x - m, y: cible.y - m, largeur: cible.largeur + 2 * m, hauteur: cible.hauteur + 2 * m }];
}

// Les espaces de la ponctuation française ne se coupent pas en fin de ligne (« plantée !» reste sur une ligne).
function insecable(phrase: string): string {
  let texte = phrase;
  for (const signe of ["!", "?", ":", ";", "»"]) texte = texte.split(` ${signe}`).join(`\u00a0${signe}`);
  return texte.split("« ").join("«\u00a0");
}

function placerBoite(vues: Vues, cote: "haut" | "bas"): void {
  vues.boite.y = cote === "haut" ? BOITE.hauteur / 2 + BOITE.marge : H - BOITE.hauteur / 2 - BOITE.marge;
}

// L'ombre autour de la cible (quatre bandes : le trou reste net), le halo qui pulse, la flèche qui rebondit.
function dessinerCible(vues: Vues, c: Couleurs, cible: Rect | undefined, avecOmbre: boolean, temps: number): void {
  vues.ombre.clear();
  vues.halo.clear();
  vues.fleche.clear();
  if (cible === undefined) return;
  const m = 10; // le trou déborde un peu de la cible
  const r = { x: cible.x - m, y: cible.y - m, largeur: cible.largeur + 2 * m, hauteur: cible.hauteur + 2 * m };
  if (avecOmbre) {
    vues.ombre.fillStyle(0x000000, 0.45)
      .fillRect(0, 0, L, Math.max(0, r.y))
      .fillRect(0, r.y + r.hauteur, L, Math.max(0, H - r.y - r.hauteur))
      .fillRect(0, r.y, Math.max(0, r.x), r.hauteur)
      .fillRect(r.x + r.largeur, r.y, Math.max(0, L - r.x - r.largeur), r.hauteur);
  }
  const pouls = (Math.sin(temps / 180) + 1) / 2;
  const e = 4 + pouls * 6;
  vues.halo.lineStyle(10, c.halo, 0.25 + pouls * 0.25).strokeRoundedRect(r.x - e, r.y - e, r.largeur + 2 * e, r.hauteur + 2 * e, 18);
  vues.halo.lineStyle(5, c.halo, 1).strokeRoundedRect(r.x, r.y, r.largeur, r.hauteur, 14);
  const f = placerFleche(r, 26);
  const saut = Math.sin(temps / 140) * 10;
  dessinerFleche(vues.fleche, c, f.x, f.y + (f.versLeBas ? -saut : saut), f.versLeBas);
}

// Une grosse flèche jaune bordée de brun, la pointe sur (x, y).
function dessinerFleche(g: Phaser.GameObjects.Graphics, c: Couleurs, x: number, y: number, versLeBas: boolean): void {
  const s = versLeBas ? -1 : 1; // le corps part vers le haut (s = -1) ou vers le bas
  const points = [
    { x, y }, { x: x - 30, y: y + s * 32 }, { x: x - 12, y: y + s * 32 }, { x: x - 12, y: y + s * 70 },
    { x: x + 12, y: y + s * 70 }, { x: x + 12, y: y + s * 32 }, { x: x + 30, y: y + s * 32 },
  ].map((p) => new Phaser.Math.Vector2(p.x, p.y));
  g.fillStyle(c.halo).fillPoints(points, true).lineStyle(5, c.contour).strokePoints(points, true);
}

// Le rectangle d'un objet fixe à l'écran (interface, scrollFactor 0), pour une cible.
export function rectDe(objet: { getBounds(): Phaser.Geom.Rectangle } | undefined): Rect | undefined {
  if (objet === undefined) return undefined;
  const b = objet.getBounds();
  return { x: b.x, y: b.y, largeur: b.width, hauteur: b.height };
}

// Le rectangle d'une zone du monde, vue par une caméra (défilement et zoom compris), pour une cible.
export function rectMonde(camera: Phaser.Cameras.Scene2D.Camera, zone: Rect): Rect {
  const v = camera.worldView;
  return {
    x: camera.x + (zone.x - v.x) * camera.zoom,
    y: camera.y + (zone.y - v.y) * camera.zoom,
    largeur: zone.largeur * camera.zoom,
    hauteur: zone.hauteur * camera.zoom,
  };
}
