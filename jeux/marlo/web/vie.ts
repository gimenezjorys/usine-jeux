// Ce qui donne envie de rester : le temps à l'écran (pluie, orage et ses éclairs, arc-en-ciel, nuit où l'eau
// s'assombrit et s'allume de lueurs), le bandeau d'annonce 10 s avant (prochaineAnnonce du cœur), les événements du
// cœur lus à chaque image (lireEvenements) et les premières fois expliquées en une bulle, une seule fois par partie
// (gardées par le portail, comme le tutoriel). Purement visuel : rien n'est décidé ici.
import Phaser from "phaser";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { conditionRemplie, lireEvenements, meteoActuelle, poissonsDeLEau, prochaineAnnonce } from "../coeur/index.ts";
import type { EquilibrageMarlo, Evenement, Partie } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { flottant } from "./dessin.ts";
import type { Sons } from "./sons.ts";

const L = reglages.largeur;
const H = reglages.hauteur;
const A = apparence;
const CLE_PREMIERES = "usine.marlo.premieres";
const CLE_CARNET = "usine.marlo.carnetNouveau";

export type Premiere = "nuit" | "pluie" | "orage" | "legendaire" | "aquariumPlein" | "eauSuivante";

export interface LiensVie {
  partie(): Partie;
  dire(texte: string): void;
  eauOuverte(): boolean; // faux : on regarde l'eau suivante, fermée
  carnetChange(): void; // le point rouge du carnet
}

