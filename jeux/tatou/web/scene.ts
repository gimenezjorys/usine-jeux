// La scène de Tatou : le puits en coupe, la surface et son marchand, les gestes (doigt, joystick, souris, clavier, manette),
// les pubs du portail et la sauvegarde. Toutes les règles viennent de ../coeur/index.ts ;
// l'écran du jeu est dans ecran.ts, le tutoriel dans tutoriel.ts, les dessins dans dessin.ts.
import Phaser from "phaser";
import { avancer, calculerHorsLigne, encaisser } from "../../../commun/coeur/index.ts";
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
  allerAuMarchand, doublerProchaineVente, etatCase, lancerDynamite, offrirDynamites, ouvrirCoffre, pieces, prixDalle, partirAPied, redescendre, remonter,
  fondDuMonde, niveauDe, sauvegarderPartie, toucher, vendreSac,
} from "../coeur/index.ts";
import type { ChargementTatou, Direction, EquilibrageTatou, Partie, SauvegardeTatouBrute } from "../coeur/index.ts";
import donnees from "../equilibrage.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import { creerBoutique } from "./boutique.ts";
import type { Boutique } from "./boutique.ts";
import { Puits, T, Tatou, centreX, centreY, colonneMarchand, dessinerSurface, eclairerCouche, marge, texteFlottant } from "./dessin.ts";
import { Effets, casePete, combo, coupDeGriffe, dalleSeFend, effetAchat, explosion, mineraiJaillit, origineDuCoup, pepiteGeante, pluieDePieces } from "./effets.ts";
import type { LieuCase } from "./effets.ts";
import { Ecran, ICONE_PIECES, ICONE_SAC, PLACE_COFFRE, aujourdhui } from "./ecran.ts";
import { lancerMusique } from "./musique.ts";
import { chargerImages, chargerTextures, poserImages } from "./textures.ts";
import { Titre } from "./titre.ts";
import { BULLES, Tutoriel } from "./tutoriel.ts";

const eq = donnees as EquilibrageTatou;
const CLE_SAUVEGARDE = "usine.tatou";
const VERSION_ENVELOPPE = 2; // 1 : la forme de l'ancien provisoire.ts, qui repart sur une partie neuve
const maintenant = (): number => Date.now() / 1000;
const graine = (): number => Math.floor(Math.random() * 2147483647);

type NomSon = keyof typeof apparence.sons;
type Position = { x: number; y: number };

const M = apparence.mouvement;
const FX = apparence.effets;
const L = reglages.largeur;
const H = reglages.hauteur;


export class SceneTatou extends Phaser.Scene {
  private ctx!: Contexte;
  private p!: Partie;
  private sauvegarde!: Sauvegarde<SauvegardeTatouBrute>;
  private puits!: Puits;
  private corde!: Phaser.GameObjects.Graphics;
  private tatou!: Tatou;
  private fx!: Effets;
  private boutique!: Boutique;
  private attendLacher = false; // vrai juste après être entré chez le marchand, jusqu'à ce qu'on lâche la direction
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
  private zoom = 1; // le puits remplit toute la largeur de l'écran
  private ui!: Phaser.Cameras.Scene2D.Camera; // la caméra de l'interface (sans zoom)
  private rangees = new WeakSet<Phaser.GameObjects.GameObject>(); // les objets déjà confiés à une caméra
  private libreA = 0; // l'heure où Tatou peut faire son prochain geste
  private doigt: Phaser.Input.Pointer | undefined; // un doigt (ou la souris) tenu sur le monde
  private cordeFinA = 0; // jusqu'à quand la corde de la montée est dessinée
  private elan = { direction: undefined as Direction | undefined, pas: 0, finA: 0 }; // les pas d'affilée accélèrent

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

