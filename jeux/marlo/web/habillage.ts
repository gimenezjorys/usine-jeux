// L'habillage de Marlo : un seul style pour tout l'écran, celui des images (blocs ronds, plastique, couleurs vives,
// gros contour brun). La police Fredoka sur tous les textes (même ceux de commun/web), les fenêtres en cadre bleu
// « jouet » avec un ruban jaune (le ciré de Marlo), une carte par ligne avec son image, la pièce dessinée.
// Tout reste dans le jeu : commun/web n'est pas touché, on redessine par-dessus ce qu'il crée.
import Phaser from "phaser";
import type { Fenetre, LigneFenetre } from "../../../commun/web/fenetre.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import { aImage, imageTaillee } from "./images.ts";

const T = apparence.theme;
const L = reglages.largeur;
const H = reglages.hauteur;
const c = (hex: string): number => parseInt(hex.slice(1), 16);
export const COULEURS = {
  contour: c(T.contour), cadre: c(T.cadre), cadreSombre: c(T.cadreSombre), papier: c(T.papier), carte: c(T.carte),
  carteBord: c(T.carteBord), ruban: c(T.ruban), ombre: c(T.ombre), reglages: c(T.reglages),
};

// Tous les textes de la scène prennent la police du jeu, au moment où ils sont créés (avant toute mise en page).
export function appliquerPolice(scene: Phaser.Scene): void {
  scene.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, (objet: Phaser.GameObjects.GameObject) => {
    if (!(objet instanceof Phaser.GameObjects.Text) || objet.getData("police")) return;
    objet.setData("police", true);
    const gras = objet.style.fontStyle.includes("bold") || objet.style.fontStyle === "600";
    objet.setFontFamily(T.police).setFontStyle(gras ? "600" : "500");
  });
}

// La pièce du jeu, dessinée une fois en texture (« piece ») : remplace le rond jaune et l'émoji.
export function creerTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists("piece")) return;
  const g = scene.make.graphics({}, false);
  g.fillStyle(0x000000, 0.25).fillCircle(30, 33, 25);
  g.fillStyle(0xd99a12).fillCircle(28, 30, 25);
  g.fillStyle(0xffc83d).fillCircle(28, 27, 23);
  g.fillStyle(0xffe27a).fillCircle(28, 27, 15);
  g.fillStyle(0xd99a12).fillRoundedRect(23, 18, 10, 18, 4);
  g.fillStyle(0xffffff, 0.7).fillEllipse(19, 17, 10, 6);
  g.lineStyle(4, COULEURS.contour).strokeCircle(28, 28, 25);
  g.generateTexture("piece", 58, 62);
  g.destroy();
}

// Un cadre « jouet » : ombre, bord épais d'une couleur vive avec son reflet, papier crème dedans, gros contour.
export function dessinerCadre(g: Phaser.GameObjects.Graphics, x: number, y: number, l: number, h: number, teinte = COULEURS.cadre, bord = 16): void {
  const sombre = Phaser.Display.Color.IntegerToColor(teinte).darken(22).color;
  g.fillStyle(0x000000, 0.3).fillRoundedRect(x + 6, y + 10, l, h, 34);
  g.fillStyle(sombre).fillRoundedRect(x, y, l, h, 34);
  g.fillStyle(teinte).fillRoundedRect(x, y, l, h - 10, 34);
  g.fillStyle(0xffffff, 0.3).fillRoundedRect(x + 22, y + 6, l - 44, 10, 5);
  g.fillStyle(0xffffff, 0.22).fillCircle(x + 26, y + h - 30, 7).fillCircle(x + l - 30, y + 34, 5);
  g.fillStyle(COULEURS.papier).fillRoundedRect(x + bord, y + bord + 2, l - bord * 2, h - bord * 2 - 12, 24);
  g.lineStyle(3, sombre, 0.8).strokeRoundedRect(x + bord, y + bord + 2, l - bord * 2, h - bord * 2 - 12, 24);
  g.lineStyle(6, COULEURS.contour).strokeRoundedRect(x, y, l, h, 34);
}

