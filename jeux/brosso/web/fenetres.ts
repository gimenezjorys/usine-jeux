// Les fenêtres de Brosso (fenêtre commune de commun/web) : boutique, lanternes, réglages, coffre du jour, retour,
// bilan de l'aube, carnet, défis du jour (la renaissance a sa fenêtre commune, dans scene.ts). Une seule ouverte à la fois ; le temps du jeu s'arrête tant qu'elle est ouverte (scene.ts).
import Phaser from "phaser";
import { creerFenetre } from "../../../commun/web/fenetre.ts";
import type { Fenetre, LigneFenetre } from "../../../commun/web/fenetre.ts";
import { changerLangue } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import {
  acheterPlant, ameliorerBrosso, ameliorerLanterne, bilanNuit, capacitePanier, coffreDisponible, coutBrosso, coutLanterne, coutPlant,
  emplacements, lanterneOfferte, niveauDe, ouvrirChamp, ouvrirCoffre, poserLanterne, prixChamp, prixLanterne, prochainChamp,
  carnetDe, defisDuJour, reclamerDefi, etatCoffreDore, reclamerCoffreDore, peutLanterneMagique, lanterneMagiqueEnLucioles,
  peutToutRecuperer, prixToutRecuperer, toutRecupererEnLucioles,
} from "../coeur/index.ts";
import type { EquilibrageBrosso, Partie, Resultat } from "../coeur/index.ts";
import { court } from "./format.ts";
import type { Pubs } from "./pubs.ts";

export type NomFenetre = "boutique" | "lanternes" | "reglages" | "coffre" | "retour" | "bilan" | "carnet" | "defis";

// Ce que la scène prête aux fenêtres.
export interface LiensFenetres {
  partie(): Partie;
  resultat(r: Resultat, reussite?: string, achat?: boolean): void; // dit la raison d'un refus, ou fête la réussite
  enregistrer(): void;
  effacer(): void;
  deplacer(place: number): void; // la lanterne de cette place attend sa nouvelle place (toucher le chemin)
  musique(): { coupee: boolean; basculer(): void };
  quandChange(): void; // une fenêtre s'ouvre ou se ferme
  pubs(): Pubs | undefined;
}

const VERT = 0x3fa45b;
const BLEU = 0x3a8fd6;
const ROUGE = 0xd9566b;
const VIOLET = 0x8a5cd6;

