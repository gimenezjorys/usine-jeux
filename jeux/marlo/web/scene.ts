// La scène de Marlo : une eau par écran (glisser ou flèches pour changer), Marlo sur son ponton à gauche, l'aquarium
// au bord, l'étal à droite, les compteurs en haut, les boutons à droite, les appâts en bas. On joue dès le premier
// toucher : toucher l'eau lance, ferre et tire. Le web ne décide jamais d'une prise : il passe les touchers au cœur.
import Phaser from "phaser";
import { avancer } from "../../../commun/coeur/index.ts";
import { creerBouton, poserSurBouton } from "../../../commun/web/bouton.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";
import { creerBulles } from "../../../commun/web/bulles.ts";
import type { Bulles } from "../../../commun/web/bulles.ts";
import { creerBarreCompteurs } from "../../../commun/web/compteurs.ts";
import type { BarreCompteurs } from "../../../commun/web/compteurs.ts";
import { contexte } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { reveillerAuToucher } from "../../../commun/web/son.ts";
import { creerSauvegarde } from "../../../commun/web/sauvegarde.ts";
import type { Sauvegarde } from "../../../commun/web/sauvegarde.ts";
import {
  VERSION_MARLO, creerPartie, avancerTemps, avancerHorsLigne, toucher, etatLigne, garderAuSeau, mettreEnAquarium, vendreSeau,
  capaciteSeau, capaciteAquarium, choisirAppat, changerEau, ouvrirEau, prixEau, prochaineEau, ouvrirCoffre, coffreDisponible,
  sauvegarderPartie, chargerPartie, avancerClassementMarlo, momentMarlo, poissonDuJour, seauPlein, prixVente, meteoActuelle, defisDuJour, etatCoffreDore,
  peutRenaitre, renaitreMarlo,
} from "../coeur/index.ts";
import type { EquilibrageMarlo, Partie, Resultat, SauvegardeMarlo, SauvegardeMarloBrute, EtatLigne } from "../coeur/index.ts";
import donnees from "../equilibrage.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import {
  CONTOUR, couleurRarete, dessinerAquarium, dessinerDecor, dessinerEtal, dessinerMarlo, dessinerPoisson, dessinerPonton, flottant, pluiePieces,
} from "./dessin.ts";
import { aImage, chargerImages, cleFond, cleHalo, clePoisson, imageTaillee } from "./images.ts";
import { Fenetres } from "./fenetres.ts";
import { COULEURS, appliquerPolice, creerTextures, dessinerCadre } from "./habillage.ts";
import { Pubs } from "./pubs.ts";
import { Vie } from "./vie.ts";
import { lancerMusique } from "./musique.ts";
import { creerSons } from "./sons.ts";
import { chargerSons, idsDesSons } from "../../../commun/web/son-fichier.ts";
import type { Sons } from "./sons.ts";
import { jalon } from "../../../commun/web/suivi.ts";

const eq = donnees as unknown as EquilibrageMarlo;
const L = reglages.largeur;
const H = reglages.hauteur;
const A = apparence;
const I = apparence.images;
let decalageHeure = 0; // secondes ajoutées à l'heure réelle : seulement par l'essai « nuit » (?debug=1)
const maintenant = (): number => Date.now() / 1000 + decalageHeure;
const CLE = "usine.marlo";

type NomAction = "vendre" | "boutique" | "aquarium" | "carnet" | "coffre" | "defis" | "renaissance";

interface Nageur {
  g: Phaser.GameObjects.Graphics | Phaser.GameObjects.Image;
  halo?: Phaser.GameObjects.Image; // la variante brille derrière le poisson
  vitesse: number;
  y0: number; // la hauteur de nage (l'image se balance autour)
}


// Une plaque sombre aux bords ronds sous un texte blanc (nom de l'eau, eau suivante) : x est le bord gauche, y le milieu.
function plaque(g: Phaser.GameObjects.Graphics, x: number, y: number, l: number, h: number): void {
  g.fillStyle(0x000000, 0.25).fillRoundedRect(x + 3, y - h / 2 + 5, l, h, h / 2)
    .fillStyle(0x1d4f6e, 0.85).fillRoundedRect(x, y - h / 2, l, h, h / 2)
    .lineStyle(3, 0x2b1d12).strokeRoundedRect(x, y - h / 2, l, h, h / 2);
}
export class SceneMarlo extends Phaser.Scene {
  private ctx!: Contexte;
  private p!: Partie;
  private sauvegarde!: Sauvegarde<SauvegardeMarlo>;
  private decor!: Phaser.GameObjects.Graphics;
  private fonds: Record<string, Phaser.GameObjects.Image> = {}; // les fonds en image, l'un sur l'autre (fondu)
  private formesDecor: Phaser.GameObjects.Graphics[] = []; // ponton et étal en formes simples, cachés quand le fond en image les a
  private fondPose = false;
  private marloImage?: Phaser.GameObjects.Image;
  private pose = -1;
  private poseForcee = { pose: 0, jusqua: 0 };
  private pointe = { x: A.marlo.pointeX, y: A.marlo.pointeY }; // le bout de la canne, d'où part le fil
  private cartePoisson?: Phaser.GameObjects.Image;
  private carteHalo?: Phaser.GameObjects.Image;
  private flotteurImages?: { repos: Phaser.GameObjects.Image; plonge: Phaser.GameObjects.Image; haut: number };
  private sons!: Sons;
  private vie!: Vie; // le temps à l'écran, les événements du cœur, les premières fois
  private pubs!: Pubs;
  private points!: { carnet: Phaser.GameObjects.Arc; defis: Phaser.GameObjects.Arc }; // les points rouges « du nouveau »
  private ligne!: Phaser.GameObjects.Graphics;
  private flotteur!: Phaser.GameObjects.Container;
  private exclamation!: Phaser.GameObjects.Text;
  private barre!: Phaser.GameObjects.Container;
  private barreDessin!: Phaser.GameObjects.Graphics;
  private carte!: Phaser.GameObjects.Container;
  private carteDessin!: Phaser.GameObjects.Graphics;
  private carteTextes!: { nom: Phaser.GameObjects.Text; detail: Phaser.GameObjects.Text; prix: Phaser.GameObjects.Text; unSur: Phaser.GameObjects.Text };
  private carteBoutons!: { seau: Bouton; aquarium: Bouton };
  private cartePiece!: Phaser.GameObjects.Image;
  private carteDepuis = 0;
  private bandeau!: Phaser.GameObjects.Text;
  private nomEau!: Phaser.GameObjects.Text;
  private cadenas!: Phaser.GameObjects.Container;
  private boutonOuvrir!: Bouton;
  private fleches!: { gauche: Bouton; droite: Bouton };
  private cadreNomEau!: Phaser.GameObjects.Graphics;
  private etiquetteEau!: Phaser.GameObjects.Text; // « Rivière · 150 » au-dessus de la flèche ▶ (M9)
  private cadreEtiquette!: Phaser.GameObjects.Graphics;
  private compteurs!: BarreCompteurs;
  private actions = {} as Record<NomAction, Bouton>;
  private appats: Record<string, Bouton> = {};
  private boutonReglages!: Bouton;
  private message!: Phaser.GameObjects.Text;
  private bulles!: Bulles;
  private fenetres!: Fenetres;
  private nageurs: Nageur[] = [];
  private cleAquarium = "";
  private eauVue = ""; // l'eau regardée : "" tant qu'elle est fermée (on regarde l'eau suivante, cadenassée)
  private phaseAvant = "repos";
  private glisse = { x: 0, y: 0, actif: false };
  private cacheDepuis: number | undefined;
  private finTuto = -1; // les bulles de l'aquarium et du carnet partent seules après un moment : elles cachaient l'eau toute la partie
  private figee = false;
  private bullesMasquees = false;
  private dernierRafraichi = 0;

  constructor() {
    super("marlo");
  }

  preload(): void {
    chargerImages(this);
    chargerSons(this, idsDesSons(apparence.bruitages, apparence.musique));
  }

