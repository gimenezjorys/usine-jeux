// Les dessins de Brosso en formes simples (les images arrivent en N8) : décor, plants et fruits, Grignotes, lanternes,
// Brosso le blaireau, chiffres qui s'envolent. Gros contour brun, couleurs vives, jamais réaliste.
import Phaser from "phaser";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };

export const hex = (h: string): number => parseInt(h.slice(1), 16);
const C = apparence.couleurs;
export const CONTOUR = hex(C.contour);
const T = apparence.terrain;

// Le décor fixe : collines, prairie, forêt à droite, grenier et étal à gauche (le ciel est un rectangle à part).
export function dessinerDecor(g: Phaser.GameObjects.Graphics, L: number, H: number): void {
  g.fillStyle(0x9fd88a).fillEllipse(L * 0.3, 300, L * 0.9, 220).fillEllipse(L * 0.8, 290, L * 0.8, 200);
  g.fillStyle(hex(C.herbe)).fillRect(0, 280, L, H - 280);
  g.fillStyle(hex(C.herbeSombre), 0.35);
  for (let x = 20; x < L; x += 64) g.fillTriangle(x, 300 + (x % 5) * 70, x + 8, 284 + (x % 5) * 70, x + 16, 300 + (x % 5) * 70);
  // la forêt, d'où viennent les Grignotes
  const foret = L - T.foretMarge + 40;
  for (let i = 0; i < 7; i++) {
    const x = foret + (i % 3) * 70 + (i > 3 ? 35 : 0);
    const y = 300 + i * 52;
    g.fillStyle(0x6b4a2b).fillRect(x - 8, y, 16, 50);
    g.fillStyle(0x2f7a45).fillTriangle(x - 46, y + 10, x, y - 90, x + 46, y + 10);
    g.lineStyle(4, CONTOUR).strokeTriangle(x - 46, y + 10, x, y - 90, x + 46, y + 10);
  }
  // le grenier : la grange rouge de Brosso
  const { x, y } = T.grenier;
  g.fillStyle(hex(C.toit)).fillRect(x - 80, y - 190, 160, 190).lineStyle(5, CONTOUR).strokeRect(x - 80, y - 190, 160, 190);
  g.fillStyle(0x8a2f3a).fillTriangle(x - 100, y - 186, x, y - 270, x + 100, y - 186);
  g.lineStyle(5, CONTOUR).strokeTriangle(x - 100, y - 186, x, y - 270, x + 100, y - 186);
  g.fillStyle(0xfff6e2).fillRect(x - 36, y - 90, 72, 90).lineStyle(4, CONTOUR).strokeRect(x - 36, y - 90, 72, 90);
  g.lineStyle(4, CONTOUR).lineBetween(x - 36, y - 90, x + 36, y).lineBetween(x + 36, y - 90, x - 36, y);
}

// Le chemin de la nuit, de la forêt au grenier, et ses emplacements de lanterne.
export function dessinerChemin(g: Phaser.GameObjects.Graphics, x0: number, x1: number, places: number[], sansChemin = false): void {
  g.clear();
  if (!sansChemin) g.fillStyle(hex(C.chemin)).fillRoundedRect(x0 - 20, T.sol - 22, x1 - x0 + 60, 44, 20);
  if (!sansChemin) g.lineStyle(4, CONTOUR, 0.5).strokeRoundedRect(x0 - 20, T.sol - 22, x1 - x0 + 60, 44, 20);
  for (const px of places) g.fillStyle(0x6b4a2b).fillCircle(px, apparence.interface.emplacement.y, 10);
}

export const PLACES_FRUITS = [[-28, -18], [22, -30], [4, 12]];

