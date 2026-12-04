// Les fenêtres de Zou (commun/web/fenetre.ts) : la boutique de graines et son compte à rebours, les améliorations,
// les jardins, une fenêtre d'information (retour hors ligne, coffre du jour) et les réglages.
// Les règles sont celles du cœur : une fenêtre affiche, appelle une action et montre son { ok, raison }.
import Phaser from "phaser";
import { creerFenetre } from "../../../commun/web/fenetre.ts";
import type { Fenetre } from "../../../commun/web/fenetre.ts";
import { changerLangue } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import {
  AMELIORATIONS, acheterGraine, ameliorerZou, capacitePanier, coutZou, gainHerisson, ouvrirBoutique, ouvrirJardin, prixJardin,
} from "./provisoire.ts";
import type { EquilibrageZou, IdAmelioration, Partie, Resultat } from "./provisoire.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur } from "./dessin.ts";

export type NomFenetre = "boutique" | "ameliorations" | "jardins" | "info" | "reglages";

export interface LiensFenetres {
  partie(): Partie;
  resultat(r: Resultat, valeurs?: Record<string, number>): void; // ok : sauvegarde et affichage ; sinon la raison
  quandChange(): void;
  enregistrer(): void;
  effacer(): void;
  jardinOuvert(): void;
}

export const CLE_MUSIQUE = "usine.zou.musique";

