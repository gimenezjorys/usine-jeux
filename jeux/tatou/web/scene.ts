// La scène de Tatou : le puits en coupe, la surface et son marchand, les gestes (doigt, joystick, souris, clavier, manette),
// les pubs du portail et la sauvegarde. Toutes les règles viennent de ../coeur/index.ts ;
// l'écran du jeu est dans ecran.ts, le tutoriel dans tutoriel.ts, les dessins dans dessin.ts.
import Phaser from "phaser";
import { avancer } from "../../../commun/coeur/index.ts";
import { creerJoystick, versLaFenetre, versLeJeu } from "../../../commun/web/joystick.ts";
import type { Joystick } from "../../../commun/web/joystick.ts";
import { changerLangue, contexte } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import { creerClassementWeb } from "../../../commun/web/classement.ts";
import type { ClassementWeb } from "../../../commun/web/classement.ts";
import { creerFenetreRenaissance } from "../../../commun/web/renaissance.ts";
import type { FenetreRenaissance } from "../../../commun/web/renaissance.ts";
import { creerSauvegarde } from "../../../commun/web/sauvegarde.ts";
import type { Sauvegarde } from "../../../commun/web/sauvegarde.ts";
import { reveillerAuToucher } from "../../../commun/web/son.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import {
  ameliorerTatou, avancerTemps, briserDalle, chargerPartie, coucheDe, couchesOuvertes, coutTatou, creerPartie, niveauDe,
  allerAuMarchand, etatCase, lancerDynamite, noterRetour, ouvrirCoffre, pieces, prixDalle, partirAPied, redescendre, remonter,
  fondDuMonde, sauvegarderPartie, toucher, vendreSac, dureeTrajet, dureeCorde, encaisserAbsence, peutRenaitre, renaitreTatou,
  avancerClassementTatou,
} from "../coeur/index.ts";
import type { ChargementTatou, Direction, EquilibrageTatou, Partie, SauvegardeTatouBrute } from "../coeur/index.ts";
import donnees from "../equilibrage.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import { creerBoutique } from "./boutique.ts";
import { styleFenetre } from "./bois.ts";
import type { Boutique } from "./boutique.ts";
import { Puits, T, Tatou, centreX, centreY, colonneMarchand, dessinerSurface, eclairerCouche, marge, texteFlottant } from "./dessin.ts";
import { Effets, brisureDalle, casePete, coupDeGriffe, effetAchat, explosionDynamite, grains, mineraiJaillit, pepiteGeante, pluieDePieces } from "./effets.ts";
import { Ecran, PLACE_COFFRE, aujourdhui } from "./ecran.ts";
import { lancerMusique } from "./musique.ts";
import { chargerSons, idsDesSons } from "../../../commun/web/son-fichier.ts";
import { creerSons } from "./sons.ts";
import type { Sons } from "./sons.ts";
import { Pubs } from "./pubs.ts";
import { Revenir } from "./revenir.ts";
import { calmeTatou, creerBonusTatou } from "./bonus.ts";
import type { BonusWeb } from "../../../commun/web/bonus.ts";
import { chargerImages, chargerTextures, poserImages } from "./textures.ts";
import { Titre } from "./titre.ts";
import { BULLES, Tutoriel } from "./tutoriel.ts";
import { jalon } from "../../../commun/web/suivi.ts";

const eq = donnees as EquilibrageTatou;
const CLE_SAUVEGARDE = "usine.tatou";
const VERSION_ENVELOPPE = 2; // 1 : la forme de l'ancien provisoire.ts, qui repart sur une partie neuve
const maintenant = (): number => Date.now() / 1000;
const graine = (): number => Math.floor(Math.random() * 2147483647);

type Position = { x: number; y: number };

const M = apparence.mouvement;
const L = reglages.largeur;
const H = reglages.hauteur;


