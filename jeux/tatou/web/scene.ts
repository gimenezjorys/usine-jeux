// La scène de Tatou : le puits en coupe, la surface et son marchand, l'écran du jeu,
// les gestes (doigt, souris, clavier), les pubs du portail, le tutoriel et la sauvegarde.
import Phaser from "phaser";
import { avancer } from "../../../commun/coeur/index.ts";
import { creerBouton, creerBoutonPleinEcran } from "../../../commun/web/bouton.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";
import { changerLangue, contexte } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import { creerSauvegarde } from "../../../commun/web/sauvegarde.ts";
import type { Sauvegarde } from "../../../commun/web/sauvegarde.ts";
import { jouerSon } from "../../../commun/web/son.ts";
import type { RecetteSon } from "../../../commun/web/son.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import donnees from "../equilibrage.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import { creerBoutique } from "./boutique.ts";
import type { Boutique } from "./boutique.ts";
import { T, centreX, centreY, couleur, creerTatou, dessinerPuits, dessinerSurface, eclats, marge, texteFlottant } from "./dessin.ts";
import * as regles from "./provisoire.ts";
import type { Direction, EquilibrageTatou, IdAmelioration, Partie } from "./provisoire.ts";

const eq = donnees as EquilibrageTatou;
const CLE_SAUVEGARDE = "usine.tatou";
const CLE_TUTORIEL = "usine.tatou.tutoriel";
const maintenant = (): number => Date.now() / 1000;
const aujourdhui = (): number => Math.floor(Date.now() / 86400000);
const graine = (): number => Math.floor(Math.random() * 2147483647);

type NomSon = keyof typeof apparence.sons;
type Position = { x: number; y: number };

const DIRECTIONS: Record<string, Direction> = {
  ArrowLeft: "gauche", KeyA: "gauche", ArrowRight: "droite", KeyD: "droite", ArrowDown: "bas", KeyS: "bas",
};

export class SceneTatou extends Phaser.Scene {
  private ctx!: Contexte;
  private p!: Partie;
  private sauvegarde!: Sauvegarde<Partie>;
  private puits!: Phaser.GameObjects.Graphics;
  private corde!: Phaser.GameObjects.Graphics;
  private tatou!: Phaser.GameObjects.Container;
  private boutique!: Boutique;
  private hud: Record<string, Phaser.GameObjects.Text> = {};
  private boutons: Record<string, Bouton> = {};
  private message!: Phaser.GameObjects.Text;
  private bulle!: Phaser.GameObjects.Container;
  private texteBulle!: Phaser.GameObjects.Text;
  private tutoriel = 0;
  private etapesTutoriel = 0;
  private occupe = false; // une animation bloque les gestes (remontée, dalle)
  private figee = false; // le panneau de test recule la sauvegarde : plus d'enregistrement avant le rechargement
  private depuisSauvegarde = 0;
  private dernierSacPlein = -10;

  constructor() {
    super("tatou");
  }

  create(): void {
    this.ctx = contexte(this);
    const { portail, textes } = this.ctx;
    document.title = textes.t("titre");
    this.sauvegarde = creerSauvegarde<Partie>(portail, { cle: CLE_SAUVEGARDE, version: 1, migrer: () => regles.creerPartie(eq, graine()) });
    const lue = this.sauvegarde.charger();
    const chargee = lue ? regles.chargerPartie(eq, lue, maintenant()) : undefined;
    this.p = chargee?.partie ?? regles.creerPartie(eq, graine());

    this.cameras.main.setBackgroundColor(apparence.fond);
    dessinerSurface(this, eq);
    this.puits = this.add.graphics().setDepth(1);
    this.corde = this.add.graphics().setDepth(4);
    this.tatou = creerTatou(this).setPosition(centreX(eq, this.p.x), centreY(this.p.y));
    this.cameras.main.scrollY = this.tatou.y - reglages.hauteur * 0.36;

    this.creerCommandes();
    this.creerEcran();
    this.boutique = creerBoutique(this, textes, () => this.p, eq, (id) => this.ameliorer(id));
    this.creerTutoriel(Number(portail.lire(CLE_TUTORIEL) ?? 0));

    this.ctx.debug?.relier({
      lirePartie: () => this.p,
      reculerSauvegarde: (secondes) => {
        this.figee = true;
        this.sauvegarde.enregistrer(regles.sauvegarderPartie(this.p, maintenant() - secondes));
      },
    });
    if (chargee && chargee.gainHorsLigne > 0) this.dire(textes.t("messages.horsLigne", { n: chargee.gainHorsLigne }));
    this.game.events.on(Phaser.Core.Events.HIDDEN, () => this.enregistrer());
    portail.chargementFin();
    portail.partieDebut();
  }

