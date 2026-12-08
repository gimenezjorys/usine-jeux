// Les pubs de Brosso, en un seul endroit (fiche, « Les pubs sur les portails ») : par le SDK du portail, jamais ailleurs.
// Récompensées, toujours choisies (bouton vert, icône vidéo ▶), une seule proposition à l'écran à la fois et jamais deux
// de suite : « Lanterne magique » au crépuscule, « Pousse × 2 » le jour, « Vente × 2 » près de l'étal. Dans les
// fenêtres : « Tout récupérer » au bilan de l'aube, « Ferme × 2 » au retour, « Coffre × 2 » au coffre du jour.
// **Aucune pub ni bouton de pub la nuit.** De pause : à l'aube après le bilan (dès la nuit 2) et quand un champ s'ouvre.
// itch.io (ou bloqueur de pub) : aucun bouton ; les récompenses en lucioles restent. Pub ratée : rien, une ligne le dit.
import Phaser from "phaser";
import { creerBouton } from "../../../commun/web/bouton.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";
import type { LigneFenetre } from "../../../commun/web/fenetre.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import {
  capacitePanier, doublerCoffre, doublerFerme, doublerProchaineVente, lanterneMagique, momentPubPause, notePubVue, oublierPause,
  peutDoublerCoffre, peutDoublerFerme, peutDoublerVente, peutLanterneMagique, peutPousseDouble, peutToutRecuperer, pousseDouble,
  remplissagePanier, toutRecuperer,
} from "../coeur/index.ts";
import type { EquilibrageBrosso, Partie, Resultat } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };

const P = apparence.pubs;
const VERT = 0x2fae4f;
const L = reglages.largeur;

export type GenrePub = "toutRecuperer" | "lanterneMagique" | "pousseDouble" | "venteDouble" | "fermeDouble" | "coffreDouble";
type Proposition = "lanterneMagique" | "pousseDouble" | "venteDouble";

// Ce que la scène prête aux pubs.
export interface LiensPubs {
  partie(): Partie;
  dire(texte: string): void;
  recompense(genre: GenrePub, r: Resultat): void; // après la pub (r.ok : récompense donnée)
  bloque(): boolean; // une fenêtre ouverte : aucune proposition à l'écran
}