// Un plant et ses fruits mûrs (les fruits d'or brillent) ; sa forme dépend du champ.
export function dessinerPlant(g: Phaser.GameObjects.Graphics, champ: string, couleur: number, murs: number, ors: number, progres: number, images = false): void {
  g.clear();
  const r = T.plants.rayon;
  if (images) {
    // le plant et les fruits sont des images (scene.ts) : seul le bourgeon reste dessiné
  } else if (champ === "mais") {
    g.fillStyle(0x5fae3a).fillRoundedRect(-10, -r * 2, 20, r * 2, 8).lineStyle(4, CONTOUR).strokeRoundedRect(-10, -r * 2, 20, r * 2, 8);
    g.fillStyle(0x7cc46a).fillEllipse(-26, -r, 44, 16).fillEllipse(26, -r * 1.4, 44, 16);
  } else if (champ === "citrouilles" || champ === "vigne") {
    g.fillStyle(champ === "vigne" ? 0x8a5a2b : 0x4f8a3c).fillRect(-6, -r * 1.6, 12, r * 1.6);
    g.fillStyle(0x4fae4a).fillEllipse(0, -r * 0.9, r * 2.1, r * 1.3).lineStyle(4, CONTOUR).strokeEllipse(0, -r * 0.9, r * 2.1, r * 1.3);
  } else {
    g.fillStyle(0x8a5a2b).fillRect(-9, -r * 1.2, 18, r * 1.2).lineStyle(4, CONTOUR).strokeRect(-9, -r * 1.2, 18, r * 1.2);
    g.fillStyle(champ === "colline" ? 0x4a7fd0 : hex(C.feuillage)).fillCircle(0, -r * 1.5, r).lineStyle(4, CONTOUR).strokeCircle(0, -r * 1.5, r);
  }
  // la pousse du prochain fruit : un petit bourgeon qui grossit
  if (murs < PLACES_FRUITS.length && progres > 0) {
    const [bx, by] = PLACES_FRUITS[murs] ?? [0, 0];
    g.fillStyle(0xb8e89a).fillCircle(bx ?? 0, (by ?? 0) - r * 1.5, 4 + 8 * Math.min(1, progres));
  }
  for (let i = 0; i < murs && i < PLACES_FRUITS.length && !images; i++) {
    const [fx, fy] = PLACES_FRUITS[i] ?? [0, 0];
    const dore = i < ors;
    const y = (fy ?? 0) - r * 1.5;
    g.fillStyle(dore ? hex(C.or) : couleur).fillCircle(fx ?? 0, y, 16).lineStyle(4, CONTOUR).strokeCircle(fx ?? 0, y, 16);
    g.fillStyle(0xffffff, 0.6).fillCircle((fx ?? 0) - 5, y - 6, 5);
    if (dore) g.lineStyle(3, 0xffffff).lineBetween((fx ?? 0) + 14, y - 22, (fx ?? 0) + 14, y - 10).lineBetween((fx ?? 0) + 8, y - 16, (fx ?? 0) + 20, y - 16);
  }
}

// Une place vide (un plant à acheter) : un petit tas de terre.
export function dessinerPlaceVide(g: Phaser.GameObjects.Graphics): void {
  g.clear().fillStyle(0x8a5a2b, 0.6).fillEllipse(0, -6, 70, 20);
}

// Une Grignote : une boule d'ombre aux grands yeux (taille et couleur selon sa sorte).
export function dessinerGrignote(g: Phaser.GameObjects.Graphics, sorte: string): void {
  const s = (apparence.grignotes as Record<string, { couleur: string; taille: number }>)[sorte] ?? apparence.grignotes.grignote;
  const r = s.taille;
  const c = hex(s.couleur);
  g.clear();
  if (sorte === "voletteur") g.fillStyle(0xd8c8ff).fillEllipse(-r, -r * 0.4, r * 1.3, r * 0.7).fillEllipse(r, -r * 0.4, r * 1.3, r * 0.7);
  g.fillStyle(c).fillTriangle(-r * 0.8, -r * 0.5, -r * 0.5, -r * 1.3, -r * 0.1, -r * 0.8).fillTriangle(r * 0.8, -r * 0.5, r * 0.5, -r * 1.3, r * 0.1, -r * 0.8);
  g.fillStyle(c).fillCircle(0, 0, r).lineStyle(4, CONTOUR).strokeCircle(0, 0, r);
  if (sorte === "roiGrignote") {
    g.fillStyle(hex(C.or)).fillTriangle(-r * 0.6, -r * 0.8, -r * 0.3, -r * 1.4, 0, -r * 0.8).fillTriangle(0, -r * 0.8, r * 0.3, -r * 1.4, r * 0.6, -r * 0.8);
  }
  g.fillStyle(0xffffff).fillCircle(-r * 0.35, -r * 0.15, r * 0.3).fillCircle(r * 0.35, -r * 0.15, r * 0.3);
  g.fillStyle(0x1b1530).fillCircle(-r * 0.3, -r * 0.1, r * 0.15).fillCircle(r * 0.3, -r * 0.1, r * 0.15);
  g.fillStyle(0xffffff).fillTriangle(-r * 0.15, r * 0.35, 0, r * 0.55, r * 0.15, r * 0.35);
}

