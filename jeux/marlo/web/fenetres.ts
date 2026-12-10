// Les fenêtres de Marlo : boutique (améliorations et appâts), aquarium (qui y nage, qui sort), carnet (une page par
// eau, avec silhouettes et indices), défis du jour et coffre doré, réglages, et une fenêtre d'information (retour,
// coffre du jour, avec leur pub « × 2 »), et la renaissance (la fenêtre commune, commun/web/renaissance.ts).
// Rien n'est calculé ici : tout vient du cœur.
import Phaser from "phaser";
import { creerFenetre } from "../../../commun/web/fenetre.ts";
import type { Fenetre, LigneFenetre } from "../../../commun/web/fenetre.ts";
import { changerLangue } from "../../../commun/web/lancer.ts";
import { creerClassementWeb } from "../../../commun/web/classement.ts";
import type { ClassementWeb } from "../../../commun/web/classement.ts";
import type { BonusWeb } from "../../../commun/web/bonus.ts";
import { creerBonusMarlo } from "./bonus.ts";
import { creerFenetreRenaissance } from "../../../commun/web/renaissance.ts";
import type { FenetreRenaissance } from "../../../commun/web/renaissance.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import {
  coutMarlo, ameliorerMarlo, acheterAppat, choisirAppat, prixLotAppat, capaciteSeau, capaciteAquarium, gainAquarium,
  mettreEnAquarium, progresCarnet, prixVente, carnetDe, defisDuJour, reclamerDefi, etatCoffreDore, reclamerCoffreDore,
  peutRenaitre,
} from "../coeur/index.ts";
import type { EquilibrageMarlo, Partie, Resultat, Prise } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { COULEURS, habillerFenetre } from "./habillage.ts";
import type { Habillage, IconeLigne } from "./habillage.ts";
import { couleurRarete } from "./dessin.ts";

const TF = apparence.theme.fenetre;
const ICONES = apparence.theme.iconesLignes as Record<string, string>;
const icone = (id: string): IconeLigne | undefined => (ICONES[id] ? { cle: ICONES[id] } : undefined);

export type NomFenetre = "boutique" | "aquarium" | "carnet" | "defis" | "reglages" | "info" | "renaissance" | "classement" | "bonus";

export interface LiensFenetres {
  partie(): Partie;
  apres(r: Resultat): void; // le résultat d'une action (raison affichée, pièces qui volent)
  quandChange(): void;
  effacer(): void;
  enregistrer(): void;
  renaitre(): void; // « Renaître » confirmé : la scène remplace la partie
  son(genre: string): void; // le son d'une annonce du classement
  calme(): boolean; // aucune ligne à l'eau : un bouton de pub peut s'afficher (règle CrazyGames)
}

