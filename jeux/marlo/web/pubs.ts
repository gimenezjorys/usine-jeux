// Les pubs de Marlo, en un seul endroit (fiche, « Les pubs sur les portails ») : par le SDK du portail, jamais ailleurs.
// Récompensées, toujours choisies (bouton vert, icône vidéo ▶) : « Le rattraper » au milieu quand un rare ou un
// légendaire s'échappe ; une seule autre proposition à la fois (jamais deux de suite) : « Pluie magique » ou « Coup de
// chance » dans la barre du haut, « Vente × 2 » près de Vendre ; « Aquarium × 2 » et « Coffre × 2 » dans leur fenêtre.
// Le cœur dit quand (peut…) et donne la récompense, seulement si la pub est allée au bout. Aucune pub pendant une ligne
// en cours : la proposition reste à l'écran mais grisée. De pause : une eau qui s'ouvre, et après une vente
// (momentPubPause du cœur). itch.io : aucun bouton. Pub en échec : le bouton disparaît, une ligne discrète le dit.
import Phaser from "phaser";
import { creerBouton } from "../../../commun/web/bouton.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";
import type { LigneFenetre } from "../../../commun/web/fenetre.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import {
  capaciteSeau, coupDeChance, doublerAquarium, doublerCoffre, doublerProchaineVente, momentPubPause, notePubVue, peutCoupDeChance,
  peutDoublerAquarium, peutDoublerCoffre, peutDoublerVente, peutPluieMagique, peutRattraper, pluieMagique, rattraper,
} from "../coeur/index.ts";
import type { EquilibrageMarlo, Partie, Resultat } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };

const P = apparence.pubs;
const VERT = 0x2fae4f;

export type GenrePub = "rattraper" | "chance" | "pluie" | "vente" | "aquarium" | "coffre";
type Proposition = "chance" | "pluie" | "vente";

// Ce que la scène prête aux pubs.
export interface LiensPubs {
  partie(): Partie;
  dire(texte: string): void;
  recompense(genre: GenrePub, r: Resultat): void; // après la pub (r.ok : récompense donnée) : son, sauvegarde, affichage
  bloque(): boolean; // une fenêtre ouverte, l'eau fermée : aucune proposition
}

