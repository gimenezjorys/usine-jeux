// Le dessin de Zou en formes simples (les images arrivent en J8) : l'abeille, les plantes, la terre, l'étal,
// et les petits effets (chiffres qui s'envolent, pluie de pièces, poussière quand on plante).
import Phaser from "phaser";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import type { EtatPlante } from "../coeur/index.ts";

export const couleur = (hex: string): number => parseInt(hex.slice(1), 16);
const CONTOUR = couleur(apparence.contour);

export function couleurPlante(id: string): number {
  return couleur((apparence.plantes as Record<string, string>)[id] ?? "#ffffff");
}

// Zou en image (planche 1, 8 poses) si elle est chargée, sinon en formes simples. Elle regarde à gauche, comme le dessin.
export function dessinerZou(scene: Phaser.Scene): Phaser.GameObjects.Container {
  if (!scene.textures.exists("zou-0")) return zouDessinee(scene);
  const image = scene.add.image(0, 0, "zou-0").setFlipX(true);
  image.setScale(apparence.images.zouHauteur / image.height);
  const dedans = scene.add.container(0, -10, [image]);
  const zou = scene.add.container(0, 0, [dedans]).setDepth(28).setScrollFactor(0).setData("image", image);
  scene.tweens.add({ targets: dedans, y: -18, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  scene.tweens.add({ targets: image, angle: 3, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  return zou;
}

// Une pose de Zou pour un moment (planter, récolter…), puis retour au vol ; rien si Zou est en formes simples.
export function poserZou(scene: Phaser.Scene, zou: Phaser.GameObjects.Container, moment: string): void {
  const n = (apparence.images.poses as Record<string, number>)[moment];
  const image = zou.getData("image") as Phaser.GameObjects.Image | undefined;
  if (n === undefined || !image || !scene.textures.exists(`zou-${n}`)) return;
  image.setTexture(`zou-${n}`);
  scene.time.delayedCall(apparence.images.posesMs, () => image.setTexture("zou-0"));
}

// Zou en formes simples : une abeille ronde, rayée, deux ailes qui battent, un chapeau de paille.
function zouDessinee(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const Z = apparence.zou;
  const aile = (x: number): Phaser.GameObjects.Ellipse =>
    scene.add.ellipse(x, -26, 30, 40, couleur(Z.aile), 0.8).setStrokeStyle(2, CONTOUR);
  const ailes = [aile(-12), aile(12)];
  const corps = scene.add.graphics()
    .fillStyle(couleur(Z.corps)).fillEllipse(0, 0, 64, 50).lineStyle(3, CONTOUR).strokeEllipse(0, 0, 64, 50)
    .fillStyle(couleur(Z.rayure)).fillRect(-8, -22, 8, 44).fillRect(10, -20, 7, 40)
    .fillStyle(0x222222).fillCircle(-20, -4, 5).fillStyle(0xffffff).fillCircle(-21, -6, 2)
    .fillStyle(couleur(Z.chapeau)).fillEllipse(-8, -24, 46, 12).fillRoundedRect(-20, -40, 24, 18, 6)
    .lineStyle(2, CONTOUR).strokeEllipse(-8, -24, 46, 12)
    .fillStyle(CONTOUR).fillTriangle(30, 2, 40, 0, 30, -4);
  const dedans = scene.add.container(0, 0, [...ailes, corps]);
  const zou = scene.add.container(0, 0, [dedans]).setDepth(28).setScrollFactor(0);
  scene.tweens.add({ targets: ailes, scaleY: 0.45, duration: 70, yoyo: true, repeat: -1 });
  scene.tweens.add({ targets: dedans, y: -7, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  return zou;
}

// La terre d'une parcelle, centrée en (x, y).
export function dessinerSol(g: Phaser.GameObjects.Graphics, x: number, y: number, sol: string): void {
  const t = apparence.jardin.taille;
  g.fillStyle(0x000000, 0.18).fillRoundedRect(x - t / 2, y - t / 2 + 6, t, t, 18);
  g.fillStyle(couleur(sol)).fillRoundedRect(x - t / 2, y - t / 2, t, t, 18);
  g.lineStyle(3, 0x000000, 0.12);
  for (const dy of [-28, 0, 28]) g.lineBetween(x - t / 2 + 16, y + dy, x + t / 2 - 16, y + dy);
}

// La plante, dessinée autour de (0, 0) : graine (une butte), pousse (une tige qui grandit), mûre (le fruit).
// mutations : la plante mûre mutée brille (halo de sa couleur, fruit doré ou arc-en-ciel) ; « géante » se voit à la taille.
export function dessinerPlante(g: Phaser.GameObjects.Graphics, etat: EtatPlante, id: string, progres: number, mutations: string[] = []): void {
  g.clear();
  if (etat === "vide" || etat === "fanee") return;
  if (etat === "graine") {
    g.fillStyle(0x5b3a20).fillEllipse(0, 18, 50, 18).fillStyle(0xe8d49a).fillEllipse(0, 12, 12, 8);
    return;
  }
  const hauteur = etat === "mure" ? 44 : 14 + 30 * progres;
  const tige = couleur(apparence.tige);
  g.lineStyle(6, tige).lineBetween(0, 26, 0, 26 - hauteur);
  g.fillStyle(tige).fillEllipse(-12, 20 - hauteur / 2, 22, 10).fillEllipse(12, 14 - hauteur / 2, 22, 10);
  if (etat !== "mure") return;
  dessinerHalo(g, mutations, 0, -14, 40);
  const c = couleurFruit(id, mutations);
  g.fillStyle(c).lineStyle(3, CONTOUR);
  if (id === "carotte") {
    g.fillTriangle(-16, -12, 16, -12, 0, 30).strokeTriangle(-16, -12, 16, -12, 0, 30);
  } else if (id === "fleurEtoile") {
    const points = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 === 0 ? 28 : 12;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      return new Phaser.Math.Vector2(Math.cos(a) * r, -14 + Math.sin(a) * r);
    });
    g.fillPoints(points, true).strokePoints(points, true);
  } else {
    const grand = id === "courge" || id === "cactusDragon" ? 32 : 24;
    g.fillCircle(0, -14, grand).strokeCircle(0, -14, grand);
    g.fillStyle(0xffffff, 0.45).fillCircle(-grand / 3, -14 - grand / 3, grand / 4);
  }
}

// Les couleurs d'une mutation (la meilleure couleur gagne : la dernière de la liste de l'équilibrage).
const M = apparence.mutations as Record<string, { halo?: string; fruit?: string; taille?: number }>;
const ARC = [0xff4d4d, 0xffa53b, 0xffe14d, 0x5fd35f, 0x4da6ff, 0x9b6bff];

function couleurFruit(id: string, mutations: string[]): number {
  const arc = M.arcEnCiel?.halo;
  if (mutations.includes("arcEnCiel") && arc) return couleur(arc);
  const dore = M.doree?.fruit;
  if (mutations.includes("doree") && dore) return couleur(dore);
  return couleurPlante(id);
}

// La taille d'une plante (géante : plus grande).
export function tailleMutation(mutations: string[]): number {
  return mutations.includes("geante") ? M.geante?.taille ?? 1 : 1;
}

// Un halo derrière une plante ou une récolte mutée, autour de (x, y).
export function dessinerHalo(g: Phaser.GameObjects.Graphics, mutations: string[], x: number, y: number, rayon: number): void {
  const couleurs = mutations.map((m) => M[m]?.halo).filter((h): h is string => h !== undefined);
  if (mutations.includes("arcEnCiel")) {
    ARC.forEach((c, i) => g.lineStyle(4, c, 0.9).strokeCircle(x, y, rayon - i * 4));
    return;
  }
  couleurs.forEach((h, i) => {
    g.fillStyle(couleur(h), 0.28).fillCircle(x, y, rayon + 6 - i * 6);
    g.lineStyle(4, couleur(h), 0.95).strokeCircle(x, y, rayon - i * 6);
  });
  if (mutations.includes("electrique")) {
    g.lineStyle(4, couleur(M.electrique?.halo ?? "#fff04a"));
    for (const s of [-1, 1]) g.lineBetween(x + s * rayon, y - 10, x + s * (rayon - 10), y).lineBetween(x + s * (rayon - 10), y, x + s * rayon, y + 10);
  }
}

// Des étincelles qui jaillissent autour de (x, y), en coordonnées d'écran.
export function etincelles(scene: Phaser.Scene, x: number, y: number, nombre: number, teinte = 0xffe066): void {
  for (let i = 0; i < nombre; i++) {
    const angle = (i / nombre) * Math.PI * 2;
    const point = scene.add.star(x, y, 4, 4, 10, teinte).setScrollFactor(0).setDepth(46);
    scene.tweens.add({
      targets: point, x: x + Math.cos(angle) * 90, y: y + Math.sin(angle) * 70, alpha: 0, angle: 180, scale: 0.4,
      duration: 650, ease: "Quad.easeOut", onComplete: () => point.destroy(),
    });
  }
}

// L'étal à droite des jardins. Sans images : un comptoir sous une toile rayée.
// Avec les images : le panier de légumes (planche 7) posé dans le pré, là où Zou vend.
export function dessinerEtal(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const E = apparence.etal;
  if (scene.textures.exists("objet-panier")) {
    const ombre = scene.add.ellipse(0, 46, 130, 26, 0x000000, 0.22);
    const panier = scene.add.image(0, 0, "objet-panier");
    panier.setScale(apparence.images.panierEtal / Math.max(panier.width, panier.height));
    return scene.add.container(E.x, E.y, [ombre, panier]).setSize(170, 170).setScrollFactor(0).setDepth(20);
  }
  const g = scene.add.graphics()
    .fillStyle(couleur(E.bois)).fillRect(-62, -70, 10, 130).fillRect(52, -70, 10, 130)
    .fillRoundedRect(-74, 0, 148, 60, 8).lineStyle(3, CONTOUR).strokeRoundedRect(-74, 0, 148, 60, 8);
  for (let i = 0; i < 6; i++) {
    g.fillStyle(couleur(i % 2 === 0 ? E.toile : E.toile2)).fillRect(-80 + i * 27, -96, 27, 34);
  }
  g.lineStyle(3, CONTOUR).strokeRect(-80, -96, 162, 34);
  for (const [x, c] of [[-40, "tomate"], [-10, "carotte"], [22, "fraise"], [48, "pomme"]] as const) {
    g.fillStyle(couleurPlante(c)).fillCircle(x, -4, 12);
  }
  return scene.add.container(E.x, E.y, [g]).setSize(170, 170).setScrollFactor(0).setDepth(20);
}

const styleEffet = (taille: number, teinte: string): Phaser.Types.GameObjects.Text.TextStyle =>
  ({ fontFamily: reglages.police, fontSize: `${taille}px`, color: teinte, fontStyle: "bold" });

// Un chiffre qui s'envole (« +5 », « +1 Tomate »), en coordonnées d'écran.
export function flottant(scene: Phaser.Scene, x: number, y: number, texte: string, teinte = "#fff6c2"): void {
  const t = scene.add.text(x, y, texte, styleEffet(apparence.tailles.flottant, teinte)).setOrigin(0.5)
    .setStroke(apparence.contour, 7).setScrollFactor(0).setDepth(45);
  scene.tweens.add({ targets: t, y: y - 70, alpha: 0, duration: 1000, ease: "Cubic.easeOut", onComplete: () => t.destroy() });
}

// Une pluie de pièces de l'étal vers le compteur (coordonnées d'écran).
export function pluiePieces(scene: Phaser.Scene, de: { x: number; y: number }, vers: { x: number; y: number }, nombre: number): void {
  for (let i = 0; i < nombre; i++) {
    const x = de.x + Phaser.Math.Between(-50, 50);
    const y = de.y - Phaser.Math.Between(0, 60);
    // la pièce peinte du jeu (planche 7), un rond doré si elle manque
    const piece = scene.textures.exists("objet-piece")
      ? scene.add.image(x, y, "objet-piece").setScrollFactor(0).setDepth(44)
      : scene.add.circle(x, y, 11, couleur(apparence.couleurs.piece)).setStrokeStyle(3, CONTOUR).setScrollFactor(0).setDepth(44);
    if (piece instanceof Phaser.GameObjects.Image) piece.setScale(apparence.images.pieceVolante / Math.max(piece.width, piece.height));
    const fin = piece.scale * 0.6;
    scene.tweens.add({
      targets: piece, y: piece.y - 60, duration: 220, delay: i * 45, ease: "Quad.easeOut",
      onComplete: () => scene.tweens.add({ targets: piece, x: vers.x, y: vers.y, scale: fin, duration: 480, ease: "Quad.easeIn", onComplete: () => piece.destroy() }),
    });
  }
}

// Une petite poussière quand on plante (coordonnées du monde).
export function poussiere(scene: Phaser.Scene, x: number, y: number): void {
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const grain = scene.add.circle(x, y + 20, Phaser.Math.Between(5, 9), 0xc9a26b, 0.9).setDepth(15);
    scene.tweens.add({
      targets: grain, x: x + Math.cos(angle) * 46, y: y + 20 + Math.sin(angle) * 22 - 14, alpha: 0, scale: 0.4,
      duration: 480, ease: "Quad.easeOut", onComplete: () => grain.destroy(),
    });
  }
}