  create(): void {
    appliquerPolice(this);
    creerTextures(this);
    this.ctx = contexte(this);
    const { t } = this.ctx.textes;
    const tourner = document.getElementById("tourner");
    if (tourner) tourner.textContent = t("messages.tourner");
    this.sauvegarde = creerSauvegarde<SauvegardeMarlo>(this.ctx.portail, { cle: CLE, version: VERSION_MARLO, migrer: (a) => a as SauvegardeMarlo });
    const charge = chargerPartie(eq, this.sauvegarde.charger() as SauvegardeMarloBrute | undefined, maintenant())
      ?? { partie: creerPartie(eq, Math.floor(Math.random() * 1e9), maintenant()), gainHorsLigne: 0, absence: 0, classement: [] };
    this.p = charge.partie;
    this.eauVue = this.p.eau;
    this.sons = creerSons(this.game, () => this.time.now);
    reveillerAuToucher(this.game);
    lancerMusique(this, () => eq.zones.findIndex((z) => z.id === (this.eauVue || this.p.eau)), () => momentMarlo(this.p, eq).nuit);

    this.decor = this.add.graphics().setDepth(0);
    dessinerDecor(this.decor, this.p.eau, L, H);
    this.vie = new Vie(this, this.ctx, eq, this.sons, {
      partie: () => this.p,
      dire: (texte) => this.dire(texte),
      eauOuverte: () => this.eauVue !== "",
      carnetChange: () => this.majPoints(),
    });
    if (aImage(this, "aquarium")) {
      const verre = this.add.image(I.aquariumImage.x, I.aquariumImage.y, "aquarium").setOrigin(0, 0).setDepth(2);
      verre.setScale(I.aquariumImage.l / verre.width);
    } else dessinerAquarium(this.add.graphics().setDepth(2));
    for (const eau of eq.zones) {
      const cle = cleFond(this, eau.id);
      if (cle) this.fonds[eau.id] = this.add.image(0, 0, cle).setOrigin(0, 0).setDisplaySize(L, H).setDepth(0.5).setAlpha(0);
    }
    const etal = this.add.graphics().setDepth(2);
    dessinerEtal(etal);
    this.formesDecor.push(etal);
    if (aImage(this, `marlo-${I.marlo.poses.repos}`)) {
      const ponton = this.add.graphics().setDepth(2);
      dessinerPonton(ponton);
      this.formesDecor.push(ponton);
      this.marloImage = this.add.image(I.marlo.pied.x, I.marlo.pied.y, `marlo-${I.marlo.poses.repos}`).setDepth(3);
      this.forcerPose(I.marlo.poses.salut, I.marlo.salutMs);
    } else dessinerMarlo(this).conteneur.setDepth(3);
    this.ligne = this.add.graphics().setDepth(4);
    this.creerFlotteur();
    this.creerBarre();
    this.creerCarte();
    this.creerInterface();
    this.brancherToucher();
    this.brancherClavier();
    this.brancherDebug();
    this.game.events.on(Phaser.Core.Events.HIDDEN, () => this.cacher());
    this.game.events.on(Phaser.Core.Events.VISIBLE, () => this.revenir());
    window.addEventListener("pagehide", () => this.enregistrer());
    // Minuteries du navigateur, pas l'horloge de Phaser : celle-ci ralentit quand la page n'a pas le focus.
    const sauver = window.setInterval(() => this.enregistrer(), reglages.intervalleSauvegarde * 1000);
    const tic = window.setInterval(() => this.fenetres.tic(), 1000);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { window.clearInterval(sauver); window.clearInterval(tic); });
    this.ctx.portail.chargementFin();
    this.majEau();
    this.rafraichir();
    this.fenetres.classement.annoncer(charge.classement);
    if (charge.gainHorsLigne >= A.retourFenetreMin) this.montrerRetour(charge.gainHorsLigne);
    else if (charge.gainHorsLigne >= 1) this.dire(this.ctx.textes.t("retour.texte", { n: this.ctx.textes.nombre(charge.gainHorsLigne) }));
    else this.proposerCoffre();
    this.majPartie();
  }

  // gameplayStart et gameplayStop du portail : en partie seulement sans fenêtre ouverte et onglet visible
  // (pendant une pub, le portail s'en charge).
  private majPartie(): void {
    if (this.fenetres.ouverte() === undefined && !document.hidden) this.ctx.portail.partieDebut();
    else this.ctx.portail.partieFin();
  }

  update(_temps: number, delta: number): void {
    // Le temps du cœur suit le vrai temps écoulé (rawDelta), pas le delta lissé de Phaser : celui-ci est plafonné
    // à 1/60 s tant que la fenêtre n'a pas le focus (cadre d'un portail) et le jeu ralentissait d'autant sur un
    // téléphone lent. Plafond d'un pas : un retour d'onglet ne fait pas sauter le temps.
    const pas = Math.min(this.game.loop.rawDelta, A.pasMaxMs);
    const ecoule = avancer(this.ctx.horloge, pas / 1000);
    const gain = avancerTemps(this.p, eq, ecoule, maintenant());
    if (gain > 0) this.compteurs.ecrire("pieces", this.piecesCourtes());
    this.vie.lire();
    this.majLigne();
    // Les bulles d'aide ne passent jamais sur la carte d'une prise ni sur une fenêtre.
    const masque = this.carte.visible || this.fenetres.ouverte() !== undefined;
    if (masque !== this.bullesMasquees) {
      this.bullesMasquees = masque;
      this.bulles.cacher(masque);
      this.vie.cacherBulle(masque);
    }
    this.fenetres.classement.annoncer(avancerClassementMarlo(this.p, eq, pas / 1000, true));
    this.fenetres.classement.actualiser();
    this.fenetres.bonus.actualiser(ecoule);
    this.majNageurs(delta);
    // « Renaissance » bat quand Marlo peut renaître (Abysses ouvertes).
    const renaissance = this.actions.renaissance.conteneur;
    if (renaissance.visible) renaissance.setScale(peutRenaitre(this.p, eq) ? 1 + 0.05 * Math.sin(this.time.now / 140) : 1);
    // La flèche vers l'eau suivante bat quand on peut l'ouvrir : sinon on reste à l'étang sans le savoir.
    const suivante = prochaineEau(this.p, eq);
    const prix = suivante === undefined ? undefined : prixEau(eq, suivante);
    const fleche = this.fleches.droite.conteneur;
    fleche.setScale(fleche.visible && prix !== undefined && this.p.pieces >= prix ? 1 + 0.12 * Math.sin(this.time.now / 140) : 1);
    this.majEauSuivante(suivante, prix, fleche.visible);
    this.dernierRafraichi += delta;
    if (this.dernierRafraichi >= A.rafraichirMs) {
      this.dernierRafraichi = 0;
      this.rafraichir();
    }
  }

  // --- La ligne : flotteur, « ! », barre du combat, carte de la prise -------------------------------------------

  private creerFlotteur(): void {
    const g = this.add.graphics();
    g.fillStyle(0xffffff).fillCircle(0, 0, 14).fillStyle(0xe8505b).fillRect(-14, -14, 28, 14).lineStyle(4, CONTOUR).strokeCircle(0, 0, 14);
    this.flotteur = this.add.container(A.flotteur.x, A.flotteur.y, [g]).setDepth(4).setVisible(false);
    if (aImage(this, "flotteur-repos") && aImage(this, "flotteur-plonge")) {
      // Les images : au repos on ne voit que la moitié haute (le reste est sous l'eau) ; il plonge dans une gerbe d'eau.
      const f = I.flotteur;
      const repos = this.add.image(0, 0, "flotteur-repos").setOrigin(0.5, 0).setScale(f.echelleRepos);
      repos.setCrop(0, 0, repos.width, repos.height * f.partieVisible).setY(-repos.height * f.partieVisible * f.echelleRepos);
      const plonge = this.add.image(0, 0, "flotteur-plonge").setOrigin(0.5, f.eauPlonge).setScale(f.echellePlonge).setVisible(false);
      g.setVisible(false);
      this.flotteur.add([repos, plonge]);
      this.flotteurImages = { repos, plonge, haut: repos.height * f.partieVisible * f.echelleRepos };
    }
    this.exclamation = this.add.text(A.flotteur.x, A.flotteur.y - 70, "!", { fontFamily: reglages.police, fontSize: "84px", color: "#ffe14d", fontStyle: "bold" })
      .setOrigin(0.5).setStroke("#2b1d12", 10).setDepth(20).setVisible(false);
  }

  private creerBarre(): void {
    const b = A.barre;
    this.barreDessin = this.add.graphics();
    this.barre = this.add.container(b.x, b.y, [this.barreDessin]).setDepth(25).setVisible(false);
  }

  private dessinerBarre(l: EtatLigne): void {
    const b = A.barre;
    const g = this.barreDessin.clear();
    const gauche = -b.l / 2;
    // une jauge « jouet » : bord de la couleur de la rareté, eau claire dedans, zone verte bombée, aiguille-flotteur
    const r = b.h / 2;
    g.fillStyle(0x000000, 0.3).fillRoundedRect(gauche - 6, -b.h / 2 - 2, b.l + 12, b.h + 14, r + 6);
    g.fillStyle(couleurRarete(l.rarete)).fillRoundedRect(gauche - 8, -b.h / 2 - 8, b.l + 16, b.h + 16, r + 8);
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(gauche + 8, -b.h / 2 - 5, b.l - 16, 5, 2);
    g.fillStyle(0x1d6fa5).fillRoundedRect(gauche, -b.h / 2, b.l, b.h, r);
    g.fillStyle(0x8fd3ff).fillRoundedRect(gauche + 4, -b.h / 2 + 8, b.l - 8, b.h - 12, r - 4);
    const zx = gauche + l.zoneDebut * b.l;
    const zl = (l.zoneFin - l.zoneDebut) * b.l;
    g.fillStyle(0x2e9a48).fillRoundedRect(zx, -b.h / 2 + 4, zl, b.h - 8, 10);
    g.fillStyle(0x4fd16a).fillRoundedRect(zx, -b.h / 2 + 4, zl, b.h - 16, 10);
    g.fillStyle(0xffffff, 0.45).fillRoundedRect(zx + 6, -b.h / 2 + 8, Math.max(0, zl - 12), 6, 3);
    g.lineStyle(5, CONTOUR).strokeRoundedRect(gauche - 8, -b.h / 2 - 8, b.l + 16, b.h + 16, r + 8);
    g.lineStyle(3, CONTOUR, 0.7).strokeRoundedRect(gauche, -b.h / 2, b.l, b.h, r);
    const x = gauche + l.aiguille * b.l;
    g.fillStyle(0xffffff).fillRoundedRect(x - 9, -b.h / 2 - 18, 18, b.h + 36, 9);
    g.fillStyle(0xe8505b).fillRoundedRect(x - 9, -b.h / 2 - 18, 18, (b.h + 36) / 2, { tl: 9, tr: 9, bl: 0, br: 0 });
    g.lineStyle(4, CONTOUR).strokeRoundedRect(x - 9, -b.h / 2 - 18, 18, b.h + 36, 9);
    for (let i = 0; i < l.touches; i++) {
      const px = -((l.touches - 1) * 34) / 2 + i * 34;
      g.fillStyle(i < l.reussies ? 0x4fd16a : 0xfff8e6).fillCircle(px, b.h / 2 + 30, 12).lineStyle(4, CONTOUR).strokeCircle(px, b.h / 2 + 30, 12);
    }
    for (let i = 0; i < l.ratesMax; i++) {
      const px = b.l / 2 - 20 - i * 30;
      g.fillStyle(i < l.ratees ? 0xe8505b : 0xfff8e6).fillCircle(px, -b.h / 2 - 36, 11).lineStyle(4, CONTOUR).strokeCircle(px, -b.h / 2 - 36, 11);
    }
    // la barre tremble au dernier tirage
    this.barre.x = b.x + (l.reussies === l.touches - 1 && l.touches > 1 ? Phaser.Math.Between(-3, 3) : 0);
  }

  private ligneAlEau(): boolean {
    const phase = etatLigne(this.p, eq).phase;
    return phase === "attente" || phase === "touche" || phase === "combat";
  }

  private majLigne(): void {
    const l = etatLigne(this.p, eq);
    const pointe = this.pointe;
    const enLigne = l.phase === "attente" || l.phase === "touche" || l.phase === "combat";
    this.flotteur.setVisible(enLigne);
    this.ligne.clear();
    if (enLigne) {
      const plonge = l.phase !== "attente";
      const y = A.flotteur.y + (plonge ? 16 : Math.sin(this.time.now / 300) * 4);
      this.flotteur.setPosition(A.flotteur.x + (l.phase === "combat" ? Math.sin(this.time.now / 60) * 6 : 0), y);
      const fi = this.flotteurImages;
      if (fi) { fi.repos.setVisible(!plonge); fi.plonge.setVisible(plonge); }
      const attache = fi ? (plonge ? 70 : fi.haut - 4) : 10;
      this.ligne.lineStyle(3, 0xffffff, 0.9).beginPath().moveTo(pointe.x, pointe.y).lineTo(this.flotteur.x, this.flotteur.y - attache).strokePath();
    }
    this.exclamation.setVisible(l.phase === "touche");
    if (l.phase === "touche") this.exclamation.setScale(1 + Math.sin(this.time.now / 70) * 0.12);
    this.barre.setVisible(l.phase === "combat");
    if (l.phase === "combat") this.dessinerBarre(l);
    if (l.phase !== this.phaseAvant) this.changementDePhase(this.phaseAvant, l);
    this.phaseAvant = l.phase;
    this.majPose(l.phase);
    // La carte part toute seule au seau après 2 s (s'il a de la place).
    if (this.p.prise !== undefined && !this.carte.visible) this.montrerCarte();
    if (this.p.prise === undefined && this.carte.visible) this.carte.setVisible(false);
    if (this.carte.visible && this.fenetres.ouverte() === undefined && this.time.now - this.carteDepuis > A.carteAutoSecondes * 1000 && !seauPlein(this.p, eq)) {
      this.agir(garderAuSeau(this.p, eq));
    }
  }

  // Une pose de Marlo montrée un court instant (le lancer, le salut) sans gêner les poses du combat.
  private forcerPose(pose: number, ms: number): void {
    this.poseForcee = { pose, jusqua: this.time.now + ms };
  }

  // Marlo (images) prend la pose de la ligne ; la pointe de sa canne suit pour que le fil parte du bon bout.
  // Une petite image (l'objet du bouton) posée à cheval sur le bord haut, à gauche ; elle s'enfonce avec lui.
  private poserIcone(bouton: Bouton, id: string, l: number, h: number, taille: number): void {
    const cle = (I.icones as Record<string, string | number>)[id];
    if (typeof cle !== "string" || !aImage(this, cle)) return;
    // Dans le bouton, à gauche (M13 : elle dépassait sur le bouton du dessus) ; le texte se range à sa droite.
    poserSurBouton(bouton, imageTaillee(this, cle, -l / 2 + 10 + taille / 2, 0, taille));
    const place = l - taille - 26;
    bouton.etiquette.setX((taille + 6) / 2).setWordWrapWidth(place).setAlign("center");
    // un mot trop long pour la place (« Aquarium ») rapetisse au lieu de toucher le bord
    let police = Number.parseInt(String(bouton.etiquette.style.fontSize), 10);
    while (bouton.etiquette.width > place && police > 18) bouton.etiquette.setFontSize(--police);
  }


  private majPose(phase: string): void {
    const marlo = this.marloImage;
    if (!marlo) return;
    const m = I.marlo;
    let pose = phase === "attente" ? m.poses.attente : seauPlein(this.p, eq) ? m.poses.seauPlein : m.poses.repos;
    if (phase === "touche") pose = m.poses.touche;
    if (phase === "combat") pose = m.poses.combat;
    if (this.p.prise !== undefined) {
      const rare = eq.ressources.find((x) => x.id === this.p.prise?.poisson)?.rarete === "legendaire" || this.p.prise.variantes.includes("dore");
      pose = rare ? m.poses.doree : m.poses.prise;
    } else if (this.time.now < this.poseForcee.jusqua && (phase === "repos" || phase === "attente")) pose = this.poseForcee.pose;
    if (pose === this.pose || !aImage(this, `marlo-${pose}`)) return;
    this.pose = pose;
    marlo.setTexture(`marlo-${pose}`).setOrigin(m.ancreX[pose] ?? 0.45, 1).setScale(m.echelle);
    const [px, py] = m.pointes[pose] ?? [0.9, 0.3];
    this.pointe = { x: marlo.x - marlo.displayWidth * marlo.originX + px * marlo.displayWidth, y: marlo.y - marlo.displayHeight + py * marlo.displayHeight };
  }

  private changementDePhase(avant: string, l: EtatLigne): void {
    const { t } = this.ctx.textes;
    if (l.phase === "attente") this.bulles.etapeFaite(0);
    if (l.phase === "attente" && avant === "repos") this.forcerPose(I.marlo.poses.lancer, I.marlo.lancerMs);
    if (l.phase === "touche") {
      this.dire(t("peche.ferre"));
      this.sons.touche();
      const haut = this.flotteurImages ? 60 : 0; // l'image du flotteur est plus haute que la forme simple
      this.tweens.add({ targets: this.exclamation, y: { from: A.flotteur.y - 40 - haut, to: A.flotteur.y - 74 - haut }, duration: 160 });
    }
    if (l.phase === "combat") {
      this.bulles.etapeFaite(1);
      this.dire(t("peche.tire"));
    }
    if (l.phase === "fuite" && avant !== "fuite") {
      this.dire(l.rate ? t("peche.rate") : t("peche.echappe"));
      this.sons.fuite();
      this.cameras.main.shake(120, 0.004);
    }
    if (l.phase === "prise") {
      this.bulles.etapeFaite(2);
      this.sons.prise(l.rarete);
      const c = l.carnet;
      // « Nouveau ! » ou le record : au coin de la carte, pas sur le poisson
      const coin = A.message.coinCarte;
      if (c?.nouveau) flottant(this, coin.x, coin.y, t("peche.nouveau"), "#ffe14d");
      else if (c?.record) flottant(this, coin.x, coin.y, t("peche.recordTaille", { n: l.prise?.taille ?? 0 }), "#7dff8a", 32);
      if (c && c.eauComplete !== "") {
        this.dire(t("carnet.eauComplete", { eau: t(`eaux.${c.eauComplete}`), n: this.ctx.textes.nombre(c.gain) }));
        pluiePieces(this, { x: L / 2, y: H / 2 }, this.compteurs.place("pieces"), 12);
      }
      this.cameras.main.flash(120, 255, 255, 255);
      if (l.prise && l.prise.unSur >= eq.peche.bandeauUnSur) this.montrerBandeau(l.prise.unSur, l.rarete === "legendaire" ? prixVente(this.p, eq, l.prise) : 0);
    }
  }

  private creerCarte(): void {
    const { t } = this.ctx.textes;
    this.carteDessin = this.add.graphics();
    const style = (taille: number, teinte = "#2b1d12"): Phaser.Types.GameObjects.Text.TextStyle =>
      ({ fontFamily: reglages.police, fontSize: `${taille}px`, color: teinte, fontStyle: "bold", align: "center" });
    this.carteTextes = {
      nom: this.add.text(0, -40, "", style(36)).setOrigin(0.5),
      detail: this.add.text(0, 2, "", style(24, "#5b4636")).setOrigin(0.5),
      unSur: this.add.text(0, 38, "", style(28, "#ffffff")).setOrigin(0.5).setStroke("#2b1d12", 6),
      prix: this.add.text(0, 76, "", style(32, "#b07a00")).setOrigin(0.5).setStroke("#fff8e6", 4),
    };
    this.cartePiece = this.add.image(0, 76, "piece").setScale(0.62);
    this.carteBoutons = {
      seau: creerBouton(this, { x: -125, y: 150, largeur: 220, hauteur: 80, couleur: 0x2f9bd6, texte: t("seau.garder"), taille: 28, rappel: () => this.agir(garderAuSeau(this.p, eq)) }),
      aquarium: creerBouton(this, { x: 125, y: 150, largeur: 220, hauteur: 80, couleur: 0x3fbf5b, texte: t("aquarium.mettre"), taille: 28, rappel: () => this.versAquarium() }),
    };
    const t2 = this.carteTextes;
    this.carte = this.add.container(L / 2 - 40, 340, [this.carteDessin, t2.nom, t2.detail, t2.unSur, t2.prix, this.cartePiece, this.carteBoutons.seau.conteneur, this.carteBoutons.aquarium.conteneur])
      .setDepth(50).setVisible(false);
  }

  private montrerCarte(): void {
    const prise = this.p.prise;
    if (!prise) return;
    const { t, nombre } = this.ctx.textes;
    // « Tire ! » finissait de s'effacer par-dessus la carte
    if (this.message.y > A.message.avecCarteY) { this.tweens.killTweensOf(this.message); this.message.setAlpha(0); }
    const poisson = eq.ressources.find((x) => x.id === prise.poisson);
    const rarete = poisson?.rarete ?? "commun";
    const g = this.carteDessin.clear();
    // le cadre « jouet » des fenêtres, aux couleurs de la rareté
    dessinerCadre(g, -290, -230, 580, 440, couleurRarete(rarete), 14);
    g.fillStyle(0xffffff, 0.6).fillCircle(0, I.carte.y, 92);
    g.fillStyle(couleurRarete(rarete)).fillRoundedRect(-150, 20, 300, 38, 19).lineStyle(4, CONTOUR).strokeRoundedRect(-150, 20, 300, 38, 19);
    // une variante brille : un halo derrière le poisson
    const imageHalo = cleHalo(this, prise.variantes);
    this.carteHalo?.setVisible(false);
    if (imageHalo) {
      if (!this.carteHalo) this.carte.addAt((this.carteHalo = this.add.image(0, I.carte.y, imageHalo)), 1);
      this.carteHalo.setTexture(imageHalo).setPosition(0, I.carte.y).setVisible(true).setScale(I.halo.carte * (prise.variantes.includes("geant") ? I.carte.geant : 1));
    } else if (prise.variantes.length > 0) g.fillStyle(prise.variantes.includes("dore") ? 0xffe680 : 0xd8f4ff, 0.55).fillCircle(0, -140, prise.variantes.includes("geant") ? 125 : 105);
    const imagePoisson = clePoisson(this, prise.poisson);
    this.cartePoisson?.setVisible(false);
    if (imagePoisson) {
      if (!this.cartePoisson) this.carte.add((this.cartePoisson = this.add.image(0, I.carte.y, imagePoisson)));
      this.cartePoisson.setTexture(imagePoisson).setPosition(0, I.carte.y).setVisible(true)
        .setScale(I.carte.poisson * (prise.variantes.includes("geant") ? I.carte.geant : 1)).setAlpha(prise.variantes.includes("fantome") ? 0.7 : 1);
    } else dessinerPoisson(g, 0, I.carte.y, prise.variantes.includes("geant") ? 200 : 160, prise.poisson, prise.variantes);
    const variantes = prise.variantes.map((v) => t(`variantes.${v}`)).join(" · ");
    this.carteTextes.nom.setText(t(`poissons.${prise.poisson}.nom`));
    this.carteTextes.detail.setText(`${t("peche.taille", { n: prise.taille })} · ${t(`rarete.${rarete}`)}${variantes ? ` · ${variantes}` : ""}`);
    this.carteTextes.unSur.setText(t("rarete.unSur", { n: nombre(prise.unSur) }));
    this.carteTextes.prix.setText(`${nombre(prixVente(this.p, eq, prise))}${poissonDuJour(this.p, eq) === prise.poisson ? " × 2 !" : ""}`);
    this.cartePiece.setX(-this.carteTextes.prix.width / 2 - 24);
    this.carteBoutons.seau.activer(!seauPlein(this.p, eq));
    this.carteDepuis = this.time.now;
    this.carte.setVisible(true).setScale(0.6);
    this.tweens.add({ targets: this.carte, scale: 1, duration: 220, ease: "Back.easeOut" });
    if (seauPlein(this.p, eq)) this.dire(t("seau.plein"));
  }

  private versAquarium(): void {
    if (this.p.aquarium.length >= capaciteAquarium(this.p, eq)) {
      this.vie.premiere("aquariumPlein", this.ctx.textes.t("premieres.aquariumPlein"));
      this.fenetres.choisirQuiSort();
      return;
    }
    this.agir(mettreEnAquarium(this.p, eq));
    this.bulles.etapeFaite(4);
  }

  // jackpot : le prix d'un légendaire (M10 : 494 pièces d'un coup après des prises à 5, sans rien qui l'explique).
  private montrerBandeau(unSur: number, jackpot = 0): void {
    const { t, nombre } = this.ctx.textes;
    const texte = jackpot > 0 ? t("rarete.jackpot", { n: nombre(unSur), p: nombre(jackpot) }) : t("rarete.bandeau", { n: nombre(unSur) });
    this.bandeau.setText(texte).setVisible(true).setAlpha(1).setScale(0.5);
    this.tweens.add({ targets: this.bandeau, scale: 1, duration: 260, ease: "Back.easeOut" });
    this.tweens.add({ targets: this.bandeau, alpha: 0, delay: 2600, duration: 500, onComplete: () => this.bandeau.setVisible(false) });
    this.ctx.portail.momentFort();
  }

  // --- L'interface : compteurs, boutons, appâts, eaux ----------------------------------------------------------

  private creerInterface(): void {
    const { t } = this.ctx.textes;
    // les compteurs : la pièce dessinée, le seau et l'aquarium des images (à la place des ronds de couleur)
    const iconeCompteur = (cle: string) => (_g: Phaser.GameObjects.Graphics, x: number, y: number): void => {
      if (aImage(this, cle)) imageTaillee(this, cle, x, y, A.theme.compteurIcone).setDepth(31).setScrollFactor(0);
    };
    this.compteurs = creerBarreCompteurs(this, [
      { id: "pieces", x: 250, largeur: 260, couleur: 0xffc83d, dessiner: iconeCompteur("piece") },
      { id: "seau", x: 524, largeur: 190, couleur: 0x8fb4c9, dessiner: iconeCompteur(I.icones.vendre) },
      { id: "aquarium", x: 728, largeur: 230, couleur: 0x8fe3ff, dessiner: iconeCompteur(I.icones.aquarium) },
    ]);
    const c = A.colonne;
    const actions: Array<[NomAction, number]> = [["vendre", 0xe0902f], ["boutique", 0x2f9bd6], ["aquarium", 0x3fbf5b], ["carnet", 0x9b6bd6], ["coffre", 0xd9a400]];
    actions.forEach(([nom, teinte], i) => {
      const texte = nom === "coffre" ? t("coffre.titre") : t(`boutons.${nom}`);
      this.actions[nom] = creerBouton(this, { x: c.x, y: c.haut + i * c.pas, largeur: c.largeur, hauteur: c.hauteur, couleur: teinte, texte, taille: nom === "coffre" ? 22 : 28, rappel: () => this.action(nom) });
      this.actions[nom].conteneur.setDepth(30);
      this.poserIcone(this.actions[nom], nom, c.largeur, c.hauteur, I.icones.tailleAction);
    });
    this.boutonReglages = creerBouton(this, { x: L - 60, y: 46, largeur: 84, hauteur: 64, couleur: COULEURS.reglages, texte: "⚙", taille: 34, rappel: () => this.fenetres.ouvrir("reglages") });
    this.boutonReglages.conteneur.setDepth(30);
    const d = A.defis;
    this.actions.defis = creerBouton(this, { x: d.x, y: d.y, largeur: d.largeur, hauteur: d.hauteur, couleur: 0xd9566b, texte: t("boutons.defis"), taille: 24, rappel: () => this.action("defis") });
    this.actions.defis.conteneur.setDepth(30);
    const r = A.renaissance;
    this.actions.renaissance = creerBouton(this, { x: r.x, y: r.y, largeur: r.largeur, hauteur: r.hauteur, couleur: 0x8a5cd6, texte: t("renaissance.bouton"), taille: 24, rappel: () => this.action("renaissance") });
    this.actions.renaissance.conteneur.setDepth(30).setVisible(false);
    const point = (x: number, y: number): Phaser.GameObjects.Arc => this.add.circle(x, y, 13, 0xe8303b).setStrokeStyle(3, CONTOUR).setDepth(32).setVisible(false);
    this.points = {
      carnet: point(c.x + c.largeur / 2 - 8, c.haut + 3 * c.pas - c.hauteur / 2 + 8),
      defis: point(d.x + d.largeur / 2 - 6, d.y - d.hauteur / 2 + 6),
    };
    const a = A.appats;
    eq.appats.forEach((ap, i) => {
      this.appats[ap.id] = creerBouton(this, { x: a.x + i * a.pas, y: a.y, largeur: a.largeur, hauteur: a.hauteur, couleur: 0x8a5a33, texte: t(`appats.${ap.id}.court`), taille: 22, rappel: () => this.choisirAppat(ap.id) });
      this.appats[ap.id].conteneur.setDepth(30);
      this.poserIcone(this.appats[ap.id], ap.id, a.largeur, a.hauteur, I.icones.tailleAppat);
    });
    const n = A.nav;
    this.fleches = {
      gauche: creerBouton(this, { x: n.gauche, y: n.y, largeur: 84, hauteur: 76, couleur: 0x2f9bd6, texte: "◀", taille: 34, rappel: () => this.glisserEau(-1) }),
      droite: creerBouton(this, { x: n.droite, y: n.y, largeur: 84, hauteur: 76, couleur: 0x2f9bd6, texte: "▶", taille: 34, rappel: () => this.glisserEau(1) }),
    };
    this.fleches.gauche.conteneur.setDepth(30);
    this.fleches.droite.conteneur.setDepth(30);
    const texte = (x: number, y: number, taille: number): Phaser.GameObjects.Text => this.add.text(x, y, "", {
      fontFamily: reglages.police, fontSize: `${taille}px`, color: "#ffffff", fontStyle: "bold", align: "center",
    }).setOrigin(0.5).setStroke("#2b1d12", 7).setDepth(30);
    this.nomEau = texte((n.gauche + n.droite) / 2, n.y, 28);
    // M18 : le nom de l'eau sur une plaque, comme les boutons (il flottait sur l'eau).
    this.cadreNomEau = this.add.graphics().setDepth(29);
    const e = A.etiquetteEau;
    this.etiquetteEau = texte(e.x, e.y, 24).setOrigin(1, 0.5);
    this.cadreEtiquette = this.add.graphics().setDepth(29);
    this.message = texte(640, A.message.y, 38).setDepth(60).setAlpha(0);
    this.bandeau = texte(640, A.message.bandeauY, 46) // sous la carte de la prise, qu'il accompagne toujours.setColor("#ffe14d").setDepth(65).setVisible(false);
    // L'eau suivante, fermée : un voile, un cadenas et « Ouvrir ».
    const voile = this.add.rectangle(L / 2, (A.niveauEau + H) / 2, L, H - A.niveauEau, 0x000000, 0.45);
    const nom = this.add.text(L / 2 - 60, 400, "", { fontFamily: reglages.police, fontSize: "34px", color: "#ffffff", fontStyle: "bold", align: "center" })
      .setOrigin(0.5).setStroke("#2b1d12", 7);
    this.boutonOuvrir = creerBouton(this, { x: L / 2 - 60, y: 500, largeur: 300, hauteur: 84, couleur: 0x3fbf5b, texte: "", taille: 28, rappel: () => this.ouvrirEauVue() });
    this.cadenas = this.add.container(0, 0, [voile, nom, this.boutonOuvrir.conteneur]).setDepth(24).setVisible(false);
    this.cadenas.setData("nom", nom);
    this.bulles = creerBulles(this, this.ctx.portail, { cle: `${CLE}.tutoriel`, phrases: [0, 1, 2, 3, 4, 5].map((i) => t(`tutoriel.${i}`)), y: 560, largeur: 700, profondeur: 45 });
    this.fenetres = new Fenetres(this, this.ctx, eq, {
      partie: () => this.p,
      apres: (r) => {
        if (r.ok) this.sons.acheter();
        this.agir(r);
      },
      quandChange: () => {
        this.majPartie();
        this.rafraichir();
      },
      effacer: () => this.effacer(),
      enregistrer: () => this.enregistrer(),
      renaitre: () => this.renaitre(), calme: () => !this.ligneAlEau() && !this.carte.visible,
      son: (genre) => this.sonClassement(genre),
    });
    this.pubs = new Pubs(this, this.ctx, eq, {
      partie: () => this.p,
      dire: (texte) => this.dire(texte),
      bloque: () => this.fenetres.ouverte() !== undefined || this.eauVue === "",
      recompense: (genre, r) => {
        if (genre === "aquarium" || genre === "coffre") this.fenetres.f.info.fermer();
        if (r.ok) this.sons.acheter();
        if (r.ok && r.gain > 0) pluiePieces(this, { x: L / 2, y: H / 2 }, this.compteurs.place("pieces"), 12);
        this.agir(r.ok ? r : { ok: true, gain: 0 }); // une pub ratée : la ligne discrète des pubs suffit
        this.enregistrer();
      },
    });
  }

  // Les points rouges : du nouveau dans le carnet, un défi à prendre.
  private majPoints(): void {
    this.points.carnet.setVisible(this.vie.carnetNouveau);
    const coffre = etatCoffreDore(this.p, eq);
    this.points.defis.setVisible(defisDuJour(this.p, eq).some((x) => x.fait && !x.paye) || (coffre.pret && !coffre.paye));
  }

  private action(nom: NomAction): void {
    if (nom === "vendre") {
      const r = vendreSeau(this.p, eq);
      this.agir(r);
      if (r.ok) {
        const n = Math.min(14, 5 + Math.floor(r.gain / 40));
        pluiePieces(this, { x: A.etal.x, y: A.etal.y }, this.compteurs.place("pieces"), n);
        this.sons.vendre();
        for (let i = 0; i < n; i++) this.time.delayedCall(520 + i * 45, () => this.sons.piece()); // calé sur les pièces qui arrivent
        this.bulles.etapeFaite(3);
        jalon("vente");
        this.pubs.pause("vente");
      }
      return;
    }
    if (nom === "coffre") {
      this.proposerCoffre(true);
      return;
    }
    if (nom === "carnet") {
      this.bulles.etapeFaite(5);
      this.vie.marquerCarnet(false);
    }
    this.fenetres.ouvrir(nom);
  }

  private choisirAppat(id: string): void {
    const r = choisirAppat(this.p, eq, id);
    if (!r.ok) {
      this.fenetres.ouvrir("boutique");
      return;
    }
    this.rafraichir();
  }

  // Glisser vers l'eau d'à côté : une eau ouverte se regarde ; la suivante, fermée, montre son cadenas.
  private glisserEau(sens: number): void {
    if (this.fenetres.ouverte()) return;
    const ids = eq.zones.map((z) => z.id);
    const ici = ids.indexOf(this.eauVue === "" ? (prochaineEau(this.p, eq) ?? this.p.eau) : this.eauVue);
    const cible = ids[ici + sens];
    if (cible === undefined) return;
    if (this.p.eaux.includes(cible)) {
      const r = changerEau(this.p, cible);
      if (!r.ok) {
        this.agir(r);
        return;
      }
      this.eauVue = cible;
    } else if (cible === prochaineEau(this.p, eq)) {
      if (["attente", "touche", "combat"].includes(this.p.ligne.phase)) {
        this.agir({ ok: false, raison: "occupe", gain: 0 });
        return;
      }
      this.eauVue = "";
    } else return;
    this.majEau();
  }

  private ouvrirEauVue(): void {
    const suivante = prochaineEau(this.p, eq);
    if (!suivante) return;
    const r = ouvrirEau(this.p, eq, suivante);
    this.agir(r);
    if (!r.ok) return;
    this.eauVue = suivante;
    jalon(`eau-${suivante}`);
    if (peutRenaitre(this.p, eq)) jalon("fin");
    this.sons.eauOuverte();
    this.dire(this.ctx.textes.t("eaux.ouverte", { nom: this.ctx.textes.t(`eaux.${suivante}`) }));
    if (peutRenaitre(this.p, eq)) { // la dernière eau : le jeu est fini, la renaissance s'annonce
      const { t } = this.ctx.textes;
      this.time.delayedCall(1500, () => this.fenetres.info(t("renaissance.titre"), t("renaissance.pret"), t("renaissance.voir"), () => this.fenetres.ouvrir("renaissance")));
    }
    this.cameras.main.flash(200, 255, 255, 255);
    this.majEau();
    this.enregistrer();
    this.pubs.pause("eau");
  }

  // Le fond en image de l'eau montrée apparaît en fondu par-dessus l'ancien ; sans image, les formes simples restent.
  private changerFond(eau: string): void {
    const premier = !this.fondPose; // au démarrage, le fond est là d'un coup
    this.fondPose = true;
    for (const [id, image] of Object.entries(this.fonds)) {
      const but = id === eau ? 1 : 0;
      this.tweens.killTweensOf(image);
      if (premier || image.alpha === but) image.setAlpha(but);
      else this.tweens.add({ targets: image, alpha: but, duration: I.fonduMs });
    }
    for (const forme of this.formesDecor) forme.setVisible(this.fonds[eau] === undefined);
    if (this.marloImage) {
      const pieds = I.marlo.pieds as Record<string, number>;
      this.marloImage.setY(this.fonds[eau] ? (pieds[eau] ?? I.marlo.pied.y) : I.marlo.pied.y);
      this.pose = -1; // la pointe de la canne est recalculée à la prochaine image
    }
  }

  // M9 : la prochaine eau et son prix sont écrits au-dessus de la flèche ▶, et une bulle prévient la première fois
  // qu'on a de quoi l'ouvrir (avant, rien ne montrait la Rivière : on pouvait rester à l'Étang sans le savoir).
  private majEauSuivante(suivante: string | undefined, prix: number | undefined, flecheVisible: boolean): void {
    const { t, nombre } = this.ctx.textes;
    const texte = suivante !== undefined && prix !== undefined && flecheVisible && this.eauVue === this.p.eau
      ? t("eaux.prochaine", { nom: t(`eaux.${suivante}`), n: nombre(prix) }) : "";
    if (texte !== this.etiquetteEau.text) {
      this.etiquetteEau.setText(texte);
      this.cadreEtiquette.clear();
      if (texte !== "") plaque(this.cadreEtiquette, this.etiquetteEau.x - this.etiquetteEau.width - 16, this.etiquetteEau.y, this.etiquetteEau.width + 32, 44);
    }
    this.etiquetteEau.setColor(prix !== undefined && this.p.pieces >= prix ? "#ffe14d" : "#ffffff");
    if (suivante !== undefined && prix !== undefined && this.p.pieces >= prix && this.eauVue !== "") {
      this.vie.premiere("eauSuivante", t("premieres.eauSuivante", { nom: t(`eaux.${suivante}`) }));
    }
  }

  private majEau(): void {
    const { t, nombre } = this.ctx.textes;
    const fermee = this.eauVue === "";
    const montree = fermee ? (prochaineEau(this.p, eq) ?? this.p.eau) : this.eauVue;
    dessinerDecor(this.decor, montree, L, H);
    this.changerFond(montree);
    this.nomEau.setText(t(`eaux.${montree}`));
    this.cadreNomEau.clear();
    plaque(this.cadreNomEau, this.nomEau.x - this.nomEau.width / 2 - 18, this.nomEau.y, this.nomEau.width + 36, 48);
    this.cadenas.setVisible(fermee);
    if (fermee) {
      (this.cadenas.getData("nom") as Phaser.GameObjects.Text).setText(`🔒 ${t(`eaux.${montree}`)}`);
      this.boutonOuvrir.etiquette.setText(`${t("eaux.ouvrir")} · ${nombre(prixEau(eq, montree) ?? 0)}`);
    }
    const ids = eq.zones.map((z) => z.id);
    const ici = ids.indexOf(montree);
    this.fleches.gauche.conteneur.setVisible(ici > 0);
    const suivante = ids[ici + 1];
    this.fleches.droite.conteneur.setVisible(!fermee && suivante !== undefined && (this.p.eaux.includes(suivante) || suivante === prochaineEau(this.p, eq)));
  }

  // --- Toucher, clavier --------------------------------------------------------------------------------------

  private brancherToucher(): void {
    // Pendant que ça mord, le toucher compte dès que le doigt se pose (le ferrage se joue à la seconde) ;
    // au repos, on attend que le doigt se lève pour savoir si c'est un lancer ou un glissement d'eau.
    this.input.on("pointerdown", (ptr: Phaser.Input.Pointer, objets: Phaser.GameObjects.GameObject[]) => {
      if (objets.length > 0 || this.fenetres.ouverte()) return;
      this.glisse = { x: ptr.x, y: ptr.y, actif: true };
      if (["attente", "touche", "combat"].includes(this.p.ligne.phase)) {
        this.glisse.actif = false;
        this.toucherEau();
      }
    });
    this.input.on("pointerup", (ptr: Phaser.Input.Pointer) => {
      if (!this.glisse.actif) return;
      this.glisse.actif = false;
      const dx = ptr.x - this.glisse.x;
      if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(ptr.y - this.glisse.y)) this.glisserEau(dx < 0 ? 1 : -1);
      else if (ptr.y > A.niveauEau - 120 || this.p.ligne.phase !== "repos") this.toucherEau();
    });
  }

  private brancherClavier(): void {
    const clavier = this.input.keyboard;
    if (!clavier) return;
    clavier.on("keydown-SPACE", () => { if (!this.fenetres.ouverte()) this.toucherEau(); });
    clavier.on("keydown-V", () => this.action("vendre"));
    clavier.on("keydown-LEFT", () => this.glisserEau(-1));
    clavier.on("keydown-RIGHT", () => this.glisserEau(1));
    eq.appats.forEach((ap, i) => clavier.on(`keydown-${["ONE", "TWO", "THREE"][i]}`, () => this.choisirAppat(ap.id)));
  }

  private toucherEau(): void {
    if (this.eauVue === "") return;
    const avant = etatLigne(this.p, eq);
    const r = toucher(this.p, eq);
    this.sonsDuToucher(avant, etatLigne(this.p, eq));
    if (!r.ok && r.raison === "patience") this.dire(this.ctx.textes.t("peche.patience"));
    else if (!r.ok && r.raison !== "rien") this.agir(r);
    else if (!r.ok) this.cameras.main.shake(80, 0.003);
    if (r.gain > 0) this.rafraichir();
    if (this.p.appat === "ver" && this.p.ligne.appat !== "ver" && (this.p.poche[this.p.ligne.appat] ?? 0) === 0) this.dire(this.ctx.textes.t("appats.plusRien"));
  }

  // Le son d'un toucher : lancer, ferrage, tirage réussi (la note monte) ou raté. La touche, la fuite et la prise
  // sonnent au changement de phase.
  private sonsDuToucher(a: EtatLigne, b: EtatLigne): void {
    if (a.phase === "repos" && b.phase === "attente") this.sons.lancer();
    else if (a.phase === "touche" && b.phase === "combat") this.sons.ferrage();
    else if (a.phase === "combat" && (b.phase === "prise" || b.reussies > a.reussies)) this.sons.tirage(a.reussies + 1);
    else if (a.phase === "combat" && (b.phase === "fuite" || b.ratees > a.ratees)) this.sons.rate();
  }

  // --- Résultats, messages, rafraîchissement -------------------------------------------------------------------

  private agir(r: Resultat): void {
    if (!r.ok && r.raison) {
      this.dire(this.ctx.textes.t(`raisons.${r.raison === "patience" ? "inconnu" : r.raison}`));
      this.sons.erreur();
    }
    if (r.ok && r.gain > 0) flottant(this, 380, 120, `+${this.ctx.textes.nombre(r.gain)}`, "#ffe14d");
    this.rafraichir();
  }

  // Le compteur de pièces : en milliards au-delà, sinon le nombre déborde de sa case.
  private piecesCourtes(): string {
    const { t, nombre } = this.ctx.textes;
    const n = this.p.pieces;
    return n >= A.milliard ? t("messages.milliards", { n: nombre(n / A.milliard) }) : nombre(Math.floor(n)); // jamais « 5,9 » pièces
  }

  // Un message : au milieu de l'eau, ou au-dessus de la carte quand une prise est montrée (jamais sur la carte).
  private dire(texte: string): void {
    const y = this.p.prise !== undefined ? A.message.avecCarteY : A.message.y;
    this.tweens.killTweensOf(this.message);
    this.message.setText(texte).setAlpha(1).setY(y);
    this.tweens.add({ targets: this.message, alpha: 0, y: y - 30, delay: 1100, duration: 400 });
  }

  private rafraichir(): void {
    const { t, nombre } = this.ctx.textes;
    const etape = this.bulles.etape();
    if (etape >= 4 && etape <= 5 && this.finTuto !== etape) {
      this.finTuto = etape;
      this.time.delayedCall(A.tutoFinSecondes * 1000, () => this.bulles.etapeFaite(etape));
    }
    this.compteurs.ecrire("pieces", this.piecesCourtes());
    this.compteurs.ecrire("seau", `${this.p.seau.length}/${capaciteSeau(this.p, eq)}`);
    this.compteurs.ecrire("aquarium", `${this.p.aquarium.length}/${capaciteAquarium(this.p, eq)}`);
    // M16 : grisé pendant que la ligne est à l'eau (vendre faisait fuir le poisson sans prévenir).
    this.actions.vendre.activer(this.p.seau.length > 0 && !this.ligneAlEau());
    this.actions.coffre.conteneur.setVisible(coffreDisponible(this.p));
    this.actions.renaissance.conteneur.setVisible(peutRenaitre(this.p, eq) || this.p.renaissance.nombre > 0);
    for (const ap of eq.appats) {
      const b = this.appats[ap.id];
      if (!b) continue;
      const n = this.p.poche[ap.id] ?? 0;
      b.etiquette.setText(ap.lot > 0 ? `${t(`appats.${ap.id}.court`)} ${n}` : t(`appats.${ap.id}.court`));
      b.conteneur.setScale(this.p.appat === ap.id ? 1.08 : 0.92).setAlpha(this.p.appat === ap.id || n > 0 || ap.lot === 0 ? 1 : 0.55);
    }
    this.vie.maj();
    this.pubs.afficher();
    this.majPoints();
    this.majAquarium();
  }

  // Les poissons de l'aquarium nagent dans le verre (redessinés quand l'aquarium change).
  private majAquarium(): void {
    const cle = this.p.aquarium.map((x) => `${x.poisson}${x.variantes.join("")}`).join(",");
    if (cle === this.cleAquarium) return;
    this.cleAquarium = cle;
    for (const n of this.nageurs) { n.g.destroy(); n.halo?.destroy(); }
    const a = this.zoneAquarium();
    this.nageurs = this.p.aquarium.map((prise, i) => {
      const image = clePoisson(this, prise.poisson);
      const geant = prise.variantes.includes("geant");
      let g: Nageur["g"];
      if (image) {
        g = this.add.image(0, 0, image).setDepth(2.5).setScale(I.aquarium.poisson * (geant ? I.aquarium.geant : 1)).setAlpha(prise.variantes.includes("fantome") ? 0.7 : 1);
        // M17 : un liseré clair autour du poisson, pour qu'il se lise sur l'eau bleue (WebGL seulement).
        g.preFX?.addGlow(0xfffbe0, 3, 0, false, 0.1, 8);
      }
      else dessinerPoisson((g = this.add.graphics().setDepth(2.5)), 0, 0, geant ? 44 : 34, prise.poisson, prise.variantes);
      const cleH = cleHalo(this, prise.variantes);
      const halo = cleH ? imageTaillee(this, cleH, 0, 0, I.halo.aquarium * (geant ? 1.2 : 1)).setDepth(2.4) : undefined;
      const y0 = a.y + 24 + ((i * 29) % (a.h - 56));
      g.setPosition(a.x + 40 + ((i * 47) % (a.l - 80)), y0);
      // le doré et l'arc-en-ciel brillent dans le verre
      if (prise.variantes.includes("dore") || prise.variantes.includes("arcEnCiel")) this.tweens.add({ targets: g, alpha: 0.6, duration: 450, yoyo: true, repeat: -1 });
      return { g, halo, vitesse: (i % 2 ? -1 : 1) * (18 + (i % 3) * 8), y0 };
    });
  }

  // Où nagent les poissons : dans l'eau du verre de l'image, ou dans le verre dessiné.
  private zoneAquarium(): { x: number; y: number; l: number; h: number } {
    return aImage(this, "aquarium") ? I.aquariumImage.zone : A.aquarium;
  }

  private majNageurs(delta: number): void {
    const a = this.zoneAquarium();
    this.nageurs.forEach((n, i) => {
      n.g.x += (n.vitesse * delta) / 1000;
      if (n.g.x > a.x + a.l - 40 || n.g.x < a.x + 40) n.vitesse = -n.vitesse;
      if (n.g instanceof Phaser.GameObjects.Image) {
        // l'image se retourne quand elle change de sens et se balance un peu
        n.g.setFlipX(n.vitesse < 0).setY(n.y0 + Math.sin(this.time.now / 520 + i) * 4).setRotation(Math.sin(this.time.now / 340 + i * 2) * I.aquarium.balancement);
      } else n.g.setScale(n.vitesse < 0 ? -1 : 1, 1);
      n.halo?.setPosition(n.g.x, n.g.y);
    });
  }

  // --- Retour, coffre, sauvegarde ----------------------------------------------------------------------------

  private montrerRetour(gain: number): void {
    const { t, nombre } = this.ctx.textes;
    const pub = this.pubs.ligneAquarium();
    this.fenetres.infoLignes(t("retour.titre"), t("retour.texte", { n: nombre(gain) }), pub ? [pub] : []);
  }

  private proposerCoffre(demande = false): void {
    if (!coffreDisponible(this.p) || (!demande && this.bulles.etape() < 4)) return;
    const { t } = this.ctx.textes;
    this.fenetres.info(t("coffre.titre"), t("coffre.serie", { n: this.p.coffre.serie + 1 }), t("coffre.ouvrir"), () => {
      const r = ouvrirCoffre(this.p, eq);
      this.agir(r);
      if (r.ok) {
        pluiePieces(this, { x: L / 2, y: H / 2 }, this.compteurs.place("pieces"), 12);
        this.sons.coffre();
        const pub = this.pubs.ligneCoffre();
        // la pub sur la 2e ligne : jamais à la place de « Ouvrir », sous le doigt qui vient d'ouvrir
        if (pub) this.fenetres.infoLignes(t("coffre.titre"), t("coffre.gain", { n: this.ctx.textes.nombre(r.gain) }), [{ texte: "" }, pub]);
      }
      this.enregistrer();
    }, t("coffre.contenu"));
  }

  private cacher(): void {
    this.ctx.portail.partieFin();
    this.cacheDepuis = maintenant();
    this.enregistrer();
  }

  private revenir(): void {
    this.majPartie();
    if (this.cacheDepuis === undefined) return;
    const absence = maintenant() - this.cacheDepuis;
    this.cacheDepuis = undefined;
    const gain = avancerHorsLigne(this.p, eq, absence);
    if (gain >= 1) this.dire(this.ctx.textes.t("retour.texte", { n: this.ctx.textes.nombre(gain) }));
    this.fenetres.classement.annoncer(avancerClassementMarlo(this.p, eq, absence, false));
    this.rafraichir();
  }

  // « Renaître » confirmé : la saison neuve remplace l'ancienne (étang, aquarium vide), on sauvegarde.
  private renaitre(): void {
    const neuve = renaitreMarlo(this.p, eq);
    if (neuve === undefined) return;
    jalon("renaissance");
    this.p = neuve;
    this.fenetres.f.renaissance.fermer();
    this.eauVue = this.p.eau;
    this.majEau();
    this.rafraichir();
    this.enregistrer();
    this.sons.eauOuverte();
    this.cameras.main.flash(300, 255, 255, 255);
    this.dire(this.ctx.textes.t("renaissance.fait", { n: neuve.renaissance.nombre, gemmes: neuve.renaissance.gemmes }));
    this.ctx.portail.momentFort();
  }

  // Le son d'une annonce du classement (les sons de Marlo existants).
  private sonClassement(genre: string): void {
    if (genre === "depasse" || genre === "absence") this.sons.erreur();
    else if (genre === "fin") this.sons.coffre();
    else if (genre === "riposte") this.sons.vendre();
    else this.sons.eauOuverte();
  }

  private enregistrer(): void {
    if (this.figee) return;
    this.sauvegarde.enregistrer(sauvegarderPartie(this.p, maintenant()));
  }

  private effacer(): void {
    this.figee = true;
    this.ctx.portail.ecrire(CLE, "");
    this.bulles.effacer();
    this.vie.effacer();
    location.reload();
  }

  // window.__usine.partie (avec ?debug=1) : la partie, et les places à toucher pour les tests au doigt.
  private brancherDebug(): void {
    this.ctx.debug?.relier({
      lirePartie: () => ({ ...this.p, ligneEtat: etatLigne(this.p, eq), temps: meteoActuelle(this.p, eq), ecran: this.placesPourTests() }),
      reculerSauvegarde: (secondes) => {
        this.figee = true;
        this.sauvegarde.enregistrer(sauvegarderPartie(this.p, maintenant() - secondes));
      },
      // Le combat au ralenti (temps × 0,1) : un script de test touche l'aiguille malgré le délai d'un toucher simulé.
      // « pluie » : la pluie tout de suite (sans pub) ; « nuit » : l'heure avance jusqu'à la tombée de la nuit.
      essais: {
        lent: () => { this.ctx.horloge.vitesse = 0.1; },
        normal: () => { this.ctx.horloge.vitesse = 1; },
        pluie: () => { this.p.pluieMagique = eq.pubs.pluieMagique.dureeSecondes; },
        nuit: () => {
          const m = momentMarlo(this.p, eq);
          if (!m.nuit) decalageHeure += m.reste + 1;
        },
      },
    });
  }

  private placesPourTests(): Record<string, unknown> {
    const place = (c: Phaser.GameObjects.Container): number[] => [Math.round(c.x + (c.parentContainer?.x ?? 0)), Math.round(c.y + (c.parentContainer?.y ?? 0))];
    const ouverte = this.fenetres.ouverte();
    const fenetre = ouverte ? this.fenetres.f[ouverte] : undefined;
    return {
      eau: [700, 500],
      actions: Object.fromEntries(Object.entries(this.actions).map(([nom, b]) => [nom, place(b.conteneur)])),
      reglages: place(this.boutonReglages.conteneur),
      appats: Object.fromEntries(Object.entries(this.appats).map(([id, b]) => [id, place(b.conteneur)])),
      fleches: { gauche: place(this.fleches.gauche.conteneur), droite: place(this.fleches.droite.conteneur) },
      ouvrirEau: this.cadenas.visible ? place(this.boutonOuvrir.conteneur) : [],
      carte: this.carte.visible ? { seau: place(this.carteBoutons.seau.conteneur), aquarium: place(this.carteBoutons.aquarium.conteneur) } : undefined,
      fenetre: ouverte ?? "",
      boutonsFenetre: fenetre ? fenetre.boutons().map((b) => place(b.conteneur)) : [],
      fermer: fenetre ? place(fenetre.boutonFermer.conteneur) : [],
      message: this.message.alpha > 0 ? this.message.text : "",
      pubs: this.pubs.places(),
      bulle: this.vie.texteBulle(),
      points: { carnet: this.points.carnet.visible, defis: this.points.defis.visible },
      eauVue: this.eauVue,
    };
  }
}
