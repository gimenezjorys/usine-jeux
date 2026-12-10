// L'écran titre : l'enseigne de bois (nom du jeu, accroche), Tatou qui se balance et le bouton « Toucher pour jouer ».
// Le premier toucher (ou une touche du clavier) le ferme : il débloque aussi le son sur téléphone
// (docs/pieges.md, n° 2), et la partie ne commence qu'à ce moment-là (gameplayStart du portail).
import Phaser from "phaser";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import type { Traducteur } from "../../../commun/web/textes.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur, creerPlanche, dessinerPlanche, styleTexte } from "./bois.ts";

export class Titre {
  private voile: Phaser.GameObjects.Container;
  private quandFerme: () => void;

  constructor(scene: Phaser.Scene, textes: Traducteur, quandFerme: () => void) {
    this.quandFerme = quandFerme;
    const { largeur, hauteur } = reglages;
    const T = apparence.tailles;
    const fond = scene.add.rectangle(0, 0, largeur, hauteur, couleur(apparence.fond), 0.25).setOrigin(0);
    // L'enseigne de la mine, en haut : une planche de bois au filet d'or, le nom en or, l'accroche dessous.
    // Elle laisse voir Tatou et le marchand au milieu de l'écran, le bouton est posé sur l'herbe.
    const enseigne = scene.add.graphics();
    dessinerPlanche(enseigne, largeur / 2 - 390, 104, 780, 172, 24);
    const nom = scene.add.text(largeur / 2, 162, textes.t("titre"), styleTexte(T.message * 1.75, apparence.bois.or, "700"))
      .setStroke(apparence.contour, 12).setShadow(0, 6, apparence.bois.ombreOr, 0, true, false).setOrigin(0.5);
    const accroche = scene.add.text(largeur / 2, 236, textes.t("accroche"), { ...styleTexte(T.texte + 2), align: "center", wordWrap: { width: 700 } })
      .setStroke(apparence.contour, 6).setOrigin(0.5);
    const morceaux: Phaser.GameObjects.GameObject[] = [fond, enseigne, nom, accroche];
    // Tatou, accroché au coin de l'enseigne, qui se balance doucement (s'il a son image).
    if (scene.textures.exists("tatou-content")) {
      const tatou = scene.add.image(largeur / 2 + 410, 250, "tatou-content").setScale(1.2);
      scene.tweens.add({ targets: tatou, angle: { from: -4, to: 4 }, y: 242, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      morceaux.push(tatou);
    }
    // « Toucher pour jouer » : un gros bouton vert qui bat ; toucher n'importe où marche aussi.
    const jouer = creerPlanche(scene, {
      x: largeur / 2, y: 636, largeur: 440, hauteur: 92, texte: textes.t("boutons.toucherPourJouer"), taille: T.message,
      teinte: apparence.interface.boutons.vert, rappel: () => this.fermer(),
    });
    scene.tweens.add({ targets: jouer.conteneur, scale: 1.06, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    morceaux.push(jouer.conteneur);
    this.voile = scene.add.container(0, 0, morceaux).setScrollFactor(0, 0, true).setDepth(40);
    // Toucher n'importe où lance la partie, sauf la barre du haut : FR, le son et le plein écran y restent touchables.
    const barre = apparence.titreBarreHaut;
    fond.setInteractive(new Phaser.Geom.Rectangle(0, barre, largeur, hauteur - barre), Phaser.Geom.Rectangle.Contains)
      .on("pointerup", () => this.fermer());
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
