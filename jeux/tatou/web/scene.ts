// La scène de Tatou : le puits en coupe, la surface et son marchand, les gestes (doigt, joystick, souris, clavier, manette),
// les pubs du portail et la sauvegarde. Toutes les règles viennent de ../coeur/index.ts ;
// l'écran du jeu est dans ecran.ts, le tutoriel dans tutoriel.ts, les dessins dans dessin.ts.
import Phaser from "phaser";
import { avancer, calculerHorsLigne, encaisser } from "../../../commun/coeur/index.ts";
import { creerRepeteur } from "../../../commun/web/joystick-calcul.ts";
import { creerJoystick, versLaFenetre, versLeJeu } from "../../../commun/web/joystick.ts";
import type { Joystick } from "../../../commun/web/joystick.ts";
import { changerLangue, contexte } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import { creerSauvegarde } from "../../../commun/web/sauvegarde.ts";
import type { Sauvegarde } from "../../../commun/web/sauvegarde.ts";
import { jouerSon } from "../../../commun/web/son.ts";
import type { RecetteSon } from "../../../commun/web/son.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import {
  ameliorerTatou, avancerTemps, briserDalle, chargerPartie, coucheDe, couchesOuvertes, coutTatou, creerPartie,
  doublerProchaineVente, etatCase, lancerDynamite, offrirDynamites, ouvrirCoffre, pieces, prixDalle, redescendre, remonter,
  fondDuMonde, sauvegarderPartie, toucher, toucherCase, vendreSac,
} from "../coeur/index.ts";
import type { Case, ChargementTatou, Direction, ResultatToucher, EquilibrageTatou, Partie, SauvegardeTatouBrute } from "../coeur/index.ts";
import donnees from "../equilibrage.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import { creerBoutique } from "./boutique.ts";
import type { Boutique } from "./boutique.ts";
import { LARGEUR_HUD, Puits, T, Tatou, centreX, centreY, dessinerSurface, eclairerCouche, marge, terre, texteFlottant, versLeSac } from "./dessin.ts";
import { DROITE, Ecran, ICONE_PIECES, ICONE_SAC, RANGEES_BOUTONS, aujourdhui } from "./ecran.ts";
import { lancerMusique } from "./musique.ts";
import { chargerImages, chargerTextures, poserImages } from "./textures.ts";
import { Titre } from "./titre.ts";
import { BULLES, Tutoriel } from "./tutoriel.ts";

const eq = donnees as EquilibrageTatou;
const CLE_SAUVEGARDE = "usine.tatou";
const VERSION_ENVELOPPE = 2; // 1 : la forme de l'ancien provisoire.ts, qui repart sur une partie neuve
const maintenant = (): number => Date.now() / 1000;
const graine = (): number => Math.floor(Math.random() * 2147483647);
const TAILLES = apparence.tailles;

type NomSon = keyof typeof apparence.sons;
type Position = { x: number; y: number };

const DIRECTIONS: Record<string, Direction> = {
  ArrowLeft: "gauche", KeyA: "gauche", ArrowRight: "droite", KeyD: "droite", ArrowDown: "bas", KeyS: "bas",
};


export class SceneTatou extends Phaser.Scene {
  private ctx!: Contexte;
  private p!: Partie;
  private sauvegarde!: Sauvegarde<SauvegardeTatouBrute>;
  private puits!: Puits;
  private corde!: Phaser.GameObjects.Graphics;
  private tatou!: Tatou;
  private boutique!: Boutique;
  private ecran!: Ecran;
  private tutoriel!: Tutoriel;
  private titre!: Titre;
  private finAnnoncee = false; // le fond du monde est dit une seule fois (déjà atteint au chargement : rien)
  private occupe = false; // l'animation de la dalle bloque les gestes
  private figee = false; // le panneau de test recule la sauvegarde : plus d'enregistrement avant le rechargement
  private depuisSauvegarde = 0;
  private dernierSacPlein = -10;
  private cacheDepuis: number | undefined; // l'heure où l'onglet a été caché
  private joystick!: Joystick;
  private repeteur = creerRepeteur(reglages.joystick.repetition);
  private remonteeDemandee = false; // une remontée par poussée vers le haut

  constructor() {
    super("tatou");
  }

  preload(): void {
    chargerTextures(this);
    chargerImages(this);
  }