    this.preparerCameras();
    dessinerSurface(this, eq);
    this.puits = new Puits(this, eq, () => this.p);
    this.corde = this.add.graphics().setDepth(4);
    this.tatou = new Tatou(this);
    this.fx = new Effets(this, { versEcran: (x, y) => this.ecranDe(x, y), zoom: () => this.zoom, tatou: () => this.tatou.conteneur });
    const depart = this.positionVoulue();
    this.tatou.conteneur.setPosition(depart.x, depart.y);
    this.cameras.main.scrollY = this.scrollVoulu();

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
      actions: { // les boutons du panneau Test : voir les effets sans attendre la chance
        pepite: () => this.ramasser(eq.creusage.pepite.ressource, this.p.x, this.p.y + 1, 0),
        dynamite: () => {
          this.p.charges = Math.max(1, this.p.charges);
          this.dynamite();
        },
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
    const echelle = this.fx.mettreAJour(delta); // 0 pendant un arrêt sur image, moins de 1 au ralenti
    if (echelle < 1) this.libreA += delta * (1 - echelle); // les gestes attendent d'autant
    const secondes = this.titre.visible() ? 0 : avancer(this.ctx.horloge, (delta * echelle) / 1000);
    const lieu = this.p.lieu;
    avancerTemps(this.p, eq, secondes);
    if (this.p.lieu !== lieu && this.p.lieu === "surface") this.enregistrer();
    const rappel = this.p.lieu === "montee" || this.p.lieu === "descente";
    if (rappel || lieu !== this.p.lieu) this.suivreLeRappel(rappel);
    else this.dessinerCorde(temps);
    this.tatou.animer(rappel, temps, delta);
    this.depuisSauvegarde += secondes;
    if (this.depuisSauvegarde >= reglages.intervalleSauvegarde) this.enregistrer();
    const camera = this.cameras.main;
    camera.scrollY += (this.scrollVoulu() - camera.scrollY) * Math.min(1, delta / M.cameraMs);
    this.puits.mettreAJour(camera.scrollY + (H - H / this.zoom) / 2, temps);
    if (!this.finAnnoncee && fondDuMonde(this.p, eq)) this.annoncerFond();
    this.ecran.afficher(this.p, this.occupe, temps);
    if (this.boutique.ouverte()) this.boutique.rafraichir();
    this.piloter(temps);
  }

  // ---- Les caméras : le monde zoomé pour remplir l'écran, l'interface par-dessus à sa taille ----

