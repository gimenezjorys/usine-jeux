// La scène de Zou : les jardins côte à côte (glisser pour les faire défiler), chaque parcelle et sa plante,
// Zou qui vole vers le toucher, l'étal à droite, la barre des graines en bas, les compteurs en haut, les boutons
// d'action à droite. On joue dès le premier toucher : aucun écran titre.
import Phaser from "phaser";
import { avancer, quantite } from "../../../commun/coeur/index.ts";
import { poserSurBouton } from "../../../commun/web/bouton.ts";
import { creerJoystick, versLaFenetre, versLeJeu } from "../../../commun/web/joystick.ts";
import type { Joystick } from "../../../commun/web/joystick.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";
import { creerClassementWeb } from "../../../commun/web/classement.ts";
import type { ClassementWeb } from "../../../commun/web/classement.ts";
import { creerBulles } from "../../../commun/web/bulles.ts";
import type { Bulles } from "../../../commun/web/bulles.ts";
import { creerBarreCompteurs } from "../../../commun/web/compteurs.ts";
import type { BarreCompteurs } from "../../../commun/web/compteurs.ts";
import { contexte, LARGEUR_BASE } from "../../../commun/web/lancer.ts";
import { reveillerAuToucher } from "../../../commun/web/son.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { creerSauvegarde } from "../../../commun/web/sauvegarde.ts";
import type { Sauvegarde } from "../../../commun/web/sauvegarde.ts";
import {
  VERSION_ZOU, avancerClassementZou, avancerHorsLigne, avancerTemps, capacitePanier, chargerPartie, coffreDisponible, creerPartie, etatParcelle,
  defisDuJour, etatCoffreDore, graineDuJour, jardinsOuverts, meteoActuelle, ouvrirCoffre, panierPlein, pieces, planter, prixRecolte, prochaineMeteo, recolter,
  remplissagePanier, sauvegarderPartie, vendrePanier, peutRenaitre, renaitreZou, arroser, multiplicateurMutations,
} from "../coeur/index.ts";
import type {
  EquilibrageZou, EtatParcelle, EvenementsZou, HybrideNe, Partie, Resultat, SauvegardeZou, SauvegardeZouBrute,
} from "../coeur/index.ts";
import type { EtatPlante } from "../coeur/index.ts";
import donnees from "../equilibrage.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import {
  couleur, couleurPlante, dessinerEtal, dessinerHalo, dessinerPlante, dessinerSol, dessinerZou, etincelles, flottant, pluiePieces, poserZou,
  poussiere, tailleMutation,
} from "./dessin.ts";
import { creerBoutonZou } from "./boutons.ts";
import { aImage, chargerImages, cleHalo, clePlante, icone } from "./images.ts";
import { Titre } from "./titre.ts";
import { Fetes } from "./fetes.ts";
import type { Premiere } from "./fetes.ts";
import { MeteoEcran } from "./meteo.ts";
import { Pubs } from "./pubs.ts";
import { creerBonusZou } from "./bonus.ts";
import type { BonusWeb } from "../../../commun/web/bonus.ts";
import type { GenrePub } from "./pubs.ts";
import { CLE_MUSIQUE, Fenetres, couleursFenetre, decorer } from "./fenetres.ts";
import { lancerMusique } from "./musique.ts";
import { chargerSons, idsDesSons } from "../../../commun/web/son-fichier.ts";
import { creerSons } from "./sons.ts";
import type { Sons } from "./sons.ts";
import { jalon } from "../../../commun/web/suivi.ts";
import type { NomFenetre } from "./fenetres.ts";

const eq = donnees as unknown as EquilibrageZou;
const PAR_JARDIN = eq.jardin.parcellesParJardin;
const J = apparence.jardin;
const C = apparence.colonne;
const BARRE = apparence.barre;
const L = reglages.largeur;
const H = reglages.hauteur;
// Écart entre deux jardins : la place en plus d'un écran large va entre eux, le voisin reste caché.
const GAUCHE_AIDE = 330; // le bandeau du classement (x 14, largeur 300) occupe la gauche
const DROITE_AIDE = Math.min(reglages.largeur / 2 + 380, C.x - C.largeur / 2 - 16);
const PAS_JARDIN = J.largeur + L - LARGEUR_BASE;
const HAUT_JARDIN = 92; // sous la barre des compteurs
const BAS_JARDIN = BARRE.y - BARRE.hauteur / 2 - 4;
const CONTOUR = parseInt(apparence.contour.slice(1), 16);
const maintenant = (): number => Date.now() / 1000;
const aujourdhui = (): number => Math.floor(Date.now() / 86400000);

interface VueParcelle {
  plante: Phaser.GameObjects.Container;
  dessin: Phaser.GameObjects.Graphics;
  image: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Image;
  sol: Phaser.GameObjects.Image | undefined;
  barre: Phaser.GameObjects.Graphics;
  fois: Phaser.GameObjects.Text; // « × 8 » au-dessus d'une plante mûre mutée (C4)
  cle: string;
}

type NomAction = "vendre" | "boutique" | "ameliorations" | "jardins" | "coffre" | "renaissance";
// L'icône peinte de chaque bouton de la colonne.
const ICONES: Record<NomAction, string> = {
  vendre: "objet-piece", boutique: "objet-graines", ameliorations: "objet-arrosoir", jardins: "plante-pomme-2", coffre: "objet-coffre",
  renaissance: "meteo-arcEnCiel", // un nouveau départ : l'arc-en-ciel, comme les autres boutons avec leur image
};

export class SceneZou extends Phaser.Scene {
  private ctx!: Contexte;
  private p!: Partie;
  private sauvegarde!: Sauvegarde<SauvegardeZou>;
  private monde!: Phaser.GameObjects.Container;
  private vues: VueParcelle[] = [];
  private cadenas: { x: number; y: number } | undefined;
  private zou!: Phaser.GameObjects.Container;
  private etal!: Phaser.GameObjects.Container;
  private compteurs!: BarreCompteurs;
  private actions = {} as Record<NomAction, Bouton>;
  private boutonReglages!: Bouton;
  private boutonAlbum!: Bouton;
  private boutonDefis!: Bouton;
  private pointDefis!: Phaser.GameObjects.Arc;
  private graines: Array<{ id: string; conteneur: Phaser.GameObjects.Container }> = [];
  private clesGraines = "";
  private choisie = "carotte";
  private message!: Phaser.GameObjects.Text;
  private titre!: Titre;
  private bulles!: Bulles;
  private classement!: ClassementWeb; // la ligue des rivaux IA : bandeau, alertes, fenêtre (commun/web/classement.ts)
  private fenetres!: Fenetres;
  private fonds: Phaser.GameObjects.Image[] = [];
  private glisse = { x: 0, y: 0, scroll: 0, actif: false, bouge: false, pouce: false, quand: 0 };
  private joystick!: Joystick;
  private sensCamera = 0; // le dernier sens où la caméra a bougé sous le pouce : 1 droite, -1 gauche
  private pilote = false; // le joystick (ou les flèches) guide Zou en ce moment
  private enVol = false;
  private sons!: Sons;
  private bonus!: BonusWeb; // le cadeau, le boost × 2, le prochain objectif (./bonus.ts)
  private cacheDepuis: number | undefined;
  private figee = false; // la sauvegarde a été vieillie (test) : plus d'écriture avant le rechargement
  private dernierRafraichi = 0;
  private meteo!: MeteoEcran;
  private pubs!: Pubs;
  private fetes!: Fetes;
  private panierVu!: Phaser.GameObjects.Graphics;
  private clePanier = "";

  constructor() {
    super("zou");
  }

  preload(): void {
    // La police du jeu (Fredoka, servie avec le jeu) : chargée avant le premier texte ; si elle manque, la police de secours.
    this.load.font("Fredoka", apparence.police.fichier, "woff2", { weight: apparence.police.graisses });
    chargerImages(this);
    chargerSons(this, idsDesSons(apparence.bruitages, apparence.musique));
  }