  update(_temps: number, delta: number): void {
    const secondes = avancer(this.ctx.horloge, delta / 1000);
    regles.avancerTemps(this.p, eq, secondes);
    this.depuisSauvegarde += secondes;
    if (this.depuisSauvegarde >= reglages.intervalleSauvegarde) this.enregistrer();
    const camera = this.cameras.main;
    camera.scrollY += (this.tatou.y - reglages.hauteur * 0.36 - camera.scrollY) * Math.min(1, delta / 150);
    dessinerPuits(this.puits, this.p, eq, camera.scrollY);
    this.afficher();
  }

  // ---- Commandes : toucher une case voisine, ou le clavier ----

  private creerCommandes(): void {
    const zone = this.add.zone(marge(eq), 0, eq.creusage.largeurPuits * T, reglages.hauteur).setOrigin(0).setScrollFactor(0).setDepth(2);
    zone.setInteractive().on("pointerdown", (pointeur: Phaser.Input.Pointer) => this.toucherEcran(pointeur));
    this.input.keyboard?.addCapture("SPACE,UP,DOWN,LEFT,RIGHT");
    this.input.keyboard?.on("keydown", (e: KeyboardEvent) => {
      if (DIRECTIONS[e.code]) this.creuser(DIRECTIONS[e.code]);
      else if (e.code === "ArrowUp" || e.code === "KeyW") this.remonter();
      else if (e.code === "Space") this.dynamite();
    });
  }

  // Indulgent pour les gros doigts : une case visée plus bas que Tatou creuse en dessous.
  private toucherEcran(pointeur: Phaser.Input.Pointer): void {
    const monde = this.cameras.main.getWorldPoint(pointeur.x, pointeur.y);
    const dx = Math.floor((monde.x - marge(eq)) / T) - this.p.x;
    const dy = Math.floor(monde.y / T) - this.p.y;
    if (dy > 0 && Math.abs(dx) <= dy) this.creuser("bas");
    else if (dx !== 0) this.creuser(dx < 0 ? "gauche" : "droite");
  }

  private creuser(direction: Direction): void {
    if (this.occupe || this.boutique.ouverte()) return;
    if (this.p.y < 0 && this.p.fond.y >= 0) return this.redescendre();
    if (direction !== "bas") this.tatou.scaleX = direction === "gauche" ? -1 : 1;
    const avant = { x: this.p.x, y: this.p.y };
    const r = regles.toucher(this.p, eq, direction);
    const { t } = this.ctx.textes;
    if (r.type === "fissure") {
      this.son("creuser");
      this.tweens.add({ targets: this.tatou, angle: { from: -8, to: 8 }, duration: 50, yoyo: true, onComplete: () => this.tatou.setAngle(0) });
    } else if (r.type === "casse") {
      this.son("casser");
      this.eclatsDe(r.x, r.y);
      this.ramasser(r.butin, r.x, r.y);
      if (r.sacPlein) this.sacPlein();
      this.etapeFaite(0);
    } else if (r.type === "tropDur") {
      this.son("erreur");
      this.dire(t("messages.tropDur"));
    } else if (r.type === "dalle") {
      this.dire(t("messages.dalle", { couche: this.nomCouche(r.couche) }));
    }
    this.placerTatou(avant);
  }

  private placerTatou(avant: Position): void {
    if (avant.x === this.p.x && avant.y === this.p.y) return;
    const chute = Math.max(0, this.p.y - avant.y);
    this.tweens.add({
      targets: this.tatou, x: centreX(eq, this.p.x), y: centreY(this.p.y),
      duration: 90 + chute * 45, ease: chute > 0 ? "Quad.In" : "Sine.Out",
    });
  }

  private eclatsDe(x: number, y: number): void {
    eclats(this, centreX(eq, x), centreY(y), couleur(apparence.couches[regles.coucheDe(eq, y).couche].terre), 8);
  }

