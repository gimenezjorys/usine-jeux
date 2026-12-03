// L'écran du jeu : deux panneaux de bois, les compteurs à gauche (pièces, sac, profondeur, couche, filon),
// les boutons à droite (un jeu pour le fond, un pour la surface), le son, le plein écran et les messages.
import Phaser from "phaser";
import type { Bouton } from "../../../commun/web/bouton.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import {
  capacite, chargesMax, coffreDisponible, coucheDe, devantDalle, filonDuJour, peutDoublerVente, pieces, prixDalle, remplissageSac,
} from "../coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur, creerBoutonRond, creerPlanche, dessinerHautParleur, dessinerPlanche, dessinerPleinEcran, styleTexte, texteBois } from "./bois.ts";
import { LARGEUR_HUD } from "./dessin.ts";

const B = apparence.bois;
const TAILLES = apparence.tailles;
const GAUCHE = LARGEUR_HUD / 2;
export const DROITE = reglages.largeur - LARGEUR_HUD / 2;
export const RANGEES_BOUTONS = [150, 262, 374, 486, 598];
export const ICONE_PIECES = { x: 36, y: 48 };
export const ICONE_SAC = { x: 36, y: 110 };

export type NomBouton = "remonter" | "dynamite" | "dalle" | "pubDynamites" | "vendre" | "pubVente" | "boutique" | "redescendre" | "coffre" | "langue";
export type Actions = Record<NomBouton, () => void>;