  private preparerCameras(): void {
    this.zoom = L / (eq.creusage.largeurPuits * T);
    const monde = this.cameras.main.setBackgroundColor(apparence.fond).setZoom(this.zoom);
    monde.scrollX = marge(eq) - (L - L / this.zoom) / 2;
    this.ui = this.cameras.add(0, 0, L, H);
    // Chaque objet nouveau va à une seule caméra : fixe à l'écran (interface) ou dans le monde.
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, () => this.repartir());
  }

  private repartir(): void {
    for (const objet of this.children.list) {
      if (this.rangees.has(objet)) continue;
      this.rangees.add(objet);
      const fixe = (objet as unknown as { scrollFactorX?: number }).scrollFactorX === 0;
      (fixe ? this.cameras.main : this.ui).ignore(objet);
    }
  }

  // La caméra suit Tatou : il se tient un peu au-dessus du milieu, on voit ce qu'il y a sous ses pieds.
  private scrollVoulu(): number {
    const visible = H / this.zoom;
    const part = this.tatou.conteneur.y < 0 ? 0.66 : 0.42; // à la surface, plus de ciel
    return this.tatou.conteneur.y - visible * part - (H - visible) / 2;
  }

  // Un point du monde, en coordonnées de l'écran (pour faire voler un minerai vers le sac).
  private ecranDe(x: number, y: number): Position {
    const c = this.cameras.main;
    const gauche = c.scrollX + (L - L / this.zoom) / 2;
    const haut = c.scrollY + (H - H / this.zoom) / 2;
    return { x: (x - gauche) * this.zoom, y: (y - haut) * this.zoom };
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
    if (rappel) this.corde.lineStyle(5, 0xd9c08c).lineBetween(pos.x, centreY(-1) - M.cordeHaut, pos.x, pos.y - 30); // la corde descend du ciel
  }

  // ---- Commandes : on tient une direction (joystick, flèches, doigt ou souris tenus sur le monde) ----
  // Tatou avance tant qu'on tient ; devant une case pleine il la creuse coup après coup, puis il y entre.

  private creerCommandes(): void {
    this.input.on("pointerdown", (pointeur: Phaser.Input.Pointer, dessus: Phaser.GameObjects.GameObject[]) => {
      if (dessus.length > 0 || this.titre?.visible()) return;
      if (this.p.lieu === "surface") return;
      if (pointeur.wasTouch && pointeur.x < L * M.zoneJoystick) return; // le pouce gauche est au joystick
      this.doigt = pointeur;
    });
    const lacher = (pointeur: Phaser.Input.Pointer): void => {
      if (this.doigt === pointeur) this.doigt = undefined;
    };
    this.input.on("pointerup", lacher);
    this.input.on("pointerupoutside", lacher);
    this.input.keyboard?.addCapture("SPACE,UP,DOWN,LEFT,RIGHT");
    this.input.keyboard?.on("keydown", (e: KeyboardEvent) => {
      if (this.titre.visible()) this.titre.fermer();
      else if (e.code === "Space") this.dynamite();
    });
  }

  // Le doigt tenu sur le monde : la direction de Tatou vers la case du doigt (l'axe le plus marqué, en cases).
  // Compté en cases et non en pixels : arrivé sur la case du doigt, Tatou s'arrête au lieu de trembler entre deux cases.
  private directionVers(pointeur: Phaser.Input.Pointer): Direction | undefined {
    const monde = this.cameras.main.getWorldPoint(pointeur.x, pointeur.y);
    const dx = Math.floor((monde.x - marge(eq)) / T) - this.p.x;
    const dy = Math.floor(monde.y / T) - this.p.y;
    if (dx === 0 && dy === 0) return undefined;
    if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? "gauche" : "droite";
    return dy < 0 ? "haut" : "bas";
  }

  // Le joystick s'ouvre sous le pouce, dans la partie gauche de l'écran, jamais sur un bouton ni sur la barre du haut.
  private creerJoystick(): void {
    const toile = this.game.canvas;
    this.joystick = creerJoystick({
      peutDemarrer: (point) => {
        const p = versLeJeu(toile, L, H, point);
        return p.x < L * M.zoneJoystick && !this.ecran.surUnBouton(p.x, p.y);
      },
      repos: () => versLaFenetre(toile, L, H, { x: 170, y: H - 150 }),
      quatreDirections: true,
      clavier: true,
      couleurs: apparence.joystick.couleurs,
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.joystick.fermer());
  }

  // À chaque image : la direction tenue, et un geste dès que Tatou a fini le précédent.
  private piloter(temps: number): void {
    const enJeu = !this.titre.visible() && !this.boutique.ouverte() && !this.ctx.horloge.enPause;
    this.joystick.activer(enJeu);
    if (!enJeu) return;
    let direction = this.joystick.lire().direction as Direction | undefined;
    if (!direction && this.doigt?.isDown) direction = this.directionVers(this.doigt);
    if (!direction) this.attendLacher = false;
    if (this.attendLacher) return; // entré chez le marchand : il y reste tant que la direction est tenue
    if (direction && temps >= this.libreA) this.pas(direction, temps);
  }

  private pas(direction: Direction, temps: number): void {
    if (this.occupe) return;
    const p = this.p;
    const { t } = this.ctx.textes;
    // Devant le marchand, pousser (sauf vers le haut) : Tatou repart à pied, sur la rangée du haut.
    if (p.lieu === "surface" && direction !== "haut") partirAPied(p);
    if (p.lieu !== "fond") return;
    if (direction === "haut" && this.devantEchoppe()) { // déjà devant l'échoppe : pousser vers le haut y entre
      this.entrerChezMarchand();
      return;
    }
    const avant = { x: p.x, y: p.y };
    const dx = direction === "gauche" ? -1 : direction === "droite" ? 1 : 0;
    const dy = direction === "bas" ? 1 : direction === "haut" ? -1 : 0;
    if (dx !== 0) this.tatou.regarder(dx < 0);
    const r = toucher(p, eq, direction);
    if (r.type === "deplace") {
      this.libreA = temps + this.glisser(avant, { x: avant.x + dx, y: avant.y + dy }, this.dureePas(direction, temps));
      if (dx !== 0 && this.devantEchoppe()) this.entrerChezMarchand(); // en marchant jusqu'au marchand
    } else if (r.type === "corde") {
      // Pas de bloc au-dessus : Tatou monte à la corde jusqu'au plafond (ou jusqu'en haut), la corde tombe du ciel.
      this.elan.pas = 0;
      const duree = M.cordeBaseMs + M.cordeRangeeMs * r.rangees;
      this.tatou.aller(centreX(eq, p.x), centreY(p.y), duree, false);
      this.cordeFinA = temps + duree;
      this.libreA = temps + duree;
    } else if (r.type === "fissure" || r.type === "casse") {
      this.elan.pas = 0;
      this.tatou.creuser(dy > 0);
      this.tatou.coup(dx, dy, M.elan);
      this.libreA = temps + M.coupMs;
      if (r.type === "fissure") {
        this.son("creuser");
        this.puits.secouer(this, r.x, r.y, origineDuCoup(dx, dy));
        coupDeGriffe(this.fx, this.lieuCase(r.x, r.y), dx, dy);
      } else {
        this.son("casser");
        casePete(this.fx, { ...this.lieuCase(r.x, r.y), cle: this.puits.cleDe(r.x, r.y), figer: !this.tweens.isTweening(this.tatou.conteneur) });
        combo(this.fx, (n) => t("combo.texte", { n }));
        this.ramasser(r.butin, r.x, r.y, 0);
        if (r.sacPlein) this.sacPlein();
        this.tutoriel.etapeFaite(BULLES.creuser);
        this.time.delayedCall(M.coupMs * 0.4, () => {
          this.libreA = this.time.now + this.glisser(avant, { x: r.x, y: r.y });
        });
        this.libreA = temps + M.coupMs * 0.4 + M.pasMs;
      }
    } else if (r.type === "tropDur") {
      this.son("erreur");
      this.tatou.coup(dx, dy, M.elan * 0.5);
      this.tatou.montrer("fatigue", 700);
      this.dire(t("messages.tropDur"));
      this.libreA = temps + 700;
    } else if (r.type === "dalle") {
      if (r.prix === undefined) this.dire(t("messages.fondDuMonde"));
      else this.dire(t("messages.dalle", { couche: this.ecran.nomCouche(couchesOuvertes(p, eq)) }));
      this.libreA = temps + 900;
    }
    this.puits.rafraichir();
  }

  // La corde d'une montée sans bloc : du haut de l'écran jusqu'à Tatou, le temps qu'il monte.
  private dessinerCorde(temps: number): void {
    this.corde.clear();
    if (temps >= this.cordeFinA) return;
    const c = this.tatou.conteneur;
    this.corde.lineStyle(5, 0xd9c08c).lineBetween(c.x, centreY(-1) - M.cordeHaut, c.x, c.y - 30);
  }

  // Les pas d'affilée dans la même direction raccourcissent (grimper un long puits, filer dans une galerie) ;
  // une pause, un coup de griffe ou un changement de direction repart du pas normal.
  private dureePas(direction: Direction, temps: number): number {
    const e = this.elan;
    e.pas = e.direction === direction && temps - e.finA <= M.elanPauseMs ? e.pas + 1 : 0;
    e.direction = direction;
    const duree = Math.max(M.pasMinMs, M.pasMs * M.accelerationPas ** e.pas);
    e.finA = temps + duree;
    return duree;
  }

  // Tatou glisse de sa case jusqu'au premier pas, puis tombe s'il n'a plus d'appui (le cœur a déjà placé p).
  // Renvoie la durée totale en millisecondes.
  private glisser(avant: Position, premier: Position, pasMs = M.pasMs): number {
    const p = this.p;
    if (p.x === avant.x && p.y === avant.y) return 0;
    const pasFait = premier.x !== avant.x || premier.y !== avant.y;
    const rangees = Math.max(0, p.y - (pasFait ? premier.y : avant.y));
    const chute = rangees > 0 ? M.chuteBaseMs + M.chuteRacineMs * Math.sqrt(rangees) : 0; // une longue chute reste courte
    const tomber = (): void => {
      if (rangees > 0) this.tatou.aller(centreX(eq, p.x), centreY(p.y), chute, true);
    };
    if (pasFait) {
      this.tatou.aller(centreX(eq, premier.x), centreY(premier.y), pasMs, false, tomber);
      return pasMs + chute;
    }
    tomber();
    return chute;
  }

  // Le centre d'une case dans le monde, et sa couche (pour les effets).
  private lieuCase(x: number, y: number): LieuCase {
    return { x: centreX(eq, x), y: centreY(y), couche: coucheDe(eq, Math.max(0, y)).couche };
  }

  // Le minerai jaillit de la case puis file vers le sac (retard : pour échelonner ceux de la dynamite).
  private ramasser(butin: string | undefined, x: number, y: number, retard: number): void {
    if (!butin) return;
    const { t } = this.ctx.textes;
    const pepite = butin === eq.creusage.pepite.ressource;
    const lieu = { x: centreX(eq, x), y: centreY(y) };
    const arrive = (): void => this.ecran.rebond(this.ecran.iconeSac, FX.minerai.sac);
    this.time.delayedCall(retard, () => mineraiJaillit(this.fx, { ...lieu, id: butin, texte: `+1 ${t(`ressources.${butin}`)}`, vers: ICONE_SAC, arrive }));
    this.son(pepite ? "pepite" : "minerai");
    if (pepite) {
      pepiteGeante(this.fx, { ...lieu, titre: t("effets.pepite") });
      this.tatou.montrer("content", 1200);
      this.ctx.portail.momentFort();
    }
  }

  private sacPlein(): void {
    if (this.time.now / 1000 - this.dernierSacPlein < 3) return;
    this.dernierSacPlein = this.time.now / 1000;
    this.dire(this.ctx.textes.t("messages.sacPlein"));
  }

  // ---- Remonter, vendre, redescendre ----

  // Sur la rangée du haut, à la colonne du marchand.
  private devantEchoppe(): boolean {
    return this.p.lieu === "fond" && this.p.y === -1 && this.p.x === colonneMarchand(eq);
  }

  private entrerChezMarchand(): void {
    if (!allerAuMarchand(this.p)) return;
    this.elan.pas = 0;
    this.attendLacher = true;
    this.enregistrer();
  }

  private remonter(): void {
    if (this.occupe || this.boutique.ouverte()) return;
    remonter(this.p, eq);
  }

  private redescendre(): void {
    if (this.occupe || this.boutique.ouverte()) return;
    redescendre(this.p, eq);
  }

  private vendre(): void {
    const avant = pieces(this.p, eq);
    const gain = vendreSac(this.p, eq, aujourdhui());
    if (gain <= 0) return;
    this.son("vente");
    const echoppe = { x: apparence.images.marchandX, y: -120 };
    texteFlottant(this, echoppe.x, echoppe.y, this.ctx.textes.t("messages.vente", { n: Math.floor(gain) }), 44);
    this.pleuvoirPieces(this.ecranDe(echoppe.x, echoppe.y), gain, avant);
    this.tutoriel.etapeFaite(BULLES.vendre);
    this.enregistrer();
  }

  // Des pièces jaillissent d'une place de l'écran et volent jusqu'au compteur, qui roule depuis la somme d'avant.
  private pleuvoirPieces(depart: Position, nombre: number, avant: number): void {
    pluieDePieces(this.fx, { depart, vers: ICONE_PIECES, nombre, arrive: () => this.ecran.rebond(this.ecran.iconePieces) });
    this.ecran.rouler(avant, this.time.now + FX.vente.jaillitMs + FX.vente.volMs, FX.vente.rouleMs);
  }

  private ameliorer(id: string): void {
    if (!ameliorerTatou(this.p, eq, id)) {
      this.son("erreur");
      this.dire(this.ctx.textes.t("messages.pasAssez", { n: Math.ceil((coutTatou(this.p, eq, id) ?? 0) - pieces(this.p, eq)) }));
      return;
    }
    this.son("minerai");
    const carte = this.boutique.carte(id);
    if (carte) effetAchat(this.fx, { ...carte, texte: this.ctx.textes.t("effets.niveau", { n: niveauDe(this.p, eq, id) }) });
    this.tutoriel.etapeFaite(BULLES.ameliorer);
    this.boutique.rafraichir();
    this.enregistrer();
  }

  private ouvrirCoffre(): void {
    const avant = pieces(this.p, eq);
    const montant = ouvrirCoffre(this.p, eq, aujourdhui());
    if (montant <= 0) return;
    const { t } = this.ctx.textes;
    this.son("vente");
    this.pleuvoirPieces(PLACE_COFFRE, montant, avant);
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
    this.cameras.main.shake(250, 0.006);
    explosion(this.fx, r.cassees.map((c) => this.lieuCase(c.x, c.y)));
    r.butins.forEach((butin, i) => this.ramasser(butin, avant.x, avant.y + 1, i * 90));
    if (r.sacPlein) this.sacPlein();
    this.puits.rafraichir();
    this.glisser(avant, avant);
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
    dalleSeFend(this.fx, { haut: rangee * T, gauche: marge(eq), largeur: eq.creusage.largeurPuits * T }, () => {
      this.son("dalle");
      this.cameras.main.shake(600, 0.01);
      this.cameras.main.flash(500, 159, 232, 255);
      eclairerCouche(this, eq, rangee, nouvelle);
      this.puits.rafraichir(); // la dalle disparaît seulement maintenant, après ses fissures
      this.dire(this.ctx.textes.t("messages.coucheOuverte", { couche: this.ecran.nomCouche(nouvelle) }));
      this.ctx.portail.momentFort();
    });
    this.time.delayedCall(FX.dalle.fissuresMs + 1200, () => {
      this.occupe = false;
      this.glisser(avant, avant);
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