  create(): void {
    poserImages(this);
    this.ctx = contexte(this);
    const { portail, textes } = this.ctx;
    document.title = textes.t("titre");
    const tourner = document.getElementById("tourner");
    if (tourner) tourner.textContent = textes.t("messages.tourner");
    this.sauvegarde = creerSauvegarde<SauvegardeTatouBrute>(portail, { cle: CLE_SAUVEGARDE, version: VERSION_ENVELOPPE, migrer: () => ({}) });
    const chargee = this.charger();
    this.p = chargee?.partie ?? creerPartie(eq, graine());
    this.finAnnoncee = fondDuMonde(this.p, eq);

    this.cameras.main.setBackgroundColor(apparence.fond);
    dessinerSurface(this, eq);
    this.puits = new Puits(this, eq, () => this.p);
    this.corde = this.add.graphics().setDepth(4);
    this.tatou = new Tatou(this);
    const depart = this.positionVoulue();
    this.tatou.conteneur.setPosition(depart.x, depart.y);
    this.cameras.main.scrollY = depart.y - reglages.hauteur * 0.36;

    this.creerCommandes();
    this.ecran = new Ecran(this, this.ctx, eq, {
      remonter: () => this.remonter(), dynamite: () => this.dynamite(), dalle: () => this.briserDalle(),
      pubDynamites: () => void this.regarderPubDynamites(), vendre: () => this.vendre(), pubVente: () => void this.regarderPubVente(),
      boutique: () => this.boutique.ouvrir(), redescendre: () => this.redescendre(), coffre: () => this.ouvrirCoffre(),
      langue: () => {
        this.enregistrer();
        changerLangue(portail, textes.langue === "fr" ? "en" : "fr");
      },
    }, () => this.son("clic"));
    this.boutique = creerBoutique(this, textes, () => this.p, eq, (id) => this.ameliorer(id), (ouverte) => {
      if (ouverte) this.ecran.cacherMessage();
      this.tutoriel.cacher(ouverte);
      this.majPartie();
    });
    this.tutoriel = new Tutoriel(this, textes, portail, eq.creusage.largeurPuits * T - 80);
    lancerMusique(this);

    this.ctx.debug?.relier({
      lirePartie: () => this.p,
      reculerSauvegarde: (secondes) => {
        this.figee = true;
        this.sauvegarde.enregistrer(sauvegarderPartie(this.p, eq, maintenant() - secondes));
      },
    });
    this.game.events.on(Phaser.Core.Events.HIDDEN, () => this.cacher());
    this.game.events.on(Phaser.Core.Events.VISIBLE, () => this.revenir());
    this.titre = new Titre(this, textes, () => {
      this.tutoriel.cacher(false);
      this.majPartie();
      if (chargee && chargee.gainHorsLigne >= 1) this.dire(textes.t("messages.horsLigne", { n: Math.floor(chargee.gainHorsLigne) }));
    });
    this.creerJoystick();
    portail.chargementFin();
  }