export class Ecran {
  readonly iconePieces: Phaser.GameObjects.Image;
  readonly iconeSac: Phaser.GameObjects.Image;
  private scene: Phaser.Scene;
  private ctx: Contexte;
  private eq: EquilibrageTatou;
  private hud: Record<string, Phaser.GameObjects.Text> = {};
  private iconeFilon: Phaser.GameObjects.Image;
  private barreSac: Phaser.GameObjects.Graphics;
  private pastilleCouche: Phaser.GameObjects.Graphics;
  private boutons = {} as Record<NomBouton, Bouton>;
  private message: Phaser.GameObjects.Text;
  private sacAffiche = "";
  private coucheAffichee = -1;

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageTatou, actions: Actions, clic: () => void) {
    this.scene = scene;
    this.ctx = ctx;
    this.eq = eq;
    const { t } = ctx.textes;
    const fond = scene.add.graphics().setScrollFactor(0).setDepth(10);
    dessinerPlanche(fond, -24, -24, LARGEUR_HUD + 24, reglages.hauteur + 48, 24);
    dessinerPlanche(fond, reglages.largeur - LARGEUR_HUD, -24, LARGEUR_HUD + 24, reglages.hauteur + 48, 24);
    const fixe = <O extends Phaser.GameObjects.Components.ScrollFactor & Phaser.GameObjects.Components.Depth>(objet: O): O => {
      objet.setScrollFactor(0).setDepth(11);
      return objet;
    };
    this.iconePieces = fixe(scene.add.image(ICONE_PIECES.x, ICONE_PIECES.y, "icone-piece"));
    this.hud.pieces = fixe(texteBois(scene, 64, ICONE_PIECES.y, "", TAILLES.pieces, B.or).setOrigin(0, 0.5));
    this.iconeSac = fixe(scene.add.image(ICONE_SAC.x, ICONE_SAC.y, "icone-sac"));
    this.hud.sac = fixe(texteBois(scene, 64, ICONE_SAC.y, "", TAILLES.valeur).setOrigin(0, 0.5));
    this.barreSac = fixe(scene.add.graphics());
    this.hud.profondeur = fixe(texteBois(scene, GAUCHE, 172, "", 26).setOrigin(0.5, 0).setAlign("center").setLineSpacing(-4));
    this.hud.record = fixe(texteBois(scene, GAUCHE, 248, "", TAILLES.texte, B.texteDoux).setOrigin(0.5, 0));
    this.pastilleCouche = fixe(scene.add.graphics());
    this.hud.couche = fixe(texteBois(scene, GAUCHE, 318, "", 26).setOrigin(0.5));
    fixe(texteBois(scene, GAUCHE, 380, t("quotidien.filonTitre"), TAILLES.texte, B.texteDoux).setOrigin(0.5));
    this.iconeFilon = fixe(scene.add.image(GAUCHE, 428, "minerai-galet"));
    this.hud.filon = fixe(texteBois(scene, GAUCHE, 474, "", TAILLES.texte, B.or).setOrigin(0.5));

    const bouton = (nom: NomBouton, x: number, y: number, texte: string, icone?: string): void => {
      this.boutons[nom] = creerPlanche(scene, { x, y, largeur: 176, hauteur: 92, texte, icone, rappel: () => { clic(); actions[nom](); } });
      fixe(this.boutons[nom].conteneur);
    };
    const [a, b, c, d, e] = RANGEES_BOUTONS as [number, number, number, number, number];
    const pubs = eq.creusage.pubs;
    bouton("remonter", DROITE, a, t("boutons.remonter"));
    bouton("dynamite", DROITE, b, "");
    bouton("dalle", DROITE, c, "");
    bouton("pubDynamites", DROITE, d, t("pubs.dynamites", { n: pubs.dynamitesOffertes }), "icone-pub");
    bouton("vendre", DROITE, a, t("boutons.vendre"));
    bouton("pubVente", DROITE, b, t("pubs.venteDouble", { n: pubs.multiplicateurVente }), "icone-pub");
    bouton("boutique", DROITE, c, t("boutons.boutique"));
    bouton("redescendre", DROITE, d, t("boutons.redescendre"));
    bouton("coffre", DROITE, e, t("boutons.ouvrirCoffre"));
    bouton("langue", GAUCHE, 652, t("boutons.langue"));
    this.boutons.langue.conteneur.setScale(0.9);
    this.creerBoutonsRonds();

    this.message = scene.add.text(reglages.largeur / 2, 118, "", { ...styleTexte(TAILLES.message), align: "center", wordWrap: { width: 820 } })
      .setStroke(apparence.contour, 7).setOrigin(0.5).setScrollFactor(0).setDepth(25).setAlpha(0);
  }

  // Un point du jeu tombe-t-il sur un bouton affiché ? Le joystick ne s'ouvre pas dessus.
  surUnBouton(x: number, y: number): boolean {
    return Object.values(this.boutons).some(({ conteneur: c }) =>
      c.visible && Math.abs(x - c.x) <= c.displayWidth / 2 && Math.abs(y - c.y) <= c.displayHeight / 2);
  }

  // Le son (gardé par le portail) et le plein écran (absent si l'appareil ne sait pas faire, comme sur iPhone).
  private creerBoutonsRonds(): void {
    const scene = this.scene;
    const pleinEcran = scene.sys.game.device.fullscreen.available;
    const son = this.ctx.son;
    const boutonSon = creerBoutonRond(scene, pleinEcran ? DROITE - 44 : DROITE, 52, (g) => dessinerHautParleur(g, son.coupe()), () => {
      son.basculer();
      dessinerHautParleur(boutonSon.conteneur.getData("icone") as Phaser.GameObjects.Graphics, son.coupe());
    });
    boutonSon.conteneur.setScrollFactor(0).setDepth(11);
    if (!pleinEcran) return;
    creerBoutonRond(scene, DROITE + 44, 52, dessinerPleinEcran, () => {
      if (scene.scale.isFullscreen) scene.scale.stopFullscreen();
      else scene.scale.startFullscreen();
    }).conteneur.setScrollFactor(0).setDepth(11);
  }

  // À chaque image. Un texte de Phaser se redessine à chaque réglage : on ne touche qu'à ce qui a changé.
  afficher(p: Partie, occupe: boolean, temps: number): void {
    const { t } = this.ctx.textes;
    const eq = this.eq;
    const rempli = remplissageSac(p, eq);
    const max = capacite(p, eq);
    const plein = rempli >= max;
    const argent = this.ctx.textes.nombre(Math.floor(pieces(p, eq)));
    if (argent !== this.hud.pieces!.text) this.hud.pieces!.setFontSize(argent.length > 7 ? 26 : TAILLES.pieces).setText(argent);
    if (`${rempli}/${max}` !== this.sacAffiche) this.dessinerSac(rempli, max, plein);
    this.hud.profondeur!.setText(t("affichage.profondeur", { n: Math.max(0, p.y + 1) }));
    this.hud.record!.setText(t("affichage.record", { n: Math.max(0, p.record + 1) }));
    const couche = coucheDe(eq, Math.max(0, p.y)).couche;
    if (couche !== this.coucheAffichee) this.dessinerPastille(couche);
    const filon = filonDuJour(p, eq, aujourdhui());
    this.iconeFilon.setVisible(filon !== undefined);
    if (filon !== undefined && this.iconeFilon.texture.key !== `minerai-${filon}`) {
      this.iconeFilon.setTexture(`minerai-${filon}`);
      this.hud.filon!.setText(t("quotidien.filonCourt", { ressource: t(`ressources.${filon}`), n: eq.creusage.quotidien.multiplicateurFilon }));
    }

    const pubs = this.ctx.portail.pubsDisponibles();
    const b = this.boutons;
    const fond = p.lieu === "fond" && !occupe;
    const surface = p.lieu === "surface" && !occupe;
    b.remonter.conteneur.setVisible(fond && p.y >= 0).setScale(plein ? 1 + 0.05 * Math.sin(temps / 120) : 1);
    b.dynamite.conteneur.setVisible(fond).setAlpha(p.charges > 0 ? 1 : 0.6);
    b.dynamite.etiquette.setText(`${t("boutons.dynamite")}\n${t("affichage.charges", { n: p.charges, max: chargesMax(p, eq) })}`);
    const dalle = devantDalle(p, eq) ? prixDalle(p, eq) : undefined;
    b.dalle.conteneur.setVisible(fond && dalle !== undefined);
    b.dalle.etiquette.setText(`${t("boutons.briserDalle")}\n${t("affichage.prix", { n: Math.floor(dalle ?? 0) })}`);
    b.pubDynamites.conteneur.setVisible(fond && pubs && p.charges === 0);
    b.vendre.conteneur.setVisible(surface);
    b.vendre.activer(rempli > 0);
    b.pubVente.conteneur.setVisible(surface && pubs && rempli > 0 && peutDoublerVente(p));
    b.boutique.conteneur.setVisible(surface);
    b.redescendre.conteneur.setVisible(surface);
    b.coffre.conteneur.setVisible(surface && coffreDisponible(p, aujourdhui()));
    b.langue.conteneur.setVisible(surface || (fond && p.y < 0));
  }

  private dessinerSac(rempli: number, max: number, plein: boolean): void {
    this.sacAffiche = `${rempli}/${max}`;
    this.hud.sac!.setText(this.ctx.textes.t("affichage.sac", { n: rempli, max })).setColor(plein ? B.rouge : B.texte);
    const g = this.barreSac.clear();
    const l = LARGEUR_HUD - 44;
    g.fillStyle(couleur(B.ombreTexte)).fillRoundedRect(22, 138, l, 16, 8);
    const part = max > 0 ? Math.min(1, rempli / max) : 0;
    if (part > 0) g.fillStyle(couleur(plein ? B.rouge : B.vert)).fillRoundedRect(22, 138, Math.max(16, l * part), 16, 8);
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

  nomCouche(index: number): string {
    const couches = this.eq.creusage.couches;
    return this.ctx.textes.t(`couches.${couches[Math.min(index, couches.length - 1)]!.zone}`);
  }

  dire(texte: string): void {
    this.scene.tweens.killTweensOf(this.message);
    this.message.setText(texte).setAlpha(1);
    this.scene.tweens.add({ targets: this.message, alpha: 0, delay: apparence.dureeMessage * 1000, duration: 400 });
  }

  cacherMessage(): void {
    this.scene.tweens.killTweensOf(this.message);
    this.message.setAlpha(0);
  }

  rebond(objet: Phaser.GameObjects.Image): void {
    this.scene.tweens.killTweensOf(objet);
    objet.setScale(1);
    this.scene.tweens.add({ targets: objet, scale: 1.3, duration: 90, yoyo: true });
  }
}

// Le jour du coffre et du filon : le nombre de jours depuis 1970 (le cœur ne lit pas la date).
export const aujourdhui = (): number => Math.floor(Date.now() / 86400000);