// Une lanterne sur son emplacement (le cercle de lumière est dessiné à part).
export function dessinerLanterne(g: Phaser.GameObjects.Graphics, sorte: string, eteinte: boolean): void {
  const c = hex((apparence.lanternes as Record<string, string>)[sorte] ?? C.or);
  const v = eteinte ? 0x555555 : c;
  g.clear();
  if (sorte === "tournesol") {
    g.fillStyle(0x4f8a3c).fillRect(-5, -70, 10, 70);
    g.fillStyle(v).fillCircle(0, -80, 26).fillStyle(0x6b4a2b).fillCircle(0, -80, 12).lineStyle(4, CONTOUR).strokeCircle(0, -80, 26);
  } else if (sorte === "champignon") {
    g.fillStyle(0xfff6e2).fillRect(-10, -36, 20, 36).lineStyle(4, CONTOUR).strokeRect(-10, -36, 20, 36);
    g.fillStyle(v).fillEllipse(0, -40, 64, 36).lineStyle(4, CONTOUR).strokeEllipse(0, -40, 64, 36);
  } else if (sorte === "feu") {
    g.fillStyle(0x6b4a2b).fillRect(-30, -12, 60, 12);
    g.fillStyle(v).fillTriangle(-22, -10, 0, -64, 22, -10).fillStyle(hex(C.or)).fillTriangle(-10, -10, 0, -38, 10, -10);
  } else {
    if (sorte === "lanterne") g.fillStyle(0x6b4a2b).fillRect(-4, -60, 8, 60);
    const y = sorte === "lanterne" ? -76 : -26;
    g.fillStyle(v, 0.9).fillRoundedRect(-18, y - 20, 36, 44, 10).lineStyle(4, CONTOUR).strokeRoundedRect(-18, y - 20, 36, 44, 10);
    g.fillStyle(0x6b4a2b).fillRect(-14, y - 28, 28, 8);
  }
}

// Brosso le blaireau : corps gris, tête rayée de blanc, petit chapeau de paille.
export function dessinerBrosso(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0x7a7f8a).fillEllipse(0, 0, 90, 70).lineStyle(4, CONTOUR).strokeEllipse(0, 0, 90, 70);
  g.fillStyle(0x3b3b45).fillCircle(0, -52, 34).lineStyle(4, CONTOUR).strokeCircle(0, -52, 34);
  g.fillStyle(0xffffff).fillEllipse(0, -56, 18, 58);
  g.fillStyle(0xffffff).fillCircle(-14, -54, 7).fillCircle(14, -54, 7).fillStyle(0x1b1530).fillCircle(-14, -53, 4).fillCircle(14, -53, 4);
  g.fillStyle(0x1b1530).fillCircle(0, -30, 6);
  g.fillStyle(0xf2d36b).fillEllipse(0, -84, 86, 16).fillRoundedRect(-24, -104, 48, 22, 8).lineStyle(3, CONTOUR).strokeEllipse(0, -84, 86, 16);
}

// Un chiffre qui s'envole puis s'efface.
export function flottant(scene: Phaser.Scene, x: number, y: number, texte: string, teinte = "#ffffff", taille = 34): void {
  const t = scene.add.text(x, y, texte, { fontFamily: reglages.police, fontSize: `${taille}px`, color: teinte, fontStyle: "bold" })
    .setOrigin(0.5).setStroke("#2b1d12", 7).setDepth(70);
  scene.tweens.add({ targets: t, y: y - 70, alpha: 0, duration: 1100, ease: "Cubic.easeOut", onComplete: () => t.destroy() });
}

// Un petit rond qui vole d'un point à un autre (un fruit vers le panier, une luciole vers son compteur, une pièce).
export function voler(scene: Phaser.Scene, de: { x: number; y: number }, vers: { x: number; y: number }, couleur: number, rayon = 14, delai = 0): void {
  const rond = scene.add.circle(de.x, de.y, rayon, couleur).setStrokeStyle(3, CONTOUR).setDepth(65);
  scene.tweens.add({
    targets: rond, x: vers.x, y: vers.y, scale: 0.6, duration: 650, delay: delai, ease: "Cubic.easeIn", onComplete: () => rond.destroy(),
  });
}