export class Pubs {
  private scene: Phaser.Scene;
  private ctx: Contexte;
  private eq: EquilibrageMarlo;
  private liens: LiensPubs;
  private bouton: Bouton;
  private boutonRattraper: Bouton;
  private ligne: Phaser.GameObjects.Text;
  private montree: Proposition | undefined;
  private finDerniere = -1e9; // secondes : la fin de la dernière proposition
  private enCours = false;
  private echecs: Partial<Record<GenrePub, number>> = {}; // secondes : la dernière pub ratée de ce genre

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageMarlo, liens: LiensPubs) {
    this.scene = scene;
    this.ctx = ctx;
    this.eq = eq;
    this.liens = liens;
    const B = P.barre;
    this.bouton = creerBouton(scene, {
      x: B.x, y: B.y, largeur: B.largeur, hauteur: B.hauteur, couleur: VERT, texte: "", taille: 20,
      rappel: () => { if (this.montree) void this.regarder(this.montree); },
    });
    this.bouton.conteneur.setDepth(31).setVisible(false);
    scene.tweens.add({ targets: this.bouton.conteneur, scale: 1.06, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const R = P.rattraper;
    this.boutonRattraper = creerBouton(scene, {
      x: R.x, y: R.y, largeur: R.largeur, hauteur: R.hauteur, couleur: VERT, texte: `${ctx.textes.t("pubs.video")} ${ctx.textes.t("pubs.rattraper")}`,
      taille: 30, rappel: () => void this.regarder("rattraper"),
    });
    this.boutonRattraper.conteneur.setDepth(55).setVisible(false);
    scene.tweens.add({ targets: this.boutonRattraper.conteneur, scale: 1.08, duration: 380, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.ligne = scene.add.text(reglages.largeur / 2, 600, "", { fontFamily: reglages.police, fontSize: "22px", color: "#fffbe8" })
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
  places(): { proposition: string; place: number[]; rattraper: number[] } {
    const c = this.bouton.conteneur;
    const r = this.boutonRattraper.conteneur;
    return { proposition: this.montree ?? "", place: [Math.round(c.x), Math.round(c.y)], rattraper: r.visible ? [Math.round(r.x), Math.round(r.y)] : [] };
  }

  // ---- À chaque rafraîchissement : « Le rattraper », puis la proposition du haut ----

  afficher(): void {
    const p = this.liens.partie();
    const rattrapable = this.disponibles() && !this.recente("rattraper") && peutRattraper(p);
    if (rattrapable && !this.boutonRattraper.conteneur.visible) this.liens.dire(this.ctx.textes.t("pubs.rattraperTexte"));
    this.boutonRattraper.conteneur.setVisible(rattrapable);
    if (rattrapable || !this.disponibles() || this.liens.bloque()) {
      this.choisir(undefined);
      return;
    }
    const phase = p.ligne.phase;
    const enLigne = phase === "attente" || phase === "touche" || phase === "combat";
    // Ligne en cours : la proposition reste là, grisée (le cœur refuse toute pub pendant la pêche).
    if (enLigne) {
      this.bouton.activer(false);
      return;
    }
    this.bouton.activer(true);
    this.choisir(this.candidat(p));
  }

  private candidat(p: Partie): Proposition | undefined {
    if (p.seau.length >= capaciteSeau(p, this.eq) * P.venteDesQueSeau && peutDoublerVente(p, this.eq) && !this.recente("vente")) return "vente";
    if (p.tempsJeu < P.apresSecondes) return undefined;
    if (peutPluieMagique(p, this.eq) && !this.recente("pluie")) return "pluie";
    if (peutCoupDeChance(p, this.eq) && !this.recente("chance")) return "chance";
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
    const place = genre === "vente" ? P.vente : P.barre;
    const nom = genre === "vente" ? "venteDouble" : genre === "pluie" ? "pluieMagique" : "chance";
    this.bouton.conteneur.setPosition(place.x, place.y);
    this.bouton.etiquette.setText(`${t("pubs.video")} ${t(`pubs.${nom}`)}`);
    this.bouton.conteneur.setVisible(true);
  }

  // ---- Les lignes de pub des fenêtres (undefined : rien à proposer) ----

  private ligneFenetre(genre: GenrePub, texte: string, permis: boolean): LigneFenetre | undefined {
    if (!this.disponibles() || !permis || this.recente(genre)) return undefined;
    const { t } = this.ctx.textes;
    return { texte: t("pubs.regarder"), bouton: `${t("pubs.video")} ${texte}`, couleur: VERT, rappel: () => void this.regarder(genre) };
  }

  ligneAquarium(): LigneFenetre | undefined {
    return this.ligneFenetre("aquarium", this.ctx.textes.t("pubs.aquariumDouble"), peutDoublerAquarium(this.liens.partie(), this.eq));
  }

  ligneCoffre(): LigneFenetre | undefined {
    return this.ligneFenetre("coffre", this.ctx.textes.t("pubs.coffreDouble"), peutDoublerCoffre(this.liens.partie()));
  }

  // ---- Les pubs de pause ----

  pause(apres: "eau" | "vente"): void {
    const p = this.liens.partie();
    if (!this.ctx.portail.pubsDisponibles() || !momentPubPause(p, this.eq, apres)) return;
    // L'attente repart seulement si la pub a vraiment été montrée (trop tôt, sans pub ou en erreur : on réessaiera).
    void this.ctx.portail.pubPause().then((vue) => { if (vue) notePubVue(this.liens.partie()); });
  }

  // ---- Regarder une pub, puis la récompense (seulement si elle est allée au bout) ----

  async regarder(genre: GenrePub): Promise<void> {
    if (this.enCours) return;
    this.enCours = true;
    if (genre === this.montree) this.choisir(undefined); // le bouton disparaît, quoi qu'il arrive
    this.boutonRattraper.conteneur.setVisible(false);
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
    if (genre === "rattraper") return rattraper(p);
    if (genre === "chance") return coupDeChance(p, this.eq);
    if (genre === "pluie") return pluieMagique(p, this.eq);
    if (genre === "vente") return doublerProchaineVente(p, this.eq);
    if (genre === "aquarium") return doublerAquarium(p, this.eq);
    return doublerCoffre(p, this.eq);
  }

  private direBloquee(): void {
    this.scene.tweens.killTweensOf(this.ligne);
    this.ligne.setText(this.ctx.textes.t("pubs.bloquee")).setAlpha(1);
    this.scene.tweens.add({ targets: this.ligne, alpha: 0, delay: 2500, duration: 500 });
  }
}