// Le ruban du titre, à cheval sur le bord haut : jaune ciré, contour brun, texte blanc bordé.
export function dessinerRuban(g: Phaser.GameObjects.Graphics, cx: number, cy: number, l: number, h: number, teinte = COULEURS.ruban): void {
  const sombre = Phaser.Display.Color.IntegerToColor(teinte).darken(25).color;
  g.fillStyle(sombre).fillTriangle(cx - l / 2 + 10, cy - h / 4, cx - l / 2 - 34, cy + h / 8, cx - l / 2 + 10, cy + h / 2);
  g.fillTriangle(cx + l / 2 - 10, cy - h / 4, cx + l / 2 + 34, cy + h / 8, cx + l / 2 - 10, cy + h / 2);
  g.lineStyle(5, COULEURS.contour)
    .strokeTriangle(cx - l / 2 + 10, cy - h / 4, cx - l / 2 - 34, cy + h / 8, cx - l / 2 + 10, cy + h / 2)
    .strokeTriangle(cx + l / 2 - 10, cy - h / 4, cx + l / 2 + 34, cy + h / 8, cx + l / 2 - 10, cy + h / 2);
  g.fillStyle(sombre).fillRoundedRect(cx - l / 2, cy - h / 2 + 6, l, h, 20);
  g.fillStyle(teinte).fillRoundedRect(cx - l / 2, cy - h / 2, l, h - 6, 20);
  g.fillStyle(0xffffff, 0.4).fillRoundedRect(cx - l / 2 + 16, cy - h / 2 + 7, l - 32, 9, 4);
  g.lineStyle(5, COULEURS.contour).strokeRoundedRect(cx - l / 2, cy - h / 2, l, h, 20);
}

// L'image d'une ligne de fenêtre : un objet, un poisson, ou sa silhouette (« ombre ») tant qu'il n'est pas pêché.
export interface IconeLigne {
  cle: string;
  ombre?: boolean;
  accent?: number; // la couleur du liseré de la carte (la rareté du poisson)
}

export interface Habillage {
  icones(liste: Array<IconeLigne | undefined>): void; // les images des lignes du prochain appel à lignes()
}

const MAX_PAR_COLONNE = 5; // la mise en page de commun/web/fenetre.ts (5 lignes par colonne, 92 d'écart)
const PAS = 92;

// Habille une fenêtre de commun/web : cadre, ruban, cartes des lignes, images, fondu à l'ouverture.
export function habillerFenetre(scene: Phaser.Scene, f: Fenetre, largeur: number, hauteur: number): Habillage {
  const F = T.fenetre;
  const haut = (H - hauteur) / 2;
  const gaucheF = (L - largeur) / 2;
  const [voile, cadre, titre, sousTitre, liste] = f.conteneur.list as [Phaser.GameObjects.Rectangle, Phaser.GameObjects.Graphics, Phaser.GameObjects.Text, Phaser.GameObjects.Text, Phaser.GameObjects.Container];
  voile.setFillStyle(COULEURS.ombre, 0.6);
  const ruban = scene.add.graphics();
  f.conteneur.addAt(ruban, 2);
  titre.setY(haut).setColor("#ffffff").setStroke(T.contour, 8).setFontSize(36);
  sousTitre.setY(haut + 66).setColor(T.doux).setFontSize(26);
  const dessiner = (): void => {
    cadre.clear();
    dessinerCadre(cadre, gaucheF, haut, largeur, hauteur);
    ruban.clear();
    dessinerRuban(ruban, L / 2, haut, Math.max(320, titre.width + 90), F.rubanH);
  };
  dessiner();
  const changerTitre = f.titre;
  f.titre = (texte) => {
    changerTitre(texte);
    dessiner();
  };
  const cartes = scene.add.graphics();
  const images = scene.add.container(0, 0);
  f.conteneur.addAt([cartes, images], f.conteneur.list.indexOf(liste)); // sous la liste
  let prochaines: Array<IconeLigne | undefined> = [];
  const lignes = f.lignes;
  f.lignes = (contenu: LigneFenetre[]) => {
    lignes(contenu);
    decorerLignes(scene, contenu, prochaines, liste, cartes, images, gaucheF, haut, largeur);
    prochaines = [];
    cartes.setScrollFactor(0);
    images.setScrollFactor(0, 0, true);
  };
  const ouvrir = f.ouvrir;
  f.ouvrir = () => {
    const deja = f.ouverte();
    ouvrir();
    if (deja) return;
    scene.tweens.killTweensOf(f.conteneur);
    f.conteneur.setAlpha(0);
    scene.tweens.add({ targets: f.conteneur, alpha: 1, duration: F.fonduMs });
  };
  f.conteneur.setScrollFactor(0, 0, true);
  return { icones: (liste) => { prochaines = liste; } };
}

