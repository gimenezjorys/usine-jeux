// Bouton tactile façon jeu mobile, « bonbon » : couleur vive, reflet en haut, épaisseur sombre dessous, gros contour,
// texte clair bordé de sombre. Il s'enfonce au toucher et se déclenche quand le doigt se lève
// (le plein écran et le son n'acceptent que ce moment-là).
import Phaser from "phaser";
import reglages from "./reglages.json" with { type: "json" };

export interface OptionsBouton {
  x: number;
  y: number;
  largeur: number;
  hauteur: number;
  couleur: number;
  texte: string;
  taille: number; // taille du texte en pixels
  rappel: () => void;
  contour?: number; // le contour et la bordure du texte (brun sombre par défaut)
}

export interface Bouton {
  conteneur: Phaser.GameObjects.Container;
  etiquette: Phaser.GameObjects.Text;
  activer(actif: boolean): void;
}

const CONTOUR = 0x3b2a1a;
const ENFONCE = 6; // px : le dessus descend sur son épaisseur

// Une couleur plus claire (part > 0) ou plus sombre (part < 0).
export function nuance(c: number, part: number): number {
  const canal = (v: number): number => Math.round(part >= 0 ? v + (255 - v) * part : v * (1 + part));
  return (canal((c >> 16) & 255) << 16) | (canal((c >> 8) & 255) << 8) | canal(c & 255);
}

// L'épaisseur (dessous) ou le dessus d'un bonbon, centré sur (0, 0).
export function dessinerBonbon(g: Phaser.GameObjects.Graphics, l: number, h: number, teinte: number, contour: number, dessous: boolean): void {
  const r = Math.min(24, h / 2);
  if (dessous) {
    g.fillStyle(0x000000, 0.22).fillRoundedRect(-l / 2 + 3, -h / 2 + ENFONCE + 5, l, h, r);
    g.fillStyle(nuance(teinte, -0.45)).fillRoundedRect(-l / 2, -h / 2 + ENFONCE, l, h, r);
    g.lineStyle(4, contour).strokeRoundedRect(-l / 2, -h / 2 + ENFONCE, l, h, r);
    return;
  }
  g.fillStyle(teinte).fillRoundedRect(-l / 2, -h / 2, l, h, r);
  g.fillStyle(nuance(teinte, -0.16)).fillRoundedRect(-l / 2 + 4, 0, l - 8, h / 2 - 4, { tl: 0, tr: 0, bl: r - 4, br: r - 4 });
  g.fillStyle(0xffffff, 0.35).fillRoundedRect(-l / 2 + 10, -h / 2 + 6, l - 20, h * 0.26, Math.min(r - 4, h * 0.13));
  g.lineStyle(4, contour).strokeRoundedRect(-l / 2, -h / 2, l, h, r);
}

export function creerBouton(scene: Phaser.Scene, options: OptionsBouton): Bouton {
  const { largeur: l, hauteur: h } = options;
  const contour = options.contour ?? CONTOUR;
  const dessous = scene.add.graphics();
  dessinerBonbon(dessous, l, h, options.couleur, contour, true);
  const corps = scene.add.graphics();
  dessinerBonbon(corps, l, h, options.couleur, contour, false);
  const bord = `#${contour.toString(16).padStart(6, "0")}`;
  const etiquette = scene.add
    .text(0, 0, options.texte, { fontFamily: reglages.police, fontSize: `${options.taille}px`, color: "#ffffff", fontStyle: "bold", align: "center", wordWrap: { width: l - 20 } })
    .setOrigin(0.5).setStroke(bord, Math.max(4, Math.round(options.taille / 5))).setLineSpacing(-4);
  const dessus = scene.add.container(0, 0, [corps, etiquette]);
  const conteneur = scene.add.container(options.x, options.y, [dessous, dessus]).setSize(l, h + ENFONCE);
  conteneur.setData("dessus", dessus); // une icône ajoutée ici s'enfonce avec le bouton
  conteneur.setInteractive({ useHandCursor: true });
  let actif = true;
  const lever = (): void => { dessus.y = 0; };
  conteneur.on("pointerdown", () => { if (actif) dessus.y = ENFONCE; });
  conteneur.on("pointerout", lever);
  conteneur.on("pointerup", () => {
    lever();
    if (actif) options.rappel();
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

// Ajoute un dessin sur le dessus d'un bouton : il s'enfonce avec lui.
export function poserSurBouton(bouton: Bouton, objet: Phaser.GameObjects.GameObject): void {
  (bouton.conteneur.getData("dessus") as Phaser.GameObjects.Container).add(objet);
}

// Bouton plein écran dessiné (quatre coins), absent si l'appareil ne sait pas faire (iPhone).
export function creerBoutonPleinEcran(scene: Phaser.Scene, x: number, y: number): Bouton | undefined {
  if (!scene.sys.game.device.fullscreen.available) return undefined;
  const bouton = creerBouton(scene, { x, y, largeur: 84, hauteur: 84, couleur: 0x39424e, texte: "", taille: 1, rappel: () => {
    if (scene.scale.isFullscreen) scene.scale.stopFullscreen();
    else scene.scale.startFullscreen();
  } });
  const coins = scene.add.graphics().lineStyle(6, 0xffffff, 1);
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    coins.beginPath();
    coins.moveTo(sx * 22, sy * 8);
    coins.lineTo(sx * 22, sy * 22);
    coins.lineTo(sx * 8, sy * 22);
    coins.strokePath();
  }
  poserSurBouton(bouton, coins);
  return bouton;
}