export class SceneTatou extends Phaser.Scene {
  private ctx!: Contexte;
  private p!: Partie;
  private sauvegarde!: Sauvegarde<SauvegardeTatouBrute>;
  private puits!: Puits;
  private sons!: Sons; // les bruitages (sons.ts)
  private fx!: Effets; // les effets (effets.ts) : éclats, minerais, combos, arrêt sur image
  private corde!: Phaser.GameObjects.Graphics;
  private tatou!: Tatou;
  private boutique!: Boutique;
  private renaissance!: FenetreRenaissance; // gemmes, boosts et « Renaître » (commun/web/renaissance.ts)
  private bonus!: BonusWeb; // le cadeau, le boost × 2, le prochain objectif (./bonus.ts)
  private classement!: ClassementWeb; // la ligue des rivaux IA : bandeau, alertes, fenêtre (commun/web/classement.ts)
  private attendLacher = false; // vrai juste après être entré chez le marchand, jusqu'à ce qu'on lâche la direction
  private ecran!: Ecran;
  private pubs!: Pubs; // toutes les pubs (pubs.ts)
  private ecranRevenir!: Revenir; // album, défis, coffres enterrés, record (revenir.ts)
  private tutoriel!: Tutoriel;
  private titre!: Titre;
  private finAnnoncee = false; // le fond du monde est dit une seule fois (déjà atteint au chargement : rien)
  private occupe = false; // l'animation de la dalle bloque les gestes
  private figee = false; // le panneau de test recule la sauvegarde : plus d'enregistrement avant le rechargement
  private depuisSauvegarde = 0;
  private dernierSacPlein = -10;
  private cacheDepuis: number | undefined; // l'heure où l'onglet a été caché
  private joystick!: Joystick;
  private versMarchand = false; // la montée vient du bouton « Remonter » : en haut, Tatou va chez le marchand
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
    chargerSons(this, idsDesSons(apparence.bruitages, apparence.musique));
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
    const depart = this.positionVoulue();
    this.tatou.conteneur.setPosition(depart.x, depart.y);
    this.cameras.main.scrollY = this.scrollVoulu();

    this.sons = creerSons(this.game, () => this.time.now);
    reveillerAuToucher(this.game);
    this.creerCommandes();
    this.ecran = new Ecran(this, this.ctx, eq, {
      remonter: () => this.remonter(), dynamite: () => this.dynamite(), dalle: () => this.briserDalle(),
      vendre: () => this.vendre(),
      boutique: () => this.boutique.ouvrir(), redescendre: () => this.redescendre(), coffre: () => this.ouvrirCoffre(),
      renaissance: () => this.renaissance.ouvrir(),
      langue: () => {
        this.enregistrer();
        changerLangue(portail, textes.langue === "fr" ? "en" : "fr");
      },
    }, () => this.son("clic"));
    this.boutique = creerBoutique(this, textes, () => this.p, eq, (id) => this.ameliorer(id), (ouverte) => {
      if (ouverte) this.ecran.cacherMessage();
      this.tutoriel.cacher(ouverte);
      this.fx.derriere = ouverte;
      this.majPartie();
    });
    this.renaissance = creerFenetreRenaissance(this, {
      textes, reglage: eq.renaissance, etat: () => this.p.renaissance, pieces: () => pieces(this.p, eq),
      peutRenaitre: () => peutRenaitre(this.p, eq), renaitre: () => this.renaitre(),
      quandAchat: () => { this.son("defi"); this.enregistrer(); },
      fenetre: styleFenetre(),
      quandChange: (ouverte) => {
        if (ouverte) this.ecran.cacherMessage();
        this.tutoriel.cacher(ouverte);
        this.fx.derriere = ouverte;
        this.majPartie();
      },
    });
    this.classement = creerClassementWeb(this, {
      textes, portail, reglage: eq.classement, etat: () => this.p.classement, x: 14, y: 206, // sous la bulle du tutoriel
      enregistrer: () => this.enregistrer(), fenetre: styleFenetre(), calme: () => calmeTatou(this.p),
      son: (genre) => this.son(genre === "depasse" || genre === "absence" ? "erreur" : genre === "fin" ? "record" : genre === "riposte" ? "vente" : "defi"),
      quandChange: (ouverte) => {
        if (ouverte) this.ecran.cacherMessage();
        this.tutoriel.cacher(ouverte);
        this.fx.derriere = ouverte;
        this.majPartie();
      },
    });
    this.bonus = creerBonusTatou(this, this.ctx, eq, {
      partie: () => this.p, bloque: () => this.occupe || this.panneauOuvert() || this.ecranRevenir.ouverte(), son: (nom) => this.son(nom),
      enregistrer: () => this.enregistrer(),
      quandChange: (ouverte) => { if (ouverte) this.ecran.cacherMessage(); this.tutoriel.cacher(ouverte); this.fx.derriere = ouverte; this.majPartie(); },
    });
    this.pubs = new Pubs(this, this.ctx, eq, {
      partie: () => this.p, dire: (texte) => this.dire(texte), son: (nom) => this.son(nom), enregistrer: () => this.enregistrer(),
      vendre: () => this.vendre(),
      bloque: () => this.occupe || this.panneauOuvert() || this.ecranRevenir.ouverte(),
    });
    this.fx = new Effets(this, { eq, partie: () => this.p, puits: this.puits, tatou: this.tatou, ecran: this.ecran, textes, versEcran: (x, y) => this.ecranDe(x, y) });
    this.tutoriel = new Tutoriel(this, textes, portail, eq.creusage.largeurPuits * T - 80, this.ctx.tactile);
    this.ecranRevenir = new Revenir(this, this.ctx, eq, {
      partie: () => this.p, fx: this.fx, tutoriel: this.tutoriel, ecranDe: (x, y) => this.ecranDe(x, y), son: (nom) => this.son(nom),
      enregistrer: () => this.enregistrer(), quandChange: (ouverte) => {
        if (ouverte) this.ecran.cacherMessage();
        this.tutoriel.cacher(ouverte);
        this.majPartie();
      },
    });
    lancerMusique(this, () => (this.p.lieu === "fond" ? this.coucheEn(this.p.y) : 0));

