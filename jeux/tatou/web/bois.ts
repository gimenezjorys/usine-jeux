// L'interface bois et cuivre de Tatou (planche de style) : panneaux, boutons-planches, boutons ronds (son, plein écran).
// Les boutons ont la même forme que ceux du socle (commun/web/bouton.ts) : déclenchés quand le doigt se lève.
import Phaser from "phaser";
import type { Bouton } from "../../../commun/web/bouton.ts";
import apparence from "./apparence.json" with { type: "json" };

const B = apparence.bois;
export const couleur = (hex: string): number => parseInt(hex.slice(1), 16);
const CONTOUR = couleur(apparence.contour);

// Un style de texte dans la police du jeu. graisse : "500" ou "600".
export function styleTexte(taille: number, teinte: string = B.texte, graisse = "600"): Phaser.Types.GameObjects.Text.TextStyle {
  return { fontFamily: apparence.police, fontSize: `${taille}px`, color: teinte, fontStyle: graisse };
}

// Un texte clair sur le bois, avec une petite ombre portée (pas de contour noir).
export function texteBois(scene: Phaser.Scene, x: number, y: number, texte: string, taille: number, teinte: string = B.texte): Phaser.GameObjects.Text {
  return scene.add.text(x, y, texte, styleTexte(taille, teinte)).setShadow(0, 2, B.ombreTexte, 0, false, true);
}

// Une planche de bois pleine, avec ses veines, son filet de cuivre et ses rivets.
export function dessinerPlanche(g: Phaser.GameObjects.Graphics, x: number, y: number, l: number, h: number, rayon: number): void {
  g.fillStyle(couleur(B.planche)).fillRoundedRect(x, y, l, h, rayon);
  g.lineStyle(2, couleur(B.veine), 0.9);
  for (let v = y + 26; v < y + h - 10; v += 46) {
    g.beginPath();
    g.moveTo(x + 14, v);
    for (let i = 1; i <= 4; i++) g.lineTo(x + 14 + ((l - 28) * i) / 4, v + (i % 2 === 0 ? -3 : 3));
    g.strokePath();
  }
  g.lineStyle(3, CONTOUR).strokeRoundedRect(x, y, l, h, rayon);
  const marge = Math.min(10, l / 8);
  g.lineStyle(3, couleur(B.cuivre)).strokeRoundedRect(x + marge, y + marge, l - marge * 2, h - marge * 2, Math.max(4, rayon - 6));
  g.fillStyle(couleur(B.rivet)).lineStyle(1.5, CONTOUR);
  for (const [rx, ry] of [[x + marge + 8, y + marge + 8], [x + l - marge - 8, y + marge + 8], [x + marge + 8, y + h - marge - 8], [x + l - marge - 8, y + h - marge - 8]]) {
    g.fillCircle(rx!, ry!, 3.5).strokeCircle(rx!, ry!, 3.5);
  }
}

export interface OptionsPlanche {
  x: number;
  y: number;
  largeur: number;
  hauteur: number;
  texte: string;
  taille?: number;
  icone?: string; // une texture posée dans le coin haut gauche (la pub)
  rappel: () => void;
}

// Un bouton-planche (croquis 3) : posé sur son épaisseur, il descend de 6 px quand on l'appuie.
export function creerPlanche(scene: Phaser.Scene, o: OptionsPlanche): Bouton {
  const { largeur: l, hauteur: h } = o;
  const epaisseur = scene.add.graphics();
  epaisseur.fillStyle(couleur(B.epaisseur)).fillRoundedRect(-l / 2, -h / 2 + 8, l, h, 18).lineStyle(3, CONTOUR).strokeRoundedRect(-l / 2, -h / 2 + 8, l, h, 18);
  const planche = scene.add.graphics();
  dessinerPlanche(planche, -l / 2, -h / 2, l, h, 18);
  const etiquette = texteBois(scene, 0, 0, o.texte, o.taille ?? apparence.tailles.texte)
    .setOrigin(0.5).setAlign("center").setLineSpacing(-4).setWordWrapWidth(l - 30);
  const dessus = scene.add.container(0, 0, [planche, etiquette]);
  if (o.icone) dessus.add(scene.add.image(-l / 2 + 24, -h / 2 + 4, o.icone)); // une pastille posée sur le bord haut
  const conteneur = scene.add.container(o.x, o.y, [epaisseur, dessus]).setSize(l, h + 8);
  conteneur.setInteractive({ useHandCursor: true });
  let actif = true;
  const lever = (): void => { dessus.y = 0; };
  conteneur.on("pointerdown", () => { if (actif) dessus.y = 6; });
  conteneur.on("pointerout", lever);
  conteneur.on("pointerup", () => {
    lever();
    if (actif) o.rappel();
  });
  return {
    conteneur,
    etiquette,
    activer: (oui) => {
      actif = oui;
      conteneur.setAlpha(oui ? 1 : 0.5);
    },
  };
}

// Un bouton rond en bois pour une icône (son, plein écran) ; dessiner reçoit un Graphics centré.
export function creerBoutonRond(scene: Phaser.Scene, x: number, y: number, dessiner: (g: Phaser.GameObjects.Graphics) => void, rappel: () => void): Bouton {
  const bouton = creerPlanche(scene, { x, y, largeur: 72, hauteur: 64, texte: "", rappel });
  const icone = scene.add.graphics();
  dessiner(icone);
  (bouton.conteneur.list[1] as Phaser.GameObjects.Container).add(icone);
  bouton.conteneur.setData("icone", icone);
  return bouton;
}

// Le haut-parleur, barré quand le son est coupé.
export function dessinerHautParleur(g: Phaser.GameObjects.Graphics, coupe: boolean): void {
  g.clear();
  g.fillStyle(couleur(B.texte)).lineStyle(3, CONTOUR);
  g.beginPath();
  g.moveTo(-16, -7); g.lineTo(-8, -7); g.lineTo(2, -15); g.lineTo(2, 15); g.lineTo(-8, 7); g.lineTo(-16, 7);
  g.closePath();
  g.fillPath().strokePath();
  g.lineStyle(3.5, couleur(coupe ? B.rouge : B.texte));
  if (coupe) {
    g.lineBetween(8, -8, 20, 8).lineBetween(20, -8, 8, 8);
  } else {
    g.beginPath(); g.arc(4, 0, 9, -0.8, 0.8); g.strokePath();
    g.beginPath(); g.arc(4, 0, 16, -0.8, 0.8); g.strokePath();
  }
}

// Les quatre coins du plein écran.
export function dessinerPleinEcran(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(5, couleur(B.texte));
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    g.beginPath();
    g.moveTo(sx! * 16, sy! * 5);
    g.lineTo(sx! * 16, sy! * 16);
    g.lineTo(sx! * 5, sy! * 16);
    g.strokePath();
  }
}
