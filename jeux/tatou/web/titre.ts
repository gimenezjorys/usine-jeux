// L'écran titre : le nom du jeu, son accroche et « Toucher pour jouer » sur un voile sombre.
// Le premier toucher (ou une touche du clavier) le ferme : il débloque aussi le son sur téléphone
// (docs/pieges.md, n° 2), et la partie ne commence qu'à ce moment-là (gameplayStart du portail).
import Phaser from "phaser";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import type { Traducteur } from "../../../commun/web/textes.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur, styleTexte } from "./bois.ts";

// « Toucher pour jouer » attend son texte (DEMANDE à Jorys B) : d'ici là, « Jouer ».
function texteJouer(textes: Traducteur): string {
  const cle = "boutons.toucherPourJouer";
  return textes.t(cle) === cle ? textes.t("boutons.jouer") : textes.t(cle);
}

export class Titre {
  private voile: Phaser.GameObjects.Container;
  private quandFerme: () => void;

  constructor(scene: Phaser.Scene, textes: Traducteur, quandFerme: () => void) {
    this.quandFerme = quandFerme;
    const { largeur, hauteur } = reglages;
    const T = apparence.tailles;
    const fond = scene.add.rectangle(0, 0, largeur, hauteur, couleur(apparence.fond), 0.82).setOrigin(0);
    const nom = scene.add.text(largeur / 2, hauteur * 0.34, textes.t("titre"), styleTexte(T.message * 2, apparence.bois.or, "700"))
      .setStroke(apparence.contour, 10).setOrigin(0.5);
    const accroche = scene.add.text(largeur / 2, hauteur * 0.52, textes.t("accroche"), { ...styleTexte(T.texte), align: "center", wordWrap: { width: 900 } })
      .setOrigin(0.5);
    const jouer = scene.add.text(largeur / 2, hauteur * 0.74, texteJouer(textes), styleTexte(T.message))
      .setStroke(apparence.contour, 7).setOrigin(0.5);
    scene.tweens.add({ targets: jouer, scale: 1.08, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.voile = scene.add.container(0, 0, [fond, nom, accroche, jouer]).setScrollFactor(0).setDepth(40);
    fond.setInteractive().on("pointerup", () => this.fermer());
  }

  visible(): boolean {
    return this.voile.visible;
  }

  // Caché, jamais retiré (docs/pieges.md, n° 8).
  fermer(): void {
    if (!this.voile.visible) return;
    this.voile.setVisible(false);
    this.quandFerme();
  }
}
