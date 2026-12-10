// L'écran titre de Zou (Z1 de l'audit), comme celui de Tatou : une grande carte crème au nom du jeu et son accroche,
// Zou qui vole à côté, et le bouton « Touche pour jouer ». Le premier toucher le ferme : il débloque aussi le son
// sur téléphone (docs/pieges.md, n° 2), et la partie (temps, gameplayStart) ne commence qu'à ce moment-là.
import Phaser from "phaser";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import type { Traducteur } from "../../../commun/web/textes.ts";
import apparence from "./apparence.json" with { type: "json" };
import { creerBoutonZou } from "./boutons.ts";

const A = apparence.titre;
const couleur = (c: string): number => parseInt(c.slice(1), 16);

export class Titre {
  private voile: Phaser.GameObjects.Container;
  private quandFerme: () => void;

  constructor(scene: Phaser.Scene, textes: Traducteur, quandFerme: () => void) {
    this.quandFerme = quandFerme;
    const { largeur, hauteur } = reglages;
    const x = largeur / 2;
    const fond = scene.add.rectangle(0, 0, largeur, hauteur, couleur(apparence.fenetre.voile), A.voile).setOrigin(0);
    // La carte du nom : crème, liseré blanc, contour brun, comme les fenêtres du jeu.
    const carte = scene.add.graphics();
    const { largeur: l, hauteur: h, y } = A.carte;
    carte.fillStyle(couleur(apparence.contour), 0.35).fillRoundedRect(x - l / 2, y + 8, l, h, 34)
      .fillStyle(couleur(apparence.fenetre.cadre)).fillRoundedRect(x - l / 2, y, l, h, 34)
      .lineStyle(3, 0xffffff, 0.8).strokeRoundedRect(x - l / 2 + 10, y + 10, l - 20, h - 20, 26)
      .lineStyle(5, couleur(apparence.contour)).strokeRoundedRect(x - l / 2, y, l, h, 34);
    const ruban = apparence.fenetre.ruban;
    const nom = scene.add.text(x, y + h * 0.36, textes.t("titre"), {
      fontFamily: reglages.police, fontSize: `${A.tailleNom}px`, color: ruban.couleur, fontStyle: "bold",
    }).setOrigin(0.5).setStroke(apparence.contour, 12).setShadow(0, 6, ruban.dessous, 0, true, false);
    const accroche = scene.add.text(x, y + h * 0.74, textes.t("accroche"), {
      fontFamily: reglages.police, fontSize: `${A.tailleAccroche}px`, color: apparence.boutons.texte, fontStyle: "bold",
      align: "center", wordWrap: { width: l - 80 },
    }).setOrigin(0.5);
    const morceaux: Phaser.GameObjects.GameObject[] = [fond, carte, nom, accroche];
    // Zou, posée au coin de la carte, qui vole sur place (si elle a son image).
    if (scene.textures.exists("zou-0")) {
      const zou = scene.add.image(x + l / 2 + 10, y + 30, "zou-0").setFlipX(true);
      zou.setScale(A.zouHauteur / zou.height);
      scene.tweens.add({ targets: zou, y: y + 14, angle: 4, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      morceaux.push(zou);
    }
    // « Touche pour jouer » : un gros bouton vert qui bat ; toucher n'importe où marche aussi.
    const jouer = creerBoutonZou(scene, {
      x, y: A.boutonY, largeur: 440, hauteur: 96, texte: textes.t("boutons.toucherPourJouer"), taille: A.tailleBouton,
      couleur: couleur(ruban.couleur), rappel: () => this.fermer(),
    });
    scene.tweens.add({ targets: jouer.conteneur, scale: 1.06, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    morceaux.push(jouer.conteneur);
    this.voile = scene.add.container(0, 0, morceaux).setScrollFactor(0, 0, true).setDepth(60);
    // Toucher n'importe où lance la partie, sauf la barre du haut (le menu reste touchable).
    fond.setInteractive(new Phaser.Geom.Rectangle(0, A.barreHaut, largeur, hauteur - A.barreHaut), Phaser.Geom.Rectangle.Contains)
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
