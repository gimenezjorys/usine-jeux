// Les formes provisoires de Marlo (les images ChatGPT arrivent en P8) : décor de chaque eau, Marlo sur son ponton,
// l'aquarium, les poissons de profil avec leur variante. Des blocs arrondis, couleurs vives, gros contour sombre.
import Phaser from "phaser";
import apparence from "./apparence.json" with { type: "json" };

export const CONTOUR = 0x2b1d12;

export function couleur(hex: string): number {
  return parseInt(hex.slice(1), 16);
}

// Une couleur stable par poisson (tirée de son nom), pour les formes provisoires.
export function couleurPoisson(id: string): number {
  const fixe = (apparence.poissons as Record<string, string>)[id];
  if (fixe) return couleur(fixe);
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return Phaser.Display.Color.HSVToRGB((h % 360) / 360, 0.6, 0.95).color;
}

export function couleurRarete(rarete: string): number {
  return couleur((apparence.raretes as Record<string, string>)[rarete] ?? "#9aa5b1");
}

// Un poisson de profil, tête à droite, centré sur (x, y), long de `l`.
export function dessinerPoisson(g: Phaser.GameObjects.Graphics, x: number, y: number, l: number, id: string, variantes: string[] = []): void {
  let teinte = couleurPoisson(id);
  if (variantes.includes("dore")) teinte = 0xffcf33;
  if (variantes.includes("fantome")) teinte = 0xdff3ff;
  const h = l * 0.48;
  const alpha = variantes.includes("fantome") ? 0.7 : 1;
  g.lineStyle(Math.max(2, l / 22), CONTOUR, alpha);
  // la queue
  g.fillStyle(Phaser.Display.Color.IntegerToColor(teinte).darken(15).color, alpha);
  g.fillTriangle(x - l * 0.36, y, x - l * 0.62, y - h * 0.55, x - l * 0.62, y + h * 0.55);
  g.strokeTriangle(x - l * 0.36, y, x - l * 0.62, y - h * 0.55, x - l * 0.62, y + h * 0.55);
  // le corps
  g.fillStyle(teinte, alpha).fillEllipse(x, y, l * 0.8, h);
  g.strokeEllipse(x, y, l * 0.8, h);
  if (variantes.includes("arcEnCiel")) {
    const bandes = [0xff5a5a, 0xffa53b, 0xffe14d, 0x5fd35f, 0x4fa8ff, 0xa66bff];
    bandes.forEach((b, i) => g.fillStyle(b, 0.75).fillRect(x - l * 0.28 + i * l * 0.09, y - h * 0.32, l * 0.08, h * 0.64));
  }
  // le ventre, l'œil
  g.fillStyle(0xffffff, 0.35 * alpha).fillEllipse(x + l * 0.02, y + h * 0.16, l * 0.5, h * 0.3);
  g.fillStyle(0xffffff, alpha).fillCircle(x + l * 0.24, y - h * 0.1, Math.max(2, l * 0.06));
  g.fillStyle(CONTOUR, alpha).fillCircle(x + l * 0.26, y - h * 0.1, Math.max(1, l * 0.03));
  if (variantes.includes("dore")) g.lineStyle(3, 0xfff6c0, 0.9).strokeEllipse(x, y, l * 0.9, h * 1.15);
}

