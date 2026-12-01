// La scène du jeu d'exemple : un bouton qui collecte, une amélioration, une pub récompensée.
// Elle montre comment un jeu se sert du socle : contexte(), boutons, sauvegarde, portail.
import Phaser from "phaser";
import { avancer } from "../../../commun/coeur/index.ts";
import { creerBouton, creerBoutonPleinEcran } from "../../../commun/web/bouton.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";
import { contexte } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import { creerSauvegarde } from "../../../commun/web/sauvegarde.ts";
import type { Sauvegarde } from "../../../commun/web/sauvegarde.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import eq from "./provisoire/equilibrage.json" with { type: "json" };
import {
  ajouter, ameliorer, bonusPub, collecter, coutAmelioration, creerEtat, gainParSeconde, migrer, produire,
} from "./provisoire/boucle.ts";
import type { EtatExemple } from "./provisoire/boucle.ts";

export class SceneExemple extends Phaser.Scene {
  private ctx!: Contexte;
  private etat: EtatExemple = creerEtat();
  private sauvegarde!: Sauvegarde<EtatExemple>;
  private textePieces!: Phaser.GameObjects.Text;
  private texteParSeconde!: Phaser.GameObjects.Text;
  private boutonAmeliorer!: Bouton;
  private boutonPub: Bouton | undefined;
  private depuisSauvegarde = 0;

  constructor() {
    super("exemple");
  }

  create(): void {
    this.ctx = contexte(this);
    const { portail, textes } = this.ctx;
    this.sauvegarde = creerSauvegarde(portail, { cle: "usine.exemple", version: 1, migrer });
    this.etat = this.sauvegarde.charger() ?? creerEtat();

    const police = reglages.police;
    this.textePieces = this.add.text(640, 90, "", { fontFamily: police, fontSize: "64px", color: "#ffd45c", fontStyle: "bold" }).setOrigin(0.5);
    this.texteParSeconde = this.add.text(640, 160, "", { fontFamily: police, fontSize: "30px", color: "#c8d0e0" }).setOrigin(0.5);
    creerBouton(this, { x: 640, y: 350, largeur: 380, hauteur: 170, couleur: 0x2e9e6b, texte: textes.t("collecter"), taille: 52, rappel: () => this.collecter() });
    const avecPub = portail.pubsDisponibles();
    this.boutonAmeliorer = creerBouton(this, { x: avecPub ? 430 : 640, y: 590, largeur: 380, hauteur: 120, couleur: 0x2369c4, texte: "", taille: 32, rappel: () => this.ameliorer() });
    if (avecPub) {
      this.boutonPub = creerBouton(this, { x: 850, y: 590, largeur: 380, hauteur: 120, couleur: 0x8e2bb8, texte: "", taille: 32, rappel: () => void this.regarderPub() });
    }
    creerBoutonPleinEcran(this, 1210, 70);

    this.game.events.on(Phaser.Core.Events.HIDDEN, () => this.enregistrer());
    portail.chargementFin();
    portail.partieDebut();
    this.afficher();
  }

  update(_temps: number, delta: number): void {
    const secondes = avancer(this.ctx.horloge, delta / 1000);
    produire(this.etat, eq, secondes);
    this.depuisSauvegarde += secondes;
    if (this.depuisSauvegarde >= reglages.intervalleSauvegarde) this.enregistrer();
    this.afficher();
  }

  private afficher(): void {
    const { t } = this.ctx.textes;
    this.textePieces.setText(t("pieces", { n: this.etat.pieces }));
    this.texteParSeconde.setText(t("parSeconde", { n: gainParSeconde(this.etat, eq), niveau: this.etat.niveau }));
    const cout = coutAmelioration(this.etat, eq);
    this.boutonAmeliorer.etiquette.setText(t("ameliorer", { cout }));
    this.boutonAmeliorer.activer(this.etat.pieces >= cout);
    this.boutonPub?.etiquette.setText(t("pubBonus", { n: bonusPub(this.etat, eq) }));
  }

  private collecter(): void {
    const gain = collecter(this.etat, eq);
    const pointeur = this.input.activePointer;
    const texte = this.add
      .text(pointeur.worldX, pointeur.worldY - 40, this.ctx.textes.t("gain", { n: gain }), { fontFamily: reglages.police, fontSize: "40px", color: "#ffd45c", fontStyle: "bold" })
      .setOrigin(0.5);
    this.tweens.add({ targets: texte, y: texte.y - 90, alpha: 0, duration: 700, onComplete: () => texte.destroy() });
  }

  private ameliorer(): void {
    if (!ameliorer(this.etat, eq)) return;
    this.enregistrer();
    if (this.etat.niveau % eq.momentFortTousLes === 0) this.ctx.portail.momentFort();
    void this.ctx.portail.pubPause(); // moment calme ; le portail espace les pubs tout seul
  }

  private async regarderPub(): Promise<void> {
    const bonus = bonusPub(this.etat, eq);
    if (await this.ctx.portail.pubRecompensee()) {
      ajouter(this.etat, bonus);
      this.enregistrer();
    }
  }

  private enregistrer(): void {
    this.depuisSauvegarde = 0;
    this.sauvegarde.enregistrer(this.etat);
  }
}
