// La barre des compteurs en haut de l'écran : des pastilles arrondies, chacune une icône ronde et un texte.
// Copiée de la barre de Tatou (qui garde la sienne) pour servir à tous les jeux.
// Mode d'emploi :
//   const barre = creerBarreCompteurs(scene, [
//     { id: "pieces", x: 16, largeur: 230, couleur: 0xffc83d },
//     { id: "panier", x: 262, largeur: 190, couleur: 0xc98b4a, dessiner: (g, x, y) => … },  // une icône à soi
//   ]);
//   barre.ecrire("pieces", "120");   barre.place("pieces") → { x, y } de l'icône (pour y faire voler des pièces)
//   barre.sauter("pieces")           // un petit saut quand le compteur monte
// Tout est fixé à l'écran, au-dessus du jeu.
import Phaser from "phaser";
import reglages from "./reglages.json" with { type: "json" };

export interface Compteur {
  id: string;
  x: number; // le bord gauche de la pastille
  largeur: number;
  couleur: number; // la couleur de l'icône
  dessiner?: (g: Phaser.GameObjects.Graphics, x: number, y: number) => void; // remplace le rond de couleur
  taille?: number; // taille du texte (30 par défaut)
}

export interface BarreCompteurs {
  ecrire(id: string, texte: string): void;
  place(id: string): { x: number; y: number };
  sauter(id: string): void;
}

export function creerBarreCompteurs(scene: Phaser.Scene, compteurs: Compteur[], y = 46, hauteur = 64): BarreCompteurs {
  const fond = scene.add.graphics().setScrollFactor(0).setDepth(30);
  const textes: Record<string, Phaser.GameObjects.Text> = {};
  const places: Record<string, { x: number; y: number }> = {};
  for (const c of compteurs) {
    fond.fillStyle(0x000000, 0.25).fillRoundedRect(c.x, y - hauteur / 2 + 4, c.largeur, hauteur, hauteur / 2);
    fond.fillStyle(0xfff6e2, 0.95).fillRoundedRect(c.x, y - hauteur / 2, c.largeur, hauteur, hauteur / 2);
    const ix = c.x + hauteur / 2;
    if (c.dessiner) c.dessiner(fond, ix, y);
    else fond.fillStyle(c.couleur).fillCircle(ix, y, hauteur / 2 - 10).lineStyle(3, 0x6b4a2b).strokeCircle(ix, y, hauteur / 2 - 10);
    places[c.id] = { x: ix, y };
    textes[c.id] = scene.add.text(ix + hauteur / 2 - 2, y, "", {
      fontFamily: reglages.police, fontSize: `${c.taille ?? 30}px`, color: "#3b2a1a", fontStyle: "bold",
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(31);
  }
  return {
    ecrire: (id, texte) => {
      const t = textes[id];
      if (t && t.text !== texte) t.setText(texte);
    },
    place: (id) => places[id] ?? { x: 0, y },
    sauter: (id) => {
      const t = textes[id];
      if (!t) return;
      scene.tweens.killTweensOf(t);
      t.setScale(1);
      scene.tweens.add({ targets: t, scale: 1.18, duration: 90, yoyo: true });
    },
  };
}
