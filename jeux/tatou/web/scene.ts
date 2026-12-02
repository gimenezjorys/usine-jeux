// La scène de Tatou : le puits en coupe, la surface et son marchand, l'écran du jeu, les gestes (doigt, souris,
// clavier), les pubs du portail, le tutoriel et la sauvegarde. Toutes les règles viennent de ../coeur/index.ts.
import Phaser from "phaser";
import { avancer, calculerHorsLigne, encaisser } from "../../../commun/coeur/index.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";
import { changerLangue, contexte } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import { creerSauvegarde } from "../../../commun/web/sauvegarde.ts";
import type { Sauvegarde } from "../../../commun/web/sauvegarde.ts";
import { jouerSon } from "../../../commun/web/son.ts";
import type { RecetteSon } from "../../../commun/web/son.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import {
  ameliorerTatou, avancerTemps, briserDalle, capacite, chargerPartie, chargesMax, coffreDisponible, coucheDe,
  couchesOuvertes, coutTatou, creerPartie, devantDalle, doublerProchaineVente, filonDuJour, lancerDynamite,
  offrirDynamites, ouvrirCoffre, peutDoublerVente, pieces, prixDalle, redescendre, remonter, remplissageSac,
  sauvegarderPartie, toucher, vendreSac,
} from "../coeur/index.ts";
import type { ChargementTatou, Direction, EquilibrageTatou, Partie, SauvegardeTatouBrute } from "../coeur/index.ts";
import donnees from "../equilibrage.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import { creerBoutique } from "./boutique.ts";
import type { Boutique } from "./boutique.ts";
import { couleur, creerBoutonRond, creerPlanche, dessinerHautParleur, dessinerPlanche, dessinerPleinEcran, styleTexte, texteBois } from "./bois.ts";
import { LARGEUR_HUD, Puits, T, Tatou, centreX, centreY, dessinerSurface, eclairerCouche, marge, terre, texteFlottant, versLeSac } from "./dessin.ts";
import { lancerMusique } from "./musique.ts";
import { chargerTextures } from "./textures.ts";

const eq = donnees as EquilibrageTatou;
const CLE_SAUVEGARDE = "usine.tatou";
const VERSION_ENVELOPPE = 2; // 1 : la forme de l'ancien provisoire.ts, qui repart sur une partie neuve
const CLE_TUTORIEL = "usine.tatou.tutoriel";
const maintenant = (): number => Date.now() / 1000;
const aujourdhui = (): number => Math.floor(Date.now() / 86400000);
const graine = (): number => Math.floor(Math.random() * 2147483647);
const B = apparence.bois;
const TAILLES = apparence.tailles;

type NomSon = keyof typeof apparence.sons;
type Position = { x: number; y: number };
type NomBouton = "remonter" | "dynamite" | "dalle" | "pubDynamites" | "vendre" | "pubVente" | "boutique" | "redescendre" | "coffre" | "langue";

const DIRECTIONS: Record<string, Direction> = {
  ArrowLeft: "gauche", KeyA: "gauche", ArrowRight: "droite", KeyD: "droite", ArrowDown: "bas", KeyS: "bas",
};

// Les places de l'écran (le jeu fait 1280 x 720, mis à l'échelle de l'écran).
const GAUCHE = LARGEUR_HUD / 2;
const DROITE = reglages.largeur - LARGEUR_HUD / 2;
const RANGEES_BOUTONS = [150, 262, 374, 486, 598];
const ICONE_PIECES = { x: 36, y: 48 };
const ICONE_SAC = { x: 36, y: 110 };

export class SceneTatou extends Phaser.Scene {
  private ctx!: Contexte;
  private p!: Partie;
  private sauvegarde!: Sauvegarde<SauvegardeTatouBrute>;
  private puits!: Puits;
  private corde!: Phaser.GameObjects.Graphics;
  private tatou!: Tatou;
  private boutique!: Boutique;
  private hud: Record<string, Phaser.GameObjects.Text> = {};
  private iconePieces!: Phaser.GameObjects.Image;
  private iconeSac!: Phaser.GameObjects.Image;
  private iconeFilon!: Phaser.GameObjects.Image;
  private barreSac!: Phaser.GameObjects.Graphics;
  private pastilleCouche!: Phaser.GameObjects.Graphics;
  private boutons = {} as Record<NomBouton, Bouton>;
  private message!: Phaser.GameObjects.Text;
  private bulle!: Phaser.GameObjects.Container;
  private texteBulle!: Phaser.GameObjects.Text;
  private tutoriel = 0;
  private etapesTutoriel = 0;
  private occupe = false; // l'animation de la dalle bloque les gestes
  private figee = false; // le panneau de test recule la sauvegarde : plus d'enregistrement avant le rechargement
  private depuisSauvegarde = 0;
  private dernierSacPlein = -10;
  private cacheDepuis: number | undefined; // l'heure où l'onglet a été caché
  private remplissageAffiche = -1;
  private coucheAffichee = -1;

