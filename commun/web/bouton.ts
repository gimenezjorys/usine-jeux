// Bouton tactile : grand, arrondi, enfoncé au toucher, déclenché quand le doigt se lève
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
}

export interface Bouton {
  conteneur: Phaser.GameObjects.Container;
  etiquette: Phaser.GameObjects.Text;
  activer(actif: boolean): void;
}

export function creerBouton(scene: Phaser.Scene, options: OptionsBouton): Bouton {
  const { largeur, hauteur } = options;
  const fond = scene.add.graphics();
  fond.fillStyle(0x000000, 0.25).fillRoundedRect(-largeur / 2, -hauteur / 2 + 6, largeur, hauteur, 22);
  fond.fillStyle(options.couleur, 1).fillRoundedRect(-largeur / 2, -hauteur / 2, largeur, hauteur, 22);
  const etiquette = scene.add
    .text(0, 0, options.texte, { fontFamily: reglages.police, fontSize: `${options.taille}px`, color: "#ffffff", fontStyle: "bold", align: "center", wordWrap: { width: largeur - 24 } })
    .setOrigin(0.5);
  const conteneur = scene.add.container(options.x, options.y, [fond, etiquette]).setSize(largeur, hauteur);
  conteneur.setInteractive({ useHandCursor: true });
  let actif = true;
  conteneur.on("pointerdown", () => { if (actif) conteneur.setScale(0.95); });
  conteneur.on("pointerout", () => conteneur.setScale(1));
  conteneur.on("pointerup", () => {
    conteneur.setScale(1);
    if (actif) options.rappel();
  });
  return {
    conteneur,
    etiquette,
    activer: (oui) => {
      actif = oui;
      conteneur.setAlpha(oui ? 1 : 0.45);
    },
  };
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
  bouton.conteneur.add(coins);
  return bouton;
}
