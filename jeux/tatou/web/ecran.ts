// L'écran du jeu, façon jeu mobile : une barre de pastilles en haut (pièces, sac, profondeur et couche, filon, son,
// plein écran), les boutons d'action en bas à droite (le pouce droit), le bas gauche libre pour le joystick.
import Phaser from "phaser";
import type { Bouton } from "../../../commun/web/bouton.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import {
  capacite, chargesMax, coffreDisponible, coucheDe, devantDalle, filonDuJour, peutRedescendre, peutRenaitre, pieces, prixDalle, remplissageSac,
} from "../coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur, creerBoutonRond, creerPlanche, dessinerHautParleur, dessinerPastille, dessinerPleinEcran, texteBois } from "./bois.ts";

const B = apparence.bois;
const U = apparence.interface;
const C = U.boutons;
const L = reglages.largeur;
const H = reglages.hauteur;
const Y = U.barreHaut; // le milieu de la barre du haut
export const ICONE_PIECES = { x: 48, y: Y };
export const ICONE_SAC = { x: 268, y: Y };
// Les boutons d'action : une colonne en bas à droite, et une seconde à sa gauche (surface).
const COL = L - 130;
const RANG = [H - 66, H - 172, H - 278, H - 384];
export const PLACE_COFFRE = { x: L - 100 - 3 * 182, y: H - 150 };
export const PLACE_DYNAMITE = { x: COL, y: H - 66 }; // la dynamite d'un coffre enterré vole jusque-là (revenir.ts)
export const PLACE_VENDRE = { x: L - 100 - 2 * 182, y: H - 58 }; // le « × 2 » d'un coffre s'y pose (revenir.ts)

export type NomBouton = "remonter" | "dynamite" | "dalle" | "vendre" | "boutique" | "redescendre" | "coffre" | "renaissance" | "langue";
export type Actions = Record<NomBouton, () => void>;