  constructor() {
    super("tatou");
  }

  preload(): void {
    chargerTextures(this);
  }

  create(): void {
    this.ctx = contexte(this);
    const { portail, textes } = this.ctx;
    document.title = textes.t("titre");
    const tourner = document.getElementById("tourner");
    if (tourner) tourner.textContent = textes.t("messages.tourner");
    this.sauvegarde = creerSauvegarde<SauvegardeTatouBrute>(portail, { cle: CLE_SAUVEGARDE, version: VERSION_ENVELOPPE, migrer: () => ({}) });
    const chargee = this.charger();
    this.p = chargee?.partie ?? creerPartie(eq, graine());

    this.cameras.main.setBackgroundColor(apparence.fond);
    dessinerSurface(this, eq);
    this.puits = new Puits(this, eq, () => this.p);
    this.corde = this.add.graphics().setDepth(4);
    this.tatou = new Tatou(this);
    const depart = this.positionVoulue();
    this.tatou.conteneur.setPosition(depart.x, depart.y);
    this.cameras.main.scrollY = depart.y - reglages.hauteur * 0.36;

    this.creerCommandes();
    this.creerEcran();
    this.boutique = creerBoutique(this, textes, () => this.p, eq, (id) => this.ameliorer(id), (ouverte) => this.boutiqueChange(ouverte));
    this.creerTutoriel(Number(portail.lire(CLE_TUTORIEL) ?? 0));
    lancerMusique(this);

    this.ctx.debug?.relier({
      lirePartie: () => this.p,
      reculerSauvegarde: (secondes) => {
        this.figee = true;
        this.sauvegarde.enregistrer(sauvegarderPartie(this.p, eq, maintenant() - secondes));
      },
    });
    if (chargee && chargee.gainHorsLigne >= 1) this.dire(textes.t("messages.horsLigne", { n: this.nombre(chargee.gainHorsLigne) }));
    this.game.events.on(Phaser.Core.Events.HIDDEN, () => this.cacher());
    this.game.events.on(Phaser.Core.Events.VISIBLE, () => this.revenir());
    portail.chargementFin();
    portail.partieDebut();
  }

  // Une sauvegarde ancienne, abîmée ou d'une autre forme : jamais de plantage, une partie neuve à la place.
  private charger(): ChargementTatou | undefined {
    try {
      const lue = this.sauvegarde.charger();
      return lue ? chargerPartie(eq, lue, maintenant()) : undefined;
    } catch {
      return undefined;
    }
  }

  update(temps: number, delta: number): void {
    const secondes = avancer(this.ctx.horloge, delta / 1000);
    const lieu = this.p.lieu;
    avancerTemps(this.p, eq, secondes);
    if (this.p.lieu !== lieu && this.p.lieu === "surface") this.arriverEnHaut();
    const rappel = this.p.lieu === "montee" || this.p.lieu === "descente";
    if (rappel || lieu !== this.p.lieu) this.suivreLeRappel(rappel);
    this.tatou.animer(rappel, temps, delta);
    this.depuisSauvegarde += secondes;
    if (this.depuisSauvegarde >= reglages.intervalleSauvegarde) this.enregistrer();
    const camera = this.cameras.main;
    const vise = this.tatou.conteneur.y - reglages.hauteur * 0.36;
    camera.scrollY += (vise - camera.scrollY) * Math.min(1, delta / 150);
    this.puits.mettreAJour(camera.scrollY, temps);
    this.afficher(temps);
  }

