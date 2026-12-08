// L'interface de Tatou, façon jouet en plastique et cabane de mineur : boutons « bloc » (couleur vive, reflet,
// épaisseur, gros contour, coins peu arrondis), plaques et panneaux en planches de bois, filet d'or, rivets de cuivre.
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

// Une petite plaque de bois (compteurs, cartes) : épaisseur sombre dessous, planche, reflet, veine, gros contour.
// Plus de pastille noire translucide : tout le cadre du jeu est en bois et cuivre, comme l'étal du marchand.
export function dessinerPastille(g: Phaser.GameObjects.Graphics, x: number, y: number, l: number, h: number): void {
  const r = Math.min(14, h / 2.5);
  g.fillStyle(0x000000, 0.25).fillRoundedRect(x + 3, y + 7, l, h, r);
  g.fillStyle(couleur(B.epaisseur)).fillRoundedRect(x, y + 4, l, h, r);
  g.fillStyle(couleur(B.planche)).fillRoundedRect(x, y, l, h, r);
  g.fillStyle(0xffffff, 0.14).fillRoundedRect(x + 6, y + 4, l - 12, h * 0.26, Math.min(r - 3, h * 0.13));
  g.lineStyle(2, couleur(B.veine)).lineBetween(x + r, y + h * 0.66, x + l * 0.42, y + h * 0.66);
  g.lineBetween(x + l * 0.58, y + h * 0.78, x + l - r, y + h * 0.78);
  g.lineStyle(3, CONTOUR).strokeRoundedRect(x, y, l, h + 4, r);
}

// Un rivet de cuivre (coins des panneaux).
function rivet(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.fillStyle(couleur(B.rivet)).fillCircle(x, y, 7).lineStyle(2.5, CONTOUR).strokeCircle(x, y, 7);
  g.fillStyle(0xffffff, 0.55).fillCircle(x - 2, y - 2, 2.2);
}

// Un grand panneau en planches (boutique, album, défis, pubs) : cadre de bois sombre, planches horizontales
// avec leurs joints et leurs veines, filet d'or, rivets aux quatre coins, gros contour.
export function dessinerPlanche(g: Phaser.GameObjects.Graphics, x: number, y: number, l: number, h: number, rayon: number): void {
  const m = 14; // l'épaisseur du cadre
  g.fillStyle(0x000000, 0.35).fillRoundedRect(x + 6, y + 10, l, h, rayon);
  g.fillStyle(couleur(B.epaisseur)).fillRoundedRect(x, y, l, h, rayon);
  g.fillStyle(0xffffff, 0.1).fillRoundedRect(x + 4, y + 3, l - 8, m, { tl: rayon - 3, tr: rayon - 3, bl: 0, br: 0 });
  const ix = x + m, iy = y + m, il = l - 2 * m, ih = h - 2 * m, ir = Math.max(6, rayon - 8);
  g.fillStyle(couleur(B.planche)).fillRoundedRect(ix, iy, il, ih, ir);
  // Les planches : un joint sombre et un fil clair tous les 64 px, deux veines par planche (placées sans hasard).
  for (let py = iy + 64, n = 0; py < iy + ih - 20; py += 64, n++) {
    g.lineStyle(3, couleur(B.veine)).lineBetween(ix + 4, py, ix + il - 4, py);
    g.lineStyle(2, 0xffffff, 0.08).lineBetween(ix + 4, py + 3, ix + il - 4, py + 3);
  }
  for (let py = iy + 30, n = 0; py < iy + ih - 20; py += 64, n++) {
    const a = ix + 40 + ((n * 173) % Math.max(1, il - 260));
    g.lineStyle(2, couleur(B.veine), 0.8).lineBetween(a, py, a + 90 + (n % 3) * 30, py);
    g.lineBetween(a + 160, py + 14, a + 230, py + 14);
  }
  g.lineStyle(3, CONTOUR).strokeRoundedRect(ix, iy, il, ih, ir);
  g.lineStyle(2, couleur(B.or), 0.85).strokeRoundedRect(ix - 5, iy - 5, il + 10, ih + 10, ir + 4);
  g.lineStyle(4, CONTOUR).strokeRoundedRect(x, y, l, h, rayon);
  for (const [cx, cy] of [[x + 7 + m / 2, y + 7 + m / 2], [x + l - 7 - m / 2, y + 7 + m / 2], [x + 7 + m / 2, y + h - 7 - m / 2], [x + l - 7 - m / 2, y + h - 7 - m / 2]]) rivet(g, cx!, cy!);
}

// Une case creusée dans le bois (une ligne de la boutique, un défi) : plus sombre, ombre en haut, fil clair en bas.
export function dessinerCase(g: Phaser.GameObjects.Graphics, x: number, y: number, l: number, h: number): void {
  const r = Math.min(16, h / 3);
  g.fillStyle(couleur(B.epaisseur), 0.75).fillRoundedRect(x, y, l, h, r);
  g.fillStyle(0x000000, 0.22).fillRoundedRect(x + 3, y + 3, l - 6, 8, { tl: r - 3, tr: r - 3, bl: 0, br: 0 });
  g.lineStyle(2, 0xffffff, 0.12).lineBetween(x + r, y + h - 1, x + l - r, y + h - 1);
  g.lineStyle(2.5, CONTOUR, 0.8).strokeRoundedRect(x, y, l, h, r);
}