export class Ecran {
  readonly iconePieces: Phaser.GameObjects.Image;
  readonly iconeSac: Phaser.GameObjects.Image;
  piecesAffichees: number | undefined; // le compteur qui roule après une vente (effets.ts) ; sinon les vraies pièces
  private scene: Phaser.Scene;
  private ctx: Contexte;
  private eq: EquilibrageTatou;
  private hud: Record<string, Phaser.GameObjects.Text> = {};
  private iconeFilon: Phaser.GameObjects.Image;
  private barreSac: Phaser.GameObjects.Graphics;
  private pastilleCouche: Phaser.GameObjects.Graphics;
  private boutons = {} as Record<NomBouton, Bouton>;
  private message: Phaser.GameObjects.Text;
  private fondMessage: Phaser.GameObjects.Graphics; // une plaque de bois sous le message : lisible sur le ciel comme dans la terre
  private sacAffiche = "";
  private coucheAffichee = -1;

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageTatou, actions: Actions, clic: () => void) {
    this.scene = scene;
    this.ctx = ctx;
    this.eq = eq;
    const { t } = ctx.textes;
    const fixe = <O extends Phaser.GameObjects.Components.ScrollFactor & Phaser.GameObjects.Components.Depth>(objet: O): O => {
      objet.setScrollFactor(0).setDepth(11);
      return objet;
    };
    // La barre du haut : quatre pastilles.
    const fond = fixe(scene.add.graphics()).setDepth(10);
    dessinerPastille(fond, 14, Y - 30, 200, 60);
    dessinerPastille(fond, 230, Y - 30, 210, 60);
    dessinerPastille(fond, 456, Y - 30, 270, 60);
    this.iconePieces = fixe(scene.add.image(ICONE_PIECES.x, ICONE_PIECES.y, "icone-piece").setScale(1.1));
    this.hud.pieces = fixe(texteBois(scene, 78, Y, "", 32, B.or).setOrigin(0, 0.5));
    this.iconeSac = fixe(scene.add.image(ICONE_SAC.x, ICONE_SAC.y - 4, "icone-sac").setScale(1.1));
    this.hud.sac = fixe(texteBois(scene, 298, Y - 8, "", 26).setOrigin(0, 0.5));
    this.barreSac = fixe(scene.add.graphics());
    this.pastilleCouche = fixe(scene.add.graphics());
    this.hud.profondeur = fixe(texteBois(scene, 476, Y - 1, "", 30).setOrigin(0, 0.5));
    this.hud.couche = fixe(texteBois(scene, 652, Y - 1, "", 20).setOrigin(0.5));
    this.hud.record = fixe(texteBois(scene, 476, Y + 42, "", 18, B.texteDoux).setOrigin(0, 0.5));
    this.iconeFilon = fixe(scene.add.image(760, Y, "minerai-galet").setScale(0.8));
    this.hud.filon = fixe(texteBois(scene, 790, Y, "", 20, B.or).setOrigin(0, 0.5));

    // Les images des planches posées sur les boutons qui en ont une (dynamite, coffre, vente).
    const images: Partial<Record<NomBouton, string>> = { dynamite: "achat-dynamite", coffre: "icone-coffre", vendre: "icone-piece" };
    const bouton = (nom: NomBouton, x: number, y: number, texte: string, teinte: string, l = 220, h = 88, icone?: string): void => {
      this.boutons[nom] = creerPlanche(scene, { x, y, largeur: l, hauteur: h, texte, teinte, icone, image: images[nom], taille: 26, rappel: () => { clic(); actions[nom](); } });
      fixe(this.boutons[nom].conteneur);
    };
    const [a, b, c] = RANG as [number, number, number, number]; // les boutons de pub : pubs.ts
    // Au fond.
    bouton("dynamite", COL, a, "", C.orange, 220, 96);
    bouton("remonter", COL, b, t("boutons.remonter"), C.bleu);
    bouton("dalle", COL, c, "", C.or);
    // À la surface : une rangée en bas, de droite à gauche (le ciel et le marchand restent dégagés).
    const bas = H - 58;
    const ligne = (i: number): number => L - 100 - i * 182;
    bouton("redescendre", ligne(0), bas, t("boutons.redescendre"), C.vert, 170, 82);
    bouton("boutique", ligne(1), bas, t("boutons.boutique"), C.violet, 170, 82);
    bouton("vendre", ligne(2), bas, t("boutons.vendre"), C.or, 170, 82);
    bouton("coffre", PLACE_COFFRE.x, PLACE_COFFRE.y, t("boutons.ouvrirCoffre"), C.or, 170, 82);
    bouton("renaissance", ligne(0), bas - 92, t("renaissance.bouton"), C.rose, 170, 82); // au-dessus de « Redescendre »
    bouton("langue", L - 250, Y, t("boutons.langueCourt"), C.sombre, 84, 52);
    this.creerBoutonsRonds();

    this.fondMessage = scene.add.graphics({ x: L / 2, y: 210 }).setScrollFactor(0).setDepth(24).setAlpha(0);
    this.message = scene.add.text(L / 2, 210, "", { ...this.styleMessage(), align: "center", wordWrap: { width: 820 } })
      .setStroke(apparence.contour, 8).setOrigin(0.5).setScrollFactor(0).setDepth(25).setAlpha(0);
  }

  private styleMessage(): Phaser.Types.GameObjects.Text.TextStyle {
    return { fontFamily: apparence.police, fontSize: `${apparence.tailles.message}px`, color: B.texte, fontStyle: "700" };
  }

  // Un point de l'écran tombe-t-il sur un bouton affiché, ou sur la barre du haut ? Le joystick ne s'ouvre pas dessus.
  surUnBouton(x: number, y: number): boolean {
    if (y < Y + 36) return true;
    return Object.values(this.boutons).some(({ conteneur: c }) =>
      c.visible && Math.abs(x - c.x) <= c.displayWidth / 2 && Math.abs(y - c.y) <= c.displayHeight / 2);
  }

  // Le son (gardé par le portail) et le plein écran (absent si l'appareil ne sait pas faire, comme sur iPhone,
  // ou si le portail a déjà le sien, comme CrazyGames).
  private creerBoutonsRonds(): void {
    const scene = this.scene;
    const pleinEcran = scene.sys.game.device.fullscreen.available && this.ctx.pleinEcran;
    const son = this.ctx.son;
    const boutonSon = creerBoutonRond(scene, pleinEcran ? L - 118 : L - 44, Y, (g) => dessinerHautParleur(g, son.coupe()), () => {
      son.basculer();
      dessinerHautParleur(boutonSon.conteneur.getData("icone") as Phaser.GameObjects.Graphics, son.coupe());
    });
    boutonSon.conteneur.setScrollFactor(0).setDepth(11);
    this.boutons.langue.conteneur.setX(pleinEcran ? L - 230 : L - 156);
    if (!pleinEcran) return;
    creerBoutonRond(scene, L - 44, Y, dessinerPleinEcran, () => {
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
    const argent = this.ctx.textes.nombre(Math.floor(this.piecesAffichees ?? pieces(p, eq)));
    if (argent !== this.hud.pieces!.text) this.hud.pieces!.setFontSize(argent.length > 7 ? 24 : 32).setText(argent);
    if (`${rempli}/${max}` !== this.sacAffiche) this.dessinerSac(rempli, max, plein);
    this.iconeSac.setAngle(plein ? 8 * Math.sin(temps / 90) : 0);
    this.ecrire("profondeur", t("affichage.metres", { n: Math.max(0, p.y + 1) }));
    this.ecrire("record", t("affichage.record", { n: Math.max(0, p.record + 1) }));
    const couche = coucheDe(eq, Math.max(0, p.y)).couche;
    if (couche !== this.coucheAffichee) this.dessinerCouche(couche);
    const filon = filonDuJour(p, eq, aujourdhui());
    this.iconeFilon.setVisible(filon !== undefined);
    if (filon !== undefined && this.iconeFilon.texture.key !== `minerai-${filon}`) {
      this.iconeFilon.setTexture(`minerai-${filon}`);
      this.hud.filon!.setText(t("quotidien.filonCourt", { ressource: t(`ressources.${filon}`), n: eq.creusage.quotidien.multiplicateurFilon }));
    }
    this.hud.filon!.setVisible(filon !== undefined);

    const b = this.boutons;
    const fond = p.lieu === "fond" && !occupe;
    const surface = p.lieu === "surface" && !occupe;
    // En haut du puits, « Remonter » mène chez le marchand : seulement avec quelque chose à vendre.
    // Tatou dans les dernières colonnes passe sous la colonne de boutons : ils deviennent transparents pour le laisser voir.
    const voile = p.x >= eq.creusage.largeurPuits - apparence.colonnesSousBoutons ? apparence.voileBoutons : 1;
    b.remonter.conteneur.setVisible(fond && (p.y >= 0 || rempli > 0)).setScale(plein ? 1 + 0.06 * Math.sin(temps / 110) : 1).setAlpha(voile);
    b.dynamite.conteneur.setVisible(fond).setAlpha((p.charges > 0 ? 1 : 0.55) * voile);
    const charges = `${t("boutons.dynamite")}\n${t("affichage.charges", { n: p.charges, max: chargesMax(p, eq) })}`;
    if (b.dynamite.etiquette.text !== charges) b.dynamite.etiquette.setText(charges);
    const dalle = devantDalle(p, eq) ? prixDalle(p, eq) : undefined;
    b.dalle.conteneur.setVisible(fond && dalle !== undefined).setScale(dalle !== undefined ? 1 + 0.04 * Math.sin(temps / 150) : 1).setAlpha(voile);
    const texteDalle = `${t("boutons.briserDalle")}\n${t("affichage.prix", { n: Math.floor(dalle ?? 0) })}`;
    if (b.dalle.etiquette.text !== texteDalle) b.dalle.etiquette.setText(texteDalle);
    b.vendre.conteneur.setVisible(surface).setScale(surface && rempli > 0 ? 1 + 0.05 * Math.sin(temps / 130) : 1);
    b.vendre.activer(rempli > 0);
    b.boutique.conteneur.setVisible(surface);
    b.redescendre.conteneur.setVisible(surface && peutRedescendre(p));
    b.coffre.conteneur.setVisible(surface && coffreDisponible(p, aujourdhui()));
    // La renaissance : au fond du monde (le bouton bat), puis toujours, pour dépenser ses gemmes.
    const renaitre = peutRenaitre(p, eq);
    b.renaissance.conteneur.setVisible(surface && (renaitre || p.renaissance.nombre > 0))
      .setScale(surface && renaitre ? 1 + 0.05 * Math.sin(temps / 140) : 1);
    b.langue.conteneur.setVisible(surface || (fond && p.y < 0));
  }

  private ecrire(cle: string, texte: string): void {
    if (this.hud[cle]!.text !== texte) this.hud[cle]!.setText(texte);
  }

  // Le sac : « 5/8 » et une jauge sous le nombre (rouge quand il est plein).
  private dessinerSac(rempli: number, max: number, plein: boolean): void {
    this.sacAffiche = `${rempli}/${max}`;
    this.hud.sac!.setText(this.ctx.textes.t("affichage.sac", { n: rempli, max })).setColor(plein ? B.rouge : B.texte);
    const g = this.barreSac.clear();
    const x = 298;
    const l = 126;
    g.fillStyle(0x000000, 0.55).fillRoundedRect(x, Y + 12, l, 12, 6);
    const part = max > 0 ? Math.min(1, rempli / max) : 0;
    if (part > 0) g.fillStyle(couleur(plein ? B.rouge : B.vert)).fillRoundedRect(x, Y + 12, Math.max(12, l * part), 12, 6);
    g.lineStyle(2.5, couleur(apparence.contour)).strokeRoundedRect(x, Y + 12, l, 12, 6);
  }

  // Le nom de la couche, sur une petite pastille de sa couleur, au bout de la profondeur.
  private dessinerCouche(couche: number): void {
    this.coucheAffichee = couche;
    const teintes = apparence.couches[Math.min(couche, apparence.couches.length - 1)]!;
    this.pastilleCouche.clear().fillStyle(couleur(teintes.moyen)).fillRoundedRect(590, Y - 18, 124, 36, 18)
      .lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(590, Y - 18, 124, 36, 18);
    this.hud.couche!.setText(this.nomCouche(couche));
  }

  nomCouche(index: number): string {
    const couches = this.eq.creusage.couches;
    return this.ctx.textes.t(`couches.${couches[Math.min(index, couches.length - 1)]!.zone}`);
  }

  dire(texte: string): void {
    const cibles = [this.message, this.fondMessage];
    this.scene.tweens.killTweensOf(cibles);
    this.message.setText(texte).setAlpha(1).setScale(1);
    const l = this.message.width + 48;
    const h = this.message.height + 22;
    this.fondMessage.clear();
    dessinerPastille(this.fondMessage, -l / 2, -h / 2 - 2, l, h);
    this.fondMessage.setAlpha(1);
    for (const c of cibles) c.setScale(0.6);
    this.scene.tweens.add({ targets: cibles, scale: 1, duration: 260, ease: "Back.Out" });
    this.scene.tweens.add({ targets: cibles, alpha: 0, delay: apparence.dureeMessage * 1000, duration: 400 });
  }

  // Un message est à l'écran (la bulle du tutoriel, au même endroit, attend qu'il s'efface).
  messageVisible(): boolean {
    return this.message.alpha > 0.05;
  }

  cacherMessage(): void {
    this.scene.tweens.killTweensOf([this.message, this.fondMessage]);
    this.message.setAlpha(0);
    this.fondMessage.setAlpha(0);
  }

  rebond(objet: Phaser.GameObjects.Image): void {
    this.scene.tweens.killTweensOf(objet);
    objet.setScale(1.1);
    this.scene.tweens.add({ targets: objet, scale: 1.45, duration: 90, yoyo: true });
  }
}

// Le jour du coffre et du filon : le nombre de jours depuis 1970 (le cœur ne lit pas la date).
export const aujourdhui = (): number => Math.floor(Date.now() / 86400000);