  // Où Tatou doit être : dans sa case, chez le marchand, ou entre les deux pendant le rappel (le temps du cœur).
  private positionVoulue(): Position {
    const p = this.p;
    const enBas = { x: centreX(eq, p.x), y: centreY(p.y) };
    const enHaut = { x: enBas.x, y: centreY(-1) };
    if (p.lieu === "fond") return enBas;
    if (p.lieu === "surface") return enHaut;
    const total = eq.creusage.trajetSecondes;
    const fait = total > 0 ? 1 - p.trajet / total : 1;
    const k = 0.5 - 0.5 * Math.cos(Math.PI * fait);
    const [de, vers] = p.lieu === "montee" ? [enBas, enHaut] : [enHaut, enBas];
    return { x: de.x, y: de.y + (vers.y - de.y) * k };
  }

  private suivreLeRappel(rappel: boolean): void {
    const pos = this.positionVoulue();
    this.tweens.killTweensOf(this.tatou.conteneur);
    this.tatou.conteneur.setPosition(pos.x, pos.y);
    this.corde.clear();
    if (rappel) this.corde.lineStyle(5, 0xd9c08c).lineBetween(pos.x, centreY(-1) - 150, pos.x, pos.y - 30);
  }

  private arriverEnHaut(): void {
    this.enregistrer();
  }

  // ---- Commandes : toucher une case voisine, ou le clavier ----

  private creerCommandes(): void {
    const zone = this.add.zone(marge(eq), 0, eq.creusage.largeurPuits * T, reglages.hauteur).setOrigin(0).setScrollFactor(0).setDepth(2);
    zone.setInteractive().on("pointerdown", (pointeur: Phaser.Input.Pointer) => this.toucherEcran(pointeur));
    this.input.keyboard?.addCapture("SPACE,UP,DOWN,LEFT,RIGHT");
    this.input.keyboard?.on("keydown", (e: KeyboardEvent) => {
      if (DIRECTIONS[e.code]) this.creuser(DIRECTIONS[e.code]!);
      else if (e.code === "ArrowUp" || e.code === "KeyW") this.remonter();
      else if (e.code === "Space") this.dynamite();
    });
  }

  // Indulgent pour les gros doigts : une case visée plus bas que Tatou creuse en dessous.
  private toucherEcran(pointeur: Phaser.Input.Pointer): void {
    if (this.p.lieu === "surface") return this.redescendre();
    const monde = this.cameras.main.getWorldPoint(pointeur.x, pointeur.y);
    const dx = Math.floor((monde.x - marge(eq)) / T) - this.p.x;
    const dy = Math.floor(monde.y / T) - this.p.y;
    if (dy > 0 && Math.abs(dx) <= dy) this.creuser("bas");
    else if (dx !== 0) this.creuser(dx < 0 ? "gauche" : "droite");
  }

  private creuser(direction: Direction): void {
    if (this.occupe || this.boutique.ouverte()) return;
    const p = this.p;
    if (p.lieu === "surface") return this.redescendre();
    if (p.lieu !== "fond") return;
    if (direction !== "bas") this.tatou.regarder(direction === "gauche");
    const avant = { x: p.x, y: p.y };
    const vise = { x: p.x + (direction === "gauche" ? -1 : direction === "droite" ? 1 : 0), y: p.y + (direction === "bas" ? 1 : 0) };
    const r = toucher(p, eq, direction);
    const { t } = this.ctx.textes;
    if (r.type === "fissure") {
      this.son("creuser");
      this.tatou.creuser();
      this.terreDe(vise.x, vise.y, 3);
    } else if (r.type === "casse") {
      this.son("casser");
      this.tatou.creuser();
      this.terreDe(r.x, r.y, 8);
      this.ramasser(r.butin, r.x, r.y, 0);
      if (r.sacPlein) this.sacPlein();
      this.etapeFaite(0);
    } else if (r.type === "tropDur") {
      this.son("erreur");
      this.dire(t("messages.tropDur"));
    } else if (r.type === "dalle") {
      if (r.prix === undefined) this.dire(t("messages.fondDuMonde"));
      else this.dire(t("messages.dalle", { couche: this.nomCouche(couchesOuvertes(p, eq)) }));
    }
    this.puits.rafraichir();
    this.placerTatou(avant);
  }