// Un médaillon de papier rond, derrière l'image d'un objet : l'objet ressort sur le bois.
export function dessinerMedaillon(g: Phaser.GameObjects.Graphics, x: number, y: number, rayon: number): void {
  g.fillStyle(couleur(B.texteDoux)).fillCircle(x, y + 3, rayon);
  g.fillStyle(couleur(B.papier)).fillCircle(x, y, rayon);
  g.lineStyle(3, CONTOUR).strokeCircle(x, y, rayon);
}

// Le corps d'un bouton bloc : épaisseur sombre dessous, corps, bas plus sombre, reflet en haut, contour.
function dessinerBonbon(g: Phaser.GameObjects.Graphics, l: number, h: number, teinte: string, rayon: number, epaisseur: boolean): void {
  if (epaisseur) {
    g.fillStyle(0x000000, 0.22).fillRoundedRect(-l / 2 + 3, -h / 2 + 12, l, h, rayon);
    g.fillStyle(nuance(teinte, -0.45)).fillRoundedRect(-l / 2, -h / 2 + 7, l, h, rayon);
    g.lineStyle(4, CONTOUR).strokeRoundedRect(-l / 2, -h / 2 + 7, l, h, rayon);
    return;
  }
  g.fillStyle(couleur(teinte)).fillRoundedRect(-l / 2, -h / 2, l, h, rayon);
  g.fillStyle(nuance(teinte, -0.18)).fillRoundedRect(-l / 2 + 4, 0, l - 8, h / 2 - 4, { tl: 0, tr: 0, bl: rayon - 4, br: rayon - 4 });
  g.fillStyle(0xffffff, 0.35).fillRoundedRect(-l / 2 + 10, -h / 2 + 6, l - 20, h * 0.26, Math.min(rayon - 4, h * 0.13));
  g.fillStyle(0xffffff, 0.6).fillCircle(-l / 2 + 13, -h / 2 + 12, 3.5); // l'éclat du plastique, en haut à gauche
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
  image?: string; // une image (planche ChatGPT) à gauche du texte, si elle est arrivée ; le texte glisse à droite
  rappel: () => void;
}

// Un bouton bonbon : il s'enfonce de 6 px quand on l'appuie, se déclenche au lever du doigt.
export function creerPlanche(scene: Phaser.Scene, o: OptionsPlanche): Bouton {
  const { largeur: l, hauteur: h } = o;
  const teinte = o.teinte ?? U.boutons.bois;
  const rayon = Math.min(18, h * 0.3); // un bloc aux coins arrondis, pas une pilule
  const epaisseur = scene.add.graphics();
  dessinerBonbon(epaisseur, l, h, teinte, rayon, true);
  const corps = scene.add.graphics();
  dessinerBonbon(corps, l, h, teinte, rayon, false);
  const etiquette = texteBois(scene, 0, 0, o.texte, o.taille ?? apparence.tailles.texte)
    .setOrigin(0.5).setAlign("center").setLineSpacing(-6).setWordWrapWidth(l - 24);
  const dessus = scene.add.container(0, 0, [corps, etiquette]);
  if (o.icone) dessus.add(scene.add.image(-l / 2 + 22, -h / 2 + 2, o.icone));
  if (o.image && scene.textures.exists(o.image)) {
    const cote = h * 0.72;
    const image = scene.add.image(-l / 2 + 8 + cote / 2, -1, o.image);
    image.setScale(cote / Math.max(image.width, image.height));
    dessus.add(image);
    etiquette.setX(cote / 2 + 2).setWordWrapWidth(l - cote - 28);
  }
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
      if (oui === actif) return;
      actif = oui;
      // Trop cher ou impossible : le bouton passe au gris, pour qu'on voie d'un coup d'œil ce qui s'achète.
      const couleurBouton = oui ? teinte : apparence.boutonGris;
      dessinerBonbon(epaisseur.clear(), l, h, couleurBouton, rayon, true);
      dessinerBonbon(corps.clear(), l, h, couleurBouton, rayon, false);
      conteneur.setAlpha(oui ? 1 : 0.8);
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

// Les fenêtres du socle (renaissance) au style de Tatou : planche de bois, liseré or, boutons bloc.
export function styleFenetre(): Partial<OptionsFenetre> {
  return {
    couleurs: {
      voile: couleur(apparence.fond), cadre: couleur(B.planche), bord: couleur(B.or), texte: B.texte, doux: B.texteDoux,
      bouton: couleur(U.boutons.vert), fermer: couleur(U.boutons.rouge),
    },
    bouton: (scene, o) => creerPlanche(scene, {
      x: o.x, y: o.y, largeur: o.largeur, hauteur: o.hauteur, texte: o.texte, taille: o.taille, rappel: o.rappel,
      teinte: `#${o.couleur.toString(16).padStart(6, "0")}`,
    }),
  };
}