export class Fenetres {
  f: Record<NomFenetre, Fenetre>;
  private habits = {} as Record<NomFenetre, Habillage>;
  private renaissance: FenetreRenaissance;
  bonus: BonusWeb; // le cadeau, le boost × 2, le prochain objectif (./bonus.ts)
  classement: ClassementWeb; // la ligue des rivaux IA : bandeau, alertes et fenêtre (commun/web/classement.ts)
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
    const couleurs = { cadre: COULEURS.papier, bord: COULEURS.contour, bouton: COULEURS.cadre, texte: apparence.theme.texte, doux: apparence.theme.doux };
    const fenetre = (titre: string, fermer = t("boutons.fermer"), taille: { largeur: number; hauteur: number } = TF): Fenetre => creerFenetre(scene, {
      titre, fermer, profondeur: 80, couleurs, largeur: taille.largeur, hauteur: taille.hauteur,
      quandChange: (ouverte) => {
        if (!ouverte) { this.choisirSortie = false; this.confirmer = false; }
        liens.quandChange();
      },
    });
    this.renaissance = creerFenetreRenaissance(scene, {
      textes: ctx.textes, reglage: eq.renaissance, etat: () => liens.partie().renaissance, pieces: () => liens.partie().pieces,
      peutRenaitre: () => peutRenaitre(liens.partie(), eq), renaitre: () => liens.renaitre(),
      quandAchat: () => {
        liens.apres({ ok: true, gain: 0 });
        liens.enregistrer();
      },
      quandChange: () => liens.quandChange(),
      fenetre: { profondeur: 80, couleurs, largeur: TF.largeur, hauteur: TF.hauteur },
    });
    this.classement = creerClassementWeb(scene, {
      textes: ctx.textes, portail: ctx.portail, reglage: eq.classement, etat: () => liens.partie().classement,
      x: apparence.classement.x, y: apparence.classement.y, enregistrer: () => liens.enregistrer(),
      son: (genre) => liens.son(genre), calme: () => liens.calme(),
      quandChange: () => liens.quandChange(),
      fenetre: { profondeur: 80, couleurs, largeur: TF.largeur, hauteur: TF.hauteur },
    });
    this.bonus = creerBonusMarlo(scene, ctx, eq, {
      partie: () => liens.partie(), calme: () => liens.calme(), bloque: () => this.ouverte() !== undefined,
      son: (genre) => liens.son(genre === "cadeau" ? "fin" : genre === "boost" ? "monte" : "proche"),
      enregistrer: () => liens.enregistrer(), quandChange: () => liens.quandChange(),
    }, couleurs);
    this.f = {
      boutique: fenetre(t("boutons.boutique")),
      aquarium: fenetre(t("aquarium.titre")),
      carnet: fenetre(t("carnet.titre")),
      defis: fenetre(t("defis.titre")),
      reglages: fenetre(t("reglages.titre")),
      info: fenetre("", t("retour.merci"), TF.info),
      renaissance: this.renaissance.fenetre,
      classement: this.classement.fenetre,
      bonus: this.bonus.fenetre,
    };
    for (const nom of Object.keys(this.f) as NomFenetre[]) {
      if (nom === "bonus") continue; // la fenêtre du cadeau s'ajuste à ses deux lignes : pas d'habit à la taille fixe
      const taille = nom === "info" ? TF.info : TF;
      this.habits[nom] = habillerFenetre(scene, this.f[nom], taille.largeur, taille.hauteur);
    }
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
  info(titre: string, texte: string, bouton?: string, action?: () => void, ligne = ""): void {
    this.actionInfo = action;
    const f = this.f.info;
    this.infoLignes(titre, texte, bouton ? [{ texte: ligne, bouton, rappel: () => { f.fermer(); this.actionInfo?.(); } }] : []);
    // M15 : avant d'ouvrir le coffre, on n'a encore rien gagné : « Fermer », pas « Super ! ».
    if (bouton) f.boutonFermer.etiquette.setText(this.ctx.textes.t("boutons.fermer"));
  }

  // Une fenêtre d'information avec ses lignes (la pub « × 2 » du retour ou du coffre).
  infoLignes(titre: string, texte: string, lignes: LigneFenetre[]): void {
    const f = this.f.info;
    f.boutonFermer.etiquette.setText(this.ctx.textes.t("retour.merci"));
    f.titre(titre);
    f.sousTitre(texte);
    f.lignes(lignes);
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
    if (nom === "defis") this.majDefis();
    if (nom === "reglages") this.majReglages();
    if (nom === "renaissance") this.renaissance.rafraichir();
    if (nom === "classement") this.classement.actualiser();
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
    this.habits.boutique.icones([...this.eq.ameliorations.map((a) => icone(a.id)), ...this.eq.appats.filter((x) => x.lot > 0).map((a) => icone(a.id))]);
    this.f.boutique.lignes(lignes);
  }