  private placerTatou(avant: Position): void {
    if (avant.x === this.p.x && avant.y === this.p.y) return;
    const chute = Math.max(0, this.p.y - avant.y);
    this.tatou.marche = chute === 0;
    this.tweens.add({
      targets: this.tatou.conteneur, x: centreX(eq, this.p.x), y: centreY(this.p.y),
      duration: chute > 0 ? 90 + chute * 45 : 160, ease: chute > 0 ? "Quad.In" : "Sine.Out",
      onComplete: () => { this.tatou.marche = false; },
    });
  }

  private terreDe(x: number, y: number, nombre: number): void {
    terre(this, centreX(eq, x), centreY(y), coucheDe(eq, Math.max(0, y)).couche, nombre);
  }

  // Le minerai saute vers le sac (retard : pour échelonner ceux de la dynamite).
  private ramasser(butin: string | undefined, x: number, y: number, retard: number): void {
    if (!butin) return;
    const { t } = this.ctx.textes;
    const pepite = butin === eq.creusage.pepite.ressource;
    const camera = this.cameras.main;
    const depart = { x: centreX(eq, x), y: centreY(y) - camera.scrollY };
    texteFlottant(this, centreX(eq, x), centreY(y) - 30, t(`ressources.${butin}`), pepite ? 40 : TAILLES.texte);
    this.time.delayedCall(retard, () => versLeSac(this, depart, ICONE_SAC, `minerai-${butin}`, () => {
      texteFlottant(this, LARGEUR_HUD - 34, ICONE_SAC.y - 6, "+1", TAILLES.flottant, true);
      this.rebond(this.iconeSac);
    }));
    this.son(pepite ? "pepite" : "minerai");
    if (pepite) {
      this.dire(t("messages.pepite"));
      this.cameras.main.shake(250, 0.006);
      this.ctx.portail.momentFort();
    }
    this.etapeFaite(1);
  }

  private sacPlein(): void {
    if (this.time.now / 1000 - this.dernierSacPlein < 3) return;
    this.dernierSacPlein = this.time.now / 1000;
    this.dire(this.ctx.textes.t("messages.sacPlein"));
  }

  private rebond(objet: Phaser.GameObjects.Image): void {
    this.tweens.killTweensOf(objet);
    objet.setScale(1);
    this.tweens.add({ targets: objet, scale: 1.3, duration: 90, yoyo: true });
  }

  // ---- Remonter, vendre, redescendre ----

  private remonter(): void {
    if (this.occupe || this.boutique.ouverte() || this.p.y < 0) return;
    remonter(this.p, eq);
  }

  private redescendre(): void {
    if (this.occupe || this.boutique.ouverte()) return;
    redescendre(this.p, eq);
  }

  private vendre(): void {
    const gain = vendreSac(this.p, eq, aujourdhui());
    if (gain <= 0) return;
    this.son("vente");
    const echoppe = { x: centreX(eq, eq.creusage.largeurPuits - 2), y: -110 };
    texteFlottant(this, echoppe.x, echoppe.y, this.ctx.textes.t("messages.vente", { n: this.nombre(gain) }), 44);
    this.pleuvoirPieces(echoppe);
    this.etapeFaite(2);
    this.enregistrer();
  }

  // Quelques pièces volent de l'échoppe jusqu'au compteur.
  private pleuvoirPieces(depuis: Position): void {
    const depart = { x: depuis.x, y: depuis.y - this.cameras.main.scrollY };
    for (let i = 0; i < 5; i++) {
      this.time.delayedCall(i * 70, () => versLeSac(this, depart, ICONE_PIECES, "icone-piece", () => this.rebond(this.iconePieces)));
    }
  }

  private ameliorer(id: string): void {
    if (!ameliorerTatou(this.p, eq, id)) {
      this.son("erreur");
      this.dire(this.ctx.textes.t("messages.pasAssez", { n: this.nombre(Math.ceil((coutTatou(this.p, eq, id) ?? 0) - pieces(this.p, eq))) }));
      return;
    }
    this.son("minerai");
    this.etapeFaite(3);
    this.boutique.rafraichir();
    this.enregistrer();
  }