// Une carte crème derrière chaque ligne (liseré de couleur s'il y en a un), l'image à gauche, les textes décalés.
function decorerLignes(
  scene: Phaser.Scene, contenu: LigneFenetre[], icones: Array<IconeLigne | undefined>, liste: Phaser.GameObjects.Container,
  cartes: Phaser.GameObjects.Graphics, images: Phaser.GameObjects.Container, gaucheF: number, haut: number, largeur: number,
): void {
  const F = T.fenetre;
  cartes.clear();
  images.removeAll(true);
  const colonnes = Math.min(3, Math.max(1, Math.ceil(contenu.length / MAX_PAR_COLONNE)));
  const parColonne = Math.ceil(contenu.length / colonnes);
  const largeurColonne = (largeur - 40) / colonnes;
  const enfants = liste.list;
  let k = 0; // les objets de la liste viennent dans l'ordre : nom, détail, bouton, ligne après ligne
  contenu.forEach((ligne, i) => {
    const nom = enfants[k++] as Phaser.GameObjects.Text | undefined;
    const detail = ligne.detail !== undefined ? (enfants[k++] as Phaser.GameObjects.Text | undefined) : undefined;
    if (ligne.bouton !== undefined) k++;
    const col = Math.floor(i / parColonne);
    const x = gaucheF + 20 + col * largeurColonne + 6;
    const y = haut + 160 + (i % parColonne) * PAS;
    const icone = icones[i];
    if (contenu.length > 1 || ligne.bouton !== undefined) {
      cartes.fillStyle(COULEURS.carteBord).fillRoundedRect(x, y - 38, largeurColonne - 12, 80, 18);
      cartes.fillStyle(COULEURS.carte).fillRoundedRect(x, y - 41, largeurColonne - 12, 78, 18);
      if (icone?.accent !== undefined) cartes.fillStyle(icone.accent).fillRoundedRect(x, y - 41, 12, 78, { tl: 18, bl: 18, tr: 0, br: 0 });
    }
    if (icone && aImage(scene, icone.cle)) {
      const image = imageTaillee(scene, icone.cle, x + 16 + F.iconeTaille / 2, y, F.iconeTaille);
      if (icone.ombre) image.setTintFill(COULEURS.ombre).setAlpha(0.75);
      images.add(image);
      for (const texte of [nom, detail]) {
        if (!texte || texte.getData("decale")) continue;
        texte.setData("decale", true).setX(texte.x + F.iconeDecalage);
        if (texte.style.wordWrapWidth) texte.setWordWrapWidth(texte.style.wordWrapWidth - F.iconeDecalage);
      }
    }
    // un nom trop long pour sa place rapetisse (une seule ligne) ; un détail sur deux lignes rapetisse, puis le nom remonte
    for (let t = Number.parseInt(String(nom?.style.fontSize ?? 30)) - 2; nom && detail && nom.height > 46 && t >= 20; t -= 2) nom.setFontSize(t);
    // un détail sur deux lignes : plus petit, et le nom remonte pour ne pas se chevaucher
    if (nom && detail && detail.height > 40) {
      for (let t = 22; detail.height > 40 && t >= 19; t--) detail.setFontSize(t);
      if (detail.height > 40) { nom.setY(y - 24); detail.setOrigin(0, 0).setY(y - 8); }
    }
  });
}