  private ramasser(butin: string | undefined, x: number, y: number): void {
    if (!butin) return;
    const { t } = this.ctx.textes;
    const pepite = butin === eq.creusage.pepite.ressource;
    texteFlottant(this, centreX(eq, x), centreY(y), t(`ressources.${butin}`), pepite ? 44 : 26);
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

  // ---- Remonter, vendre, redescendre ----

  private remonter(): void {
    if (this.occupe || this.boutique.ouverte() || !regles.remonter(this.p, eq)) return;
    this.occupe = true;
    this.tweens.killTweensOf(this.tatou);
    this.tweens.add({
      targets: this.tatou, x: centreX(eq, this.p.x), y: centreY(this.p.y),
      duration: eq.creusage.trajetSecondes * 1000, ease: "Sine.InOut",
      onUpdate: () => this.corde.clear().lineStyle(3, 0xd9c08c).lineBetween(this.tatou.x, -40, this.tatou.x, this.tatou.y - 20),
      onComplete: () => {
        this.corde.clear();
        this.occupe = false;
        this.enregistrer();
      },
    });
  }

  private redescendre(): void {
    if (this.occupe || this.boutique.ouverte() || !regles.redescendre(this.p)) return;
    this.occupe = true;
    this.tweens.add({
      targets: this.tatou, x: centreX(eq, this.p.x), y: centreY(this.p.y),
      duration: apparence.trajetRedescente * 1000, ease: "Quad.In", onComplete: () => { this.occupe = false; },
    });
  }

  private vendre(): void {
    const gain = regles.vendreSac(this.p, eq, aujourdhui());
    if (gain <= 0) return;
    this.son("vente");
    texteFlottant(this, centreX(eq, eq.creusage.largeurPuits - 2), -110, this.ctx.textes.t("messages.vente", { n: gain }), 48);
    this.etapeFaite(2);
    this.enregistrer();
  }

  private ameliorer(id: IdAmelioration): void {
    if (!regles.ameliorerTatou(this.p, eq, id)) {
      this.son("erreur");
      this.dire(this.ctx.textes.t("messages.pasAssez", { n: Math.ceil(regles.coutTatou(this.p, eq, id) - this.p.pieces) }));
      return;
    }
    this.son("minerai");
    this.etapeFaite(3);
    this.boutique.rafraichir();
    this.enregistrer();
  }

  private ouvrirCoffre(): void {
    const montant = regles.ouvrirCoffre(this.p, eq, aujourdhui());
    if (montant <= 0) return;
    const { t } = this.ctx.textes;
    this.son("vente");
    texteFlottant(this, 640, -120, t("messages.vente", { n: montant }), 48);
    this.dire(`${t("quotidien.titre")} : ${t("quotidien.contenu", { n: montant })} · ${t("quotidien.serie", { n: this.p.coffre.serie })}`);
    this.enregistrer();
  }

  // ---- Dynamite et dalle ----

  private dynamite(): void {
    if (this.occupe || this.boutique.ouverte() || this.p.y < 0) return;
    const avant = { x: this.p.x, y: this.p.y };
    const r = regles.lancerDynamite(this.p, eq);
    if (!r) {
      this.son("erreur");
      this.dire(this.ctx.textes.t("messages.plusDeDynamite", { n: Math.ceil(eq.creusage.dynamite.rechargeSecondes - this.p.recharge) }));
      return;
    }
    this.son("boum");
    this.cameras.main.shake(300, 0.012);
    this.cameras.main.flash(150, 255, 200, 120);
    for (const c of r.cassees) {
      this.eclatsDe(c.x, c.y);
      this.ramasser(c.butin, c.x, c.y);
      if (c.sacPlein) this.sacPlein();
    }
    this.placerTatou(avant);
  }

  private briserDalle(): void {
    if (this.occupe) return;
    const prix = regles.prixDalle(this.p, eq) ?? 0;
    const couche = this.p.couches;
    const rangee = this.p.y + 1;
    const avant = { x: this.p.x, y: this.p.y };
    if (!regles.briserDalle(this.p, eq)) {
      this.son("erreur");
      this.dire(this.ctx.textes.t("messages.pasAssez", { n: Math.ceil(prix - this.p.pieces) }));
      return;
    }
    this.occupe = true;
    void this.ctx.portail.pubPause(); // la seule pub de pause du jeu, dès le début de l'animation : le joueur regarde, ses gestes sont bloqués
    this.son("dalle");
    this.cameras.main.shake(600, 0.01);
    this.cameras.main.flash(500, 150, 90, 230);
    for (let x = 0; x < eq.creusage.largeurPuits; x++) eclats(this, centreX(eq, x), centreY(rangee), couleur(apparence.dalle.pierre), 6);
    this.dire(this.ctx.textes.t("messages.coucheOuverte", { couche: this.nomCouche(couche) }));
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
    this.p.venteDouble = true;
    this.p.attentePubVente = eq.creusage.pubs.attenteVenteSecondes;
    this.dire(t("pubs.merci"));
  }

  private async regarderPubDynamites(): Promise<void> {
    const { t } = this.ctx.textes;
    if (!(await this.ctx.portail.pubRecompensee())) return this.dire(t("pubs.indisponible"));
    this.p.charges += eq.creusage.pubs.dynamitesOffertes;
    this.dire(t("pubs.merci"));
  }

  // ---- L'écran du jeu ----

  private creerEcran(): void {
    const { t } = this.ctx.textes;
    const m = marge(eq);
    const droite = reglages.largeur - m;
    this.add.rectangle(0, 0, m, reglages.hauteur, couleur(apparence.panneau), 0.45).setOrigin(0).setScrollFactor(0).setDepth(10);
    this.add.rectangle(droite, 0, m, reglages.hauteur, couleur(apparence.panneau), 0.45).setOrigin(0).setScrollFactor(0).setDepth(10);
    const texte = (nom: string, y: number, taille: number, teinte = "#ffffff"): void => {
      this.hud[nom] = this.add
        .text(m / 2, y, "", { fontFamily: reglages.police, fontSize: `${taille}px`, color: teinte, fontStyle: "bold", stroke: "#000000", strokeThickness: 4, align: "center", wordWrap: { width: m - 32 } })
        .setOrigin(0.5, 0).setScrollFactor(0).setDepth(11);
    };
    texte("pieces", 36, 36, apparence.or);
    texte("sac", 104, 26);
    texte("profondeur", 156, 24);
    texte("record", 196, 22, "#c8d0e0");
    texte("couche", 246, 24);
    texte("filon", 310, 18, "#c8d0e0");

    const bouton = (nom: string, x: number, y: number, teinte: number, texteBouton: string, rappel: () => void): void => {
      this.boutons[nom] = creerBouton(this, { x, y, largeur: m - 40, hauteur: 92, couleur: teinte, texte: texteBouton, taille: 22, rappel });
      this.boutons[nom].conteneur.setScrollFactor(0).setDepth(11);
    };
    const x = droite + m / 2;
    bouton("remonter", x, 190, 0x2e9e6b, t("boutons.remonter"), () => this.remonter());
    bouton("dynamite", x, 300, 0xc0392b, "", () => this.dynamite());
    bouton("dalle", x, 410, 0x7b5cc4, "", () => this.briserDalle());
    bouton("pubDynamites", x, 520, 0x8e2bb8, t("pubs.dynamites"), () => void this.regarderPubDynamites());
    bouton("vendre", x, 190, 0x2e9e6b, t("boutons.vendre"), () => this.vendre());
    bouton("pubVente", x, 300, 0x8e2bb8, t("pubs.venteDouble"), () => void this.regarderPubVente());
    bouton("boutique", x, 410, 0x2369c4, t("boutons.boutique"), () => this.boutique.ouvrir());
    bouton("redescendre", x, 520, 0x2e9e6b, t("boutons.redescendre"), () => this.redescendre());
    bouton("coffre", x, 630, 0xd4a017, t("boutons.ouvrirCoffre"), () => this.ouvrirCoffre());
    bouton("langue", m / 2, 650, 0x555e6b, t("boutons.langue"), () => {
      this.enregistrer();
      changerLangue(this.ctx.portail, this.ctx.textes.langue === "fr" ? "en" : "fr");
    });
    creerBoutonPleinEcran(this, reglages.largeur - 56, 56)?.conteneur.setScrollFactor(0).setDepth(11);

    this.message = this.add
      .text(640, 110, "", { fontFamily: reglages.police, fontSize: "30px", color: "#ffffff", fontStyle: "bold", stroke: "#000000", strokeThickness: 6, align: "center", wordWrap: { width: 660 } })
      .setOrigin(0.5).setScrollFactor(0).setDepth(25).setAlpha(0);
  }

  private afficher(): void {
    const { t } = this.ctx.textes;
    const p = this.p;
    const surface = p.y < 0 && !this.occupe;
    const fond = p.y >= 0 && !this.occupe;
    const plein = p.sac.length >= regles.capacite(p, eq);
    this.hud.pieces.setText(t("affichage.pieces", { n: p.pieces }));
    this.hud.sac.setText(t("affichage.sac", { n: p.sac.length, max: regles.capacite(p, eq) })).setColor(plein ? "#ff6b6b" : "#ffffff");
    this.hud.profondeur.setText(t("affichage.profondeur", { n: Math.max(0, p.y + 1) }));
    this.hud.record.setText(t("affichage.record", { n: p.record }));
    this.hud.couche.setText(this.nomCouche(regles.coucheDe(eq, Math.max(0, p.y)).couche));
    this.hud.filon.setText(t("quotidien.filon", { ressource: t(`ressources.${regles.filonDuJour(p, eq, aujourdhui())}`) }));

    const pubs = this.ctx.portail.pubsDisponibles();
    const b = this.boutons;
    const prixDalle = regles.prixDalle(p, eq);
    const devantDalle = fond && prixDalle !== undefined && regles.etatCase(p, eq, p.x, p.y + 1).type === "dalle";
    b.remonter.conteneur.setVisible(fond);
    b.dynamite.conteneur.setVisible(fond).setAlpha(p.charges > 0 ? 1 : 0.6);
    b.dynamite.etiquette.setText(`${t("boutons.dynamite")}\n${t("affichage.charges", { n: p.charges, max: regles.chargesMax(p, eq) })}`);
    b.dalle.conteneur.setVisible(devantDalle);
    b.dalle.etiquette.setText(t("boutons.briserDalle", { prix: prixDalle ?? 0 }));
    b.pubDynamites.conteneur.setVisible(fond && pubs && p.charges === 0);
    b.vendre.conteneur.setVisible(surface);
    b.vendre.activer(p.sac.length > 0);
    b.pubVente.conteneur.setVisible(surface && pubs && p.sac.length > 0 && !p.venteDouble && p.attentePubVente <= 0);
    b.boutique.conteneur.setVisible(surface);
    b.redescendre.conteneur.setVisible(surface && p.fond.y >= 0);
    b.coffre.conteneur.setVisible(surface && regles.coffreDisponible(p, aujourdhui()));
    b.langue.conteneur.setVisible(surface);
    b.remonter.conteneur.setAlpha(plein ? 1 : 0.85);
    if (this.boutique.ouverte()) this.boutique.rafraichir();
  }

  private nomCouche(index: number): string {
    return this.ctx.textes.t(`couches.${eq.creusage.couches[Math.min(index, eq.creusage.couches.length - 1)].zone}`);
  }

  private dire(texte: string): void {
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
    const fond = this.add.rectangle(0, 0, 660, 86, 0xffffff, 0.95).setStrokeStyle(3, 0x1b2230);
    this.texteBulle = this.add
      .text(0, 0, "", { fontFamily: reglages.police, fontSize: "24px", color: "#1b2230", fontStyle: "bold", align: "center", wordWrap: { width: 620 } })
      .setOrigin(0.5);
    this.bulle = this.add.container(640, 652, [fond, this.texteBulle]).setSize(660, 86).setScrollFactor(0).setDepth(22);
    this.bulle.setInteractive().on("pointerup", () => this.etapeFaite(this.tutoriel));
    this.montrerTutoriel();
  }

  private montrerTutoriel(): void {
    const fini = this.tutoriel >= this.etapesTutoriel;
    this.bulle.setVisible(!fini);
    if (!fini) this.texteBulle.setText(this.ctx.textes.t(`tutoriel.${this.tutoriel}`));
  }

  private etapeFaite(etape: number): void {
    if (this.tutoriel !== etape) return;
    this.tutoriel += 1;
    this.ctx.portail.ecrire(CLE_TUTORIEL, String(this.tutoriel));
    this.montrerTutoriel();
  }

  private enregistrer(): void {
    if (this.figee) return;
    this.depuisSauvegarde = 0;
    this.sauvegarde.enregistrer(regles.sauvegarderPartie(this.p, maintenant()));
  }
}