  private ouvrirCoffre(): void {
    const montant = ouvrirCoffre(this.p, eq, aujourdhui());
    if (montant <= 0) return;
    const { t } = this.ctx.textes;
    this.son("vente");
    this.pleuvoirPieces({ x: DROITE - LARGEUR_HUD, y: RANGEES_BOUTONS[4]! + this.cameras.main.scrollY });
    this.dire(`${t("quotidien.titre")} : ${t("quotidien.contenu", { n: this.nombre(montant) })} · ${t("quotidien.serie", { n: this.p.serie })}`);
    this.enregistrer();
  }

  private boutiqueChange(ouverte: boolean): void {
    if (ouverte) {
      this.tweens.killTweensOf(this.message);
      this.message.setAlpha(0);
    }
    this.montrerTutoriel();
  }

  // ---- Dynamite et dalle ----

  private dynamite(): void {
    if (this.occupe || this.boutique.ouverte() || this.p.lieu !== "fond") return;
    const avant = { x: this.p.x, y: this.p.y };
    const { t } = this.ctx.textes;
    const r = lancerDynamite(this.p, eq);
    if (r.cassees.length === 0) {
      this.son("erreur");
      if (this.p.charges < 1) this.dire(t("messages.plusDeDynamite", { n: Math.ceil(eq.creusage.dynamite.rechargeSecondes - this.p.recharge) }));
      else this.dire(t("messages.tropDur"));
      return;
    }
    this.son("boum");
    this.cameras.main.flash(80, 255, 255, 255);
    this.cameras.main.shake(250, 0.006);
    for (const c of r.cassees) this.terreDe(c.x, c.y, 6);
    r.butins.forEach((butin, i) => this.ramasser(butin, avant.x, avant.y + 1, i * 90));
    if (r.sacPlein) this.sacPlein();
    this.puits.rafraichir();
    this.placerTatou(avant);
  }

  private briserDalle(): void {
    if (this.occupe || this.boutique.ouverte()) return;
    const prix = prixDalle(this.p, eq) ?? 0;
    const rangee = this.p.y + 1;
    const avant = { x: this.p.x, y: this.p.y };
    if (!briserDalle(this.p, eq)) {
      this.son("erreur");
      this.dire(this.ctx.textes.t("messages.pasAssez", { n: this.nombre(Math.ceil(prix - pieces(this.p, eq))) }));
      return;
    }
    this.occupe = true;
    void this.ctx.portail.pubPause(); // la seule pub de pause du jeu, dès le début de l'animation : le joueur regarde, ses gestes sont bloqués
    const nouvelle = couchesOuvertes(this.p, eq) - 1;
    this.son("dalle");
    this.cameras.main.shake(600, 0.01);
    this.cameras.main.flash(500, 159, 232, 255);
    for (let x = 0; x < eq.creusage.largeurPuits; x++) this.terreDe(x, rangee, 5);
    eclairerCouche(this, eq, rangee, nouvelle);
    this.puits.rafraichir();
    this.dire(this.ctx.textes.t("messages.coucheOuverte", { couche: this.nomCouche(nouvelle) }));
    this.ctx.portail.momentFort();
    this.etapeFaite(4);
    this.time.delayedCall(1200, () => {
      this.occupe = false;
      this.placerTatou(avant);
      this.enregistrer();
    });
  }

  // ---- Pubs récompensées (rien sur itch.io : les boutons n'apparaissent pas) ----

  private async regarderPubVente(): Promise<void> {
    const { t } = this.ctx.textes;
    if (!(await this.ctx.portail.pubRecompensee())) return this.dire(t("pubs.indisponible"));
    if (doublerProchaineVente(this.p, eq)) this.dire(t("pubs.merci"));
  }

  private async regarderPubDynamites(): Promise<void> {
    const { t } = this.ctx.textes;
    if (!(await this.ctx.portail.pubRecompensee())) return this.dire(t("pubs.indisponible"));
    if (offrirDynamites(this.p, eq)) this.dire(t("pubs.merci"));
  }

  // ---- L'écran du jeu : deux panneaux de bois, les compteurs à gauche, les boutons à droite ----