// Le ciel, l'eau et le décor de l'eau regardée (redessinés quand on change d'eau).
export function dessinerDecor(g: Phaser.GameObjects.Graphics, eau: string, L: number, H: number): void {
  const d = (apparence.eaux as Record<string, { ciel: string; eau: string; fond: string; decor: string }>)[eau] ?? apparence.eaux.etang;
  const niveau = apparence.niveauEau;
  g.clear();
  g.fillStyle(couleur(d.ciel)).fillRect(0, 0, L, niveau);
  // collines ou sommets au loin
  g.fillStyle(couleur(d.decor));
  if (eau === "lac") {
    for (let i = 0; 380 + i * 160 < L; i++) {
      const x = 380 + i * 160;
      g.fillTriangle(x, niveau, x + 90, niveau - 150 - (i % 2) * 40, x + 180, niveau);
      g.fillStyle(0xffffff).fillTriangle(x + 62, niveau - 104 - (i % 2) * 28, x + 90, niveau - 150 - (i % 2) * 40, x + 118, niveau - 104 - (i % 2) * 28);
      g.fillStyle(couleur(d.decor));
    }
  } else if (eau !== "abysses") {
    for (let i = 0; 270 + i * 210 < L; i++) g.fillEllipse(420 + i * 210, niveau, 300, 120 + (i % 2) * 40);
  }
  g.fillStyle(couleur(d.eau)).fillRect(0, niveau, L, H - niveau);
  g.fillStyle(couleur(d.fond)).fillRect(0, H - 60, L, 60);
  g.lineStyle(4, 0xffffff, 0.35);
  for (let i = 0; i < 9; i++) g.lineBetween(380 + i * 100, niveau + 24 + (i % 3) * 30, 430 + i * 100, niveau + 24 + (i % 3) * 30);
  // un détail par eau : nénuphars, galets, coraux, lueurs
  if (eau === "etang") for (let i = 0; i < 4; i++) g.fillStyle(0x3fae4f).fillEllipse(520 + i * 170, niveau + 12, 70, 18);
  if (eau === "riviere") for (let i = 0; i < 6; i++) g.fillStyle(0x9a9a9a).fillEllipse(420 + i * 120, H - 60, 70, 34);
  if (eau === "recif") for (let i = 0; i < 6; i++) g.fillStyle(i % 2 ? 0xff7a8a : 0xffa94d).fillRoundedRect(420 + i * 110, H - 120, 26, 70, 12);
  if (eau === "abysses") for (let i = 0; i < 10; i++) g.fillStyle(0x7ff3ff, 0.6).fillCircle(400 + i * 80, H - 90 - (i % 3) * 40, 5);
}

// Le ponton en formes simples (les fonds en images ont le leur).
export function dessinerPonton(g: Phaser.GameObjects.Graphics): void {
  const m = apparence.marlo;
  const n = apparence.niveauEau;
  g.fillStyle(0x8a5a33).fillRect(0, n - 22, m.x + 70, 26).lineStyle(4, CONTOUR).strokeRect(0, n - 22, m.x + 70, 26);
  for (let x = 30; x < m.x + 70; x += 70) g.fillStyle(0x6b4423).fillRect(x, n + 4, 16, 70);
}

// Le ponton et Marlo (loutre brune en ciré jaune) assise au bout, canne en main. Rend la pointe de la canne.
export function dessinerMarlo(scene: Phaser.Scene): { conteneur: Phaser.GameObjects.Container; pointe: { x: number; y: number } } {
  const m = apparence.marlo;
  const g = scene.add.graphics();
  dessinerPonton(g);
  // le corps (brun), le ventre crème, le ciré jaune
  g.fillStyle(0x7a4a26).fillRoundedRect(m.x - 34, m.y - 50, 68, 70, 22).strokeRoundedRect(m.x - 34, m.y - 50, 68, 70, 22);
  g.fillStyle(0xffd23f).fillRoundedRect(m.x - 38, m.y - 30, 76, 54, 14).strokeRoundedRect(m.x - 38, m.y - 30, 76, 54, 14);
  g.fillStyle(0xf3e2c0).fillRoundedRect(m.x - 14, m.y - 20, 28, 30, 10);
  // la tête et le chapeau de pluie
  g.fillStyle(0x7a4a26).fillRoundedRect(m.x - 30, m.y - 102, 60, 54, 20).strokeRoundedRect(m.x - 30, m.y - 102, 60, 54, 20);
  g.fillStyle(0xf3e2c0).fillRoundedRect(m.x - 2, m.y - 78, 34, 24, 10);
  g.fillStyle(CONTOUR).fillCircle(m.x + 26, m.y - 72, 5).fillCircle(m.x + 8, m.y - 84, 5);
  g.fillStyle(0xffd23f).fillRoundedRect(m.x - 44, m.y - 112, 88, 16, 8).strokeRoundedRect(m.x - 44, m.y - 112, 88, 16, 8);
  g.fillRoundedRect(m.x - 26, m.y - 136, 52, 30, 12).strokeRoundedRect(m.x - 26, m.y - 136, 52, 30, 12);
  // la canne
  g.lineStyle(8, 0x8a5a33).lineBetween(m.x + 20, m.y - 10, m.pointeX, m.pointeY);
  g.lineStyle(3, CONTOUR).lineBetween(m.x + 20, m.y - 10, m.pointeX, m.pointeY);
  return { conteneur: scene.add.container(0, 0, [g]), pointe: { x: m.pointeX, y: m.pointeY } };
}

