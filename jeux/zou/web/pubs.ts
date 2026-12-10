// Les pubs de Zou, en un seul endroit (fiche, « Les pubs sur les portails ») : par le SDK du portail, jamais ailleurs.
// Récompensées, toujours choisies (bouton vert, icône vidéo ▶) : « Pluie magique » et « Vente × 2 » dans une seule
// bulle de proposition au-dessus de l'étal (une à la fois, jamais deux de suite) ; « Réassort » dans la boutique ;
// « Hérisson × 2 » et « Coffre × 3 » dans leur fenêtre, chacune avec le vrai gain en pièces. Jamais sur un toucher de parcelle. De pause : un jardin qui
// s'ouvre, et après une vente (momentPubPause du cœur). itch.io : aucun bouton. Pub en échec : le bouton disparaît, une ligne
// discrète le dit, aucune récompense. Pendant la pub, le portail coupe le son et arrête l'horloge (lancer.ts).
import Phaser from "phaser";
import type { Bouton } from "../../../commun/web/bouton.ts";
import type { LigneFenetre } from "../../../commun/web/fenetre.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import {
  bonusCoffre, bonusHerisson, bonusVenteDouble, capacitePanier, doublerCoffre, doublerHerisson, doublerProchaineVente, peutDoublerCoffre, peutDoublerHerisson, peutDoublerVente,
  peutPluieMagique, peutReassort, pluieMagique, reassortir, remplissagePanier, momentPubPause, notePubVue,
} from "../coeur/index.ts";
import type { EquilibrageZou, Partie } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { creerBoutonZou } from "./boutons.ts";
import { couleur } from "./dessin.ts";

const P = apparence.pubs;
const L = reglages.largeur;

export type GenrePub = "pluie" | "vente" | "reassort" | "herisson" | "coffre";

// Ce que la scène prête aux pubs.
export interface LiensPubs {
  partie(): Partie;
  jour(): number;
  dire(texte: string): void;
  recompense(genre: GenrePub, ok: boolean): void; // après la pub (ok : récompense donnée) : son, sauvegarde, affichage
  bloque(): boolean; // une fenêtre ouverte, Zou en vol : aucune proposition au-dessus de l'étal
  explique(): boolean; // une bulle de première fois se lit (l'orage…) : pas de pub de pause qui la ferait manquer (Z4)
}

