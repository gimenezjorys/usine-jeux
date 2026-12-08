// Les pubs de Tatou, en un seul endroit : quel bouton de pub montrer, quand, et ce qui se passe après.
// Règles (fiche, « Les pubs sur les portails », et CrazyGames) : une pub récompensée est toujours choisie (bouton vert
// avec l'icône vidéo) ; jamais pendant que Tatou creuse : « Vente × 2 » et « +3 dynamites » chez le marchand,
// « Robot × 2 » dans la fenêtre du retour, « Coffre × 2 » dans celle du coffre ; une seule proposition à la fois et
// jamais deux de suite dans la même minute ; aucun bouton sans pubs (itch.io) ; pub en échec : rien, le bouton
// disparaît, une ligne discrète. Pendant la pub, le portail coupe le son et arrête l'horloge du cœur (lancer.ts).
import Phaser from "phaser";
import type { Bouton } from "../../../commun/web/bouton.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import {
  acheterCharge, assezPourCharge, doublerCoffre, doublerProchaineVente, doublerRobot, momentPubPause, notePubVue, offrirDynamites,
  peutAcheterCharge, peutDoublerCoffre, peutDoublerRobot, peutDoublerVente, peutOffrirDynamites, prixCharge, sacAssezPleinPourPub, valeurSac,
} from "../coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { creerPlanche, dessinerPlanche, texteBois } from "./bois.ts";
import { aujourdhui } from "./ecran.ts";

const C = apparence.interface.boutons;
const L = reglages.largeur;
const H = reglages.hauteur;
const PROFONDEUR = 18; // au-dessus de l'écran du jeu (11), sous la boutique (20)
const PLACE_PUB = { x: L - 100 - 3 * 182, y: H - 58 }; // la place de « Vente × 2 » dans la rangée du marchand
const PLACE_CHARGE = { x: L - 100 - 2 * 182, y: H - 150 }; // au-dessus de « Vendre »
const FENETRE = { x: L / 2, y: H / 2 + 20, l: 560, h: 220 };

type Genre = "vente" | "dynamites" | "robot" | "coffre";

// Ce que la scène prête aux pubs.
export interface LiensPubs {
  partie: () => Partie;
  dire: (texte: string) => void;
  son: (nom: "clic" | "vente" | "erreur") => void;
  enregistrer: () => void;
  vendre: () => void; // vend le sac comme le bouton « Vendre » (pièces qui volent)
  bloque: () => boolean; // boutique ouverte, animation de la dalle : aucune proposition
}