export class Vie {
  private scene: Phaser.Scene;
  private ctx: Contexte;
  private eq: EquilibrageMarlo;
  private sons: Sons;
  private liens: LiensVie;
  private ciel: Phaser.GameObjects.Graphics;
  private eclair: Phaser.GameObjects.Graphics;
  private annonce: Phaser.GameObjects.Text;
  private cadreAnnonce: Phaser.GameObjects.Graphics; // M12 : le bandeau a un fond, comme les boutons
  private iconeTemps?: Phaser.GameObjects.Image; // M11 : dans le bandeau, plus sur l'aquarium
  private cleAnnonce = "";
  private bulle: Phaser.GameObjects.Container;
  private bulleTexte: Phaser.GameObjects.Text;
  private file: string[] = [];
  private vues: string[];
  private dernierEclair = 0;
  carnetNouveau: boolean;

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageMarlo, sons: Sons, liens: LiensVie) {
    this.scene = scene;
    this.ctx = ctx;
    this.eq = eq;
    this.sons = sons;
    this.liens = liens;
    this.vues = (ctx.portail.lire(CLE_PREMIERES) ?? "").split(",").filter((v) => v !== "");
    this.carnetNouveau = ctx.portail.lire(CLE_CARNET) === "1";
    this.ciel = scene.add.graphics().setDepth(5);
    this.eclair = scene.add.graphics().setDepth(6);
    this.annonce = scene.add.text(L / 2, A.annonce.y, "", { fontFamily: reglages.police, fontSize: "26px", color: "#ffffff", fontStyle: "bold", align: "center" })
      .setOrigin(0.5).setStroke("#2b1d12", 7).setDepth(30);
    this.cadreAnnonce = scene.add.graphics().setDepth(29);
    const B = A.premieres;
    const fond = scene.add.graphics()
      .fillStyle(0x000000, 0.25).fillRoundedRect(-B.largeur / 2 + 4, -B.hauteur / 2 + 6, B.largeur, B.hauteur, 20)
      .fillStyle(0xeefaff).fillRoundedRect(-B.largeur / 2, -B.hauteur / 2, B.largeur, B.hauteur, 20)
      .lineStyle(4, 0x1f4a6b).strokeRoundedRect(-B.largeur / 2, -B.hauteur / 2, B.largeur, B.hauteur, 20);
    this.bulleTexte = scene.add.text(0, 0, "", {
      fontFamily: reglages.police, fontSize: "25px", color: "#1f2f3b", fontStyle: "bold", align: "center", wordWrap: { width: B.largeur - 40 },
    }).setOrigin(0.5);
    // Pas de toucher sur la bulle : elle ne doit jamais voler le toucher d'un combat ; elle part seule.
    this.bulle = scene.add.container(L / 2, B.y, [fond, this.bulleTexte]).setDepth(46).setVisible(false);
  }

  // Pendant la carte d'une prise ou une fenêtre, la bulle s'écarte (hors de l'écran) : elle reprend sa place ensuite,
  // sans toucher à ses fondus en cours.
  cacherBulle(oui: boolean): void {
    this.bulle.y = oui ? A.premieres.horsEcranY : A.premieres.y;
  }

  // ---- Les événements du cœur, à chaque image ----

  lire(): void {
    for (const e of lireEvenements(this.liens.partie())) this.reagir(e);
  }

  private reagir(e: Evenement): void {
    const { t } = this.ctx.textes;
    if (e.type === "meteo" && e.temps !== "") {
      this.liens.dire(t("meteo.commence", { temps: t(`meteo.${e.temps}`) }));
      if (e.temps === "pluie" || e.temps === "orage") this.premiere(e.temps, t(`premieres.${e.temps}`));
    }
    if (e.type === "nuit") {
      this.liens.dire(t(e.nuit ? "journee.nuitTombe" : "journee.jourSeLeve"));
      if (e.nuit) this.premiere("nuit", t("premieres.nuit"));
    }
    if (e.type === "prise" && e.rarete === "legendaire") {
      flottant(this.scene, L / 2, 200, t("peche.legendaire"), "#ffcf33", 56);
      this.scene.cameras.main.shake(260, 0.006);
    }
    if (e.type === "nouveauPoisson" || e.type === "pastille") this.marquerCarnet(true);
    if (e.type === "defiFait") {
      flottant(this.scene, L / 2, 170, t("defis.reussi"), "#7dff8a", 40);
      this.sons.coffre();
    }
  }

  marquerCarnet(nouveau: boolean): void {
    if (this.carnetNouveau === nouveau) return;
    this.carnetNouveau = nouveau;
    this.ctx.portail.ecrire(CLE_CARNET, nouveau ? "1" : "");
    this.liens.carnetChange();
  }

  // ---- Le ciel, à chaque rafraîchissement ----

  maj(): void {
    const p = this.liens.partie();
    const m = meteoActuelle(p, this.eq);
    const g = this.ciel.clear();
    const maintenant = this.scene.time.now;
    if (m.nuit) this.dessinerNuit(g, maintenant);
    if (m.temps === "pluie" || m.temps === "orage") {
      this.dessinerPluie(g, maintenant, m.temps === "orage");
      this.sons.pluie();
      if (m.temps === "orage" && maintenant - this.dernierEclair > A.orage.ecartMs && Math.random() < A.orage.chance) this.foudre(maintenant);
    }
    if (m.temps === "arcEnCiel") {
      [0xff5a5a, 0xffa53b, 0xffe14d, 0x5fd35f, 0x4fa8ff, 0xa66bff].forEach((c, i) => g.lineStyle(10, c, 0.55).beginPath().arc(820, A.niveauEau, 300 - i * 10, Math.PI, 0).strokePath());
    }
    this.majAnnonce(p, m.temps);
    if (this.liens.eauOuverte() && this.legendairePossible(p, m)) this.premiere("legendaire", this.ctx.textes.t("premieres.legendaire"));
  }

  private dessinerNuit(g: Phaser.GameObjects.Graphics, maintenant: number): void {
    g.fillStyle(0x0a1240, 0.4).fillRect(0, 0, L, A.niveauEau);
    g.fillStyle(0x050a2a, 0.5).fillRect(0, A.niveauEau, L, H - A.niveauEau);
    g.fillStyle(0xfff6c0, 0.9).fillCircle(1060, 70, 26).fillStyle(0x0a1240, 0.9).fillCircle(1072, 62, 22); // la lune
    for (let i = 0; i < 14; i++) {
      const x = 380 + ((i * 131) % 820) + Math.sin(maintenant / 900 + i) * 14;
      const y = A.niveauEau + 40 + ((i * 71) % (H - A.niveauEau - 120));
      const lueur = 0.35 + 0.35 * Math.sin(maintenant / 400 + i * 1.7);
      g.fillStyle(0x7ff3ff, lueur * 0.4).fillCircle(x, y, 10).fillStyle(0xd8ffff, lueur).fillCircle(x, y, 4);
    }
  }

  private dessinerPluie(g: Phaser.GameObjects.Graphics, maintenant: number, orage: boolean): void {
    g.fillStyle(orage ? 0x2a3242 : 0x4a5a70, orage ? 0.38 : 0.25).fillRect(0, 0, L, H);
    g.lineStyle(3, 0xd8ecff, 0.6);
    const decal = (maintenant / 4) % 60;
    for (let i = 0; i < (orage ? 60 : 40); i++) {
      const x = (i * 97) % L;
      const y = ((i * 53) % H) + decal;
      g.lineBetween(x, y, x - (orage ? 14 : 8), y + 24);
    }
  }

  // Un éclair en zigzag, un flash et le grondement.
  private foudre(maintenant: number): void {
    this.dernierEclair = maintenant;
    const g = this.eclair.clear().lineStyle(6, 0xfffbe0, 1);
    let x = Phaser.Math.Between(450, 1150);
    let y = 0;
    g.beginPath().moveTo(x, y);
    while (y < A.niveauEau) {
      x += Phaser.Math.Between(-40, 40);
      y += Phaser.Math.Between(30, 60);
      g.lineTo(x, Math.min(y, A.niveauEau));
    }
    g.strokePath();
    this.scene.cameras.main.flash(90, 255, 255, 230);
    this.sons.eclair();
    this.scene.time.delayedCall(140, () => this.eclair.clear());
  }

  // Le bandeau : ce qui arrive dans 10 s, sinon le temps en cours, sinon le « Coup de chance » qui tourne.
  private majAnnonce(p: Partie, temps: string): void {
    const { t } = this.ctx.textes;
    const a = prochaineAnnonce(p, this.eq);
    let texte = "";
    if (a?.genre === "meteo") texte = t("meteo.annonce", { temps: t(`meteo.${a.temps}`), n: Math.ceil(a.dans) });
    else if (a) texte = t(a.genre === "nuit" ? "journee.nuitDans" : "journee.jourDans", { n: Math.ceil(a.dans) });
    else if (temps === "pluie" && p.pluieMagique > 0) texte = t("pubs.pluieMagiqueActive", { n: Math.ceil(p.pluieMagique) });
    else if (temps !== "") texte = t("meteo.commence", { temps: t(`meteo.${temps}`) });
    else if (p.chance > 0) texte = t("pubs.chanceActive", { n: Math.ceil(p.chance) });
    if (texte !== "" && this.annonce.text === "") {
      this.annonce.setScale(0.5);
      this.scene.tweens.add({ targets: this.annonce, scale: 1, duration: 240, ease: "Back.easeOut" });
    }
    this.annonce.setText(texte).setColor(a ? "#ffe14d" : "#ffffff");
    this.majCadreAnnonce(texte, temps);
  }

  // Le fond du bandeau et l'icône du temps en cours (pluie, orage, arc-en-ciel) à sa gauche. La nuit n'a pas
  // d'icône : la lune est déjà dans le ciel (M11 : il y en avait deux).
  private majCadreAnnonce(texte: string, temps: string): void {
    const cle = texte !== "" && ["pluie", "orage", "arcEnCiel"].includes(temps) && this.scene.textures.exists(`meteo-${temps}`) ? `meteo-${temps}` : "";
    const signature = `${texte}|${cle}`;
    if (signature === this.cleAnnonce) return;
    this.cleAnnonce = signature;
    this.cadreAnnonce.clear();
    this.iconeTemps?.setVisible(false);
    if (texte === "") return;
    const B = A.annonce;
    const icone = cle === "" ? 0 : B.icone + 8;
    const l = this.annonce.width + 36 + icone;
    const h = B.hauteur;
    const gauche = L / 2 - l / 2;
    this.annonce.setX(L / 2 + icone / 2);
    this.cadreAnnonce.fillStyle(0x000000, 0.25).fillRoundedRect(gauche + 3, B.y - h / 2 + 5, l, h, h / 2)
      .fillStyle(0x1d4f6e, 0.85).fillRoundedRect(gauche, B.y - h / 2, l, h, h / 2)
      .lineStyle(3, 0x2b1d12).strokeRoundedRect(gauche, B.y - h / 2, l, h, h / 2);
    if (cle === "") return;
    if (!this.iconeTemps) this.iconeTemps = this.scene.add.image(0, B.y, cle).setDepth(31);
    this.iconeTemps.setTexture(cle).setVisible(true).setPosition(gauche + 14 + B.icone / 2, B.y)
      .setScale(B.icone / Math.max(this.iconeTemps.width, this.iconeTemps.height));
  }

  private legendairePossible(p: Partie, m: { temps: string; nuit: boolean }): boolean {
    const c = { appat: p.appat, temps: m.temps, nuit: m.nuit, porteBonheur: 0, chance: false };
    return poissonsDeLEau(this.eq, p.eau).some((x) => x.rarete === "legendaire" && x.condition !== undefined && conditionRemplie(x.condition, c));
  }

  // ---- Les premières fois : une bulle chacune, à la suite ----

  premiere(nom: Premiere, texte: string): void {
    if (this.vues.includes(nom)) return;
    this.vues.push(nom);
    this.ctx.portail.ecrire(CLE_PREMIERES, this.vues.join(","));
    this.file.push(texte);
    if (!this.bulle.visible) this.bulleSuivante();
  }

  private bulleSuivante(): void {
    this.scene.tweens.killTweensOf(this.bulle);
    const texte = this.file.shift();
    if (texte === undefined) {
      this.bulle.setVisible(false);
      return;
    }
    this.bulleTexte.setText(texte);
    this.bulle.setVisible(true).setAlpha(1).setScale(0.7);
    this.scene.tweens.add({ targets: this.bulle, scale: 1, duration: 220, ease: "Back.easeOut" });
    this.scene.tweens.add({ targets: this.bulle, alpha: 0, delay: A.premieres.dureeMs, duration: 400, onComplete: () => this.bulleSuivante() });
  }

  // Pour les tests au doigt : la bulle à l'écran ("" : aucune).
  texteBulle(): string {
    return this.bulle.visible ? this.bulleTexte.text : "";
  }

  // La partie est effacée : les premières fois reviennent.
  effacer(): void {
    this.vues = [];
    this.ctx.portail.ecrire(CLE_PREMIERES, "");
    this.ctx.portail.ecrire(CLE_CARNET, "");
  }
}