    this.ctx.debug?.relier({
      lirePartie: () => this.p,
      essais: { ...this.essais(), ...this.ecranRevenir.essais() },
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
      if (chargee) this.pubs.retour(chargee.gainHorsLigne);
      if (chargee) this.classement.annoncer(chargee.classement);
    });
    this.creerJoystick();
    portail.chargementFin();
  }

  // gameplayStart et gameplayStop du portail : en partie seulement après l'écran titre,
  // boutique fermée et onglet visible (pendant une pub, le portail s'en charge).
  private majPartie(): void {
    const enJeu = !this.titre.visible() && !this.panneauOuvert() && !this.ecranRevenir.ouverte() && !document.hidden;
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
    const secondes = this.titre.visible() ? 0 : avancer(this.ctx.horloge, (this.fx.echelle() * delta) / 1000);
    this.fx.actualiser(delta);
    const lieu = this.p.lieu;
    avancerTemps(this.p, eq, secondes);
    this.classement.annoncer(avancerClassementTatou(this.p, eq, secondes, true));
    this.classement.actualiser();
    this.bonus.actualiser(secondes);
    if (this.p.lieu !== lieu && this.p.lieu === "surface") this.enregistrer();
    if (lieu === "montee" && this.p.lieu === "fond" && this.versMarchand) {
      this.versMarchand = false;
      this.remonter();
    }
    const rappel = this.p.lieu === "montee" || this.p.lieu === "descente";
    if (rappel || lieu !== this.p.lieu) this.suivreLeRappel(rappel);
    else this.dessinerCorde(temps);
    this.tatou.animer(rappel, temps, delta);
    this.depuisSauvegarde += secondes;
    if (this.depuisSauvegarde >= reglages.intervalleSauvegarde) this.enregistrer();
    const camera = this.cameras.main;
    camera.scrollY += (this.scrollVoulu() - camera.scrollY) * Math.min(1, delta / M.cameraMs);
    this.puits.mettreAJour(camera.scrollY + (H - H / this.zoom) / 2, temps);
    this.ecranRevenir.actualiser(temps, camera.scrollY + (H - H / this.zoom) / 2);
    if (!this.finAnnoncee && fondDuMonde(this.p, eq)) this.annoncerFond();
    this.ecran.afficher(this.p, this.occupe, temps);
    this.tutoriel.enMessage(this.ecran.messageVisible());
    this.pubs.afficher();
    if (this.boutique.ouverte()) this.boutique.rafraichir();
    this.piloter(temps);
  }

  // ---- Les caméras : le monde zoomé pour remplir l'écran, l'interface par-dessus à sa taille ----

  private preparerCameras(): void {
    // T5 : le puits laisse une marge à droite, sous la colonne de boutons : Tatou n'y passe plus dessous.
    this.zoom = (L - apparence.margeBoutons) / (eq.creusage.largeurPuits * T);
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
    // à la surface, plus de ciel ; au fond, Tatou sous le bandeau de la ligue (T5 : il passait dessous à gauche)
    const part = this.tatou.conteneur.y < 0 ? 0.66 : apparence.mouvement.cameraFond;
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
    if (p.lieu === "surface") return { x: enHaut.x - apparence.tatouChezMarchandDx, y: enHaut.y }; // à côté du marchand, pas devant lui
    const total = dureeTrajet(eq, p.lieu, p.y);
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
        return p.x < L * M.zoneJoystick && !this.ecran.surUnBouton(p.x, p.y) && !this.pubs.surUnBouton(p.x, p.y) && !this.ecranRevenir.surUnBouton(p.x, p.y);
      },
      repos: () => versLaFenetre(toile, L, H, { x: 170, y: H - 150 }),
      quatreDirections: true,
      clavier: true,
      tactile: this.ctx.tactile,
      couleurs: apparence.joystick.couleurs,
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.joystick.fermer());
  }

  // À chaque image : la direction tenue, et un geste dès que Tatou a fini le précédent.
  private piloter(temps: number): void {
    const enJeu = !this.titre.visible() && !this.panneauOuvert() && !this.ecranRevenir.ouverte() && !this.ctx.horloge.enPause;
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
    const r = toucher(p, eq, direction, aujourdhui());
    if (r.type === "deplace") {
      this.libreA = temps + this.glisser(avant, { x: avant.x + dx, y: avant.y + dy }, this.dureePas(direction, temps));
      if (dx !== 0 && this.devantEchoppe()) this.entrerChezMarchand(); // en marchant jusqu'au marchand
    } else if (r.type === "corde") {
      // Pas de bloc au-dessus : Tatou monte à la corde jusqu'au plafond (ou jusqu'en haut), la corde tombe du ciel.
      this.elan.pas = 0;
      const duree = dureeCorde(eq, r.rangees) * 1000; // la même vitesse que « Remonter »
      this.tatou.aller(centreX(eq, p.x), centreY(p.y), duree, false);
      this.cordeFinA = temps + duree;
      this.libreA = temps + duree;
      this.sons.corde();
    } else if (r.type === "fissure" || r.type === "casse") {
      this.elan.pas = 0;
      this.tatou.creuser(dy > 0);
      this.tatou.coup(dx, dy, M.elan);
      this.libreA = temps + M.coupMs;
      if (r.type === "fissure") {
        coupDeGriffe(this.fx, r.x, r.y, dx, dy, this.quandSon(r.y));
      } else {
        casePete(this.fx, r.x, r.y, dx, dy, this.quandSon(r.y));
        this.ramasser(r.butin, r.x, r.y, 0);
        if (r.sacPlein) this.sacPlein();
        this.tutoriel.etapeFaite(BULLES.creuser);
        this.time.delayedCall(M.coupMs * 0.4, () => {
          this.libreA = this.time.now + this.glisser(avant, { x: r.x, y: r.y });
        });
        this.libreA = temps + M.coupMs * 0.4 + M.pasMs;
      }
    } else if (r.type === "sacPlein") { // le minerai reste dans la case : il attend que Tatou ait vendu
      this.son("erreur");
      this.tatou.coup(dx, dy, M.elan * 0.5);
      this.sacPlein();
      jalon("sac-plein");
      this.libreA = temps + 700;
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
    const ou = r.type === "casse" || r.type === "fissure" ? r : avant;
    this.ecranRevenir.moments(r, ou.x, ou.y);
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

  private terreDe(x: number, y: number, nombre: number): void {
    grains(this.fx, x, y, nombre);
  }

  // Le minerai saute vers le sac (retard : pour échelonner ceux de la dynamite).
  private ramasser(butin: string | undefined, x: number, y: number, retard: number): void {
    if (!butin) return;
    const pepite = butin === eq.creusage.pepite.ressource;
    mineraiJaillit(this.fx, butin, x, y, retard, pepite ? undefined : this.quandSon(y));
    if (pepite) {
      pepiteGeante(this.fx, x, y, this.quandSon(y));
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
    this.pubs.arriveeSurface();
  }

  private remonter(): void {
    if (this.occupe || this.panneauOuvert()) return;
    if (this.p.y < 0) { // déjà en haut du puits : la rangée du haut est libre, Tatou file chez le marchand
      this.p.x = colonneMarchand(eq);
      this.entrerChezMarchand();
      return;
    }
    // Le bouton « Remonter » mène jusqu'au marchand : arrivé en haut, Tatou y entre tout seul (update).
    this.versMarchand = remonter(this.p, eq);
  }

  private redescendre(): void {
    if (this.occupe || this.panneauOuvert()) return;
    redescendre(this.p, eq);
  }

  private vendre(): void {
    const avant = pieces(this.p, eq);
    const gain = vendreSac(this.p, eq, aujourdhui());
    if (gain <= 0) return;
    this.sons.vente();
    const echoppe = { x: apparence.images.marchandX, y: -120 };
    texteFlottant(this, echoppe.x, echoppe.y, this.ctx.textes.t("messages.vente", { n: Math.floor(gain) }), 44);
    this.pleuvoirPieces(this.ecranDe(echoppe.x, echoppe.y), avant);
    this.tutoriel.etapeFaite(BULLES.vendre);
    jalon("vente");
    this.enregistrer();
  }

  // Des pièces volent d'une place de l'écran jusqu'au compteur, qui roule depuis `avant`.
  private pleuvoirPieces(depart: Position, avant: number): void {
    pluieDePieces(this.fx, depart, avant, pieces(this.p, eq), this.quandSon(0));
  }

  private ameliorer(id: string): void {
    if (!ameliorerTatou(this.p, eq, id)) {
      this.son("erreur");
      this.dire(this.ctx.textes.t("messages.pasAssez", { n: Math.ceil((coutTatou(this.p, eq, id) ?? 0) - pieces(this.p, eq)) }));
      return;
    }
    effetAchat(this.fx, this.boutique.carte(id), niveauDe(this.p, eq, id), this.quandSon(0));
    this.tutoriel.etapeFaite(BULLES.ameliorer);
    jalon("amelioration");
    this.boutique.rafraichir();
    this.enregistrer();
  }

  private ouvrirCoffre(): void {
    const avant = pieces(this.p, eq);
    const montant = ouvrirCoffre(this.p, eq, aujourdhui());
    if (montant <= 0) return;
    const { t } = this.ctx.textes;
    this.sons.coffre();
    this.pleuvoirPieces(PLACE_COFFRE, avant);
    this.dire(`${t("quotidien.titre")} : ${t("quotidien.contenu", { n: montant })} · ${t("quotidien.serie", { n: this.p.serie })}`);
    this.enregistrer();
    this.pubs.coffre();
  }

  // ---- Dynamite et dalle ----

  private dynamite(): void {
    if (this.occupe || this.panneauOuvert() || this.p.lieu !== "fond") return;
    const avant = { x: this.p.x, y: this.p.y };
    const { t } = this.ctx.textes;
    const r = lancerDynamite(this.p, eq, aujourdhui());
    if (r.cassees.length === 0) {
      this.son("erreur");
      if (this.p.charges < 1) this.dire(t("messages.plusDeDynamite", { n: Math.ceil(eq.creusage.dynamite.rechargeSecondes - this.p.recharge) }));
      else this.dire(t("messages.tropDur"));
      return;
    }
    this.tatou.montrer("dynamite", 450);
    this.cameras.main.flash(80, 255, 255, 255);
    this.cameras.main.shake(250, 0.006);
    explosionDynamite(this.fx, r.cassees, this.quandSon(avant.y));
    for (const c of r.cassees) this.terreDe(c.x, c.y, 6);
    r.butins.forEach((butin, i) => this.ramasser(butin, avant.x, avant.y + 1, i * 90));
    if (r.sacPlein) this.sacPlein();
    this.ecranRevenir.moments(r, avant.x, avant.y + 1);
    this.puits.rafraichir();
    this.glisser(avant, avant);
  }

  private briserDalle(): void {
    if (this.occupe || this.panneauOuvert()) return;
    const prix = prixDalle(this.p, eq) ?? 0;
    const rangee = this.p.y + 1;
    const avant = { x: this.p.x, y: this.p.y };
    if (!briserDalle(this.p, eq)) {
      this.son("erreur");
      this.dire(this.ctx.textes.t("messages.pasAssez", { n: Math.ceil(prix - pieces(this.p, eq)) }));
      return;
    }
    this.occupe = true;
    this.pubs.pubCouche(); // pub de pause, dès le début de l'animation : le joueur regarde, ses gestes sont bloqués
    const nouvelle = couchesOuvertes(this.p, eq) - 1;
    this.sons.dalle(); // le craquement qui monte ; l'effondrement part avec l'éclat (quandSon)
    this.puits.rafraichir();
    brisureDalle(this.fx, rangee, () => { // les fissures courent sur la dalle, puis elle éclate
      this.cameras.main.shake(600, 0.01);
      this.cameras.main.flash(500, 159, 232, 255);
      for (let x = 0; x < eq.creusage.largeurPuits; x++) this.terreDe(x, rangee, 5);
      eclairerCouche(this, eq, rangee, nouvelle);
    }, this.quandSon(rangee));
    this.dire(this.ctx.textes.t("messages.coucheOuverte", { couche: this.ecran.nomCouche(nouvelle) }));
    jalon(`couche-${nouvelle + 1}`);
    this.ctx.portail.momentFort();
    this.time.delayedCall(1200, () => {
      this.occupe = false;
      this.glisser(avant, avant);
      this.enregistrer();
    });
  }

  // Les essais du panneau Test (?debug=1) : les effets rares, sans rien changer à la partie.
  private essais(): Record<string, () => void> {
    const argent = (): number => pieces(this.p, eq);
    return {
      pepite: () => this.ramasser(eq.creusage.pepite.ressource, this.p.x, this.p.y + 1, 0),
      casse: () => casePete(this.fx, this.p.x, this.p.y + 1, 0, 1),
      pieces: () => pluieDePieces(this.fx, PLACE_COFFRE, argent(), argent() + 250),
      achat: () => {
        this.boutique.ouvrir();
        effetAchat(this.fx, this.boutique.carte(eq.creusage.ameliorations[0]!.id), 4);
      },
    };
  }

  // La boutique couvre l'écran : un message attendrait derrière, il n'est pas montré.
  // Tatou arrive au fond du monde : le message (quoi faire ensuite), un moment fort pour le portail, et on sauvegarde.
  private annoncerFond(): void {
    this.finAnnoncee = true;
    jalon("fin");
    this.dire(this.ctx.textes.t("messages.fondDuMonde"));
    this.ctx.portail.momentFort();
    this.enregistrer();
  }

  private dire(texte: string): void {
    if (!this.panneauOuvert()) this.ecran.dire(texte);
  }

  // La boutique ou la renaissance couvre l'écran (avant leur création : rien n'est ouvert).
  private panneauOuvert(): boolean {
    return this.boutique?.ouverte() === true || this.renaissance?.ouverte() === true || this.classement?.ouverte() === true || this.bonus?.ouverte() === true;
  }

  // « Renaître » confirmé : la partie neuve remplace l'ancienne, le puits se redessine, Tatou est en haut.
  private renaitre(): void {
    const neuve = renaitreTatou(this.p, eq);
    if (neuve === undefined) return;
    const gemmes = neuve.renaissance.gemmes;
    jalon("renaissance");
    this.p = neuve;
    this.finAnnoncee = false;
    this.puits.rafraichir();
    const depart = this.positionVoulue();
    this.tatou.conteneur.setPosition(depart.x, depart.y);
    this.cameras.main.scrollY = this.scrollVoulu();
    this.enregistrer();
    this.renaissance.fermer();
    this.son("record");
    this.dire(this.ctx.textes.t("renaissance.fait", { n: neuve.renaissance.nombre, gemmes }));
    this.ctx.portail.momentFort();
  }

  // Les sons demandés par les autres écrans (ecran.ts, pubs.ts, revenir.ts), par leur nom.
  private son(nom: string): void {
    const s = this.sons;
    const moments: Record<string, () => void> = {
      clic: s.clic, erreur: s.erreur, vente: s.vente, coffre: s.coffre, defi: s.defi, record: s.record, minerai: () => s.minerai("geode"),
    };
    moments[nom]?.();
  }

  // Le rappel quandSon des effets, joué avec le timbre de la couche de la rangée y.
  private quandSon(y: number): (nom: string) => void {
    return (nom) => this.sons.quand(nom, this.coucheEn(y));
  }

  private coucheEn(y: number): number {
    return coucheDe(eq, Math.max(0, y)).couche;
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
    const gain = encaisserAbsence(this.p, eq, absence);
    if (gain >= 1) this.dire(this.ctx.textes.t("messages.horsLigne", { n: Math.floor(gain) }));
    noterRetour(this.p, gain);
    this.pubs.retour(gain);
    this.classement.annoncer(avancerClassementTatou(this.p, eq, absence, false));
  }

  private enregistrer(): void {
    if (this.figee) return;
    this.depuisSauvegarde = 0;
    this.sauvegarde.enregistrer(sauvegarderPartie(this.p, eq, maintenant()));
  }
}