  private creerEcran(): void {
    const { t } = this.ctx.textes;
    const fond = this.add.graphics().setScrollFactor(0).setDepth(10);
    dessinerPlanche(fond, -24, -24, LARGEUR_HUD + 24, reglages.hauteur + 48, 24);
    dessinerPlanche(fond, reglages.largeur - LARGEUR_HUD, -24, LARGEUR_HUD + 24, reglages.hauteur + 48, 24);
    const fixe = <O extends Phaser.GameObjects.Components.ScrollFactor & Phaser.GameObjects.Components.Depth>(objet: O): O => {
      objet.setScrollFactor(0).setDepth(11);
      return objet;
    };
    this.iconePieces = fixe(this.add.image(ICONE_PIECES.x, ICONE_PIECES.y, "icone-piece"));
    this.hud.pieces = fixe(texteBois(this, 64, ICONE_PIECES.y, "", TAILLES.pieces, B.or).setOrigin(0, 0.5));
    this.iconeSac = fixe(this.add.image(ICONE_SAC.x, ICONE_SAC.y, "icone-sac"));
    this.hud.sac = fixe(texteBois(this, 64, ICONE_SAC.y, "", TAILLES.valeur).setOrigin(0, 0.5));
    this.barreSac = fixe(this.add.graphics());
    this.hud.profondeur = fixe(texteBois(this, GAUCHE, 172, "", 26).setOrigin(0.5, 0).setAlign("center").setLineSpacing(-4));
    this.hud.record = fixe(texteBois(this, GAUCHE, 248, "", TAILLES.texte, B.texteDoux).setOrigin(0.5, 0));
    this.pastilleCouche = fixe(this.add.graphics());
    this.hud.couche = fixe(texteBois(this, GAUCHE, 318, "", 26).setOrigin(0.5));
    this.hud.filonTitre = fixe(texteBois(this, GAUCHE, 380, t("quotidien.filonTitre"), TAILLES.texte, B.texteDoux).setOrigin(0.5));
    this.iconeFilon = fixe(this.add.image(GAUCHE, 428, "minerai-galet"));
    this.hud.filon = fixe(texteBois(this, GAUCHE, 474, "", TAILLES.texte, B.or).setOrigin(0.5));

    const bouton = (nom: NomBouton, x: number, y: number, texte: string, rappel: () => void, icone?: string): void => {
      this.boutons[nom] = creerPlanche(this, { x, y, largeur: 176, hauteur: 92, texte, icone, rappel: () => { this.son("clic"); rappel(); } });
      fixe(this.boutons[nom].conteneur);
    };
    const [a, b, c, d, e] = RANGEES_BOUTONS as [number, number, number, number, number];
    const n = eq.creusage.pubs;
    bouton("remonter", DROITE, a, t("boutons.remonter"), () => this.remonter());
    bouton("dynamite", DROITE, b, "", () => this.dynamite());
    bouton("dalle", DROITE, c, "", () => this.briserDalle());
    bouton("pubDynamites", DROITE, d, t("pubs.dynamites", { n: n.dynamitesOffertes }), () => void this.regarderPubDynamites(), "icone-pub");
    bouton("vendre", DROITE, a, t("boutons.vendre"), () => this.vendre());
    bouton("pubVente", DROITE, b, t("pubs.venteDouble", { n: n.multiplicateurVente }), () => void this.regarderPubVente(), "icone-pub");
    bouton("boutique", DROITE, c, t("boutons.boutique"), () => this.boutique.ouvrir());
    bouton("redescendre", DROITE, d, t("boutons.redescendre"), () => this.redescendre());
    bouton("coffre", DROITE, e, t("boutons.ouvrirCoffre"), () => this.ouvrirCoffre());
    bouton("langue", GAUCHE, 652, t("boutons.langue"), () => {
      this.enregistrer();
      changerLangue(this.ctx.portail, this.ctx.textes.langue === "fr" ? "en" : "fr");
    });
    this.boutons.langue.conteneur.setScale(0.9);
    this.creerBoutonsRonds();

    this.message = this.add.text(reglages.largeur / 2, 118, "", { ...styleTexte(TAILLES.message), align: "center", wordWrap: { width: 820 } })
      .setStroke(apparence.contour, 7).setOrigin(0.5).setScrollFactor(0).setDepth(25).setAlpha(0);
  }