export class Pubs {
  private scene: Phaser.Scene;
  private ctx: Contexte;
  private eq: EquilibrageTatou;
  private liens: LiensPubs;
  private boutons = {} as Record<Genre, Bouton>;
  private charge: Bouton;
  private fenetre: Phaser.GameObjects.Container;
  private titre: Phaser.GameObjects.Text;
  private fermer: Bouton;
  private ligne: Phaser.GameObjects.Text;
  private ouverte: "robot" | "coffre" | undefined; // la fenêtre ouverte
  private gainRobot = 0;
  private montree: Genre | undefined; // la proposition à l'écran
  private finDerniere = -Infinity; // secondes : la fin de la dernière proposition
  private enCours = false; // une pub joue

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageTatou, liens: LiensPubs) {
    this.scene = scene;
    this.ctx = ctx;
    this.eq = eq;
    this.liens = liens;
    const { t } = ctx.textes;
    const pubs = eq.creusage.pubs;
    const fixe = (b: Bouton): Bouton => {
      b.conteneur.setScrollFactor(0).setDepth(PROFONDEUR).setVisible(false);
      return b;
    };
    const bouton = (genre: Genre, x: number, y: number, texte: string, l = 220, h = 84): void => {
      this.boutons[genre] = fixe(creerPlanche(scene, {
        x, y, largeur: l, hauteur: h, texte, teinte: C.vert, icone: "icone-pub", taille: 26, rappel: () => void this.regarder(genre),
      }));
      // Le bouton respire doucement : on le remarque sans qu'il gêne.
      scene.tweens.add({ targets: this.boutons[genre].conteneur, scale: 1.07, duration: 650, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    };
    bouton("vente", PLACE_PUB.x, PLACE_PUB.y, "", 170, 82); // le gain s'écrit à chaque image (afficher)
    bouton("dynamites", PLACE_PUB.x, PLACE_PUB.y, t("pubs.dynamites", { n: pubs.dynamitesOffertes }), 170, 82);
    this.charge = fixe(creerPlanche(scene, {
      x: PLACE_CHARGE.x, y: PLACE_CHARGE.y, largeur: 170, hauteur: 82, texte: "", teinte: C.orange, taille: 22, rappel: () => this.acheter(),
    }));
    // La fenêtre du retour et du coffre : un panneau, la vidéo à regarder, et « Fermer ».
    const fond = scene.add.graphics();
    dessinerPlanche(fond, -FENETRE.l / 2, -FENETRE.h / 2, FENETRE.l, FENETRE.h, 26);
    this.titre = texteBois(scene, 0, -FENETRE.h / 2 + 50, "", 30).setOrigin(0.5);
    this.fenetre = scene.add.container(FENETRE.x, FENETRE.y, [fond, this.titre]).setScrollFactor(0).setDepth(PROFONDEUR).setVisible(false);
    bouton("robot", FENETRE.x - 110, FENETRE.y + 40, "");
    bouton("coffre", FENETRE.x - 110, FENETRE.y + 40, ""); // textes avec le gain : ouvrirFenetre
    this.fermer = fixe(creerPlanche(scene, {
      x: FENETRE.x + 150, y: FENETRE.y + 40, largeur: 170, hauteur: 70, texte: t("boutons.fermer"), teinte: C.bois, taille: 24,
      rappel: () => { this.liens.son("clic"); this.fermerFenetre(); },
    }));
    this.ligne = scene.add.text(L / 2, H - 130, "", { fontFamily: apparence.police, fontSize: "20px", color: apparence.bois.texteDoux })
      .setStroke(apparence.contour, 4).setOrigin(0.5).setScrollFactor(0).setDepth(PROFONDEUR).setAlpha(0);
  }

  private maintenant(): number {
    return this.scene.time.now / 1000;
  }

  private disponibles(): boolean {
    return this.ctx.portail.pubsDisponibles() && !this.enCours;
  }

  // ---- Les moments, appelés par la scène ----

  // Un retour (chargement, onglet revenu) : la fenêtre « Robot × 2 » si le gain le permet.
  retour(gain: number): void {
    if (!this.disponibles() || !peutDoublerRobot(this.liens.partie(), this.eq, gain)) return;
    this.gainRobot = gain;
    this.ouvrirFenetre("robot");
  }

  // Le coffre du jour vient d'être ouvert : la fenêtre « Coffre × 2 ».
  coffre(): void {
    if (this.disponibles() && peutDoublerCoffre(this.liens.partie(), aujourdhui())) this.ouvrirFenetre("coffre");
  }

  // La pub de pause de la couche qui s'ouvre (le joueur regarde la dalle se briser).
  pubCouche(): void {
    if (this.disponibles()) this.pubPause();
  }

  // Tatou arrive chez le marchand : une pub de pause si le moment est venu (jamais sur un bouton).
  arriveeSurface(): void {
    const p = this.liens.partie();
    if (!this.disponibles() || !momentPubPause(p, this.eq, this.maintenant())) return;
    this.pubPause();
  }

  // L'attente repart seulement si la pub a vraiment été montrée (trop tôt, sans pub ou en erreur : on réessaiera).
  private pubPause(): void {
    void this.ctx.portail.pubPause().then((vue) => { if (vue) notePubVue(this.liens.partie()); });
  }

  // Le joystick ne s'ouvre pas sur un bouton des pubs.
  surUnBouton(x: number, y: number): boolean {
    const objets = [...Object.values(this.boutons).map((b) => b.conteneur), this.charge.conteneur, this.fenetre];
    return objets.some((c) => c.visible && Math.abs(x - c.x) <= (c.displayWidth || FENETRE.l) / 2 && Math.abs(y - c.y) <= (c.displayHeight || FENETRE.h) / 2);
  }

  // ---- À chaque image ----

  afficher(): void {
    const p = this.liens.partie();
    const bloque = this.liens.bloque();
    const surface = p.lieu === "surface" && !bloque;
    // La fenêtre se ferme dès que Tatou repart creuser (ou quitte le marchand pour le coffre).
    if (this.ouverte === "robot" && (p.y >= 0 || p.lieu === "montee" || p.lieu === "descente")) this.fermerFenetre();
    if (this.ouverte === "coffre" && p.lieu !== "surface") this.fermerFenetre();
    this.choisir(surface ? this.candidat(p) : undefined);
    if (this.montree === "vente") this.ecrireVente(p);
    const prix = prixCharge(p, this.eq);
    this.charge.conteneur.setVisible(surface && peutAcheterCharge(p, this.eq));
    this.charge.activer(assezPourCharge(p, this.eq));
    const texte = this.ctx.textes.t("pubs.acheterCharge", { n: this.ctx.textes.nombre(prix) });
    if (this.charge.etiquette.text !== texte) this.charge.etiquette.setText(texte);
  }

  // « Vente × 2 » annonce ce qu'elle rapporte en plus : la valeur du sac × (multiplicateur − 1).
  private ecrireVente(p: Partie): void {
    const m = this.eq.creusage.pubs.multiplicateurVente;
    const gain = valeurSac(p, this.eq, aujourdhui()) * (m - 1);
    const texte = this.ctx.textes.t("pubs.venteDouble", { n: m, gain: Math.floor(gain) });
    const etiquette = this.boutons.vente.etiquette;
    if (etiquette.text !== texte) etiquette.setText(texte);
  }

  // Le bouton du marchand qui a le droit d'être proposé maintenant (fenêtre ouverte : aucun).
  private candidat(p: Partie): Genre | undefined {
    if (!this.disponibles() || this.ouverte !== undefined) return undefined;
    if (peutOffrirDynamites(p, this.eq)) return "dynamites";
    if (sacAssezPleinPourPub(p, this.eq) && peutDoublerVente(p)) return "vente";
    return undefined;
  }

  // Une seule proposition à la fois ; une nouvelle attend ecartPropositionsSecondes après la fin de la précédente.
  private choisir(genre: Genre | undefined): void {
    if (genre === this.montree) return;
    if (this.montree === "vente" || this.montree === "dynamites") {
      this.boutons[this.montree].conteneur.setVisible(false);
      this.montree = undefined;
      this.finDerniere = this.maintenant();
    }
    if (genre === undefined || this.maintenant() - this.finDerniere < this.eq.creusage.pubs.ecartPropositionsSecondes) return;
    this.montree = genre;
    if (genre === "vente") this.ecrireVente(this.liens.partie());
    this.boutons[genre].conteneur.setVisible(true);
  }

  private ouvrirFenetre(genre: "robot" | "coffre"): void {
    this.choisir(undefined);
    this.ouverte = genre;
    // Le titre dit ce qu'on a déjà, le bouton ce que la vidéo ajoute : l'envie vient du chiffre.
    const { t } = this.ctx.textes;
    const reglage = this.eq.creusage.pubs;
    const robot = genre === "robot";
    const deja = Math.floor(robot ? this.gainRobot : this.liens.partie().gainCoffre);
    const m = robot ? reglage.multiplicateurRobot : reglage.multiplicateurCoffre;
    this.titre.setText(t(robot ? "pubs.robotTitre" : "pubs.coffreTitre", { n: deja }));
    this.boutons[genre].etiquette.setText(t(robot ? "pubs.robotDouble" : "pubs.coffreDouble", { n: m, gain: Math.floor(deja * (m - 1)) }));
    this.fenetre.setVisible(true);
    this.boutons[genre].conteneur.setVisible(true);
    this.fermer.conteneur.setVisible(true);
  }

  private fermerFenetre(): void {
    if (this.ouverte === undefined) return;
    this.boutons[this.ouverte].conteneur.setVisible(false);
    this.ouverte = undefined;
    this.fenetre.setVisible(false);
    this.fermer.conteneur.setVisible(false);
    this.finDerniere = this.maintenant();
  }

  // ---- Regarder une pub, puis la récompense (seulement si elle est allée au bout) ----

  private async regarder(genre: Genre): Promise<void> {
    if (this.enCours) return;
    this.liens.son("clic");
    this.enCours = true;
    this.boutons[genre].conteneur.setVisible(false); // le bouton disparaît, quoi qu'il arrive
    const vue = await this.ctx.portail.pubRecompensee();
    this.enCours = false;
    if (this.montree === genre) this.montree = undefined;
    if (genre === this.ouverte) this.fermerFenetre();
    this.finDerniere = this.maintenant();
    if (!vue) return this.direBloquee();
    const p = this.liens.partie();
    notePubVue(p);
    if (this.recompenser(p, genre)) {
      this.liens.son("vente");
      this.liens.dire(this.ctx.textes.t("pubs.merci"));
    }
    this.liens.enregistrer();
  }

  private recompenser(p: Partie, genre: Genre): boolean {
    if (genre === "vente") {
      // La vidéo vend tout de suite le sac, doublé : le joueur voit ses pièces pleuvoir sans un clic de plus.
      if (!doublerProchaineVente(p, this.eq)) return false;
      this.liens.vendre();
      return false; // la vente a déjà son son et son « +n pièces »
    }
    if (genre === "dynamites") return offrirDynamites(p, this.eq);
    if (genre === "robot") return doublerRobot(p, this.eq, this.gainRobot) > 0;
    return doublerCoffre(p, this.eq, aujourdhui()) > 0;
  }

  private direBloquee(): void {
    this.scene.tweens.killTweensOf(this.ligne);
    this.ligne.setText(this.ctx.textes.t("pubs.bloquee")).setAlpha(1);
    this.scene.tweens.add({ targets: this.ligne, alpha: 0, delay: 2500, duration: 500 });
  }

  // L'alternative sans pub : une charge de dynamite en pièces.
  private acheter(): void {
    const p = this.liens.partie();
    if (!acheterCharge(p, this.eq)) {
      this.liens.son("erreur");
      this.liens.dire(this.ctx.textes.t("messages.pasAssez", { n: Math.ceil(prixCharge(p, this.eq) - (p.etat.stock[this.eq.monnaie] ?? 0)) }));
      return;
    }
    this.liens.son("vente");
    this.liens.enregistrer();
  }
}
