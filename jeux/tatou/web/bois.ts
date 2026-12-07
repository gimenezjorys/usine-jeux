// L'interface de Tatou, façon jeu mobile : boutons « bonbon » (couleur vive, reflet, épaisseur, gros contour),
// pastilles sombres translucides pour les compteurs, panneau sombre pour la boutique.
// Les boutons ont la même forme que ceux du socle (commun/web/bouton.ts) : déclenchés quand le doigt se lève.
import Phaser from "phaser";
import type { Bouton } from "../../../commun/web/bouton.ts";
import type { OptionsFenetre } from "../../../commun/web/fenetre.ts";
import apparence from "./apparence.json" with { type: "json" };

const B = apparence.bois;
const U = apparence.interface;
export const couleur = (hex: string): number => parseInt(hex.slice(1), 16);
const CONTOUR = couleur(apparence.contour);

// Une couleur plus claire (part > 0) ou plus sombre (part < 0).
function nuance(hex: string, part: number): number {
  const c = couleur(hex);
  const canal = (v: number): number => Math.round(part >= 0 ? v + (255 - v) * part : v * (1 + part));
  return (canal((c >> 16) & 255) << 16) | (canal((c >> 8) & 255) << 8) | canal(c & 255);
}

// Un style de texte dans la police du jeu. graisse : "500", "600" ou "700".
export function styleTexte(taille: number, teinte: string = B.texte, graisse = "600"): Phaser.Types.GameObjects.Text.TextStyle {
  return { fontFamily: apparence.police, fontSize: `${taille}px`, color: teinte, fontStyle: graisse };
}

// Un texte clair bordé de sombre : il se lit sur tout (ciel, terre, bouton).
export function texteBois(scene: Phaser.Scene, x: number, y: number, texte: string, taille: number, teinte: string = B.texte): Phaser.GameObjects.Text {
  return scene.add.text(x, y, texte, styleTexte(taille, teinte, "700")).setStroke(apparence.contour, Math.max(4, taille / 5));
}

// Une pastille sombre translucide aux bouts ronds (compteurs de la barre du haut).
export function dessinerPastille(g: Phaser.GameObjects.Graphics, x: number, y: number, l: number, h: number): void {
  g.fillStyle(couleur(U.pastille), U.pastilleOpacite).fillRoundedRect(x, y, l, h, h / 2);
  g.lineStyle(2, 0xffffff, 0.18).strokeRoundedRect(x + 1, y + 1, l - 2, h - 2, h / 2 - 1);
}

// Un grand panneau sombre bordé d'or (la boutique).
export function dessinerPlanche(g: Phaser.GameObjects.Graphics, x: number, y: number, l: number, h: number, rayon: number): void {
  g.fillStyle(0x000000, 0.35).fillRoundedRect(x + 6, y + 10, l, h, rayon);
  g.fillStyle(couleur(U.panneau)).fillRoundedRect(x, y, l, h, rayon);
  g.fillStyle(0xffffff, 0.06).fillRoundedRect(x + 8, y + 8, l - 16, Math.min(90, h / 3), rayon - 6);
  g.lineStyle(4, CONTOUR).strokeRoundedRect(x, y, l, h, rayon);
  g.lineStyle(3, couleur(B.or), 0.9).strokeRoundedRect(x + 7, y + 7, l - 14, h - 14, Math.max(6, rayon - 7));
}

// Le corps d'un bouton bonbon : épaisseur sombre dessous, corps, reflet en haut, contour.
function dessinerBonbon(g: Phaser.GameObjects.Graphics, l: number, h: number, teinte: string, rayon: number, epaisseur: boolean): void {
  if (epaisseur) {
    g.fillStyle(nuance(teinte, -0.45)).fillRoundedRect(-l / 2, -h / 2 + 7, l, h, rayon);
    g.lineStyle(4, CONTOUR).strokeRoundedRect(-l / 2, -h / 2 + 7, l, h, rayon);
    return;
  }
  g.fillStyle(couleur(teinte)).fillRoundedRect(-l / 2, -h / 2, l, h, rayon);
  g.fillStyle(nuance(teinte, -0.18)).fillRoundedRect(-l / 2 + 4, 0, l - 8, h / 2 - 4, { tl: 0, tr: 0, bl: rayon - 4, br: rayon - 4 });
  g.fillStyle(0xffffff, 0.35).fillRoundedRect(-l / 2 + 10, -h / 2 + 6, l - 20, h * 0.28, Math.min(rayon - 4, h * 0.14));
  g.lineStyle(4, CONTOUR).strokeRoundedRect(-l / 2, -h / 2, l, h, rayon);
}

export interface OptionsPlanche {
  x: number;
  y: number;
  largeur: number;
  hauteur: number;
  texte: string;
  taille?: number;
  teinte?: string; // la couleur du bouton (apparence.interface.boutons)
  icone?: string; // une texture posée dans le coin haut gauche (la pub)
  rappel: () => void;
}

// Un bouton bonbon : il s'enfonce de 6 px quand on l'appuie, se déclenche au lever du doigt.
export function creerPlanche(scene: Phaser.Scene, o: OptionsPlanche): Bouton {
  const { largeur: l, hauteur: h } = o;
  const teinte = o.teinte ?? U.boutons.bois;
  const rayon = Math.min(26, h / 2);
  const epaisseur = scene.add.graphics();
  dessinerBonbon(epaisseur, l, h, teinte, rayon, true);
  const corps = scene.add.graphics();
  dessinerBonbon(corps, l, h, teinte, rayon, false);
  const etiquette = texteBois(scene, 0, 0, o.texte, o.taille ?? apparence.tailles.texte)
    .setOrigin(0.5).setAlign("center").setLineSpacing(-6).setWordWrapWidth(l - 24);
  const dessus = scene.add.container(0, 0, [corps, etiquette]);
  if (o.icone) dessus.add(scene.add.image(-l / 2 + 22, -h / 2 + 2, o.icone));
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

// Un petit bouton rond sombre pour une icône (son, plein écran) ; dessiner reçoit un Graphics centré.
export function creerBoutonRond(scene: Phaser.Scene, x: number, y: number, dessiner: (g: Phaser.GameObjects.Graphics) => void, rappel: () => void): Bouton {
  const bouton = creerPlanche(scene, { x, y, largeur: 64, hauteur: 58, texte: "", teinte: U.boutons.sombre, rappel });
  const icone = scene.add.graphics().setScale(0.85);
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

// Les fenêtres du socle (renaissance) au style de Tatou : panneau sombre, liseré or, boutons bonbon.
export function styleFenetre(): Partial<OptionsFenetre> {
  return {
    couleurs: {
      voile: couleur(apparence.fond), cadre: couleur(U.panneau), bord: couleur(B.or), texte: B.texte, doux: B.texteDoux,
      bouton: couleur(U.boutons.vert), fermer: couleur(U.boutons.rose),
    },
    bouton: (scene, o) => creerPlanche(scene, {
      x: o.x, y: o.y, largeur: o.largeur, hauteur: o.hauteur, texte: o.texte, taille: o.taille, rappel: o.rappel,
      teinte: `#${o.couleur.toString(16).padStart(6, "0")}`,
    }),
  };
}