export class Fenetres {
  readonly f: Record<NomFenetre, Fenetre>;
  private ctx: Contexte;
  private eq: EquilibrageZou;
  private liens: LiensFenetres;
  private reassortAffiche = "";
  private confirmer = false;

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageZou, liens: LiensFenetres) {
    this.ctx = ctx;
    this.eq = eq;
    this.liens = liens;
    const { t } = ctx.textes;
    const nouvelle = (titre: string, fermer = t("boutons.fermer")): Fenetre =>
      creerFenetre(scene, { titre, fermer, quandChange: () => liens.quandChange() });
    this.f = {
      boutique: nouvelle(t("boutique.titre")),
      ameliorations: nouvelle(t("ameliorations.titre")),
      jardins: nouvelle(t("jardins.titre")),
      info: nouvelle("", t("boutons.super")),
      reglages: nouvelle(t("reglages.titre")),
    };
  }

  ouverte(): NomFenetre | undefined {
    return (Object.keys(this.f) as NomFenetre[]).find((nom) => this.f[nom].ouverte());
  }

  ouvrir(nom: NomFenetre): void {
    for (const autre of Object.values(this.f)) autre.fermer();
    this.confirmer = false;
    this.rafraichir(nom);
    this.f[nom].ouvrir();
  }

  // Le retour hors ligne ou le coffre du jour : un titre et une ou deux lignes.
  info(titre: string, lignes: string[]): void {
    this.f.info.titre(titre);
    this.f.info.lignes(lignes.map((texte) => ({ texte })));
    this.ouvrir("info");
  }

  // Appelé chaque seconde : le compte à rebours de la boutique, et sa liste refaite au réassort.
  tic(): void {
    if (!this.f.boutique.ouverte()) return;
    const p = this.liens.partie();
    if (`${p.reassort.numero}.${p.reassort.bonus}` !== this.reassortAffiche) this.rafraichir("boutique");
    else this.sousTitreBoutique();
  }

  rafraichir(nom: NomFenetre | undefined = this.ouverte()): void {
    if (nom === "boutique") this.remplirBoutique();
    if (nom === "ameliorations") this.remplirAmeliorations();
    if (nom === "jardins") this.remplirJardins();
    if (nom === "reglages") this.remplirReglages();
  }

  private sousTitreBoutique(): void {
    const reste = Math.ceil(ouvrirBoutique(this.liens.partie(), this.eq).avantReassort);
    const m = `${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, "0")}`;
    this.f.boutique.sousTitre(this.ctx.textes.t("boutique.reassort", { m }));
  }

  private remplirBoutique(): void {
    const { t, nombre } = this.ctx.textes;
    const p = this.liens.partie();
    this.reassortAffiche = `${p.reassort.numero}.${p.reassort.bonus}`;
    const { articles } = ouvrirBoutique(p, this.eq);
    this.sousTitreBoutique();
    if (articles.length === 0) {
      this.f.boutique.lignes([{ texte: t("boutique.vide") }]);
      return;
    }
    this.f.boutique.lignes(articles.map((a) => {
      const stock = a.sansLimite ? t("affichage.sansLimite") : a.reste > 0 ? t("affichage.stock", { n: a.reste }) : t("affichage.epuisee");
      return {
        texte: `${t(`plantes.${a.plante}.nom`)} (${p.poche[a.plante] ?? 0})`,
        detail: `${t("affichage.prix", { n: nombre(a.prix) })} · ${stock}`,
        bouton: t("boutons.acheter"),
        actif: (a.sansLimite || a.reste > 0) && p.pieces >= a.prix,
        rappel: () => {
          this.liens.resultat(acheterGraine(this.liens.partie(), this.eq, a.plante));
          this.remplirBoutique();
        },
      };
    }));
  }

  private effet(id: IdAmelioration, p: Partie): number {
    const niveau = p.niveaux[id] ?? 0;
    if (id === "arrosoir") return Math.round(niveau * this.eq.ameliorations.arrosoir.effet * 100);
    if (id === "panier") return capacitePanier(p, this.eq);
    if (id === "ruche") return 10 + niveau * this.eq.ameliorations.ruche.effet;
    if (id === "engrais") return Math.round((1 + niveau * this.eq.ameliorations.engrais.effet) * 10) / 10;
    return gainHerisson(p, this.eq);
  }

  private remplirAmeliorations(): void {
    const { t, nombre } = this.ctx.textes;
    const p = this.liens.partie();
    this.f.ameliorations.lignes(AMELIORATIONS.map((id) => {
      const cout = coutZou(p, this.eq, id);
      return {
        texte: `${t(`ameliorations.${id}.nom`)} · ${t("affichage.niveau", { n: p.niveaux[id] ?? 0 })}`,
        detail: t(`ameliorations.${id}.effet`, { n: this.effet(id, p) }),
        bouton: cout === undefined ? t("affichage.niveauMax") : t("affichage.prix", { n: nombre(cout) }),
        actif: cout !== undefined && p.pieces >= cout,
        couleur: couleur(apparence.couleurs.ameliorer),
        rappel: () => {
          this.liens.resultat(ameliorerZou(this.liens.partie(), this.eq, id));
          this.remplirAmeliorations();
        },
      };
    }));
  }

  private remplirJardins(): void {
    const { t, nombre } = this.ctx.textes;
    const p = this.liens.partie();
    const prix = prixJardin(p, this.eq);
    this.f.jardins.lignes(this.eq.jardins.map((j, i) => {
      const nom = t(`jardins.${j.id}`);
      if (i < p.jardins) return { texte: nom, detail: t("jardins.ouvert") };
      if (i > p.jardins || prix === undefined) return { texte: nom, detail: `${t("jardins.ferme")} · ${t("jardins.prix", { n: nombre(j.prix) })}` };
      return {
        texte: nom, detail: t("jardins.prix", { n: nombre(prix) }), bouton: t("boutons.ouvrir"), actif: p.pieces >= prix,
        couleur: couleur(apparence.couleurs.jardins),
        rappel: () => {
          const r = ouvrirJardin(this.liens.partie(), this.eq);
          this.liens.resultat(r);
          if (r.ok) {
            this.f.jardins.fermer();
            this.liens.jardinOuvert();
          }
        },
      };
    }));
  }

  private remplirReglages(): void {
    const { t, langue } = this.ctx.textes;
    const portail = this.ctx.portail;
    const ouiNon = (oui: boolean): string => t(oui ? "reglages.oui" : "reglages.non");
    const musique = portail.lire(CLE_MUSIQUE) !== "coupe";
    const autre = langue === "fr" ? "en" : "fr";
    this.f.reglages.lignes([
      { texte: t("reglages.son"), bouton: ouiNon(!this.ctx.son.coupe()), rappel: () => { this.ctx.son.basculer(); this.remplirReglages(); } },
      {
        texte: t("reglages.musique"), bouton: ouiNon(musique),
        rappel: () => { portail.ecrire(CLE_MUSIQUE, musique ? "coupe" : "ouverte"); this.remplirReglages(); },
      },
      {
        texte: t("reglages.langue"), bouton: t(autre === "fr" ? "reglages.francais" : "reglages.anglais"),
        rappel: () => { this.liens.enregistrer(); changerLangue(portail, autre); },
      },
      {
        texte: t("reglages.effacer"), bouton: this.confirmer ? t("reglages.confirmer") : t("reglages.effacer"),
        couleur: couleur("#d9566b"),
        rappel: () => {
          if (!this.confirmer) {
            this.confirmer = true;
            this.remplirReglages();
            return;
          }
          this.confirmer = false;
          this.f.reglages.fermer();
          this.liens.effacer();
        },
      },
    ]);
  }
}
