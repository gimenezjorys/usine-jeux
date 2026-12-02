// Tout ce qui se dessine en formes simples : le puits en coupe, Tatou, la surface et le marchand, les éclats.
// Les couleurs et les tailles sont dans apparence.json.
import Phaser from "phaser";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import { etatCase } from "../coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";

export const T = apparence.case;
export const couleur = (hex: string): number => parseInt(hex.slice(1), 16);

// Le puits est centré : une marge de chaque côté pour l'écran du jeu.
export function marge(eq: EquilibrageTatou): number {
  return (reglages.largeur - eq.creusage.largeurPuits * T) / 2;
}
export const centreX = (eq: EquilibrageTatou, x: number): number => marge(eq) + x * T + T / 2;
export const centreY = (y: number): number => y * T + T / 2;

// Redessine seulement les rangées visibles (le puits n'a pas de fond).
export function dessinerPuits(g: Phaser.GameObjects.Graphics, p: Partie, eq: EquilibrageTatou, haut: number): void {
  g.clear();
  const m = marge(eq);
  const largeur = eq.creusage.largeurPuits;
  const premiere = Math.max(0, Math.floor(haut / T) - 1);
  const derniere = Math.ceil((haut + reglages.hauteur) / T) + 1;
  for (let y = premiere; y <= derniere; y++) {
    const dessus = y * T;
    const teintes = apparence.couches[etatCase(p, eq, -1, y).couche];
    g.fillStyle(couleur(teintes.mur)).fillRect(0, dessus, m, T).fillRect(m + largeur * T, dessus, m, T);
    for (let x = 0; x < largeur; x++) {
      const gauche = m + x * T;
      const c = etatCase(p, eq, x, y);
      const t = apparence.couches[c.couche];
      if (c.type === "vide") {
        g.fillStyle(couleur(t.tunnel)).fillRect(gauche, dessus, T, T);
      } else if (c.type === "dalle") {
        g.fillStyle(couleur(apparence.dalle.pierre)).fillRect(gauche, dessus, T, T);
        g.lineStyle(3, couleur(apparence.dalle.joint)).strokeRect(gauche + 2, dessus + 2, T - 4, T - 4);
        g.lineBetween(gauche + 8, dessus + T / 2, gauche + T - 8, dessus + T / 2);
      } else {
        g.fillStyle(couleur(t.terre)).fillRect(gauche, dessus, T, T);
        g.fillStyle(couleur(t.mur), 0.6);
        const graine = (x * 7 + y * 13) % 5;
        g.fillRect(gauche + 8 + graine * 7, dessus + 10 + graine * 5, 8, 6).fillRect(gauche + 40 - graine * 4, dessus + 38, 10, 7);
        if (y === 0) g.fillStyle(couleur(apparence.herbe)).fillRect(gauche, dessus, T, 8);
        if (c.degats > 0) fissures(g, gauche, dessus, c.degats / c.solidite);
      }
    }
  }
}

function fissures(g: Phaser.GameObjects.Graphics, gauche: number, haut: number, part: number): void {
  g.lineStyle(3, 0x000000, 0.7);
  g.lineBetween(gauche + T / 2, haut + T / 2, gauche + 12, haut + 14);
  if (part > 0.34) g.lineBetween(gauche + T / 2, haut + T / 2, gauche + T - 10, haut + 20);
  if (part > 0.67) g.lineBetween(gauche + T / 2, haut + T / 2, gauche + T / 2 + 4, haut + T - 8);
}

// Le ciel, l'herbe des deux côtés du puits et l'échoppe du marchand (sans aucun texte).
export function dessinerSurface(scene: Phaser.Scene, eq: EquilibrageTatou): void {
  const g = scene.add.graphics().setDepth(0);
  const m = marge(eq);
  g.fillStyle(couleur(apparence.ciel)).fillRect(0, -2000, reglages.largeur, 2000);
  g.fillStyle(0xfff3a0).fillCircle(180, -560, 50);
  g.fillStyle(couleur(apparence.herbe)).fillRect(0, -8, m, 8).fillRect(reglages.largeur - m, -8, m, 8);
  const c = apparence.marchand;
  const x = centreX(eq, eq.creusage.largeurPuits - 2);
  g.fillStyle(couleur(c.bois)).fillRect(x - 70, -150, 10, 150).fillRect(x + 60, -150, 10, 150);
  for (let i = 0; i < 7; i++) {
    g.fillStyle(couleur(i % 2 ? c.rayure : c.toile)).fillRect(x - 80 + i * 23, -170, 23, 34);
  }
  g.fillStyle(couleur(c.comptoir)).fillRect(x - 76, -60, 152, 60);
  g.fillStyle(couleur(apparence.or)).fillCircle(x - 30, -68, 9).fillCircle(x - 10, -70, 7).fillCircle(x + 20, -68, 9);
}

// Tatou : carapace orange à bandes, casque jaune et lampe, grandes griffes. Regarde à droite.
export function creerTatou(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const c = apparence.tatou;
  const g = scene.add.graphics();
  g.fillStyle(couleur(c.pattes)).fillEllipse(-12, 24, 14, 10).fillEllipse(12, 24, 14, 10);
  g.fillStyle(couleur(c.carapace)).fillEllipse(-2, 6, 50, 40);
  g.fillStyle(couleur(c.bandes));
  for (const dx of [-14, -3, 8]) g.fillRoundedRect(dx - 2, -12, 5, 34, 2);
  g.fillStyle(couleur(c.tete)).fillEllipse(22, 10, 22, 18);
  g.fillStyle(couleur(c.oeil)).fillCircle(26, 7, 2.5).fillCircle(33, 12, 2);
  g.fillStyle(couleur(c.casque)).fillEllipse(-2, -14, 40, 20).fillRect(-22, -12, 44, 5);
  g.fillStyle(couleur(c.lampe)).fillCircle(16, -16, 5);
  g.fillStyle(couleur(c.lampe), 0.22).fillTriangle(18, -16, 70, -40, 70, 8);
  g.lineStyle(3, couleur(c.griffes));
  for (const dx of [16, 22, 28]) g.lineBetween(dx, 22, dx + 5, 30);
  return scene.add.container(0, 0, [g]).setDepth(5);
}

// Morceaux de terre qui volent quand une case casse.
export function eclats(scene: Phaser.Scene, x: number, y: number, teinte: number, nombre: number): void {
  for (let i = 0; i < nombre; i++) {
    const angle = (Math.PI * 2 * i) / nombre;
    const morceau = scene.add.rectangle(x, y, 10, 10, teinte).setDepth(6);
    scene.tweens.add({
      targets: morceau, x: x + Math.cos(angle) * 50, y: y + Math.sin(angle) * 50 + 20, alpha: 0, angle: 180,
      duration: 450, onComplete: () => morceau.destroy(),
    });
  }
}

export function texteFlottant(scene: Phaser.Scene, x: number, y: number, texte: string, taille: number): void {
  const objet = scene.add
    .text(x, y, texte, { fontFamily: reglages.police, fontSize: `${taille}px`, color: apparence.or, fontStyle: "bold", stroke: "#000000", strokeThickness: 5 })
    .setOrigin(0.5)
    .setDepth(7);
  scene.tweens.add({ targets: objet, y: y - 80, alpha: 0, duration: 1200, onComplete: () => objet.destroy() });
}
