// Les cartes de l'album, dans la fenêtre « album » (fenetres.ts) : une carte par plante et par hybride, jardin après
// jardin ; silhouette tant qu'elle n'a jamais été récoltée, « ? + ? » pour une recette d'hybride inconnue, et les
// pastilles des mutations déjà obtenues. Les règles : albumDe du cœur.
import Phaser from "phaser";
import type { Fenetre } from "../../../commun/web/fenetre.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { albumDe } from "../coeur/index.ts";
import type { CarteZou, EquilibrageZou, Partie } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur, couleurPlante } from "./dessin.ts";
import { aImage } from "./images.ts";

const A = apparence.album;
const L = reglages.largeur;
const H = reglages.hauteur;
const HAUT = (H - 690) / 2; // la fenêtre commune mesure 690 de haut
const SILHOUETTE = 0x5a4a3a;
const PASTILLES = ["mouillee", "electrique", "doree", "arcEnCiel", "geante"];

export class CartesAlbum {
  private scene: Phaser.Scene;
  private ctx: Contexte;
  private eq: EquilibrageZou;
  private cartes: Phaser.GameObjects.Container;
  private cle = "";

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageZou, fenetre: Fenetre) {
    this.scene = scene;
    this.ctx = ctx;
    this.eq = eq;
    this.cartes = scene.add.container(0, 0);
    fenetre.conteneur.add(this.cartes);
    fenetre.lignes([]);
  }

  // Refait les cartes si l'album a changé ; écrit « trouvées / total » sous le titre.
  remplir(fenetre: Fenetre, partie: Partie): void {
    const album = albumDe(partie, this.eq);
    fenetre.sousTitre(`${album.trouvees} / ${album.total}`);
    const cle = JSON.stringify(album.cartes);
    if (cle === this.cle) return;
    this.cle = cle;
    this.cartes.removeAll(true);
    const gauche = L / 2 - ((A.colonnes - 1) * A.pas) / 2;
    album.cartes.forEach((c, i) => {
      const x = gauche + (i % A.colonnes) * A.pas;
      const y = HAUT + A.haut + Math.floor(i / A.colonnes) * A.pasLigne + A.carte / 2;
      this.cartes.add(this.carte(c, x, y));
    });
  }

  private carte(c: CarteZou, x: number, y: number): Phaser.GameObjects.Container {
    const { t } = this.ctx.textes;
    const d = A.carte / 2;
    const sol = (apparence.sols as Record<string, string>)[c.jardin] ?? "#8a5a35";
    const g = this.scene.add.graphics()
      .fillStyle(c.decouverte ? 0xffffff : 0xe2d6bf).fillRoundedRect(-d, -d, A.carte, A.carte, 16)
      .lineStyle(5, couleur(sol)).strokeRoundedRect(-d, -d, A.carte, A.carte, 16);
    // La plante en image (planches 3 à 5) : en couleur une fois récoltée, en ombre avant ; un rond si l'image manque.
    const cle = `plante-${c.id}-2`;
    const image = aImage(this.scene, cle) ? this.scene.add.image(0, -30, cle) : undefined;
    if (c.hybride) g.fillStyle(couleur("#fff2b0")).fillCircle(0, -30, 34).lineStyle(3, couleur("#ffd23f")).strokeCircle(0, -30, 34);
    if (image) {
      image.setScale(A.image / Math.max(image.width, image.height));
      if (!c.decouverte) image.setTintFill(SILHOUETTE).setAlpha(0.45);
    } else {
      g.fillStyle(c.decouverte ? couleurPlante(c.id) : SILHOUETTE).fillCircle(0, -32, 26);
    }
    PASTILLES.forEach((m, i) => {
      const halo = (apparence.mutations as Record<string, { halo?: string }>)[m]?.halo ?? "#c8b89c";
      g.fillStyle(c.pastilles.includes(m) ? couleur(halo) : 0xcfc3ad).fillCircle(-40 + i * 20, d - 16, 7);
    });
    const style = (taille: number, teinte: string): Phaser.Types.GameObjects.Text.TextStyle => ({
      fontFamily: reglages.police, fontSize: `${taille}px`, color: teinte, fontStyle: "bold", align: "center", wordWrap: { width: A.carte - 10 },
    });
    const nom = this.scene.add.text(0, 10, c.decouverte ? t(`plantes.${c.id}.nom`) : t("album.inconnu"), style(17, "#3b2a1a")).setOrigin(0.5);
    const detail = this.scene.add.text(0, 36, this.detail(c), style(14, "#7a6450")).setOrigin(0.5);
    return this.scene.add.container(x, y, image ? [g, image, nom, detail] : [g, nom, detail]);
  }

  // Hybride : sa recette (« ? + ? » tant qu'elle est inconnue) ; plante trouvée : combien de récoltes.
  private detail(c: CarteZou): string {
    const { t } = this.ctx.textes;
    if (c.hybride && !c.decouverte) {
      const [a, b] = c.recette;
      return a && b ? `${t(`plantes.${a}.nom`)} + ${t(`plantes.${b}.nom`)}` : t("album.recetteInconnue");
    }
    if (!c.decouverte) return "";
    const bonus = Math.round((c.bonus - 1) * 100);
    return bonus > 0 ? t("album.bonus", { n: bonus }) : t("album.recoltes", { n: c.trouves });
  }
}