  // Un poisson dans une ligne : son image (ou sa silhouette s'il n'est pas encore pêché), liseré de sa rareté.
  private iconePoisson(id: string, trouve: boolean): IconeLigne {
    const rarete = this.eq.ressources.find((x) => x.id === id)?.rarete ?? "commun";
    return { cle: `poisson-${id}`, ombre: !trouve, accent: couleurRarete(rarete) };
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
    this.f.aquarium.sousTitre(`${t("aquarium.places", { n: p.aquarium.length, max })} · ${t("aquarium.gain", { n: gainAquarium(p, this.eq) * 60 })}`);
    if (p.aquarium.length === 0) {
      this.f.aquarium.lignes([{ texte: t("aquarium.vide") }]);
      return;
    }
    this.habits.aquarium.icones(p.aquarium.map((prise) => this.iconePoisson(prise.poisson, true)));
    this.f.aquarium.lignes(p.aquarium.map((prise, i) => ({
      texte: this.nomPrise(prise),
      detail: `${t("peche.taille", { n: prise.taille })} · ${t("aquarium.gain", { n: (prise.prix * 60) / this.eq.aquarium.diviseur })}`,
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

  // Une page par eau : silhouette (« ??? ») tant que le poisson n'est pas pêché, l'indice d'un légendaire toujours lisible,
  // record, pastilles de variantes et bonus de prix.
  private majCarnet(): void {
    const { t } = this.ctx.textes;
    const p = this.liens.partie();
    const eau = this.eq.zones[this.page]?.id ?? "etang";
    const carnet = carnetDe(p, this.eq);
    const { trouves, total } = progresCarnet(p, this.eq);
    const complete = carnet.eauxCompletes.includes(eau) ? " ✓" : "";
    this.f.carnet.titre(`${t("carnet.titre")} · ${t(`eaux.${eau}`)}${complete}`);
    this.f.carnet.sousTitre(t("carnet.progres", { n: trouves, total }));
    const lignes: LigneFenetre[] = carnet.pages.filter((page) => page.eau === eau).map((page) => {
      const indice = page.indice !== undefined ? t(`poissons.${page.poisson}.indice`) : "";
      if (!page.trouve) return { texte: `${t("carnet.inconnu")} · ${t(`rarete.${page.rarete}`)}`, detail: indice || " " };
      const pastilles = page.pastilles.map((v) => `● ${t(`variantes.${v}`)}`).join(" ");
      return {
        texte: `${t(`poissons.${page.poisson}.nom`)} · ${t(`rarete.${page.rarete}`)}`,
        detail: [t("carnet.record", { n: page.record }), t("carnet.pris", { n: page.pris }), pastilles,
          page.bonus > 0 ? t("carnet.bonus", { n: Math.round(page.bonus * 100) }) : ""].filter((x) => x).join(" · "),
      };
    });
    this.habits.carnet.icones(carnet.pages.filter((page) => page.eau === eau).map((page) => this.iconePoisson(page.poisson, page.trouve)));
    lignes.push({ texte: t("eaux.suivante"), bouton: "▶", rappel: () => {
      this.page = (this.page + 1) % this.eq.zones.length;
      this.majCarnet();
    } });
    this.f.carnet.lignes(lignes);
  }

  // Les 3 défis du jour (« Prendre » quand c'est fait) et le coffre doré quand les trois sont faits.
  private majDefis(): void {
    const { t, nombre } = this.ctx.textes;
    const p = this.liens.partie();
    const lignes: LigneFenetre[] = defisDuJour(p, this.eq).map((d) => ({
      texte: t(`defis.${d.id}`, { n: nombre(d.cible) }),
      detail: `${t("defis.progres", { a: nombre(Math.min(d.avance, d.cible)), b: nombre(d.cible) })} · 🪙 ${nombre(d.recompense)}`,
      bouton: d.paye ? t("defis.fait") : t("defis.reclamer"),
      actif: d.fait && !d.paye,
      rappel: () => this.agir(reclamerDefi(p, this.eq, d.id)),
    }));
    const coffre = etatCoffreDore(p, this.eq);
    lignes.push({
      texte: t("defis.coffreDore"),
      detail: coffre.paye ? t("coffre.demain") : coffre.pret ? t("defis.coffrePret") : t("defis.coffreVide"),
      bouton: coffre.paye ? t("defis.fait") : `🪙 ${nombre(coffre.pieces)}`,
      actif: coffre.pret && !coffre.paye,
      couleur: 0xd9a400,
      rappel: () => this.agir(reclamerCoffreDore(p, this.eq)),
    });
    this.f.defis.sousTitre("");
    this.habits.defis.icones([...defisDuJour(p, this.eq).map((d) => icone(d.id)), icone("coffreDore")]);
    this.f.defis.lignes(lignes);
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