export class Fenetres {
  f: Record<NomFenetre, Fenetre>;
  private ctx: Contexte;
  private eq: EquilibrageBrosso;
  private liens: LiensFenetres;
  private modeLanternes: { vue: "liste" | "choisir" | "une"; place: number } = { vue: "liste", place: 0 };
  private confirmerEffacer = false;
  retour = 0;

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageBrosso, liens: LiensFenetres) {
    this.ctx = ctx;
    this.eq = eq;
    this.liens = liens;
    const { t } = ctx.textes;
    const fenetre = (titre: string, hauteur?: number): Fenetre =>
      creerFenetre(scene, { titre, fermer: t("boutons.fermer"), hauteur, profondeur: 60, quandChange: () => { this.confirmerEffacer = false; liens.quandChange(); } });
    this.f = {
      boutique: fenetre(t("boutons.boutique")),
      lanternes: fenetre(t("boutons.lanternes")),
      reglages: fenetre(t("reglages.titre")),
      coffre: fenetre(t("coffre.titre"), 460),
      retour: fenetre(t("retour.titre"), 460),
      bilan: fenetre(t("nuit.aube"), 620),
      carnet: fenetre(t("carnet.titre")),
      defis: fenetre(t("defis.titre")),
    };
  }

  ouverte(): NomFenetre | undefined {
    return (Object.keys(this.f) as NomFenetre[]).find((n) => this.f[n].ouverte());
  }

  ouvrir(nom: NomFenetre): void {
    const deja = this.ouverte();
    if (deja !== undefined && deja !== nom) this.f[deja].fermer();
    this.rafraichir(nom);
    this.f[nom].ouvrir();
  }

  // Les lanternes, ouvertes sur une place du chemin (vide : choisir ; occupée : améliorer ou déplacer).
  ouvrirLanternes(place?: number): void {
    const p = this.liens.partie();
    if (place === undefined) this.modeLanternes = { vue: "liste", place: 0 };
    else this.modeLanternes = { vue: p.lanternes.some((l) => l.place === place) ? "une" : "choisir", place };
    this.ouvrir("lanternes");
  }

  // Remet à jour la fenêtre ouverte (ou celle nommée).
  rafraichir(nom = this.ouverte()): void {
    if (nom === undefined) return;
    if (nom === "boutique") this.f.boutique.lignes(this.lignesBoutique());
    if (nom === "lanternes") this.f.lanternes.lignes(this.lignesLanternes());
    if (nom === "reglages") this.f.reglages.lignes(this.lignesReglages());
    if (nom === "coffre") this.f.coffre.lignes(this.lignesCoffre());
    if (nom === "retour") this.f.retour.lignes(this.lignesRetour());
    if (nom === "bilan") this.f.bilan.lignes(this.lignesBilan());
    if (nom === "carnet") this.f.carnet.lignes(this.lignesCarnet());
    if (nom === "defis") this.f.defis.lignes(this.lignesDefis());
  }

  private agir(r: Resultat, reussite?: string): void {
    this.liens.resultat(r, reussite, true);
    if (r.ok) this.liens.enregistrer();
    this.rafraichir();
  }

  private lignesBoutique(): LigneFenetre[] {
    const { t } = this.ctx.textes;
    const p = this.liens.partie();
    const eq = this.eq;
    const lignes: LigneFenetre[] = [];
    const champ = eq.zones.find((z) => z.id === p.champ);
    const nPlants = p.champs.find((c) => c.id === p.champ)?.plants.length ?? 0;
    const cp = coutPlant(p, eq, p.champ);
    if (champ) {
      lignes.push({
        texte: t("ameliorations.plant.nom", { plant: t(`plants.${champ.plant}`) }),
        detail: `${t("ameliorations.plant.effet", { n: nPlants })} · ${cp === undefined ? t("renaissance.max") : court(this.ctx.textes, cp)}`,
        bouton: t("boutons.acheter"), actif: cp !== undefined && p.pieces >= cp,
        rappel: () => this.agir(acheterPlant(p, eq, p.champ)),
      });
    }
    for (const a of eq.ameliorations) {
      const cout = coutBrosso(p, eq, a.id);
      const n = niveauDe(p, a.id);
      lignes.push({
        texte: `${t(`ameliorations.${a.id}.nom`)} · ${t("lanternes.niveau", { n })}`,
        detail: `${t(`ameliorations.${a.id}.effet`, { n: this.effet(a.id) })} · ${cout === undefined ? t("renaissance.max") : court(this.ctx.textes, cout)}`,
        bouton: t("boutons.ameliorer"), actif: cout !== undefined && p.pieces >= cout,
        rappel: () => this.agir(ameliorerBrosso(p, eq, a.id)),
      });
    }
    const suivant = prochainChamp(p, eq);
    if (suivant) {
      const prix = prixChamp(eq, suivant.id) ?? 0;
      lignes.push({
        texte: t(`champs.${suivant.id}`), detail: court(this.ctx.textes, prix), bouton: t("boutons.ouvrir"), actif: p.pieces >= prix, couleur: VIOLET,
        rappel: () => {
          const r = ouvrirChamp(p, eq, suivant.id);
          this.agir(r, r.ok ? t("messages.champOuvert", { champ: t(`champs.${suivant.id}`) }) : undefined);
          if (r.ok) this.f.boutique.fermer();
        },
      });
    }
    return lignes;
  }

  // Ce que fait une amélioration à son niveau actuel (le {n} de son texte).
  private effet(id: string): number {
    const p = this.liens.partie();
    const a = this.eq.ameliorations.find((x) => x.id === id);
    const n = niveauDe(p, id);
    if (a === undefined) return 0;
    if (id === "panier") return capacitePanier(p, this.eq);
    if (id === "grenier") return Math.round(Math.max(this.eq.nuit.mangeMin, this.eq.nuit.mangeTaux - a.effet * n) * 1000) / 10;
    if (id === "epouvantail") return n > 0 ? Math.max(1, Math.round(((a.depart ?? 4) / n) * 10) / 10) : a.depart ?? 4;
    return Math.round(a.effet * n * 100);
  }

  private lignesLanternes(): LigneFenetre[] {
    const { t } = this.ctx.textes;
    const p = this.liens.partie();
    const eq = this.eq;
    const nom = (sorte: string): string => t(`lanternes.${sorte}.nom`);
    const m = this.modeLanternes;
    if (m.vue === "choisir") {
      this.f.lanternes.sousTitre(t("lanternes.choisir"));
      return eq.lanternes.map((l) => {
        const prix = prixLanterne(p, eq, l.id);
        const offerte = lanterneOfferte(p) && prix === 0;
        return {
          texte: nom(l.id),
          detail: `${t(`lanternes.${l.id}.effet`)} · ${offerte ? t("lanternes.offerte") : prix === undefined ? t("renaissance.max") : t("lanternes.prix", { n: prix })}`,
          bouton: t("boutons.poser"), actif: prix !== undefined && p.lucioles >= prix,
          rappel: () => {
            const r = poserLanterne(p, eq, m.place, l.id);
            this.agir(r);
            if (r.ok) this.f.lanternes.fermer();
          },
        };
      });
    }
    if (m.vue === "une") {
      const posee = p.lanternes.find((l) => l.place === m.place);
      if (posee === undefined) {
        this.modeLanternes = { vue: "choisir", place: m.place };
        return this.lignesLanternes();
      }
      const cout = coutLanterne(p, eq, m.place);
      this.f.lanternes.sousTitre(`${nom(posee.sorte)} · ${t("lanternes.niveau", { n: posee.niveau })}`);
      return [
        {
          texte: t("boutons.ameliorer"), detail: cout === undefined ? t("renaissance.max") : t("lanternes.prix", { n: cout }),
          bouton: t("boutons.ameliorer"), actif: cout !== undefined && p.lucioles >= cout, rappel: () => this.agir(ameliorerLanterne(p, eq, m.place)),
        },
        {
          texte: t("lanternes.deplacer"), detail: t(`lanternes.${posee.sorte}.effet`), bouton: t("lanternes.deplacer"), couleur: BLEU,
          rappel: () => { this.f.lanternes.fermer(); this.liens.deplacer(m.place); },
        },
      ];
    }
    this.f.lanternes.sousTitre(t("lanternes.prix", { n: p.lucioles }));
    const magique: LigneFenetre[] = peutLanterneMagique(p, eq) ? [{
      texte: t("pubs.lanterneMagique"), detail: t("pubs.magiqueTexte"), bouton: t("pubs.enLucioles", { n: eq.pubs.lanterneMagique.lucioles }),
      couleur: VIOLET, actif: p.lucioles >= eq.pubs.lanterneMagique.lucioles, rappel: () => this.agir(lanterneMagiqueEnLucioles(p, eq)),
    }] : [];
    return [...magique, ...emplacements(p, eq).map((_x, place) => {
      const posee = p.lanternes.find((l) => l.place === place);
      return {
        texte: posee ? `${nom(posee.sorte)} · ${t("lanternes.niveau", { n: posee.niveau })}` : t("lanternes.vide"),
        bouton: posee ? t("boutons.ameliorer") : t("boutons.poser"),
        couleur: posee ? VERT : BLEU,
        rappel: () => { this.modeLanternes = { vue: posee ? "une" : "choisir", place }; this.f.lanternes.lignes(this.lignesLanternes()); },
      };
    })];
  }

  private lignesReglages(): LigneFenetre[] {
    const { t, langue } = this.ctx.textes;
    const son = this.ctx.son;
    const musique = this.liens.musique();
    return [
      { texte: t("reglages.son"), bouton: son.coupe() ? t("reglages.coupe") : t("reglages.active"), couleur: son.coupe() ? ROUGE : VERT, rappel: () => { son.basculer(); this.rafraichir(); } },
      { texte: t("reglages.musique"), bouton: musique.coupee ? t("reglages.coupe") : t("reglages.active"), couleur: musique.coupee ? ROUGE : VERT, rappel: () => { musique.basculer(); this.rafraichir(); } },
      { texte: t("reglages.langue"), bouton: langue === "fr" ? "Français" : "English", couleur: BLEU, rappel: () => { this.liens.enregistrer(); changerLangue(this.ctx.portail, langue === "fr" ? "en" : "fr"); } },
      {
        texte: this.confirmerEffacer ? t("reglages.confirmer") : t("reglages.effacer"), bouton: this.confirmerEffacer ? t("reglages.oui") : t("reglages.effacer"), couleur: ROUGE,
        rappel: () => {
          if (this.confirmerEffacer) this.liens.effacer();
          this.confirmerEffacer = true;
          this.rafraichir();
        },
      },
    ];
  }

  private lignesCoffre(): LigneFenetre[] {
    const { t } = this.ctx.textes;
    const p = this.liens.partie();
    const pret = coffreDisponible(p);
    this.f.coffre.sousTitre(t("coffre.serie", { n: p.coffre.serie }));
    const pub = this.liens.pubs()?.ligneFenetre("coffreDouble");
    if (!pret && pub) return [{ texte: t("coffre.demain") }, pub];
    return [{
      texte: pret ? t("coffre.titre") : t("coffre.demain"), bouton: pret ? t("coffre.ouvrir") : undefined, couleur: 0xf0902f,
      rappel: () => {
        const avant = { pieces: p.pieces, lucioles: p.lucioles };
        const r = ouvrirCoffre(p, this.eq);
        this.agir(r, r.ok ? t("coffre.gain", { n: court(this.ctx.textes, p.pieces - avant.pieces), l: p.lucioles - avant.lucioles }) : undefined);
        if (r.ok && this.liens.pubs()?.ligneFenetre("coffreDouble") === undefined) this.f.coffre.fermer();
      },
    }];
  }

  private lignesRetour(): LigneFenetre[] {
    const { t } = this.ctx.textes;
    return [
      { texte: t("retour.texte", { n: court(this.ctx.textes, this.retour) }), detail: t("retour.dorment") },
      ...[this.liens.pubs()?.ligneFenetre("fermeDouble")].filter((l): l is LigneFenetre => l !== undefined),
    ];
  }

  private lignesBilan(): LigneFenetre[] {
    const { t } = this.ctx.textes;
    const b = bilanNuit(this.liens.partie());
    if (b === undefined) return [];
    this.f.bilan.titre(b.parfaite ? t("nuit.parfaite") : t("nuit.aube"));
    this.f.bilan.sousTitre(t("nuit.nuit", { n: b.numero }));
    const manges = b.manges.reduce((s, l) => s + l.n, 0);
    const lignes: LigneFenetre[] = [{ texte: t("nuit.bilan", { a: b.chassees, b: b.lucioles }) }];
    if (manges > 0) lignes.push({ texte: t("nuit.manges", { n: manges }) });
    if (b.coffre > 0) lignes.push({ texte: t("nuit.coffreAube", { n: court(this.ctx.textes, b.coffre) }) });
    const p = this.liens.partie();
    if (peutToutRecuperer(p)) {
      const pub = this.liens.pubs()?.ligneFenetre("toutRecuperer");
      if (pub) lignes.push(pub);
      const prix = prixToutRecuperer(p, this.eq);
      lignes.push({
        texte: pub ? "" : t("pubs.recupererTexte"), bouton: t("pubs.enLucioles", { n: prix }), couleur: VIOLET, actif: p.lucioles >= prix,
        rappel: () => this.agir(toutRecupererEnLucioles(p, this.eq)),
      });
    }
    return lignes;
  }

  // Le carnet : une page par Grignote (silhouette tant qu'elle n'est pas chassée), puis les fruits d'or.
  private lignesCarnet(): LigneFenetre[] {
    const { t } = this.ctx.textes;
    const c = carnetDe(this.liens.partie(), this.eq);
    const vues = c.grignotes.filter((g) => g.vue).length;
    this.f.carnet.sousTitre(t("carnet.progres", { n: vues, total: c.grignotes.length }));
    const lignes: LigneFenetre[] = c.grignotes.map((g) => ({
      texte: g.vue ? `${t(`grignotes.${g.sorte}.nom`)} ${"★".repeat(g.etoiles)}` : t("carnet.inconnu"),
      detail: g.vue ? `${t("carnet.chassees", { n: g.chassees })} · ${t("carnet.bonus", { n: Math.round(g.bonus * 100) })}` : t(`grignotes.${g.sorte}.phrase`),
    }));
    lignes.push({ texte: t("carnet.fruitsOr", { n: c.fruitsOr.length }), detail: c.fruitsOr.map((f) => t(`fruits.${f}`)).join(", ") });
    return lignes;
  }

  // Les 3 défis du jour et le coffre doré.
  private lignesDefis(): LigneFenetre[] {
    const { t } = this.ctx.textes;
    const p = this.liens.partie();
    const lignes: LigneFenetre[] = defisDuJour(p, this.eq).map((d) => ({
      texte: t(`defis.${d.id}`, { n: court(this.ctx.textes, d.cible) }),
      detail: `${t("defis.progres", { a: court(this.ctx.textes, Math.min(d.avance, d.cible)), b: court(this.ctx.textes, d.cible) })} · +${court(this.ctx.textes, d.recompense)}`,
      bouton: d.paye ? t("defis.fait") : t("defis.reclamer"), actif: d.fait && !d.paye,
      rappel: () => this.agir(reclamerDefi(p, this.eq, d.id)),
    }));
    const dore = etatCoffreDore(p, this.eq);
    lignes.push({
      texte: t("defis.coffreDore"), detail: dore.pret && !dore.paye ? t("defis.coffrePret") : `+${court(this.ctx.textes, dore.pieces)} · +${dore.lucioles}`,
      bouton: dore.paye ? t("defis.fait") : t("coffre.ouvrir"), actif: dore.pret && !dore.paye, couleur: 0xf0902f,
      rappel: () => this.agir(reclamerCoffreDore(p, this.eq)),
    });
    return lignes;
  }
}