export class Pubs {
  private scene: Phaser.Scene;
  private ctx: Contexte;
  private eq: EquilibrageZou;
  private liens: LiensPubs;
  private bouton: Bouton;
  private ligne: Phaser.GameObjects.Text;
  private montree: "pluie" | "vente" | undefined;
  private finDerniere = -Infinity; // secondes : la fin de la dernière proposition
  private enCours = false;
  private echecs: Partial<Record<GenrePub, number>> = {}; // secondes : la dernière pub ratée de ce genre
  private proposees = 0; // combien de boutons de pub ont été montrés (les tests vérifient 0 sur itch.io)

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageZou, liens: LiensPubs) {
    this.scene = scene;
    this.ctx = ctx;
    this.eq = eq;
    this.liens = liens;
    const B = P.proposition;
    this.bouton = creerBoutonZou(scene, {
      x: B.x, y: B.y, largeur: B.largeur, hauteur: B.hauteur, couleur: couleur(P.couleur), texte: " ", taille: 22, icone: P.icones.pluie,
      rappel: () => { if (this.montree) void this.regarder(this.montree); },
    });
    this.bouton.conteneur.setScrollFactor(0).setDepth(30).setVisible(false);
    this.scene.tweens.add({ targets: this.bouton.conteneur, scale: 1.06, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.ligne = scene.add.text(L / 2, apparence.barre.y - 70, "", { fontFamily: reglages.police, fontSize: "20px", color: "#fffbe8" })
      .setStroke(apparence.contour, 4).setOrigin(0.5).setScrollFactor(0).setDepth(42).setAlpha(0);
    document.body.dataset.pubsProposees = "0";
  }

  private maintenant(): number {
    return this.scene.time.now / 1000;
  }

  private disponibles(): boolean {
    return this.ctx.portail.pubsDisponibles() && !this.enCours;
  }

  private compter(): void {
    this.proposees += 1;
    document.body.dataset.pubsProposees = String(this.proposees);
  }

  // Pour les tests au doigt : la proposition à l'écran ("" : aucune) et sa place.
  proposition(): { genre: string; place: number[] } {
    const c = this.bouton.conteneur;
    return { genre: this.montree ?? "", place: [Math.round(c.x), Math.round(c.y)] };
  }

  // ---- La proposition au-dessus de l'étal, à chaque rafraîchissement ----

  afficher(): void {
    this.choisir(this.disponibles() && !this.liens.bloque() ? this.candidat(this.liens.partie()) : undefined);
  }

  private candidat(p: Partie): "pluie" | "vente" | undefined {
    if (remplissagePanier(p) >= capacitePanier(p, this.eq) * P.venteDesQuePanier && peutDoublerVente(p)) return "vente";
    if (p.tempsJeu >= P.pluieApresSecondes && peutPluieMagique(p)) return "pluie";
    return undefined;
  }

  // Le texte de la bulle dit ce qu'on gagne, en vrai chiffre (le panier grossit : il se met à jour).
  private texteBulle(genre: "pluie" | "vente"): string {
    const { t, nombre } = this.ctx.textes;
    const pubs = this.eq.jardin.pubs;
    const texte = genre === "pluie"
      ? t("pubs.pluieMagique", { s: pubs.pluieMagique.dureeSecondes })
      : t("pubs.venteDouble", { n: pubs.venteDouble.multiplicateur, p: nombre(bonusVenteDouble(this.liens.partie(), this.eq, this.liens.jour())) });
    return `${t("pubs.video")} ${texte}`;
  }

  private choisir(genre: "pluie" | "vente" | undefined): void {
    if (genre !== undefined && genre === this.montree) {
      const texte = this.texteBulle(genre);
      if (this.bouton.etiquette.text !== texte) this.bouton.etiquette.setText(texte);
      return;
    }
    if (genre === this.montree) return;
    if (this.montree !== undefined) {
      this.bouton.conteneur.setVisible(false);
      this.montree = undefined;
      this.finDerniere = this.maintenant();
    }
    if (genre === undefined || this.maintenant() - this.finDerniere < P.ecartPropositionsSecondes) return;
    this.montree = genre;
    this.bouton.etiquette.setText(this.texteBulle(genre));
    const image = this.bouton.conteneur.getData("icone") as Phaser.GameObjects.Image | undefined;
    if (image && this.scene.textures.exists(P.icones[genre])) {
      const taille = image.displayHeight;
      image.setTexture(P.icones[genre]).setScale(taille / Math.max(image.height, image.width));
    }
    this.bouton.conteneur.setVisible(true);
    this.compter();
  }

  // ---- Les lignes de pub des fenêtres (undefined : rien à proposer) ----

  private ligneFenetre(genre: GenrePub, texte: string, permis: boolean): LigneFenetre | undefined {
    if (!this.disponibles() || !permis || this.maintenant() - (this.echecs[genre] ?? -Infinity) < P.ecartPropositionsSecondes) return undefined;
    this.compter();
    const { t } = this.ctx.textes;
    return { texte: t("pubs.regarder"), bouton: `${t("pubs.video")} ${texte}`, couleur: couleur(P.couleur), rappel: () => void this.regarder(genre) };
  }

  ligneReassort(): LigneFenetre | undefined {
    return this.ligneFenetre("reassort", this.ctx.textes.t("pubs.reassort"), peutReassort(this.liens.partie()));
  }

  ligneHerisson(): LigneFenetre | undefined {
    const { t, nombre } = this.ctx.textes;
    const r = this.eq.jardin.pubs.herissonDouble;
    const texte = t("pubs.herissonDouble", { n: r.multiplicateur, p: nombre(bonusHerisson(this.liens.partie(), this.eq)) });
    return this.ligneFenetre("herisson", texte, peutDoublerHerisson(this.liens.partie(), this.eq));
  }

  ligneCoffre(): LigneFenetre | undefined {
    const { t, nombre } = this.ctx.textes;
    const r = this.eq.jardin.pubs.coffreDouble;
    const texte = t("pubs.coffreDouble", { n: r.multiplicateur, p: nombre(bonusCoffre(this.liens.partie(), this.eq, this.liens.jour())) });
    return this.ligneFenetre("coffre", texte, peutDoublerCoffre(this.liens.partie(), this.liens.jour()));
  }

  // ---- Les pubs de pause ----

  // Un jardin vient de s'ouvrir : un moment calme (le portail espace de toute façon ses pubs).
  pauseJardin(): void {
    if (this.ctx.portail.pubsDisponibles() && !this.liens.explique()) this.pubPause();
  }

  // Après une vente : au plus toutes les 5 minutes, jamais dans les 3 premières.
  pauseVente(): void {
    const p = this.liens.partie();
    if (this.ctx.portail.pubsDisponibles() && !this.liens.explique() && momentPubPause(p, this.eq)) this.pubPause();
  }

  // L'attente repart seulement si la pub a vraiment été montrée (trop tôt, sans pub ou en erreur : on réessaiera).
  private pubPause(): void {
    void this.ctx.portail.pubPause().then((vue) => { if (vue) notePubVue(this.liens.partie()); });
  }

  // ---- Regarder une pub, puis la récompense (seulement si elle est allée au bout) ----

  async regarder(genre: GenrePub): Promise<void> {
    if (this.enCours) return;
    this.enCours = true;
    if (genre === this.montree) this.choisir(undefined); // le bouton disparaît, quoi qu'il arrive
    const vue = await this.ctx.portail.pubRecompensee();
    this.enCours = false;
    this.finDerniere = this.maintenant();
    if (!vue) {
      this.echecs[genre] = this.maintenant();
      this.direBloquee();
      this.liens.recompense(genre, false); // la fenêtre se referme ou se refait, sans récompense
      return;
    }
    notePubVue(this.liens.partie());
    const ok = this.recompenser(genre);
    if (ok) this.liens.dire(this.ctx.textes.t("pubs.merci"));
    this.liens.recompense(genre, ok);
  }

  private recompenser(genre: GenrePub): boolean {
    const p = this.liens.partie();
    if (genre === "pluie") return pluieMagique(p, this.eq).ok;
    if (genre === "vente") return doublerProchaineVente(p, this.eq).ok;
    if (genre === "reassort") return reassortir(p, this.eq).ok;
    if (genre === "herisson") return doublerHerisson(p, this.eq) > 0;
    return doublerCoffre(p, this.eq, this.liens.jour()) > 0;
  }

  private direBloquee(): void {
    this.scene.tweens.killTweensOf(this.ligne);
    this.ligne.setText(this.ctx.textes.t("pubs.bloquee")).setAlpha(1);
    this.scene.tweens.add({ targets: this.ligne, alpha: 0, delay: 2500, duration: 500 });
  }
}