export class Pubs {
  private scene: Phaser.Scene;
  private ctx: Contexte;
  private eq: EquilibrageBrosso;
  private liens: LiensPubs;
  private bouton: Bouton;
  private ligne: Phaser.GameObjects.Text;
  private montree: Proposition | undefined;
  private finDerniere = -1e9;
  private enCours = false;
  private echecs: Partial<Record<GenrePub, number>> = {};

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageBrosso, liens: LiensPubs) {
    this.scene = scene;
    this.ctx = ctx;
    this.eq = eq;
    this.liens = liens;
    this.bouton = creerBouton(scene, {
      x: L - P.haut.marge, y: P.haut.y, largeur: P.haut.largeur, hauteur: 84, couleur: VERT, texte: "", taille: 22,
      rappel: () => { if (this.montree) void this.regarder(this.montree); },
    });
    this.bouton.conteneur.setDepth(33).setVisible(false);
    scene.tweens.add({ targets: this.bouton.conteneur, scale: 1.06, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.ligne = scene.add.text(L / 2, 560, "", { fontFamily: reglages.police, fontSize: "24px", color: "#fffbe8" })
      .setStroke("#2b1d12", 5).setOrigin(0.5).setDepth(62).setAlpha(0);
  }

  private maintenant(): number {
    return this.scene.time.now / 1000;
  }

  private disponibles(): boolean {
    return this.ctx.portail.pubsDisponibles() && !this.enCours;
  }

  private recente(genre: GenrePub): boolean {
    return this.maintenant() - (this.echecs[genre] ?? -1e9) < P.ecartSecondes;
  }

  // Pour les tests au doigt : ce qui est proposé à l'écran et où.
  places(): { proposition: string; place: number[] } {
    const c = this.bouton.conteneur;
    return { proposition: this.montree ?? "", place: c.visible ? [Math.round(c.x), Math.round(c.y)] : [] };
  }

  // À chaque rafraîchissement : la proposition à l'écran (une seule, jamais la nuit).
  afficher(): void {
    const p = this.liens.partie();
    if (!this.disponibles() || this.liens.bloque() || p.phase === "nuit") {
      this.choisir(undefined);
      return;
    }
    this.choisir(this.candidat(p));
  }

  private candidat(p: Partie): Proposition | undefined {
    if (peutLanterneMagique(p, this.eq) && p.numeroNuit >= P.magiqueDesNuit && !this.recente("lanterneMagique")) return "lanterneMagique";
    if (p.phase !== "jour") return undefined;
    const plein = remplissagePanier(p) >= capacitePanier(p, this.eq) * P.venteDesPanier;
    if (plein && peutDoublerVente(p, this.eq) && !this.recente("venteDouble")) return "venteDouble";
    if (p.tempsJeu >= P.apresSecondes && peutPousseDouble(p, this.eq) && !this.recente("pousseDouble")) return "pousseDouble";
    return undefined;
  }

  private choisir(genre: Proposition | undefined): void {
    if (genre === this.montree) return;
    if (this.montree !== undefined) {
      this.bouton.conteneur.setVisible(false);
      this.montree = undefined;
      this.finDerniere = this.maintenant();
    }
    if (genre === undefined || this.maintenant() - this.finDerniere < P.ecartSecondes) return;
    const { t } = this.ctx.textes;
    this.montree = genre;
    const place = genre === "venteDouble" ? P.vente : { x: L - P.haut.marge, y: P.haut.y };
    this.bouton.conteneur.setPosition(place.x, place.y);
    this.bouton.etiquette.setText(`${t("pubs.video")} ${t(`pubs.${genre}`)}`);
    this.bouton.conteneur.setVisible(true);
  }

  // La ligne de pub d'une fenêtre (undefined : rien à proposer).
  ligneFenetre(genre: "toutRecuperer" | "fermeDouble" | "coffreDouble"): LigneFenetre | undefined {
    const p = this.liens.partie();
    const permis = genre === "toutRecuperer" ? peutToutRecuperer(p) : genre === "fermeDouble" ? peutDoublerFerme(p, this.eq) : peutDoublerCoffre(p);
    if (!this.disponibles() || !permis || this.recente(genre)) return undefined;
    const { t } = this.ctx.textes;
    const texte = genre === "toutRecuperer" ? t("pubs.recupererTexte") : t("pubs.regarder");
    return { texte, bouton: `${t("pubs.video")} ${t(`pubs.${genre}`)}`, couleur: VERT, rappel: () => void this.regarder(genre) };
  }

  // Une pub de pause, si le cœur dit que c'est le moment (aube après le bilan, champ ouvert).
  pause(): void {
    const p = this.liens.partie();
    if (!momentPubPause(p, this.eq)) return;
    if (!this.ctx.portail.pubsDisponibles()) {
      oublierPause(p);
      return;
    }
    notePubVue(p);
    void this.ctx.portail.pubPause();
  }

  async regarder(genre: GenrePub): Promise<void> {
    if (this.enCours) return;
    this.enCours = true;
    if (genre === this.montree) this.choisir(undefined);
    const vue = await this.ctx.portail.pubRecompensee();
    this.enCours = false;
    this.finDerniere = this.maintenant();
    if (!vue) {
      this.echecs[genre] = this.maintenant();
      this.direBloquee();
      this.liens.recompense(genre, { ok: false, gain: 0 });
      return;
    }
    const r = this.recompenser(genre);
    if (r.ok) this.liens.dire(this.ctx.textes.t("pubs.merci"));
    this.liens.recompense(genre, r);
  }

  private recompenser(genre: GenrePub): Resultat {
    const p = this.liens.partie();
    if (genre === "toutRecuperer") return toutRecuperer(p, this.eq);
    if (genre === "lanterneMagique") return lanterneMagique(p, this.eq);
    if (genre === "pousseDouble") return pousseDouble(p, this.eq);
    if (genre === "venteDouble") return doublerProchaineVente(p, this.eq);
    if (genre === "fermeDouble") return doublerFerme(p, this.eq);
    return doublerCoffre(p);
  }

  private direBloquee(): void {
    this.scene.tweens.killTweensOf(this.ligne);
    this.ligne.setText(this.ctx.textes.t("pubs.bloquee")).setAlpha(1);
    this.scene.tweens.add({ targets: this.ligne, alpha: 0, delay: 2500, duration: 500 });
  }
}