  // gameplayStart et gameplayStop du portail : en partie seulement après l'écran titre,
  // boutique fermée et onglet visible (pendant une pub, le portail s'en charge).
  private majPartie(): void {
    const enJeu = !this.titre.visible() && !this.boutique.ouverte() && !document.hidden;
    if (enJeu) this.ctx.portail.partieDebut();
    else this.ctx.portail.partieFin();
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
    const secondes = this.titre.visible() ? 0 : avancer(this.ctx.horloge, delta / 1000);
    const lieu = this.p.lieu;
    avancerTemps(this.p, eq, secondes);
    if (this.p.lieu !== lieu && this.p.lieu === "surface") this.enregistrer();
    const rappel = this.p.lieu === "montee" || this.p.lieu === "descente";
    if (rappel || lieu !== this.p.lieu) this.suivreLeRappel(rappel);
    this.tatou.animer(rappel, temps, delta);
    this.depuisSauvegarde += secondes;
    if (this.depuisSauvegarde >= reglages.intervalleSauvegarde) this.enregistrer();
    const camera = this.cameras.main;
    const vise = this.tatou.conteneur.y - reglages.hauteur * 0.36;
    camera.scrollY += (vise - camera.scrollY) * Math.min(1, delta / 150);
    this.puits.mettreAJour(camera.scrollY, temps);
    if (!this.finAnnoncee && fondDuMonde(this.p, eq)) this.annoncerFond();
    this.ecran.afficher(this.p, this.occupe, temps);
    if (this.boutique.ouverte()) this.boutique.rafraichir();
    this.piloterAuJoystick(temps);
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

  // ---- Commandes : toucher une case voisine, ou le clavier ----

  private creerCommandes(): void {
    const zone = this.add.zone(marge(eq), 0, eq.creusage.largeurPuits * T, reglages.hauteur).setOrigin(0).setScrollFactor(0).setDepth(2);
    zone.setInteractive().on("pointerdown", (pointeur: Phaser.Input.Pointer) => this.toucherEcran(pointeur));
    this.input.keyboard?.addCapture("SPACE,UP,DOWN,LEFT,RIGHT");
    this.input.keyboard?.on("keydown", (e: KeyboardEvent) => {
      if (this.titre.visible()) this.titre.fermer();
      else if (DIRECTIONS[e.code]) this.creuser(DIRECTIONS[e.code]!);
      else if (e.code === "ArrowUp" || e.code === "KeyW") this.remonter();
      else if (e.code === "Space") this.dynamite();
    });
  }

  // Le doigt vise une case : Tatou la creuse, ou y va par les galeries (le cœur choisit, toucherCase).
  private toucherEcran(pointeur: Phaser.Input.Pointer): void {
    if (this.p.lieu === "surface") return this.redescendre();
    const monde = this.cameras.main.getWorldPoint(pointeur.x, pointeur.y);
    const x = Math.floor((monde.x - marge(eq)) / T);
    const y = Math.floor(monde.y / T);
    if (x === this.p.x && y === this.p.y) return;
    this.geste(() => toucherCase(this.p, eq, x, y));
  }

  private creuser(direction: Direction): void {
    this.geste(() => ({ resultat: toucher(this.p, eq, direction), chemin: [] }));
  }

  // ---- Le joystick : le pouce gauche guide Tatou (commun/web/joystick.ts) ----

  // Il s'ouvre sous un pouce posé à gauche du puits, sur le panneau de bois ou la bande noire à côté, jamais sur un bouton :
  // le puits garde ses touchers. Son fantôme montre la place du pouce jusqu'au premier toucher.
  private creerJoystick(): void {
    const toile = this.game.canvas;
    const { largeur, hauteur } = reglages;
    this.joystick = creerJoystick({
      peutDemarrer: (point) => {
        const p = versLeJeu(toile, largeur, hauteur, point);
        return p.x < LARGEUR_HUD && !this.ecran.surUnBouton(p.x, p.y);
      },
      repos: () => versLaFenetre(toile, largeur, hauteur, { x: LARGEUR_HUD / 2, y: apparence.joystick.reposY }),
      quatreDirections: true,
      clavier: false, // les flèches ont déjà leurs gestes (creerCommandes)
      couleurs: apparence.joystick.couleurs,
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.joystick.fermer());
  }

  // Tenir le joystick creuse comme les flèches : un coup tout de suite, puis en continu, plus vite à fond.
  // Vers le haut, Tatou grimpe dans ses galeries ; tenu vers le haut sans pouvoir grimper, il remonte en rappel.
  private piloterAuJoystick(temps: number): void {
    this.joystick.activer(!this.titre.visible() && !this.boutique.ouverte() && !this.ctx.horloge.enPause);
    const { direction, force } = this.joystick.lire();
    const coup = this.repeteur.avancer(direction, force, temps);
    if (direction !== "haut") this.remonteeDemandee = false;
    if (coup === "haut") this.grimper();
    else if (coup) this.creuser(coup);
    const longtemps = this.repeteur.dureeTenue(temps) >= apparence.joystick.maintienRemonterMs;
    if (direction === "haut" && longtemps && !this.remonteeDemandee && !this.peutGrimper()) {
      this.remonteeDemandee = true;
      this.remonter();
    }
  }

  // La case du dessus est une galerie où Tatou tient (une paroi à gauche ou à droite, comme tomber() dans le cœur).
  private peutGrimper(): boolean {
    const p = this.p;
    const libre = (x: number, y: number): boolean => ["air", "vide"].includes(etatCase(p, eq, x, y).type);
    const y = p.y - 1;
    return p.lieu === "fond" && y >= -1 && libre(p.x, y) && (!libre(p.x - 1, y) || !libre(p.x + 1, y));
  }

  private grimper(): void {
    if (this.peutGrimper()) this.geste(() => toucherCase(this.p, eq, this.p.x, this.p.y - 1));
  }

  private geste(faire: () => { resultat: ResultatToucher; chemin: Case[] }): void {
    if (this.occupe || this.boutique.ouverte()) return;
    const p = this.p;
    if (p.lieu === "surface") return this.redescendre();
    if (p.lieu !== "fond") return;
    const avant = { x: p.x, y: p.y };
    const { resultat: r, chemin } = faire();
    const { t } = this.ctx.textes;
    const dernier = chemin[chemin.length - 1] ?? avant;
    const vise = r.type === "fissure" || r.type === "casse" ? { x: r.x, y: r.y } : { x: p.x, y: p.y };
    if (vise.x !== dernier.x) this.tatou.regarder(vise.x < dernier.x);
    if (r.type === "fissure") {
      this.son("creuser");
      this.tatou.creuser(r.y > dernier.y);
      this.terreDe(r.x, r.y, 3);
    } else if (r.type === "casse") {
      this.son("casser");
      this.tatou.creuser(r.y > dernier.y);
      this.terreDe(r.x, r.y, 8);
      this.ramasser(r.butin, r.x, r.y, 0);
      if (r.sacPlein) this.sacPlein();
      this.tutoriel.etapeFaite(BULLES.creuser);
    } else if (r.type === "tropDur") {
      this.son("erreur");
      this.tatou.montrer("fatigue", 700);
      this.dire(t("messages.tropDur"));
    } else if (r.type === "dalle") {
      if (r.prix === undefined) this.dire(t("messages.fondDuMonde"));
      else this.dire(t("messages.dalle", { couche: this.ecran.nomCouche(couchesOuvertes(p, eq)) }));
    }
    this.puits.rafraichir();
    this.placerTatou(avant, chemin);
  }

  // Tatou suit le chemin des galeries case par case (vite), puis entre dans la case cassée ou tombe.
  private placerTatou(avant: Position, chemin: Case[] = []): void {
    const pas = Math.max(45, Math.min(110, 600 / Math.max(1, chemin.length)));
    const tweens = chemin.map((c) => ({ x: centreX(eq, c.x), y: centreY(c.y), duration: pas, ease: "Linear" }));
    const depart = chemin[chemin.length - 1] ?? avant;
    if (depart.x !== this.p.x || depart.y !== this.p.y) {
      const chute = Math.max(0, this.p.y - depart.y);
      tweens.push({
        x: centreX(eq, this.p.x), y: centreY(this.p.y),
        duration: chute > 0 ? 90 + chute * 45 : 160, ease: chute > 0 ? "Quad.In" : "Sine.Out",
      });
    }
    if (tweens.length === 0) return;
    this.tweens.killTweensOf(this.tatou.conteneur);
    this.tatou.marche = true;
    this.tweens.chain({ targets: this.tatou.conteneur, tweens, onComplete: () => { this.tatou.marche = false; } });
  }

  private terreDe(x: number, y: number, nombre: number): void {
    terre(this, centreX(eq, x), centreY(y), coucheDe(eq, Math.max(0, y)).couche, nombre);
  }

  // Le minerai saute vers le sac (retard : pour échelonner ceux de la dynamite).
  private ramasser(butin: string | undefined, x: number, y: number, retard: number): void {
    if (!butin) return;
    const { t } = this.ctx.textes;
    const pepite = butin === eq.creusage.pepite.ressource;
    const depart = { x: centreX(eq, x), y: centreY(y) - this.cameras.main.scrollY };
    texteFlottant(this, centreX(eq, x), centreY(y) - 30, t(`ressources.${butin}`), pepite ? 40 : TAILLES.texte);
    this.time.delayedCall(retard, () => versLeSac(this, depart, ICONE_SAC, `minerai-${butin}`, () => {
      texteFlottant(this, LARGEUR_HUD - 34, ICONE_SAC.y - 6, "+1", TAILLES.flottant, true);
      this.ecran.rebond(this.ecran.iconeSac);
    }));
    this.son(pepite ? "pepite" : "minerai");
    if (pepite) {
      this.dire(t("messages.pepite"));
      this.tatou.montrer("content", 1200);
      this.cameras.main.shake(250, 0.006);
      this.ctx.portail.momentFort();
    }
  }

  private sacPlein(): void {
    if (this.time.now / 1000 - this.dernierSacPlein < 3) return;
    this.dernierSacPlein = this.time.now / 1000;
    this.dire(this.ctx.textes.t("messages.sacPlein"));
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
    texteFlottant(this, echoppe.x, echoppe.y, this.ctx.textes.t("messages.vente", { n: Math.floor(gain) }), 44);
    this.pleuvoirPieces({ x: echoppe.x, y: echoppe.y - this.cameras.main.scrollY });
    this.tutoriel.etapeFaite(BULLES.vendre);
    this.enregistrer();
  }

  // Quelques pièces volent d'une place de l'écran jusqu'au compteur.
  private pleuvoirPieces(depart: Position): void {
    for (let i = 0; i < 5; i++) {
      this.time.delayedCall(i * 70, () => versLeSac(this, depart, ICONE_PIECES, "icone-piece", () => this.ecran.rebond(this.ecran.iconePieces)));
    }
  }

  private ameliorer(id: string): void {
    if (!ameliorerTatou(this.p, eq, id)) {
      this.son("erreur");
      this.dire(this.ctx.textes.t("messages.pasAssez", { n: Math.ceil((coutTatou(this.p, eq, id) ?? 0) - pieces(this.p, eq)) }));
      return;
    }
    this.son("minerai");
    this.tutoriel.etapeFaite(BULLES.ameliorer);
    this.boutique.rafraichir();
    this.enregistrer();
  }

  private ouvrirCoffre(): void {
    const montant = ouvrirCoffre(this.p, eq, aujourdhui());
    if (montant <= 0) return;
    const { t } = this.ctx.textes;
    this.son("vente");
    this.pleuvoirPieces({ x: DROITE, y: RANGEES_BOUTONS[4]! });
    this.dire(`${t("quotidien.titre")} : ${t("quotidien.contenu", { n: montant })} · ${t("quotidien.serie", { n: this.p.serie })}`);
    this.enregistrer();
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
    this.tatou.montrer("dynamite", 450);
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
      this.dire(this.ctx.textes.t("messages.pasAssez", { n: Math.ceil(prix - pieces(this.p, eq)) }));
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
    this.dire(this.ctx.textes.t("messages.coucheOuverte", { couche: this.ecran.nomCouche(nouvelle) }));
    this.ctx.portail.momentFort();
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

  // La boutique couvre l'écran : un message attendrait derrière, il n'est pas montré.
  // Tatou arrive au fond du monde : le message (quoi faire ensuite), un moment fort pour le portail, et on sauvegarde.
  private annoncerFond(): void {
    this.finAnnoncee = true;
    this.dire(this.ctx.textes.t("messages.fondDuMonde"));
    this.ctx.portail.momentFort();
    this.enregistrer();
  }

  private dire(texte: string): void {
    if (!this.boutique?.ouverte()) this.ecran.dire(texte);
  }

  private son(nom: NomSon): void {
    jouerSon(this.game, apparence.sons[nom] as RecetteSon);
  }

  // ---- Onglet caché puis revenu : sauvegarde, puis le robot compte l'absence comme au chargement ----

  private cacher(): void {
    this.enregistrer();
    this.cacheDepuis = maintenant();
    this.majPartie();
  }

  private revenir(): void {
    if (this.cacheDepuis === undefined) return;
    const absence = maintenant() - this.cacheDepuis;
    this.cacheDepuis = undefined;
    this.majPartie();
    if (!(absence > 0)) return;
    let gain = 0;
    const gains = calculerHorsLigne(this.p.etat, eq, absence);
    for (const g of gains) if (g.ressource === eq.monnaie) gain += g.quantite;
    encaisser(this.p.etat.stock, gains);
    if (gain >= 1) this.dire(this.ctx.textes.t("messages.horsLigne", { n: Math.floor(gain) }));
  }

  private enregistrer(): void {
    if (this.figee) return;
    this.depuisSauvegarde = 0;
    this.sauvegarde.enregistrer(sauvegarderPartie(this.p, eq, maintenant()));
  }
}
