// Les fenêtres de Marlo : boutique (améliorations et appâts), aquarium (qui y nage, qui sort), carnet (une page par
// eau), réglages, et une fenêtre d'information (retour, coffre du jour). Rien n'est calculé ici : tout vient du cœur.
import Phaser from "phaser";
import { creerFenetre } from "../../../commun/web/fenetre.ts";
import type { Fenetre, LigneFenetre } from "../../../commun/web/fenetre.ts";
import { changerLangue } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import {
  coutMarlo, ameliorerMarlo, acheterAppat, choisirAppat, prixLotAppat, capaciteSeau, capaciteAquarium, gainAquarium,
  mettreEnAquarium, poissonsDeLEau, progresCarnet, prixVente,
} from "../coeur/index.ts";
import type { EquilibrageMarlo, Partie, Resultat, Prise } from "../coeur/index.ts";

export type NomFenetre = "boutique" | "aquarium" | "carnet" | "reglages" | "info";

export interface LiensFenetres {
  partie(): Partie;
  apres(r: Resultat): void; // le résultat d'une action (raison affichée, pièces qui volent)
  quandChange(): void;
  effacer(): void;
  enregistrer(): void;
}

export class Fenetres {
  f: Record<NomFenetre, Fenetre>;
  private choisirSortie = false; // l'aquarium est plein : on choisit qui sort
  private page = 0; // la page du carnet (une eau)
  private confirmer = false;
  private actionInfo: (() => void) | undefined;
  private ctx: Contexte;
  private eq: EquilibrageMarlo;
  private liens: LiensFenetres;

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageMarlo, liens: LiensFenetres) {
    this.ctx = ctx;
    this.eq = eq;
    this.liens = liens;
    const { t } = ctx.textes;
    const fenetre = (titre: string, fermer = t("boutons.fermer")): Fenetre => creerFenetre(scene, {
      titre, fermer, profondeur: 80, couleurs: { cadre: 0xeefaff, bord: 0x1f4a6b, bouton: 0x2f9bd6 },
      quandChange: (ouverte) => {
        if (!ouverte) { this.choisirSortie = false; this.confirmer = false; }
        liens.quandChange();
      },
    });
    this.f = {
      boutique: fenetre(t("boutons.boutique")),
      aquarium: fenetre(t("aquarium.titre")),
      carnet: fenetre(t("carnet.titre")),
      reglages: fenetre(t("reglages.titre")),
      info: fenetre("", t("retour.merci")),
    };
  }

  ouverte(): NomFenetre | undefined {
    return (Object.keys(this.f) as NomFenetre[]).find((n) => this.f[n].ouverte());
  }

  ouvrir(nom: NomFenetre): void {
    const avant = this.ouverte();
    if (avant && avant !== nom) this.f[avant].fermer();
    if (nom === "carnet") this.page = Math.max(0, this.eq.zones.findIndex((z) => z.id === this.liens.partie().eau));
    this.maj(nom);
    this.f[nom].ouvrir();
  }

  // L'aquarium est plein : la fenêtre s'ouvre pour choisir le poisson qui sort.
  choisirQuiSort(): void {
    this.choisirSortie = true;
    this.ouvrir("aquarium");
  }

  // Une fenêtre d'information : un titre, un texte, et éventuellement un bouton d'action.
  info(titre: string, texte: string, bouton?: string, action?: () => void): void {
    this.actionInfo = action;
    const f = this.f.info;
    f.titre(titre);
    f.sousTitre(texte);
    f.lignes(bouton ? [{ texte: "", bouton, rappel: () => { this.actionInfo?.(); f.fermer(); } }] : []);
    this.ouvrir("info");
  }

  // Rafraîchit la fenêtre ouverte (prix, pièces).
  tic(): void {
    const nom = this.ouverte();
    if (nom && nom !== "info") this.maj(nom);
  }

  private agir(r: Resultat): void {
    this.liens.apres(r);
    const nom = this.ouverte();
    if (nom) this.maj(nom);
  }

  private maj(nom: NomFenetre): void {
    if (nom === "boutique") this.majBoutique();
    if (nom === "aquarium") this.majAquarium();
    if (nom === "carnet") this.majCarnet();
    if (nom === "reglages") this.majReglages();
  }

  private majBoutique(): void {
    const { t, nombre } = this.ctx.textes;
    const p = this.liens.partie();
    const lignes: LigneFenetre[] = this.eq.ameliorations.map((a) => {
      const niveau = p.niveaux[a.id] ?? 0;
      const cout = coutMarlo(p, this.eq, a.id);
      const prochain = a.id === "seau" ? capaciteSeau(p, this.eq) + this.eq.seau.parNiveau
        : a.id === "aquarium" ? Math.min(this.eq.aquarium.max, capaciteAquarium(p, this.eq) + 1) : niveau + 1;
      return {
        texte: `${t(`ameliorations.${a.id}.nom`)} (${niveau})`,
        detail: cout === undefined ? t("ameliorations.max") : t(`ameliorations.${a.id}.effet`, { n: prochain }),
        bouton: cout === undefined ? "—" : nombre(cout),
        actif: cout !== undefined && p.pieces >= cout,
        rappel: () => this.agir(ameliorerMarlo(p, this.eq, a.id)),
      };
    });
    for (const a of this.eq.appats.filter((x) => x.lot > 0)) {
      const prix = prixLotAppat(p, this.eq, a.id);
      lignes.push({
        texte: `${t(`appats.${a.id}.nom`)} (${p.poche[a.id] ?? 0})`,
        detail: `${t(`appats.${a.id}.effet`)} · ${t("appats.lot", { n: a.lot, prix: nombre(prix) })}`,
        bouton: nombre(prix),
        actif: p.pieces >= prix,
        couleur: 0xe0902f,
        rappel: () => {
          const r = acheterAppat(p, this.eq, a.id);
          if (r.ok) choisirAppat(p, this.eq, a.id);
          this.agir(r);
        },
      });
    }
    this.f.boutique.sousTitre(`${nombre(p.pieces)} 🪙`);
    this.f.boutique.lignes(lignes);
  }

  private nomPrise(prise: Prise): string {
    const { t } = this.ctx.textes;
    const variantes = prise.variantes.map((v) => t(`variantes.${v}`)).join(" ");
    return `${t(`poissons.${prise.poisson}.nom`)}${variantes ? ` · ${variantes}` : ""}`;
  }

  private majAquarium(): void {
    const { t, nombre } = this.ctx.textes;
    const p = this.liens.partie();
    const max = capaciteAquarium(p, this.eq);
    const titre = this.choisirSortie ? t("aquarium.plein") : t("aquarium.titre");
    this.f.aquarium.titre(titre);
    this.f.aquarium.sousTitre(`${t("aquarium.places", { n: p.aquarium.length, max })} · ${t("aquarium.gain", { n: nombre(gainAquarium(p, this.eq)) })}`);
    if (p.aquarium.length === 0) {
      this.f.aquarium.lignes([{ texte: t("aquarium.vide") }]);
      return;
    }
    this.f.aquarium.lignes(p.aquarium.map((prise, i) => ({
      texte: this.nomPrise(prise),
      detail: `${t("peche.taille", { n: prise.taille })} · ${t("aquarium.gain", { n: nombre((prise.prix) / this.eq.aquarium.diviseur) })}`,
      bouton: this.choisirSortie ? `${t("aquarium.sortir")} ${nombre(prixVente(p, this.eq, prise))}` : undefined,
      couleur: 0xd9566b,
      rappel: () => {
        const r = mettreEnAquarium(p, this.eq, i);
        this.choisirSortie = false;
        this.agir(r);
        this.f.aquarium.fermer();
      },
    })));
  }

  private majCarnet(): void {
    const { t } = this.ctx.textes;
    const p = this.liens.partie();
    const eau = this.eq.zones[this.page]?.id ?? "etang";
    const { trouves, total } = progresCarnet(p, this.eq);
    this.f.carnet.titre(`${t("carnet.titre")} · ${t(`eaux.${eau}`)}`);
    this.f.carnet.sousTitre(t("carnet.progres", { n: trouves, total }));
    const lignes: LigneFenetre[] = poissonsDeLEau(this.eq, eau).map((poisson) => {
      const fiche = p.carnet[poisson.id];
      const indice = poisson.rarete === "legendaire" ? t(`poissons.${poisson.id}.indice`) : "";
      if (!fiche) return { texte: `${t("carnet.inconnu")} · ${t(`rarete.${poisson.rarete}`)}`, detail: indice || " " };
      const pastilles = fiche.pastilles.map((v) => t(`variantes.${v}`)).join(", ");
      return {
        texte: `${t(`poissons.${poisson.id}.nom`)} · ${t(`rarete.${poisson.rarete}`)}`,
        detail: [t("carnet.record", { n: fiche.record }), t("carnet.pris", { n: fiche.pris }), pastilles].filter((x) => x).join(" · "),
      };
    });
    lignes.push({ texte: t("eaux.suivante"), bouton: "▶", rappel: () => {
      this.page = (this.page + 1) % this.eq.zones.length;
      this.majCarnet();
    } });
    this.f.carnet.lignes(lignes);
  }

  private majReglages(): void {
    const { t } = this.ctx.textes;
    const langue = this.ctx.textes.langue;
    this.f.reglages.lignes([
      { texte: t("reglages.son"), bouton: this.ctx.son.coupe() ? t("reglages.coupe") : t("reglages.active"), rappel: () => {
        this.ctx.son.basculer();
        this.majReglages();
      } },
      { texte: t("reglages.langue"), bouton: langue === "fr" ? "Français" : "English", rappel: () => {
        this.liens.enregistrer();
        changerLangue(this.ctx.portail, langue === "fr" ? "en" : "fr");
      } },
      { texte: this.confirmer ? t("reglages.confirmer") : t("reglages.effacer"), bouton: this.confirmer ? t("reglages.oui") : t("reglages.effacer"),
        couleur: 0xd9566b, rappel: () => {
          if (!this.confirmer) {
            this.confirmer = true;
            this.majReglages();
            return;
          }
          this.confirmer = false;
          this.f.reglages.fermer();
          this.liens.effacer();
        } },
    ]);
  }
}