// L'aquarium au bord de l'eau : le verre et le sable ; les poissons nagent dedans (scene.ts).
export function dessinerAquarium(g: Phaser.GameObjects.Graphics): void {
  const a = apparence.aquarium;
  g.fillStyle(0x6b4423).fillRect(a.x - 8, a.y + a.h, a.l + 16, 18).lineStyle(4, CONTOUR).strokeRect(a.x - 8, a.y + a.h, a.l + 16, 18);
  g.fillStyle(0x8fe3ff, 0.75).fillRoundedRect(a.x, a.y, a.l, a.h, 10);
  g.fillStyle(0xf3d9a0).fillRect(a.x + 4, a.y + a.h - 16, a.l - 8, 14);
  g.lineStyle(5, CONTOUR).strokeRoundedRect(a.x, a.y, a.l, a.h, 10);
  g.lineStyle(4, 0xffffff, 0.6).lineBetween(a.x + 12, a.y + 12, a.x + 12, a.y + 40);
}

// L'étal à droite, où Marlo vend son seau.
export function dessinerEtal(g: Phaser.GameObjects.Graphics): void {
  const e = apparence.etal;
  g.fillStyle(0x8a5a33).fillRect(e.x - 50, e.y - 10, 100, 60).lineStyle(4, CONTOUR).strokeRect(e.x - 50, e.y - 10, 100, 60);
  for (let i = 0; i < 5; i++) g.fillStyle(i % 2 ? 0xffffff : 0xe8505b).fillRect(e.x - 60 + i * 24, e.y - 46, 24, 30);
  g.lineStyle(4, CONTOUR).strokeRect(e.x - 60, e.y - 46, 120, 30);
}

// Des pièces qui volent d'un point au compteur.
export function pluiePieces(scene: Phaser.Scene, de: { x: number; y: number }, vers: { x: number; y: number }, n: number): void {
  for (let i = 0; i < n; i++) {
    const x = de.x + Phaser.Math.Between(-30, 30);
    const y = de.y + Phaser.Math.Between(-20, 20);
    const piece = scene.textures.exists("piece") ? scene.add.image(x, y, "piece").setScale(0.5).setDepth(60)
      : scene.add.circle(x, y, 11, 0xffc83d).setStrokeStyle(3, CONTOUR).setDepth(60);
    scene.tweens.add({ targets: piece, x: vers.x, y: vers.y, delay: i * 45, duration: 520, ease: "Cubic.easeIn", onComplete: () => piece.destroy() });
  }
}

// Un texte qui s'envole et disparaît.
export function flottant(scene: Phaser.Scene, x: number, y: number, texte: string, teinte = "#ffffff", taille = 34): void {
  const t = scene.add.text(x, y, texte, { fontFamily: "system-ui, sans-serif", fontSize: `${taille}px`, color: teinte, fontStyle: "bold" })
    .setOrigin(0.5).setStroke("#2b1d12", 7).setDepth(70);
  scene.tweens.add({ targets: t, y: y - 70, alpha: 0, duration: 1100, ease: "Cubic.easeOut", onComplete: () => t.destroy() });
}