  // Le son (gardé par le portail) et le plein écran (absent si l'appareil ne sait pas faire, comme sur iPhone).
  private creerBoutonsRonds(): void {
    const pleinEcran = this.sys.game.device.fullscreen.available;
    const xSon = pleinEcran ? DROITE - 44 : DROITE;
    const son = this.ctx.son;
    const boutonSon = creerBoutonRond(this, xSon, 52, (g) => dessinerHautParleur(g, son.coupe()), () => {
      son.basculer();
      dessinerHautParleur(boutonSon.conteneur.getData("icone") as Phaser.GameObjects.Graphics, son.coupe());
    });
    boutonSon.conteneur.setScrollFactor(0).setDepth(11);
    if (!pleinEcran) return;
    creerBoutonRond(this, DROITE + 44, 52, dessinerPleinEcran, () => {
      if (this.scale.isFullscreen) this.scale.stopFullscreen();
      else this.scale.startFullscreen();
    }).conteneur.setScrollFactor(0).setDepth(11);
  }

  private afficher(temps: number): void {
    const { t } = this.ctx.textes;
    const p = this.p;
    const rempli = remplissageSac(p, eq);
    const max = capacite(p, eq);
    const plein = rempli >= max;
    const argent = this.nombre(pieces(p, eq));
    this.hud.pieces!.setText(argent).setFontSize(argent.length > 7 ? 26 : TAILLES.pieces);
    this.hud.sac!.setText(t("affichage.sac", { n: rempli, max })).setColor(plein ? B.rouge : B.texte);
    if (rempli !== this.remplissageAffiche) this.dessinerBarreSac(rempli, max);
    this.hud.profondeur!.setText(t("affichage.profondeur", { n: Math.max(0, p.y + 1) }));
    this.hud.record!.setText(t("affichage.record", { n: Math.max(0, p.record + 1) }));
    const couche = coucheDe(eq, Math.max(0, p.y)).couche;
    if (couche !== this.coucheAffichee) this.dessinerPastille(couche);
    const filon = filonDuJour(p, eq, aujourdhui());
    this.iconeFilon.setVisible(filon !== undefined);
    if (filon !== undefined) {
      this.iconeFilon.setTexture(`minerai-${filon}`);
      this.hud.filon!.setText(t("quotidien.filonCourt", { ressource: t(`ressources.${filon}`), n: eq.creusage.quotidien.multiplicateurFilon }));
    }

    const pubs = this.ctx.portail.pubsDisponibles();
    const b = this.boutons;
    const fond = p.lieu === "fond" && !this.occupe;
    const surface = p.lieu === "surface" && !this.occupe;
    b.remonter.conteneur.setVisible(fond && p.y >= 0).setScale(plein ? 1 + 0.05 * Math.sin(temps / 120) : 1);
    b.dynamite.conteneur.setVisible(fond).setAlpha(p.charges > 0 ? 1 : 0.6);
    b.dynamite.etiquette.setText(`${t("boutons.dynamite")}\n${t("affichage.charges", { n: p.charges, max: chargesMax(p, eq) })}`);
    const dalle = devantDalle(p, eq) ? prixDalle(p, eq) : undefined;
    b.dalle.conteneur.setVisible(fond && dalle !== undefined);
    b.dalle.etiquette.setText(`${t("boutons.briserDalle")}\n${t("affichage.prix", { n: this.nombre(dalle ?? 0) })}`);
    b.pubDynamites.conteneur.setVisible(fond && pubs && p.charges === 0);
    b.vendre.conteneur.setVisible(surface);
    b.vendre.activer(rempli > 0);
    b.pubVente.conteneur.setVisible(surface && pubs && rempli > 0 && peutDoublerVente(p));
    b.boutique.conteneur.setVisible(surface);
    b.redescendre.conteneur.setVisible(surface);
    b.coffre.conteneur.setVisible(surface && coffreDisponible(p, aujourdhui()));
    b.langue.conteneur.setVisible(surface || (fond && p.y < 0));
    if (this.boutique.ouverte()) this.boutique.rafraichir();
  }

  private dessinerBarreSac(rempli: number, max: number): void {
    this.remplissageAffiche = rempli;
    const g = this.barreSac.clear();
    const l = LARGEUR_HUD - 44;
    g.fillStyle(couleur(B.ombreTexte)).fillRoundedRect(22, 138, l, 16, 8);
    const part = max > 0 ? Math.min(1, rempli / max) : 0;
    if (part > 0) g.fillStyle(couleur(part >= 1 ? B.rouge : B.vert)).fillRoundedRect(22, 138, Math.max(16, l * part), 16, 8);
    g.lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(22, 138, l, 16, 8);
  }

