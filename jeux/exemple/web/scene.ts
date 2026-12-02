// La scène du jeu d'exemple : un bouton qui collecte, une amélioration, une pub récompensée.
// Elle montre comment un jeu se sert du socle : la boucle du cœur commun (commun/coeur), contexte(), boutons,
// sauvegarde, portail. Tous les chiffres sont dans ../equilibrage.json, tous les textes dans ../textes.<langue>.json.
import Phaser from "phaser";
import {
  ameliorer, avancer, collecter, coutAmelioration, creerEtat, gainsParSeconde, geste, niveau, quantite, maximum, ajouter,
} from "../../../commun/coeur/index.ts";
import type { Equilibrage, Etat } from "../../../commun/coeur/index.ts";
import { creerBouton, creerBoutonPleinEcran } from "../../../commun/web/bouton.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";
import { contexte } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import { creerSauvegarde } from "../../../commun/web/sauvegarde.ts";
import type { Sauvegarde } from "../../../commun/web/sauvegarde.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import donnees from "../equilibrage.json" with { type: "json" };

const eq = donnees as Equilibrage;
const reglage = donnees.exemple; // les chiffres propres à l'exemple (pub, moment fort)
const OBJET = "atelier"; // le seul objet : chaque niveau rapporte plus par toucher et par seconde
const VERSION = 2; // 1 : { pieces, niveau } de l'ancienne boucle provisoire

// Version 1 → 2 : les pièces passent dans le stock, le niveau 0 de l'ancienne boucle est le niveau 1 de l'atelier.
function migrer(ancienne: unknown, versionAncienne: number): Etat {
  const etat = creerEtat(eq);
  const v1 = ancienne as { pieces?: unknown; niveau?: unknown } | undefined;
  if (versionAncienne !== 1 || v1 === undefined) return etat;
  if (typeof v1.pieces === "number" && v1.pieces >= 0) etat.stock[eq.monnaie] = v1.pieces;
  if (typeof v1.niveau === "number" && v1.niveau >= 0) etat.niveaux[OBJET] = Math.floor(v1.niveau) + 1;
  return etat;
}

const parSeconde = (etat: Etat): number => gainsParSeconde(etat, eq).reduce((somme, gain) => somme + gain.quantite, 0);
const bonusPub = (etat: Etat): number => maximum(reglage.bonusPubMinimum, parSeconde(etat) * reglage.bonusPubSecondes);

export class SceneExemple extends Phaser.Scene {
  private ctx!: Contexte;
  private etat: Etat = creerEtat(eq);
  private sauvegarde!: Sauvegarde<Etat>;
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
    this.sauvegarde = creerSauvegarde(portail, { cle: "usine.exemple", version: VERSION, migrer });
    this.etat = this.sauvegarde.charger() ?? creerEtat(eq);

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
    collecter(this.etat, eq, secondes);
    this.depuisSauvegarde += secondes;
    if (this.depuisSauvegarde >= reglages.intervalleSauvegarde) this.enregistrer();
    this.afficher();
  }

  private afficher(): void {
    const { t } = this.ctx.textes;
    const pieces = quantite(this.etat.stock, eq.monnaie);
    this.textePieces.setText(t("pieces", { n: pieces }));
    this.texteParSeconde.setText(t("parSeconde", { n: parSeconde(this.etat), niveau: niveau(this.etat, OBJET) }));
    const cout = coutAmelioration(this.etat, eq, OBJET);
    this.boutonAmeliorer.etiquette.setText(cout === undefined ? "" : t("ameliorer", { cout }));
    this.boutonAmeliorer.activer(cout !== undefined && pieces >= cout);
    this.boutonPub?.etiquette.setText(t("pubBonus", { n: bonusPub(this.etat) }));
  }

  private collecter(): void {
    const gain = geste(this.etat, eq, OBJET);
    const pointeur = this.input.activePointer;
    const texte = this.add
      .text(pointeur.worldX, pointeur.worldY - 40, this.ctx.textes.t("gain", { n: gain }), { fontFamily: reglages.police, fontSize: "40px", color: "#ffd45c", fontStyle: "bold" })
      .setOrigin(0.5);
    this.tweens.add({ targets: texte, y: texte.y - 90, alpha: 0, duration: 700, onComplete: () => texte.destroy() });
  }

  private ameliorer(): void {
    if (!ameliorer(this.etat, eq, OBJET)) return;
    this.enregistrer();
    if (niveau(this.etat, OBJET) % reglage.momentFortTousLes === 0) this.ctx.portail.momentFort();
    void this.ctx.portail.pubPause(); // moment calme ; le portail espace les pubs tout seul
  }

  private async regarderPub(): Promise<void> {
    const bonus = bonusPub(this.etat);
    if (await this.ctx.portail.pubRecompensee()) {
      ajouter(this.etat.stock, eq.monnaie, bonus);
      this.enregistrer();
    }
  }

  private enregistrer(): void {
    this.depuisSauvegarde = 0;
    this.sauvegarde.enregistrer(this.etat);
  }
}
