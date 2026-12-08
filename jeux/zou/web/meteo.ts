// La météo à l'écran : le bandeau qui l'annonce (10 s avant) puis la dit, la pluie qui tombe, le ciel qui
// s'assombrit pendant l'orage et l'éclair qui frappe la plante choisie par le cœur, l'arc-en-ciel.
// Purement visuel : le temps et les éclairs viennent du cœur (meteoActuelle, prochaineMeteo, événements).
import Phaser from "phaser";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import type { MeteoActuelle, ProchaineMeteo } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur, flottant } from "./dessin.ts";

const M = apparence.meteo;
const L = reglages.largeur;
const H = reglages.hauteur;
const PROFONDEUR = 26; // au-dessus des plantes et de Zou, sous les boutons (30)
const ARC = [0xff4d4d, 0xffa53b, 0xffe14d, 0x5fd35f, 0x4da6ff, 0x9b6bff];

export class MeteoEcran {
  private scene: Phaser.Scene;
  private ctx: Contexte;
  private bandeau: Phaser.GameObjects.Container;
  sousMessage = false; // un message du jeu s'affiche au même endroit : le bandeau s'efface le temps de le lire
  private texte: Phaser.GameObjects.Text;
  private icone: Phaser.GameObjects.Image;
  private voile: Phaser.GameObjects.Rectangle;
  private arc: Phaser.GameObjects.Graphics;
  private gouttes: Phaser.GameObjects.Rectangle[] = [];
  private temps = "";

  constructor(scene: Phaser.Scene, ctx: Contexte) {
    this.scene = scene;
    this.ctx = ctx;
    const B = M.bandeau;
    // Une carte comme les bulles et les boutons : bleu ciel clair, liseré blanc, contour brun, texte brun.
    const r = B.hauteur / 2;
    const fond = scene.add.graphics()
      .fillStyle(0x000000, 0.25).fillRoundedRect(-B.largeur / 2, -B.hauteur / 2 + 4, B.largeur, B.hauteur, r)
      .fillStyle(couleur(B.couleur)).fillRoundedRect(-B.largeur / 2, -B.hauteur / 2, B.largeur, B.hauteur, r)
      .lineStyle(2, 0xffffff, 0.8).strokeRoundedRect(-B.largeur / 2 + 4, -B.hauteur / 2 + 4, B.largeur - 8, B.hauteur - 8, r - 4)
      .lineStyle(4, couleur(apparence.contour)).strokeRoundedRect(-B.largeur / 2, -B.hauteur / 2, B.largeur, B.hauteur, r);
    this.texte = scene.add.text(14, 0, "", { fontFamily: reglages.police, fontSize: "24px", color: apparence.boutons.texte, fontStyle: "bold" }).setOrigin(0.5);
    this.icone = scene.add.image(-B.largeur / 2 + 30, 0, "__DEFAULT").setVisible(false);
    this.bandeau = scene.add.container(B.x, B.y, [fond, this.texte, this.icone]).setScrollFactor(0).setDepth(PROFONDEUR + 1).setVisible(false);
    this.voile = scene.add.rectangle(L / 2, H / 2, L, H, 0x1a2440, 0).setScrollFactor(0).setDepth(PROFONDEUR - 1);
    this.arc = scene.add.graphics().setScrollFactor(0).setDepth(2).setAlpha(0);
    ARC.forEach((c, i) => this.arc.lineStyle(14, c, 0.55).beginPath().arc(M.arc.x, M.arc.y, M.arc.rayon - i * 14, Math.PI, 0).strokePath());
    for (let i = 0; i < M.gouttes; i++) {
      const goutte = scene.add.rectangle(0, 0, 3, 22, 0xcfe8ff, 0.75).setAngle(12).setScrollFactor(0).setDepth(PROFONDEUR).setVisible(false);
      this.gouttes.push(goutte);
    }
  }

  // Appelé à chaque rafraîchissement : le bandeau, et les effets du temps en cours.
  afficher(actuelle: MeteoActuelle, prochaine: ProchaineMeteo | undefined): void {
    const { t } = this.ctx.textes;
    let texte = "";
    if (prochaine !== undefined) texte = t(`meteo.${prochaine.temps}.annonce`, { n: Math.max(1, Math.ceil(prochaine.dans)) });
    else if (actuelle.temps !== "") texte = t(`meteo.${actuelle.temps}.encours`);
    this.bandeau.setVisible(texte !== "" && !this.sousMessage);
    if (this.texte.text !== texte) this.texte.setText(texte);
    this.montrerIcone(prochaine?.temps ?? actuelle.temps);
    if (actuelle.temps !== this.temps) this.changer(actuelle.temps);
  }

  // L'icône du temps (planche 6) au bout du bandeau, si son image est chargée.
  private montrerIcone(temps: string): void {
    const cle = `meteo-${temps}`;
    const visible = temps !== "" && this.scene.textures.exists(cle);
    this.icone.setVisible(visible);
    if (visible && this.icone.texture.key !== cle) {
      this.icone.setTexture(cle).setScale(apparence.images.meteoIcone / Math.max(this.icone.width, this.icone.height));
    }
  }

  private changer(temps: string): void {
    this.temps = temps;
    const pluie = temps === "pluie" || temps === "orage";
    const voile = temps === "orage" ? M.voileOrage : temps === "pluie" ? M.voilePluie : 0;
    this.scene.tweens.add({ targets: this.voile, fillAlpha: voile, duration: 900 });
    this.scene.tweens.add({ targets: this.arc, alpha: temps === "arcEnCiel" ? 1 : 0, duration: 1200 });
    for (const goutte of this.gouttes) {
      this.scene.tweens.killTweensOf(goutte);
      goutte.setVisible(pluie);
      if (pluie) this.fairePleuvoir(goutte, Phaser.Math.Between(0, 900));
    }
  }

  private fairePleuvoir(goutte: Phaser.GameObjects.Rectangle, delai: number): void {
    const x = Phaser.Math.Between(-40, L);
    goutte.setPosition(x, -30);
    this.scene.tweens.add({
      targets: goutte, x: x - 120, y: H + 30, duration: Phaser.Math.Between(650, 900), delay: delai,
      onComplete: () => { if (goutte.visible) this.fairePleuvoir(goutte, 0); },
    });
  }

  // L'éclair frappe une plante (coordonnées d'écran) : un trait en zigzag, l'écran qui flashe, « ZZZAP ! ».
  eclair(x: number, y: number): void {
    const g = this.scene.add.graphics().setScrollFactor(0).setDepth(PROFONDEUR + 2);
    const points = [new Phaser.Math.Vector2(x + 40, 0)];
    for (let i = 1; i < 6; i++) points.push(new Phaser.Math.Vector2(x + (i % 2 === 0 ? 30 : -30) * (1 - i / 6), (y * i) / 6));
    points.push(new Phaser.Math.Vector2(x, y));
    g.lineStyle(14, couleur("#fff04a"), 0.5).strokePoints(points).lineStyle(6, 0xffffff).strokePoints(points);
    const flash = this.scene.add.rectangle(L / 2, H / 2, L, H, 0xffffff, 0.6).setScrollFactor(0).setDepth(PROFONDEUR + 2);
    this.scene.tweens.add({ targets: [g, flash], alpha: 0, duration: 420, onComplete: () => { g.destroy(); flash.destroy(); } });
    this.scene.cameras.main.shake(180, 0.006);
    flottant(this.scene, x, y - 70, this.ctx.textes.t("meteo.eclair"), "#fff04a");
  }
}