  // Le nom de la couche, sur une pastille de sa couleur.
  private dessinerPastille(couche: number): void {
    this.coucheAffichee = couche;
    const teintes = apparence.couches[Math.min(couche, apparence.couches.length - 1)]!;
    this.pastilleCouche.clear().fillStyle(couleur(teintes.moyen)).fillRoundedRect(GAUCHE - 78, 296, 156, 44, 14)
      .lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(GAUCHE - 78, 296, 156, 44, 14);
    this.hud.couche!.setText(this.nomCouche(couche));
  }

  private nombre(n: number): string {
    return this.ctx.textes.nombre(Math.floor(n));
  }

  private nomCouche(index: number): string {
    return this.ctx.textes.t(`couches.${eq.creusage.couches[Math.min(index, eq.creusage.couches.length - 1)]!.zone}`);
  }

  private dire(texte: string): void {
    if (this.boutique?.ouverte()) return; // la boutique couvre l'écran : le message attendrait derrière
    this.tweens.killTweensOf(this.message);
    this.message.setText(texte).setAlpha(1);
    this.tweens.add({ targets: this.message, alpha: 0, delay: apparence.dureeMessage * 1000, duration: 400 });
  }

  private son(nom: NomSon): void {
    jouerSon(this.game, apparence.sons[nom] as RecetteSon);
  }

  // ---- Tutoriel : 5 phrases à la première partie, chacune passe quand le geste est fait (ou d'un toucher) ----

  private creerTutoriel(etape: number): void {
    const { t } = this.ctx.textes;
    while (t(`tutoriel.${this.etapesTutoriel}`) !== `tutoriel.${this.etapesTutoriel}`) this.etapesTutoriel++;
    this.tutoriel = etape;
    const largeur = eq.creusage.largeurPuits * T - 80;
    const fond = this.add.graphics().fillStyle(couleur(B.papier)).fillRoundedRect(-largeur / 2, -42, largeur, 84, 18)
      .lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(-largeur / 2, -42, largeur, 84, 18);
    this.texteBulle = this.add.text(0, 0, "", { ...styleTexte(TAILLES.texte, B.encre), align: "center", wordWrap: { width: largeur - 40 } }).setOrigin(0.5);
    this.bulle = this.add.container(reglages.largeur / 2, 662, [fond, this.texteBulle]).setSize(largeur, 84).setScrollFactor(0).setDepth(22);
    this.bulle.setInteractive().on("pointerup", () => this.etapeFaite(this.tutoriel));
    this.montrerTutoriel();
  }

  // La bulle se cache quand la boutique est ouverte (elle couvrait « Fermer ») et revient à sa fermeture.
  private montrerTutoriel(): void {
    const fini = this.tutoriel >= this.etapesTutoriel;
    this.bulle.setVisible(!fini && !this.boutique?.ouverte());
    if (!fini) this.texteBulle.setText(this.ctx.textes.t(`tutoriel.${this.tutoriel}`));
  }

  private etapeFaite(etape: number): void {
    if (this.tutoriel !== etape) return;
    this.tutoriel += 1;
    this.ctx.portail.ecrire(CLE_TUTORIEL, String(this.tutoriel));
    this.montrerTutoriel();
  }

  // ---- Onglet caché puis revenu : sauvegarde, puis le robot compte l'absence comme au chargement ----

  private cacher(): void {
    this.enregistrer();
    this.cacheDepuis = maintenant();
  }

  private revenir(): void {
    if (this.cacheDepuis === undefined) return;
    const absence = maintenant() - this.cacheDepuis;
    this.cacheDepuis = undefined;
    if (!(absence > 0)) return;
    let gain = 0;
    const gains = calculerHorsLigne(this.p.etat, eq, absence);
    for (const g of gains) if (g.ressource === eq.monnaie) gain += g.quantite;
    encaisser(this.p.etat.stock, gains);
    if (gain >= 1) this.dire(this.ctx.textes.t("messages.horsLigne", { n: this.nombre(gain) }));
  }

  private enregistrer(): void {
    if (this.figee) return;
    this.depuisSauvegarde = 0;
    this.sauvegarde.enregistrer(sauvegarderPartie(this.p, eq, maintenant()));
  }
}