  create(): void {
    this.ctx = contexte(this);
    const { t } = this.ctx.textes;
    const tourner = document.getElementById("tourner");
    if (tourner) tourner.textContent = t("messages.tourner");
    this.sauvegarde = creerSauvegarde<SauvegardeZou>(this.ctx.portail, { cle: "usine.zou", version: VERSION_ZOU, migrer: (ancienne) => ancienne as SauvegardeZou });
    const charge = chargerPartie(eq, this.sauvegarde.charger() as SauvegardeZouBrute | undefined, maintenant())
      ?? { partie: this.partieNeuve(), gainHorsLigne: 0, absence: 0, classement: [] };
    this.p = charge.partie;

    this.sons = creerSons(this.game, () => this.time.now);
    reveillerAuToucher(this.game);
    lancerMusique(this, () => this.jardinRegarde(), () => this.ctx.portail.lire(CLE_MUSIQUE) === "coupe");
    this.cameras.main.setBackgroundColor(apparence.fond);
    // Un fond par jardin, superposés : le suivant apparaît en fondu quand on glisse vers lui (voir fondre()).
    this.fonds = eq.zones.map((z) => `fond-${z.id}`).filter((cle) => aImage(this, cle))
      .map((cle) => this.add.image(0, 0, cle).setOrigin(0).setDisplaySize(L, H).setScrollFactor(0).setDepth(-1));
    this.monde = this.add.container(0, 0);
    this.construireJardins();
    this.etal = dessinerEtal(this);
    this.etal.setInteractive({ useHandCursor: true }).on("pointerup", () => this.vendre());
    this.zou = dessinerZou(this).setPosition(420, 380);
    this.creerHaut();
    this.creerColonne();
    this.message = this.add.text(500, BAS_JARDIN - 26, "", {
      fontFamily: reglages.police, fontSize: `${apparence.tailles.message}px`, color: "#fffbe8", fontStyle: "bold", align: "center",
    }).setOrigin(0.5).setStroke(apparence.contour, 7).setScrollFactor(0).setDepth(42).setAlpha(0);
    this.meteo = new MeteoEcran(this, this.ctx);
    this.fetes = new Fetes(this, this.ctx.portail);
    this.fetes.quandBulle = () => this.cacherAide();
    this.bulles = creerBulles(this, this.ctx.portail, { cle: "usine.zou.tutoriel", phrases: [0, 1, 2].map((i) => t(`tutoriel.${i}`)), y: 152, largeur: DROITE_AIDE - GAUCHE_AIDE,
      // Entre le bandeau du classement (à gauche) et la colonne d'actions (à droite, « Vendre » ne doit pas être caché).
      x: (GAUCHE_AIDE + DROITE_AIDE) / 2 });
    this.fenetres = new Fenetres(this, this.ctx, eq, {
      partie: () => this.p,
      resultat: (r) => {
        if (r.ok) this.sons.acheter();
        this.apres(r);
      },
      quandChange: () => {
        this.fetes.finirBulleFenetre();
        this.cacherAide();
        this.majPartie();
        if (this.fenetres.ouverte() === undefined) this.bullesEnAttente.splice(0).forEach((montrer) => montrer());
      },
      enregistrer: () => this.enregistrer(),
      effacer: () => this.effacer(),
      jardinOuvert: () => this.jardinOuvert(),
      jour: () => aujourdhui(),
      ligneReassort: () => this.pubs.ligneReassort(),
      gagne: (n) => {
        pluiePieces(this, { x: L / 2, y: H / 2 }, this.compteurs.place("pieces"), Math.min(14, 6 + Math.floor(n / 50)));
        this.sons.coffre();
      },
      renaitre: () => this.renaitre(),
      boostAchete: () => {
        this.sons.acheter();
        this.enregistrer();
        this.rafraichir();
      },
    });
    this.classement = creerClassementWeb(this, {
      textes: this.ctx.textes, portail: this.ctx.portail, reglage: eq.classement, etat: () => this.p.classement,
      x: 14, y: 100, enregistrer: () => this.enregistrer(), fenetre: { bouton: creerBoutonZou, couleurs: couleursFenetre() },
      son: (genre) => { if (genre === "depasse" || genre === "absence") this.sons.erreur(); else this.sons.acheter(); },
      quandChange: () => { this.cacherAide(); this.majPartie(); },
    });
    decorer(this, this.classement.fenetre);
    this.bonus = creerBonusZou(this, this.ctx, eq, {
      partie: () => this.p, bloque: () => this.couvert(), sonCadeau: () => this.sons.coffre(), sonBoost: () => this.sons.acheter(),
      enregistrer: () => this.enregistrer(), quandChange: () => { this.cacherAide(); this.majPartie(); },
    });
    this.pubs = new Pubs(this, this.ctx, eq, {
      partie: () => this.p,
      jour: () => aujourdhui(),
      dire: (texte) => this.dire(texte),
      recompense: (genre, ok) => this.apresPub(genre, ok),
      bloque: () => this.couvert(),
      explique: () => this.fetes.bulleAffichee(),
    });
    this.brancherToucher();
    this.brancherClavier();
    this.creerJoystick();
    this.brancherDebug();
    this.game.events.on(Phaser.Core.Events.HIDDEN, () => this.cacher());
    this.game.events.on(Phaser.Core.Events.VISIBLE, () => this.revenir());
    window.addEventListener("pagehide", () => this.enregistrer());
    this.time.addEvent({ delay: reglages.intervalleSauvegarde * 1000, loop: true, callback: () => this.enregistrer() });
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.fenetres.tic() });
    this.rafraichir();
    this.ctx.portail.chargementFin();
    // L'écran titre d'abord : la partie, le retour et la ligue attendent le premier toucher.
    this.bulles.cacher(true);
    this.titre = new Titre(this, this.ctx.textes, () => {
      this.bulles.cacher(false);
      this.majPartie();
      if (charge.gainHorsLigne >= 1 || charge.absence >= 60) this.montrerRetour(charge.gainHorsLigne, charge.absence);
      this.classement.annoncer(charge.classement);
    });
    this.majPartie();
  }

  // Une fenêtre (ou la ligue) couvre l'écran : le jardin n'écoute plus.
  private couvert(): boolean {
    return this.fenetres?.ouverte() !== undefined || this.classement?.ouverte() === true || this.bonus?.ouverte() === true || this.titre?.visible() === true;
  }

  update(_temps: number, delta: number): void {
    this.piloter(delta);
    this.caler(delta);
    this.fondre();
    const battre = peutRenaitre(this.p, eq) && this.fenetres.ouverte() === undefined;
    this.actions.renaissance.conteneur.setScale(battre ? 1 + 0.05 * Math.sin(this.time.now / 140) : 1);
    const secondes = this.titre.visible() ? 0 : avancer(this.ctx.horloge, delta / 1000);
    this.evenements(avancerTemps(this.p, eq, secondes, maintenant()));
    this.classement.annoncer(avancerClassementZou(this.p, eq, secondes, true));
    this.classement.actualiser();
    this.bonus.actualiser(secondes);
    this.dernierRafraichi += delta;
    if (this.dernierRafraichi >= apparence.rafraichirMs) {
      this.dernierRafraichi = 0;
      this.rafraichir();
    }
  }

  // --- Les jardins (le monde qui défile) -------------------------------------------------------------------

  private placeParcelle(i: number): { x: number; y: number } {
    const jardin = Math.floor(i / PAR_JARDIN);
    const k = i % PAR_JARDIN;
    return {
      x: J.gauche + jardin * PAS_JARDIN + (k % 4) * J.pas + J.taille / 2,
      y: J.haut + Math.floor(k / 4) * J.pas + J.taille / 2,
    };
  }

  private construireJardins(): void {
    this.monde.removeAll(true);
    this.vues = [];
    const ouverts = jardinsOuverts(this.p, eq);
    const visibles = Math.min(ouverts + 1, eq.zones.length);
    const largeurMonde = (visibles - 1) * PAS_JARDIN + L; // un jardin par écran : le dernier visible se cale comme les autres
    if (!aImage(this, "fond-potager")) {
      const sol = this.add.graphics().fillStyle(couleur(apparence.herbe)).fillRect(0, HAUT_JARDIN, largeurMonde, H - HAUT_JARDIN);
      sol.fillStyle(couleur(apparence.herbeSombre)).fillRect(0, BAS_JARDIN, largeurMonde, H - BAS_JARDIN);
      this.monde.add(sol);
    }
    const sols: (Phaser.GameObjects.Image | undefined)[] = [];
    const { t } = this.ctx.textes;
    eq.zones.slice(0, visibles).forEach((jardin, j) => {
      const ouvert = j < ouverts;
      const x0 = J.gauche + j * PAS_JARDIN;
      this.poserDallage(jardin.id, j, ouvert);
      const g = this.add.graphics().setAlpha(ouvert ? 1 : 0.4);
      this.monde.add(g);
      for (let k = 0; k < PAR_JARDIN; k++) {
        const { x, y } = this.placeParcelle(j * PAR_JARDIN + k);
        const cle = `sol-${jardin.id}-sec`;
        if (aImage(this, cle)) {
          const image = this.add.image(x, y, cle).setDisplaySize(apparence.images.sol, apparence.images.sol).setAlpha(ouvert ? 1 : 0.5)
            .setData("jardin", jardin.id);
          this.monde.add(image);
          sols.push(image);
        } else {
          dessinerSol(g, x, y, (apparence.sols as Record<string, string>)[jardin.id] ?? "#8a5a35");
          sols.push(undefined);
        }
      }
      const titre = this.add.text(x0 + 2 * J.pas - 5, J.titreY, t(`jardins.${jardin.id}.nom`), {
        fontFamily: reglages.police, fontSize: "30px", color: "#fffbe8", fontStyle: "bold",
      }).setOrigin(0.5).setStroke(apparence.contour, 6);
      // Une petite plaque brune sous le nom (Z5 : il flottait sur l'herbe).
      const lp = titre.width + 36;
      const hp = titre.height + 6;
      const plaque = this.add.graphics()
        .fillStyle(couleur(apparence.contour), 0.6).fillRoundedRect(titre.x - lp / 2, J.titreY - hp / 2, lp, hp, hp / 2)
        .lineStyle(2, 0xfff6e2, 0.7).strokeRoundedRect(titre.x - lp / 2 + 3, J.titreY - hp / 2 + 3, lp - 6, hp - 6, hp / 2 - 3);
      this.monde.add([plaque, titre]);
      if (!ouvert) this.dessinerCadenas(x0 + (3 * J.pas + J.taille) / 2, J.haut + J.pas + J.taille / 2, jardin.cout);
    });
    if (visibles === ouverts) this.cadenas = undefined;
    for (let i = 0; i < ouverts * PAR_JARDIN; i++) {
      const { x, y } = this.placeParcelle(i);
      const dessin = this.add.graphics();
      const image = this.add.image(0, apparence.images.planteBas, "__DEFAULT").setOrigin(0.5, 1).setVisible(false);
      const halo = this.add.image(0, apparence.images.haloY, "__DEFAULT").setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
      const plante = this.add.container(x, y, [dessin, image, halo]);
      const barre = this.add.graphics();
      const fois = this.add.text(x, y - apparence.foisMutation.dy, "", { fontFamily: reglages.police, fontSize: `${apparence.foisMutation.taille}px`, color: "#ffd23f", fontStyle: "bold" })
        .setOrigin(0.5).setStroke(apparence.contour, 7).setVisible(false);
      this.monde.add([plante, barre, fois]);
      this.vues.push({ plante, dessin, image, halo, barre, fois, sol: sols[i], cle: "" });
    }
    this.cameras.main.setBounds(0, 0, Math.max(L, largeurMonde), H);
  }

  // Le sol propre au jardin (dalles de la serre, roche de la lune, basalte du volcan), sous ses parcelles.
  private poserDallage(id: string, j: number, ouvert: boolean): void {
    const cle = `sol-${id}-bord`;
    if (apparence.images.solsSansFond.includes(id) || !aImage(this, cle)) return;
    for (let k = 0; k < 4 * Math.ceil(PAR_JARDIN / 4); k++) {
      const x = J.gauche + j * PAS_JARDIN + (k % 4) * J.pas + J.taille / 2;
      const y = J.haut + Math.floor(k / 4) * J.pas + J.taille / 2;
      this.monde.add(this.add.image(x, y, cle).setDisplaySize(J.pas + 2, J.pas + 2).setAlpha(ouvert ? 1 : 0.5));
    }
  }

  // La plante en image si elle existe (et son halo de mutation), sinon en formes simples ; la terre s'assombrit quand on arrose.
  private peindrePlante(vue: VueParcelle, etat: EtatPlante, id: string, progres: number, mutations: string[]): void {
    const I = apparence.images;
    const cle = clePlante(this, etat, id, progres);
    const halo = cle === undefined ? undefined : cleHalo(this, mutations);
    vue.image.setVisible(cle !== undefined);
    vue.halo.setVisible(halo !== undefined);
    if (cle === undefined) dessinerPlante(vue.dessin, etat, id, progres, mutations);
    else {
      vue.dessin.clear();
      vue.image.setTexture(cle).setScale(I.planteHauteur / 250);
      if (mutations.includes("doree")) vue.image.setTint(couleur(I.teinteDoree));
      else vue.image.clearTint();
    }
    if (halo !== undefined) vue.halo.setTexture(halo).setScale(I.haloTaille / Math.max(vue.halo.width, vue.halo.height));
    if (!vue.sol) return;
    const jardin = vue.sol.getData("jardin") as string;
    const arrose = etat === "graine" || etat === "pousse";
    if (aImage(this, `sol-${jardin}-arrose`)) vue.sol.setTexture(`sol-${jardin}-${arrose ? "arrose" : "sec"}`);
  }

  private dessinerCadenas(x: number, y: number, prix: number): void {
    const { t, nombre } = this.ctx.textes;
    const g = this.add.graphics().fillStyle(0xfff6e2, 0.95).fillRoundedRect(x - 150, y - 70, 300, 140, 24)
      .lineStyle(4, couleur(apparence.contour)).strokeRoundedRect(x - 150, y - 70, 300, 140, 24)
      .fillStyle(couleur(apparence.contour)).fillRoundedRect(x - 18, y - 52, 36, 28, 6)
      .lineStyle(6, couleur(apparence.contour)).strokeCircle(x, y - 54, 12);
    const texte = this.add.text(x, y + 22, t("jardins.ouvrir", { n: nombre(prix) }), {
      fontFamily: reglages.police, fontSize: "24px", color: "#3b2a1a", fontStyle: "bold", align: "center",
    }).setOrigin(0.5);
    this.monde.add([g, texte]);
    this.cadenas = { x, y };
  }

  // Les plantes : redessinées quand leur état change ; la barre de pousse, à chaque rafraîchissement.
  private dessinerParcelles(): void {
    this.vues.forEach((vue, i) => {
      const vu = this.etat(i);
      const mutations = vu.etat === "mure" ? vu.mutations : [];
      const cle = `${vu.etat}.${vu.plante}.${vu.etat === "pousse" ? Math.floor(vu.avancement * 6) : 0}.${mutations.join("+")}`;
      if (cle !== vue.cle) {
        this.peindrePlante(vue, vu.etat, vu.plante, vu.avancement, mutations);
        const mure = vu.etat === "mure";
        if (mure && vue.cle !== "" && !vue.cle.startsWith("mure")) this.sons.mur();
        if (cle.split(".")[3] !== vue.cle.split(".")[3] || mure !== vue.cle.startsWith("mure")) {
          this.tweens.killTweensOf(vue.plante);
          const taille = tailleMutation(mutations);
          vue.plante.setScale(taille);
          if (mure) this.tweens.add({ targets: vue.plante, scaleX: taille * 1.1, scaleY: taille * 0.92, duration: 320, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
        }
        vue.cle = cle;
        const fois = mure && mutations.length > 0 ? multiplicateurMutations(eq, mutations) : 1;
        vue.fois.setVisible(fois > 1).setText(this.ctx.textes.t("affichage.fois", { n: this.ctx.textes.nombre(fois) }));
      }
      vue.barre.clear();
      if (vu.etat === "graine" || vu.etat === "pousse") {
        const { x, y } = this.placeParcelle(i);
        vue.barre.fillStyle(0x000000, 0.35).fillRoundedRect(x - 44, y + 42, 88, 12, 6)
          .fillStyle(couleur(apparence.couleurs.choisie)).fillRoundedRect(x - 44, y + 42, Math.max(12, 88 * vu.avancement), 12, 6);
      }
    });
  }

  // --- Le haut, la colonne d'actions, la barre des graines -------------------------------------------------

  private creerHaut(): void {
    const piece = couleur(apparence.couleurs.piece);
    this.compteurs = creerBarreCompteurs(this, [
      { id: "pieces", x: 16, largeur: 240, couleur: piece, dessiner: (g, x, y) => this.iconeCompteur(g, "objet-piece", x, y, () => g.fillStyle(piece).fillCircle(x, y, 22).lineStyle(3, 0x6b4a2b).strokeCircle(x, y, 22)) },
      {
        id: "panier", x: 270, largeur: 200, couleur: 0, dessiner: (g, x, y) => this.iconeCompteur(g, "objet-panier", x, y, () => {
          g.fillStyle(0xc98b4a).fillRoundedRect(x - 20, y - 6, 40, 24, 6).lineStyle(4, 0x6b4a2b).strokeRoundedRect(x - 20, y - 6, 40, 24, 6)
            .beginPath().arc(x, y - 6, 15, Math.PI, 0).strokePath();
        }),
      },
      { id: "jour", x: 484, largeur: 330, couleur: 0, taille: 26, dessiner: (g, x, y) => { this.iconeJour = { g, x, y }; } },
    ]);
    // Le contour brun des boutons autour de chaque pastille : la barre du haut parle la même langue que le reste.
    const contour = this.add.graphics().setScrollFactor(0).setDepth(30);
    for (const [x, l] of [[16, 240], [270, 200], [484, 330]] as const) {
      contour.lineStyle(2, 0xffffff, 0.7).strokeRoundedRect(x + 4, 46 - 28, l - 8, 56, 28)
        .lineStyle(4, CONTOUR).strokeRoundedRect(x, 46 - 32, l, 64, 32);
    }
    const { t } = this.ctx.textes;
    const petit = (x: number, icone: string, teinte: string, rappel: () => void): Bouton => {
      const b = creerBoutonZou(this, { x, y: apparence.haut.album.y, largeur: apparence.haut.largeur, hauteur: apparence.haut.hauteur, couleur: couleur(teinte), texte: "", icone, taille: 1, rappel });
      b.conteneur.setScrollFactor(0).setDepth(30);
      return b;
    };
    const K = apparence.couleurs;
    this.boutonAlbum = petit(apparence.haut.album.x, "objet-album", K.album, () => this.ouvrirVie("album"));
    this.boutonDefis = petit(apparence.haut.defis.x, "objet-defis", K.defis, () => this.ouvrirVie("defis"));
    this.pointDefis = this.add.circle(apparence.haut.largeur / 2 - 8, -apparence.haut.hauteur / 2 + 8, 11, 0xe23b3b).setStrokeStyle(3, 0xffffff);
    this.boutonDefis.conteneur.add(this.pointDefis);
    this.boutonReglages = creerBoutonZou(this, {
      x: L - 50, y: 46, largeur: apparence.haut.largeur, hauteur: apparence.haut.hauteur, couleur: couleur(K.reglages), texte: "", taille: 1,
      rappel: () => this.fenetres.ouvrir("reglages"),
    });
    const traits = this.add.graphics();
    for (const dy of [-13, 0, 13]) traits.fillStyle(CONTOUR).fillRoundedRect(-20, dy - 4, 40, 8, 4);
    poserSurBouton(this.boutonReglages, traits);
    this.boutonReglages.conteneur.setScrollFactor(0).setDepth(30);
  }

  // L'icône d'un compteur en image (posée par-dessus sa barre), ou son dessin si l'image manque.
  private iconeCompteur(g: Phaser.GameObjects.Graphics, cle: string, x: number, y: number, dessin: () => void): void {
    if (aImage(this, cle)) icone(this, cle, x, y, apparence.images.compteurIcone, g.depth + 1);
    else dessin();
  }

  private iconeJour: { g: Phaser.GameObjects.Graphics; x: number; y: number } | undefined;
  private jourDessine = "";
  private imageJour: Phaser.GameObjects.Image | undefined;
  private bullesEnAttente: Array<() => void> = [];

  private creerColonne(): void {
    const { t } = this.ctx.textes;
    const ajouter = (nom: NomAction, i: number, texte: string, teinte: string, rappel: () => void): void => {
      const b = creerBoutonZou(this, { x: C.x, y: C.ys[i] ?? 0, largeur: C.largeur, hauteur: C.hauteur, couleur: couleur(teinte), texte, taille: 24, icone: ICONES[nom], rappel });
      b.conteneur.setScrollFactor(0).setDepth(30);
      this.actions[nom] = b;
    };
    const K = apparence.couleurs;
    ajouter("vendre", 0, t("boutons.vendre"), K.vendre, () => this.vendre());
    ajouter("boutique", 1, t("boutons.boutique"), K.boutique, () => this.fenetres.ouvrir("boutique"));
    ajouter("ameliorations", 2, t("boutons.ameliorer"), K.ameliorer, () => this.fenetres.ouvrir("ameliorations"));
    ajouter("jardins", 3, t("boutons.jardins"), K.jardins, () => this.fenetres.ouvrir("jardins"));
    ajouter("coffre", 4, t("boutons.coffre"), K.coffre, () => this.ouvrirCoffre());
    ajouter("renaissance", 5, t("renaissance.bouton"), K.album, () => this.fenetres.ouvrir("renaissance")); // sous le coffre
    this.tweens.add({ targets: this.actions.coffre.conteneur, angle: 4, duration: 260, yoyo: true, repeat: -1 });
  }

  // La barre des graines en poche : refaite quand la poche ou la graine choisie change.
  private dessinerGraines(): void {
    const enPoche = Object.keys(this.p.poche).filter((id) => quantite(this.p.poche, id) > 0);
    if (!enPoche.includes(this.choisie) && enPoche.length > 0) this.choisie = enPoche[0] ?? this.choisie;
    const cle = `${this.choisie}|${enPoche.map((id) => `${id}:${quantite(this.p.poche, id)}`).join(",")}`;
    if (cle === this.clesGraines) return;
    this.clesGraines = cle;
    for (const g of this.graines) g.conteneur.destroy();
    this.graines = enPoche.slice(0, 10).map((id, i) => {
      const x = BARRE.gauche + i * BARRE.case + BARRE.case / 2;
      const choisie = id === this.choisie;
      const l = BARRE.case - 8;
      const fond = this.add.graphics()
        .fillStyle(0x000000, 0.25).fillRoundedRect(-l / 2, -BARRE.hauteur / 2 + 5, l, BARRE.hauteur, 18)
        .fillStyle(choisie ? couleur(apparence.couleurs.choisie) : 0xfff6e2).fillRoundedRect(-l / 2, -BARRE.hauteur / 2, l, BARRE.hauteur, 18)
        .lineStyle(choisie ? 6 : 3, couleur(apparence.contour)).strokeRoundedRect(-l / 2, -BARRE.hauteur / 2, l, BARRE.hauteur, 18);
      const image = clePlante(this, "mure", id, 1);
      if (image === undefined) fond.fillStyle(couleurPlante(id)).fillCircle(0, -8, 22).lineStyle(3, couleur(apparence.contour)).strokeCircle(0, -8, 22);
      const style = { fontFamily: reglages.police, color: "#3b2a1a", fontStyle: "bold" };
      const nombre = this.add.text(l / 2 - 8, BARRE.hauteur / 2 - 6, String(quantite(this.p.poche, id)), { ...style, fontSize: "26px" }).setOrigin(1, 1);
      const touche = this.add.text(-l / 2 + 8, -BARRE.hauteur / 2 + 4, String(i + 1), { ...style, fontSize: "18px", color: "#7a6450" });
      const conteneur = this.add.container(x, BARRE.y, [fond, nombre, touche]).setSize(l, BARRE.hauteur).setScrollFactor(0).setDepth(30);
      if (image !== undefined) {
        const plante = this.add.image(0, -6, image);
        conteneur.addAt(plante.setScale(apparence.images.graineIcone / Math.max(plante.width, plante.height)), 1);
      }
      conteneur.setInteractive({ useHandCursor: true }).on("pointerup", () => this.choisir(id));
      if (choisie) conteneur.setScale(1.06);
      return { id, conteneur };
    });
  }

  // L'aide du tutoriel se cache sous une fenêtre ouverte et pendant une bulle de première fois (même place).
  private cacherAide(): void {
    this.bulles?.cacher(this.couvert() || this.fetes.bulleAffichee());
  }

  private choisir(id: string): void {
    this.choisie = id;
    this.dessinerGraines();
  }

  private rafraichir(): void {
    const { t, nombre } = this.ctx.textes;
    this.dessinerParcelles();
    this.dessinerGraines();
    this.compteurs.ecrire("pieces", nombre(pieces(this.p, eq)));
    this.compteurs.ecrire("panier", t("affichage.panier", { n: remplissagePanier(this.p), max: capacitePanier(this.p, eq) }));
    const jour = graineDuJour(eq, aujourdhui(), this.p) ?? "";
    this.compteurs.ecrire("jour", t("coffre.graineCourt", { plante: t(`plantes.${jour}.nom`), n: eq.jardin.quotidien.multiplicateurGraineDuJour }));
    if (this.iconeJour && jour !== this.jourDessine) {
      this.jourDessine = jour;
      const { g, x, y } = this.iconeJour;
      const cle = `plante-${jour}-2`;
      if (aImage(this, cle)) {
        this.imageJour ??= icone(this, cle, x, y, apparence.images.compteurIcone, g.depth + 1);
        this.imageJour.setTexture(cle).setScale(apparence.images.compteurIcone * 1.2 / Math.max(this.imageJour.width, this.imageJour.height));
      } else {
        g.fillStyle(couleurPlante(jour)).fillCircle(x, y, 22).lineStyle(3, couleur(apparence.contour)).strokeCircle(x, y, 22);
      }
    }
    this.actions.coffre.conteneur.setVisible(coffreDisponible(this.p, aujourdhui()));
    // La renaissance : quand tous les jardins sont ouverts, puis toujours, pour dépenser ses gemmes.
    this.actions.renaissance.conteneur.setVisible(peutRenaitre(this.p, eq) || this.p.renaissance.nombre > 0);
    this.meteo.afficher(meteoActuelle(this.p, eq), prochaineMeteo(this.p, eq));
    const dore = etatCoffreDore(this.p, eq, aujourdhui());
    this.pointDefis.setVisible(defisDuJour(this.p, eq, aujourdhui()).some((d) => d.fait && !d.paye) || (dore.pret && !dore.paye));
    this.dessinerPanier();
    this.pubs.afficher();
    this.actions.vendre.activer(remplissagePanier(this.p) > 0);
    this.fenetres.rafraichir();
  }

  // L'état d'une parcelle (une parcelle inconnue se montre vide).
  private etat(i: number): EtatParcelle {
    return etatParcelle(this.p, eq, i) ?? {
      jardin: "", ouvert: false, plante: "", etat: "vide", avancement: 0, secondesRestantes: 0, recoltes: 0, mutations: [],
    };
  }

  // Une partie neuve : sa graine de hasard (croisements et météo, J4) vient de l'heure.
  private partieNeuve(): Partie {
    return creerPartie(eq, Math.floor(Date.now() % 1000000007), maintenant());
  }

  // --- Les gestes ------------------------------------------------------------------------------------------

  private brancherToucher(): void {
    const cam = this.cameras.main;
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer, dessous: Phaser.GameObjects.GameObject[]) => {
      const libre = dessous.length === 0 && this.dansLeJardin(pointer);
      const pouce = pointer.wasTouch && this.zoneDuPouce(pointer.x, pointer.y); // le pouce gauche est au joystick : pas de glisser
      this.glisse = { x: pointer.x, y: pointer.y, scroll: cam.scrollX, actif: libre && !pouce, bouge: false, pouce: libre && pouce, quand: this.time.now };
    });
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!this.glisse.actif || !pointer.isDown) return;
      const dx = pointer.x - this.glisse.x;
      if (Math.abs(dx) > apparence.glisserSeuil) this.glisse.bouge = true;
      if (this.glisse.bouge) {
        this.sensCamera = this.glisse.scroll - dx > cam.scrollX ? 1 : -1;
        cam.setScroll(this.glisse.scroll - dx, 0);
      }
    });
    this.input.on("pointerup", (pointer: Phaser.Input.Pointer, dessous: Phaser.GameObjects.GameObject[]) => {
      const etait = this.glisse;
      this.glisse = { ...etait, actif: false, pouce: false };
      // Dans la zone du joystick, un toucher bref et immobile reste un toucher de parcelle.
      const tape = etait.pouce && this.time.now - etait.quand < J.tapeMs && Math.hypot(pointer.x - etait.x, pointer.y - etait.y) < apparence.glisserSeuil;
      if (!tape && (!etait.actif || etait.bouge)) return;
      if (dessous.length > 0) return;
      this.toucherJardin(pointer.x + cam.scrollX, pointer.y);
    });
  }

  private dansLeJardin(pointer: Phaser.Input.Pointer): boolean {
    return pointer.y > HAUT_JARDIN && pointer.y < BAS_JARDIN && pointer.x < C.x - C.largeur / 2 - 8;
  }

  private toucherJardin(x: number, y: number): void {
    if (this.couvert()) return;
    const demi = J.taille / 2;
    const i = this.vues.findIndex((_, n) => {
      const place = this.placeParcelle(n);
      return Math.abs(x - place.x) <= demi && Math.abs(y - place.y) <= demi;
    });
    if (i >= 0) {
      this.toucherParcelle(i);
      return;
    }
    if (this.cadenas && Math.abs(x - this.cadenas.x) < 260 && Math.abs(y - this.cadenas.y) < 200) this.fenetres.ouvrir("jardins");
  }

  // Pendant que Zou porte le panier à l'étal, la parcelle touchée agit sans détourner son vol : sinon la vente
  // était perdue et enVol restait vrai, ce qui bloquait toute vente et le joystick jusqu'au rechargement.
  private toucherParcelle(i: number): void {
    const place = this.placeParcelle(i);
    if (!this.enVol) this.voler(place.x - this.cameras.main.scrollX, place.y - 40);
    this.agir(i, false);
  }

  // Planter la graine choisie sur une parcelle libre, ou récolter. auto : Zou guidée au joystick passe dessus,
  // elle ne fait que ce qui réussit (planter si elle a la graine, récolter si c'est mûr), sans message d'erreur.
  private agir(i: number, auto: boolean): void {
    const { t } = this.ctx.textes;
    const vu = this.etat(i);
    const place = this.placeParcelle(i);
    const ecran = { x: place.x - this.cameras.main.scrollX, y: place.y };
    if (vu.etat === "vide" || vu.etat === "fanee") {
      if (quantite(this.p.poche, this.choisie) <= 0) {
        if (!auto) this.dire(t("raisons.pasDeGraine"));
        return;
      }
      const r = planter(this.p, eq, i, this.choisie);
      if (r.ok) {
        poussiere(this, place.x, place.y);
        poserZou(this, this.zou, "planter");
        this.sons.planter();
        this.bulles.etapeFaite(0);
      }
      this.apres(r);
      return;
    }
    if (auto && vu.etat !== "mure") return;
    const r = recolter(this.p, eq, i);
    if (!r.ok && !auto && (vu.etat === "graine" || vu.etat === "pousse")) {
      // C1 : toucher une plante qui pousse la fait grandir (une goutte, « −1 s ») au lieu de « Pas encore mûre ».
      const ev = arroser(this.p, eq, i);
      if (ev !== undefined) {
        flottant(this, ecran.x, ecran.y - 60, t("affichage.arroser", { n: eq.jardin.arroserSecondes }), "#9fd8ff");
        this.evenements(ev);
        this.sons.planter();
        this.dessinerParcelles();
        return;
      }
    }
    if (!r.ok) {
      this.apres(r, { n: Math.ceil(vu.secondesRestantes) });
      return;
    }
    flottant(this, ecran.x, ecran.y - 50, t("affichage.recolte", { plante: t(`plantes.${r.plante}.nom`) }));
    if (r.mutations.length > 0) this.montrerPrixMutee(ecran, r.plante, r.mutations);
    this.evenements(r);
    this.compteurs.sauter("panier");
    poserZou(this, this.zou, r.mutations.includes("doree") || r.mutations.includes("arcEnCiel") ? "doree" : "recolter");
    this.sons.recolter();
    this.bulles.etapeFaite(1);
    this.apres(r);
    if (panierPlein(this.p, eq)) this.vendre(); // panier plein : Zou va vendre
  }

  // --- Le joystick : Zou vole au pouce (ou aux flèches, ZQSD, manette), comme Tatou --------------------------
  // Elle plante et récolte en passant sur les parcelles, vend en passant sur l'étal ; la caméra la suit d'un jardin à l'autre.

  private zoneDuPouce(x: number, y: number): boolean {
    return x < L * apparence.joystick.zone && y > HAUT_JARDIN && y < BAS_JARDIN;
  }

  private creerJoystick(): void {
    const toile = this.game.canvas;
    this.joystick = creerJoystick({
      peutDemarrer: (point) => {
        const p = versLeJeu(toile, L, H, point);
        return this.zoneDuPouce(p.x, p.y);
      },
      repos: () => versLaFenetre(toile, L, H, apparence.joystick.repos),
      tactile: this.ctx.tactile,
      couleurs: apparence.joystick.couleurs,
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.joystick.fermer());
  }

  private piloter(delta: number): void {
    const enJeu = !this.couvert() && !this.ctx.horloge.enPause;
    this.joystick.activer(enJeu);
    const c = this.joystick.lire();
    if (!enJeu || c.force <= 0 || this.enVol) {
      this.pilote = false;
      return;
    }
    if (!this.pilote) this.tweens.killTweensOf(this.zou); // le pouce reprend la main sur un vol en cours
    this.pilote = true;
    const Z = apparence.zou;
    const pas = (Z.vitessePilote * c.force * delta) / 1000;
    const droite = C.x - C.largeur / 2 - Z.margeDroite;
    let x = Phaser.Math.Clamp(this.zou.x + c.x * pas, Z.margeGauche, droite);
    const y = Phaser.Math.Clamp(this.zou.y + c.y * pas, HAUT_JARDIN + Z.margeHaut, BAS_JARDIN - Z.margeBas);
    if (Math.abs(c.x) > 0.15) this.zou.setScale(c.x < 0 ? 1 : -1, 1);
    // La caméra suit : Zou reste dans le tiers du milieu tant qu'il reste du jardin à voir.
    const cam = this.cameras.main;
    const max = Math.max(0, cam.getBounds().right - L);
    const [g, d] = [L * Z.suiviGauche, L * Z.suiviDroite];
    if (x > d && cam.scrollX < max) {
      const s = Math.min(max, cam.scrollX + x - d);
      x -= s - cam.scrollX;
      cam.setScroll(s, 0);
      this.sensCamera = 1;
    } else if (x < g && cam.scrollX > 0) {
      const s = Math.max(0, cam.scrollX - (g - x));
      x += cam.scrollX - s;
      cam.setScroll(s, 0);
      this.sensCamera = -1;
    }
    this.zou.setPosition(x, y);
    this.agirSous();
  }

  // Ce qu'il y a sous Zou : une parcelle (planter, récolter) ou l'étal (vendre).
  private agirSous(): void {
    const sx = this.cameras.main.scrollX;
    const x = this.zou.x + sx;
    const y = this.zou.y + apparence.zou.dessousY;
    const demi = J.taille / 2;
    const i = this.vues.findIndex((_, n) => {
      const place = this.placeParcelle(n);
      return Math.abs(x - place.x) <= demi && Math.abs(y - place.y) <= demi;
    });
    if (i >= 0) this.agir(i, true);
    const pres = (a: number, b: number, r: number): boolean => Math.abs(a) < r && Math.abs(b) < r;
    if (pres(this.zou.x - this.etal.x, y - this.etal.y, apparence.zou.rayonEtal) && remplissagePanier(this.p) > 0) this.vendre();
  }

  private brancherClavier(): void {
    this.input.keyboard?.on("keydown", (e: KeyboardEvent) => {
      if (this.titre.visible()) return this.titre.fermer();
      if (e.key === " ") this.vendre();
      const n = Number(e.key);
      const graine = n >= 1 && n <= 9 ? this.graines[n - 1] : undefined;
      if (graine) this.choisir(graine.id);
    });
  }

  // --- Les actions -----------------------------------------------------------------------------------------

  // Après une action du cœur : réussie, on sauvegarde et on rafraîchit ; ratée, on dit pourquoi en une ligne.
  private apres(r: Resultat, valeurs: Record<string, number> = {}): void {
    if (r.ok) {
      this.enregistrer();
      this.rafraichir();
    } else {
      this.dire(this.ctx.textes.t(`raisons.${r.raison}`, valeurs));
      this.sons.erreur();
    }
  }

  private voler(x: number, y: number, fin?: () => void): void {
    this.tweens.killTweensOf(this.zou);
    const distance = Phaser.Math.Distance.Between(this.zou.x, this.zou.y, x, y);
    this.zou.setScale(x < this.zou.x ? 1 : -1, 1);
    this.sons.vol();
    this.tweens.add({
      targets: this.zou, x, y, duration: Math.max(120, (distance / apparence.zou.vitesse) * 1000), ease: "Sine.easeInOut",
      onComplete: () => fin?.(),
    });
  }

  // Zou vole à l'étal, vend tout le panier, et les pièces pleuvent vers le compteur.
  private vendre(): void {
    if (this.enVol) return;
    if (remplissagePanier(this.p) === 0) {
      this.dire(this.ctx.textes.t("raisons.panierVide"));
      return;
    }
    this.enVol = true;
    this.voler(this.etal.x - 30, this.etal.y - 120, () => {
      this.enVol = false;
      const r = vendrePanier(this.p, eq, aujourdhui());
      if (r.ok) {
        this.evenements(r);
        const n = Math.min(14, 4 + Math.floor(r.pieces / 10));
        pluiePieces(this, { x: this.etal.x, y: this.etal.y - 40 }, this.compteurs.place("pieces"), n);
        this.sons.vendre();
        poserZou(this, this.zou, "vendre");
        for (let i = 0; i < n; i++) this.time.delayedCall(700 + i * 45, () => this.sons.piece()); // calé sur les pièces qui arrivent
        flottant(this, this.etal.x, this.etal.y - 150, this.ctx.textes.t("messages.vente", { n: this.ctx.textes.nombre(r.pieces) }));
        this.time.delayedCall(600, () => this.compteurs.sauter("pieces"));
        this.bulles.etapeFaite(2);
        jalon("vente");
        this.time.delayedCall(1600, () => this.pubs.pauseVente());
      }
      this.apres(r);
    });
  }

  private ouvrirCoffre(): void {
    const { t, nombre } = this.ctx.textes;
    const r = ouvrirCoffre(this.p, eq, aujourdhui());
    this.apres(r);
    if (!r.ok) return;
    const bouton = this.actions.coffre.conteneur;
    pluiePieces(this, { x: bouton.x, y: bouton.y }, this.compteurs.place("pieces"), 12);
    this.sons.coffre();
    this.fenetres.info(t("coffre.titre"), [t("coffre.contenu", { n: nombre(r.pieces) }), t("coffre.serie", { n: this.p.coffre.serie })], this.pubs.ligneCoffre());
  }

  private montrerRetour(gain: number, absence: number): void {
    const { t, nombre } = this.ctx.textes;
    const lignes = absence >= 60 ? [t("retour.pousse")] : [];
    if (gain >= 1) lignes.unshift(t("retour.horsLigne", { n: nombre(gain) }));
    this.fenetres.info(t("retour.titre"), lignes, this.pubs.ligneHerisson());
  }

  private jardinOuvert(): void {
    this.construireJardins();
    this.rafraichir();
    const nouveau = jardinsOuverts(this.p, eq) - 1;
    jalon(`jardin-${nouveau + 1}`);
    if (peutRenaitre(this.p, eq)) jalon("fin");
    this.sons.jardinOuvert();
    this.ctx.portail.momentFort();
    this.cameras.main.pan(nouveau * PAS_JARDIN + L / 2, H / 2, 700, "Sine.easeInOut");
    this.time.delayedCall(1200, () => this.pubs.pauseJardin());
    flottant(this, 500, 300, this.ctx.textes.t("jardins.ouvert", { nom: this.ctx.textes.t(`jardins.${eq.zones[nouveau]?.id ?? ""}.nom`) }), "#ffe066");
    if (peutRenaitre(this.p, eq)) this.time.delayedCall(2500, () => this.dire(this.ctx.textes.t("renaissance.pret"))); // le dernier jardin
  }

  // « Renaître » confirmé : la partie neuve remplace l'ancienne, les jardins se redessinent depuis le premier.
  private renaitre(): void {
    const neuve = renaitreZou(this.p, eq);
    if (neuve === undefined) return;
    jalon("renaissance");
    this.p = neuve;
    this.choisie = "carotte";
    this.clesGraines = "";
    this.cameras.main.setScroll(0, 0);
    this.construireJardins();
    this.enregistrer();
    this.fenetres.f.renaissance.fermer();
    this.rafraichir();
    this.sons.jardinOuvert();
    this.ctx.portail.momentFort();
    this.dire(this.ctx.textes.t("renaissance.fait", { n: neuve.renaissance.nombre, gemmes: neuve.renaissance.gemmes }));
  }

  // Un jardin par écran, centré dans la place de jeu : la caméra est à n × largeur quand on regarde le jardin n.
  // Doigt levé et joystick lâché, elle se cale en douceur sur le jardin le plus proche ; Zou garde sa place dans le jardin.
  private caler(delta: number): void {
    const cam = this.cameras.main;
    if (this.pilote || this.glisse.actif || cam.panEffect.isRunning || this.tweens.isTweening(this.zou)) return;
    const max = Math.max(0, cam.getBounds().right - L);
    const n = cam.scrollX / PAS_JARDIN;
    const part = n - Math.floor(n);
    // On finit le trajet commencé : un peu vers la droite suffit pour passer au jardin suivant, et pareil vers la gauche.
    const sens = this.sensCamera > 0 && part > J.basculer ? 1 : this.sensCamera < 0 && part < 1 - J.basculer ? 0 : Math.round(part);
    const cible = Math.min(max, (Math.floor(n) + sens) * PAS_JARDIN);
    const ecart = cible - cam.scrollX;
    if (Math.abs(ecart) < 0.5) return;
    const pas = Math.abs(ecart) < 2 ? ecart : ecart * Math.min(1, delta * J.calage);
    cam.setScroll(cam.scrollX + pas, 0);
    this.zou.x = Phaser.Math.Clamp(this.zou.x - pas, apparence.zou.margeGauche, C.x - C.largeur / 2 - apparence.zou.margeDroite);
  }

  // Le fond du jardin regardé : le suivant monte de 0 à 1 pendant qu'on passe de l'un à l'autre.
  private fondre(): void {
    const g = this.cameras.main.scrollX / PAS_JARDIN;
    this.fonds.forEach((f, k) => f.setAlpha(k === 0 ? 1 : Math.max(0, Math.min(1, g - (k - 1)))));
  }

  private jardinRegarde(): number {
    return Math.max(0, Math.min(jardinsOuverts(this.p, eq) - 1, Math.round(this.cameras.main.scrollX / PAS_JARDIN)));
  }

  private effacer(): void {
    this.p = this.partieNeuve();
    this.choisie = "carotte";
    this.clesGraines = "";
    this.bulles.effacer();
    this.fetes.effacer();
    this.cameras.main.setScroll(0, 0);
    this.construireJardins();
    this.enregistrer();
    this.rafraichir();
    this.dire(this.ctx.textes.t("reglages.efface"));
  }

  // --- La vie du jardin : ce que le cœur rend (événements) devient fête, éclair, butinage -------------------

  private evenements(ev: EvenementsZou): void {
    const { t, nombre } = this.ctx.textes;
    for (const m of ev.meteo ?? []) this.changementMeteo(m.temps, m.quand);
    for (const i of ev.eclair ?? []) {
      const place = this.placeParcelle(i);
      this.meteo.eclair(place.x - this.cameras.main.scrollX, place.y);
      poserZou(this, this.zou, "eclair");
      this.sons.eclair();
    }
    for (const h of ev.hybride ?? []) this.butiner(h);
    for (const m of ev.mutation ?? []) {
      const place = this.placeParcelle(m.parcelle);
      etincelles(this, place.x - this.cameras.main.scrollX, place.y - 14, 10, 0xfff6a0);
      this.sons.mutation(m.mutations[m.mutations.length - 1] ?? "");
      this.premiereAuJardin("mutation", t("premieres.mutation"));
    }
    if (ev.nouvellePlante !== undefined || ev.jardinComplet) this.ctx.portail.momentFort(); // happytime de CrazyGames
    if (ev.nouvellePlante !== undefined) this.fetes.feter(t("album.nouvelle"), "#ffe066", () => this.sons.hybride());
    for (const m of ev.pastille ?? []) {
      this.fetes.feter(t("album.pastille", { nom: t(`mutations.${m}.nom`) }), "#ffd0f0", () => this.sons.mutation(m));
    }
    if (ev.secours !== undefined) {
      const n = eq.jardin.secours.quantite;
      this.fetes.feter(t("premieres.secours", { n, plante: t(`plantes.${ev.secours}.nom`) }), "#b8f28a", () => this.sons.coffre());
    }
    for (const _ of ev.defiFait ?? []) this.fetes.feter(t("defis.fait"), "#b8f28a", () => this.sons.coffre());
    if (ev.jardinComplet) {
      const nom = t(`jardins.${ev.jardinComplet.jardin}.nom`);
      this.fetes.feter(t("album.jardinComplet", { nom, n: nombre(ev.jardinComplet.pieces) }), "#ffe066", () => this.sons.coffre());
    }
  }

  private changementMeteo(temps: string, quand: string): void {
    const { t } = this.ctx.textes;
    if (quand === "annonce" && (temps === "pluie" || temps === "orage")) this.sons.pluie();
    if (quand !== "debut") return;
    if (temps === "pluie") this.premiereAuJardin("pluie", t("premieres.pluie"));
    if (temps === "orage") this.premiereAuJardin("orage", t("premieres.orage"));
  }

  // Zou butine entre les deux voisines, puis la fête de l'hybride (la carte « ? + ? » se retourne si la recette est neuve).
  private butiner(h: HybrideNe): void {
    const { t } = this.ctx.textes;
    const [a, b] = h.parcelles.map((i) => this.placeParcelle(i));
    if (a && b && !this.enVol) {
      const sx = this.cameras.main.scrollX;
      this.voler(a.x - sx, a.y - 40, () => this.voler(b.x - sx, b.y - 40, () => poserZou(this, this.zou, "butiner")));
    }
    const nom = t(`plantes.${h.hybride}.nom`);
    const carte = h.nouvelle ? { avant: t("album.recetteInconnue"), apres: nom, plante: h.hybride } : undefined;
    if (h.nouvelle) this.ctx.portail.momentFort();
    jalon("hybride");
    this.fetes.feter(t("croisement.reussi", { plante: nom }), "#ffe066", () => this.sons.hybride(), carte);
    this.fetes.premiere("croisement", t("tutoriel.3"));
  }

  // Après une pub récompensée (ok : la récompense est donnée) : la fenêtre se ferme ou se refait.
  private apresPub(genre: GenrePub, ok: boolean): void {
    if (genre === "herisson" || genre === "coffre") this.fenetres.f.info.fermer();
    if (genre === "reassort") this.fenetres.rafraichir("boutique");
    if (!ok) return;
    this.sons.acheter();
    if (genre === "reassort") {
      // Boutique ouverte : la nouvelle s'écrit sous son titre, pas sur « Fermer » (Z6).
      const texte = this.ctx.textes.t("boutique.reassortFait");
      if (this.fenetres.f.boutique.ouverte()) this.fenetres.annoncerBoutique(texte);
      else this.dire(texte);
    }
    if (genre === "herisson" || genre === "coffre") pluiePieces(this, { x: L / 2, y: H / 2 }, this.compteurs.place("pieces"), 12);
    this.enregistrer();
    this.rafraichir();
  }

  // Une bulle de première fois qui parle du jardin : jamais par-dessus une fenêtre, elle attend qu'on la ferme.
  private premiereAuJardin(nom: Premiere, texte: string): void {
    const montrer = (): void => this.fetes.premiere(nom, texte);
    if (this.fenetres.ouverte() !== undefined) this.bullesEnAttente.push(montrer);
    else montrer();
  }

  // L'album ou les défis : la fenêtre, et la première fois une bulle qui explique (au-dessus de la fenêtre).
  private ouvrirVie(nom: "album" | "defis"): void {
    const { t } = this.ctx.textes;
    this.sons.clic();
    this.fenetres.ouvrir(nom);
    if (nom === "album") this.fetes.premiere("album", t("tutoriel.5"), apparence.fetes.yBulleAlbum); // sur le titre : sous les cartes, elle cachait une rangée
    else this.fetes.premiere("defis", t("premieres.defis"), apparence.fetes.yBulleFenetre);
  }

  // Une récolte mutée : ses mutations et ce qu'elle vaudra à l'étal.
  private montrerPrixMutee(ecran: { x: number; y: number }, plante: string, mutations: string[]): void {
    const { t, nombre } = this.ctx.textes;
    const noms = mutations.map((m) => t(`mutations.${m}.nom`)).join(" + ");
    const prix = prixRecolte(this.p, eq, { plante, mutations }, aujourdhui());
    this.time.delayedCall(250, () => flottant(this, ecran.x, ecran.y - 100, `${noms} · ${t("affichage.prix", { n: nombre(prix) })}`, "#ffd23f"));
  }

  // Le panier dans son compteur : une jauge sous « 12/20 » (Z2 : plus de billes qui débordaient sur la ligue),
  // verte, puis orange presque plein, rouge plein.
  private dessinerPanier(): void {
    const n = remplissagePanier(this.p);
    const max = capacitePanier(this.p, eq);
    const cle = `${n}/${max}`;
    if (cle === this.clePanier) return;
    this.clePanier = cle;
    if (!this.panierVu) this.panierVu = this.add.graphics().setScrollFactor(0).setDepth(31);
    const g = this.panierVu.clear();
    const J = apparence.jaugePanier;
    const part = max > 0 ? Math.min(1, n / max) : 0;
    const teinte = part >= 1 ? J.plein : part >= J.presque ? J.presqueCouleur : J.couleur;
    g.fillStyle(couleur(apparence.contour), 0.25).fillRoundedRect(J.x, J.y, J.largeur, J.hauteur, J.hauteur / 2);
    if (part > 0) g.fillStyle(couleur(teinte)).fillRoundedRect(J.x, J.y, Math.max(J.hauteur, J.largeur * part), J.hauteur, J.hauteur / 2);
  }

  private dire(texte: string): void {
    this.tweens.killTweensOf(this.message);
    this.message.setText(texte).setAlpha(1);
    // Le message et le bandeau de la météo sont au même endroit : le bandeau s'efface le temps du message.
    this.meteo.sousMessage = true;
    this.tweens.add({ targets: this.message, alpha: 0, delay: 1800, duration: 400, onComplete: () => { this.meteo.sousMessage = false; } });
  }

  // --- Sauvegarde, onglet caché, tests ---------------------------------------------------------------------

  private enregistrer(): void {
    if (this.figee) return;
    this.sauvegarde.enregistrer(sauvegarderPartie(this.p, eq, maintenant()));
  }

  // gameplayStart et gameplayStop du portail : en partie seulement sans fenêtre ouverte et onglet visible
  // (pendant une pub, le portail s'en charge).
  private majPartie(): void {
    if (!this.couvert() && !document.hidden) this.ctx.portail.partieDebut(); // couvert : une fenêtre, la ligue, le cadeau ou le titre
    else this.ctx.portail.partieFin();
  }

  // Onglet caché : lancer.ts arrête l'horloge et coupe le son ; on sauvegarde et on note l'heure.
  private cacher(): void {
    this.ctx.portail.partieFin();
    this.enregistrer();
    this.cacheDepuis = maintenant();
  }

  // Au retour, le jardin a poussé pendant l'absence (comme jeu fermé).
  private revenir(): void {
    this.majPartie();
    if (this.cacheDepuis === undefined) return;
    const absence = maintenant() - this.cacheDepuis;
    this.cacheDepuis = undefined;
    const gain = avancerHorsLigne(this.p, eq, absence);
    this.classement.annoncer(avancerClassementZou(this.p, eq, absence, false));
    if (gain >= 1) this.dire(this.ctx.textes.t("retour.horsLigne", { n: this.ctx.textes.nombre(gain) }));
    this.rafraichir();
  }

  // window.__usine.partie (avec ?debug=1) : la partie, et les places à toucher pour les tests au doigt.
  private brancherDebug(): void {
    this.ctx.debug?.relier({
      lirePartie: () => ({ ...this.p, choisie: this.choisie, ecran: this.placesPourTests() }),
      reculerSauvegarde: (secondes) => {
        this.figee = true;
        this.sauvegarde.enregistrer(sauvegarderPartie(this.p, eq, maintenant() - secondes));
      },
    });
  }

  private placesPourTests(): Record<string, unknown> {
    const place = (c: Phaser.GameObjects.Container): number[] => [Math.round(c.x), Math.round(c.y)];
    const ouverte: NomFenetre | undefined = this.fenetres.ouverte();
    const fenetre = ouverte ? this.fenetres.f[ouverte] : undefined;
    return {
      scrollX: Math.round(this.cameras.main.scrollX),
      actions: Object.fromEntries(Object.entries(this.actions).map(([nom, b]) => [nom, place(b.conteneur)])),
      reglages: place(this.boutonReglages.conteneur),
      album: place(this.boutonAlbum.conteneur),
      defis: place(this.boutonDefis.conteneur),
      pub: this.pubs.proposition(),
      graines: Object.fromEntries(this.graines.map((g) => [g.id, place(g.conteneur)])),
      parcelles: this.vues.map((_, i) => {
        const p = this.placeParcelle(i);
        return [Math.round(p.x - this.cameras.main.scrollX), p.y];
      }),
      fenetre: ouverte ?? "",
      boutonsFenetre: fenetre ? fenetre.boutons().map((b) => place(b.conteneur)) : [],
      fermer: fenetre ? place(fenetre.boutonFermer.conteneur) : [],
      message: this.message.alpha > 0 ? this.message.text : "",
    };
  }
}
