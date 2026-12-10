// Les fenêtres de Zou (commun/web/fenetre.ts) : la boutique de graines et son compte à rebours, les améliorations,
// les jardins, l'album (album.ts), les défis du jour et le coffre doré, une fenêtre d'information (retour hors ligne,
// coffre du jour), les réglages et la renaissance (commun/web/renaissance.ts).
// Les règles sont celles du cœur : une fenêtre affiche, appelle une action et montre son { ok, raison }.
import Phaser from "phaser";
import { creerFenetre } from "../../../commun/web/fenetre.ts";
import type { CouleursFenetre, Fenetre, LigneFenetre } from "../../../commun/web/fenetre.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { changerLangue } from "../../../commun/web/lancer.ts";
import { creerFenetreRenaissance } from "../../../commun/web/renaissance.ts";
import type { FenetreRenaissance } from "../../../commun/web/renaissance.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import { quantite } from "../../../commun/coeur/index.ts";
import {
  acheterGraine, ameliorerZou, coutZou, defisDuJour, etatCoffreDore, jardinsOuverts, niveauZou, ouvrirBoutique, ouvrirJardin, pieces,
  prixJardin, reclamerCoffreDore, reclamerDefi, peutRenaitre,
} from "../coeur/index.ts";
import type { EquilibrageZou, Partie, Resultat, ResultatDefi } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { CartesAlbum } from "./album.ts";
import { creerBoutonZou } from "./boutons.ts";
import { couleur } from "./dessin.ts";

export type NomFenetre = "boutique" | "ameliorations" | "jardins" | "album" | "defis" | "info" | "reglages" | "renaissance";

export interface LiensFenetres {
  partie(): Partie;
  resultat(r: Resultat, valeurs?: Record<string, number>): void; // ok : sauvegarde et affichage ; sinon la raison
  quandChange(): void;
  enregistrer(): void;
  effacer(): void;
  jardinOuvert(): void;
  jour(): number;
  ligneReassort(): LigneFenetre | undefined; // la pub « Réassort » (pubs.ts), si elle peut être proposée
  gagne(pieces: number): void; // un défi ou le coffre doré payé : la pluie de pièces
  renaitre(): void; // « Renaître » confirmé : la scène remplace la partie
  boostAchete(): void; // un boost de renaissance acheté : son et sauvegarde
}

export const CLE_MUSIQUE = "usine.zou.musique";

const F = apparence.fenetre;

// Les couleurs des fenêtres : le crème et le brun des boutons et des bulles du jeu.
export function couleursFenetre(): Partial<CouleursFenetre> {
  return {
    voile: couleur(F.voile), cadre: couleur(F.cadre), bord: couleur(apparence.contour), texte: apparence.boutons.texte, doux: F.doux,
    bouton: couleur(apparence.couleurs.boutique), fermer: couleur(F.fermer),
  };
}

// Le cadre d'une fenêtre au style des boutons : liseré clair dedans, et le titre sur un ruban vert brodé de brun.
// lisere : faux pour une fenêtre ajustée à ses lignes, dont le cadre dessine déjà le liseré à sa hauteur.
export function decorer(scene: Phaser.Scene, f: Fenetre, lisere = true): Fenetre {
  const L = reglages.largeur;
  const haut = (reglages.hauteur - F.hauteur) / 2;
  const g = scene.add.graphics();
  if (lisere) g.lineStyle(3, 0xffffff, 0.8).strokeRoundedRect((L - F.largeur) / 2 + 10, haut + 10, F.largeur - 20, F.hauteur - 20, 20);
  const r = F.ruban;
  const x = L / 2 - r.largeur / 2;
  const y = haut + 44 - r.hauteur / 2;
  g.fillStyle(couleur(r.dessous)).fillRoundedRect(x, y + 6, r.largeur, r.hauteur, r.hauteur / 2)
    .fillStyle(couleur(r.couleur)).fillRoundedRect(x, y, r.largeur, r.hauteur, r.hauteur / 2)
    .fillStyle(0xffffff, 0.35).fillRoundedRect(x + 16, y + 6, r.largeur - 32, r.hauteur * 0.32, r.hauteur * 0.16)
    .lineStyle(4, couleur(apparence.contour)).strokeRoundedRect(x, y, r.largeur, r.hauteur, r.hauteur / 2);
  f.conteneur.addAt(g, 2);
  const titre = f.conteneur.getAt(3);
  if (titre instanceof Phaser.GameObjects.Text) titre.setColor(r.texte).setStroke(apparence.contour, 7).setFontSize(F.tailleTitre);
  return f;
}

export class Fenetres {
  readonly f: Record<NomFenetre, Fenetre>;
  private ctx: Contexte;
  private eq: EquilibrageZou;
  private liens: LiensFenetres;
  private reassortAffiche = "";
  private annonceTics = 0; // secondes pendant lesquelles le sous-titre de la boutique garde une annonce
  private articlesMax = 0; // le plus de graines montrées dans la boutique depuis le début de la partie
  private confirmer = false;
  private album: CartesAlbum;
  private renaissance: FenetreRenaissance;

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageZou, liens: LiensFenetres) {
    this.ctx = ctx;
    this.eq = eq;
    this.liens = liens;
    const { t } = ctx.textes;
    // ajuster : la fenêtre à la taille de ses lignes (Z7 : coffre et boutique n'ont plus de grand vide).
    const nouvelle = (titre: string, fermer = t("boutons.fermer"), ajuster = false): Fenetre => decorer(scene,
      creerFenetre(scene, { titre, fermer, quandChange: () => liens.quandChange(), bouton: creerBoutonZou, couleurs: couleursFenetre(), ajuster, lisere: ajuster }),
      !ajuster);
    this.renaissance = creerFenetreRenaissance(scene, {
      textes: ctx.textes, reglage: eq.renaissance, etat: () => liens.partie().renaissance, pieces: () => pieces(liens.partie(), eq),
      peutRenaitre: () => peutRenaitre(liens.partie(), eq), renaitre: () => liens.renaitre(), quandAchat: () => liens.boostAchete(),
      quandChange: () => liens.quandChange(), fenetre: { bouton: creerBoutonZou, couleurs: couleursFenetre() },
    });
    decorer(scene, this.renaissance.fenetre);
    this.f = {
      boutique: nouvelle(t("boutique.titre"), t("boutons.fermer"), true),
      ameliorations: nouvelle(t("boutons.ameliorer")),
      jardins: nouvelle(t("jardins.titre")),
      album: nouvelle(t("album.titre")),
      defis: nouvelle(t("defis.titre"), t("boutons.fermer"), true),
      info: nouvelle("", t("boutons.super"), true),
      reglages: nouvelle(t("reglages.titre")),
      renaissance: this.renaissance.fenetre,
    };
    this.album = new CartesAlbum(scene, ctx, eq, this.f.album);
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
  // pub : la ligne « Hérisson × 2 » ou « Coffre × 2 » (pubs.ts).
  info(titre: string, lignes: string[], pub?: LigneFenetre): void {
    this.f.info.titre(titre);
    this.f.info.lignes([...lignes.map((texte) => ({ texte })), ...(pub ? [pub] : [])]);
    this.ouvrir("info");
  }

  // Appelé chaque seconde : le compte à rebours de la boutique, et sa liste refaite au réassort.
  tic(): void {
    if (!this.f.boutique.ouverte()) return;
    const p = this.liens.partie();
    if (this.signatureBoutique(p) !== this.reassortAffiche) this.rafraichir("boutique");
    else this.sousTitreBoutique();
  }

  rafraichir(nom: NomFenetre | undefined = this.ouverte()): void {
    if (nom === "boutique") this.remplirBoutique();
    if (nom === "ameliorations") this.remplirAmeliorations();
    if (nom === "jardins") this.remplirJardins();
    if (nom === "reglages") this.remplirReglages();
    if (nom === "album") this.album.remplir(this.f.album, this.liens.partie());
    if (nom === "defis") this.remplirDefis();
    if (nom === "renaissance") this.renaissance.rafraichir();
  }

  // Les 3 défis du jour (barre, récompense, « Récupérer ») et le coffre doré des trois.
  private remplirDefis(): void {
    const { t, nombre } = this.ctx.textes;
    const p = this.liens.partie();
    const jour = this.liens.jour();
    const payer = (r: ResultatDefi): void => {
      this.liens.resultat(r);
      if (r.ok) this.liens.gagne(r.pieces);
      this.remplirDefis();
    };
    const lignes = defisDuJour(p, this.eq, jour).map((d) => ({
      texte: t(`defis.${d.id}`, { n: nombre(d.cible) }),
      detail: `${nombre(Math.min(d.avance, d.cible))}/${nombre(d.cible)} · +${nombre(d.recompense)}`,
      icone: "objet-defis",
      bouton: d.paye ? "✓" : t("defis.reclamer"),
      actif: d.fait && !d.paye,
      rappel: () => payer(reclamerDefi(this.liens.partie(), this.eq, this.liens.jour(), d.id)),
    }));
    const dore = etatCoffreDore(p, this.eq, jour);
    lignes.push({
      texte: t("defis.coffreDore"),
      icone: "objet-coffre",
      detail: dore.paye ? t("defis.demain") : t("affichage.prix", { n: nombre(dore.pieces) }),
      bouton: dore.paye ? "✓" : t("boutons.recuperer"),
      actif: dore.pret && !dore.paye,
      rappel: () => payer(reclamerCoffreDore(this.liens.partie(), this.eq, this.liens.jour())),
    });
    this.f.defis.lignes(lignes.map((l, i) => (i === lignes.length - 1 ? { ...l, couleur: couleur(apparence.couleurs.coffre) } : l)));
  }

  // Une annonce (« La boutique s'est remplie ! ») à la place du compte à rebours, quelques secondes.
  annoncerBoutique(texte: string): void {
    this.annonceTics = apparence.annonceBoutiqueSecondes;
    this.f.boutique.sousTitre(texte);
  }

  private sousTitreBoutique(): void {
    if (this.annonceTics > 0) {
      this.annonceTics -= 1;
      return;
    }
    const reste = Math.ceil(ouvrirBoutique(this.liens.partie(), this.eq).avantReassort);
    const m = `${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, "0")}`;
    this.f.boutique.sousTitre(this.ctx.textes.t("boutique.reassort", { m }));
  }

  private remplirBoutique(): void {
    const { t, nombre } = this.ctx.textes;
    const p = this.liens.partie();
    this.reassortAffiche = this.signatureBoutique(p);
    const { articles } = ouvrirBoutique(p, this.eq);
    this.sousTitreBoutique();
    const pub = this.liens.ligneReassort();
    const enPlus = pub ? [pub] : [];
    if (articles.length === 0) {
      this.f.boutique.lignes([{ texte: t("boutique.vide") }, ...enPlus]);
      return;
    }
    this.f.boutique.lignes([...articles.map((a) => {
      const stock = a.sansLimite ? t("affichage.sansLimite") : a.quantite > 0 ? t("boutique.stock", { n: a.quantite }) : t("boutique.epuise");
      return {
        texte: `${t(`plantes.${a.plante}.nom`)} (${quantite(p.poche, a.plante)})`,
        icone: `plante-${a.plante}-2`,
        detail: `${t("affichage.prix", { n: nombre(a.prix) })} · ${stock}`,
        bouton: t("boutons.acheter"),
        actif: (a.sansLimite || a.quantite > 0) && pieces(p, this.eq) >= a.prix,
        rappel: () => {
          this.liens.resultat(acheterGraine(this.liens.partie(), this.eq, a.plante));
          this.remplirBoutique();
        },
      };
    }), ...this.cales(articles.length), ...enPlus]);
  }

  // Une graine épuisée quitte la liste : des lignes vides gardent la pub « Réassort » à sa place, pour qu'un doigt
  // qui touchait « Acheter » ne la lance jamais par erreur (gardé toute la partie, même d'une ouverture à l'autre).
  private cales(nombre: number): LigneFenetre[] {
    this.articlesMax = Math.max(this.articlesMax, nombre);
    return Array.from({ length: this.articlesMax - nombre }, () => ({ texte: "" }));
  }

  // Les identifiants : les améliorations du jardin, puis le hérisson (l'objet du cœur commun).
  private ameliorations(): string[] {
    return [...this.eq.jardin.ameliorations.map((a) => a.id), ...this.eq.objets.map((o) => o.id)];
  }

  // Ce que gagne un niveau de plus (« +8 % », « +5 places », « +0,5 pièce par seconde »).
  private effet(id: string): number {
    const a = this.eq.jardin.ameliorations.find((x) => x.id === id);
    if (a === undefined) return this.eq.objets.find((o) => o.id === id)?.gainParSeconde ?? 0;
    return a.parNiveau < 1 ? Math.round(a.parNiveau * 1000) / 10 : a.parNiveau;
  }

  private remplirAmeliorations(): void {
    const { t, nombre } = this.ctx.textes;
    const p = this.liens.partie();
    this.f.ameliorations.lignes(this.ameliorations().map((id) => {
      const cout = coutZou(p, this.eq, id);
      return {
        texte: `${t(`ameliorations.${id}.nom`)} · ${t("affichage.niveau", { n: niveauZou(p, this.eq, id) })}`,
        icone: `objet-${id}`,
        detail: t(`ameliorations.${id}.effet`, { n: this.effet(id) }),
        bouton: cout === undefined ? t("affichage.niveauMax") : t("affichage.prix", { n: nombre(cout) }),
        actif: cout !== undefined && pieces(p, this.eq) >= cout,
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
    const ouverts = jardinsOuverts(p, this.eq);
    this.f.jardins.lignes(this.eq.zones.map((zone, i) => {
      const nom = t(`jardins.${zone.id}.nom`);
      const icone = `sol-${zone.id}-arrose`;
      if (i < ouverts) return { texte: nom, detail: t("jardins.etatOuvert"), icone };
      const prix = t("affichage.prix", { n: nombre(zone.cout) });
      if (i > ouverts) return { texte: nom, detail: `${t("jardins.ferme")} · ${prix}`, icone };
      return {
        texte: nom, icone, detail: prix, bouton: t("boutons.ouvrir"), actif: pieces(p, this.eq) >= (prixJardin(p, this.eq, zone.id) ?? 0),
        couleur: couleur(apparence.couleurs.jardins),
        rappel: () => {
          const r = ouvrirJardin(this.liens.partie(), this.eq, zone.id);
          this.liens.resultat(r);
          if (r.ok) {
            this.f.jardins.fermer();
            this.liens.jardinOuvert();
          }
        },
      };
    }));
  }

  // Le réassort en cours et ce qu'il reste : la liste de la boutique est refaite quand elle change.
  private signatureBoutique(p: Partie): string {
    return `${p.boutique.numero}.${JSON.stringify(p.boutique.stock)}`;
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
        texte: t("reglages.langue"), bouton: t("boutons.langue"),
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
