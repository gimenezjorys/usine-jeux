// Le joueur simulé de J2 : un toucher par seconde, une graine achetée par toucher. Il ouvre le jardin suivant dès
// qu'il peut, vend quand le panier est plein ou qu'il lui manque des pièces, récolte, replante chaque parcelle libre
// avec la graine la plus rentable qu'il a, achète en boutique la plus rentable qu'il peut payer, et n'achète
// l'arrosoir ou le hérisson que s'ils coûtent moins de 10 % du jardin suivant (il économise).
// croiseur (J4) : il plante aussi ses hybrides, plante une graine à côté d'une plante de sa recette, garde une paire
// mûre jusqu'au butinage suivant, et, tant qu'une recette de ses jardins ouverts n'est pas trouvée, achète la
// graine qui manque à côté d'une partenaire déjà plantée, si elle coûte au plus le quart de ses pièces.
import { prochaineZone, quantite, zoneOuverte } from "../../../../commun/coeur/index.ts";
import {
  planter, etatParcelle, recolter, vendrePanier, ouvrirBoutique, acheterGraine, ameliorerZou, coutZou, ouvrirJardin,
  pieces, panierPlein, plante, hybrideDe, voisines,
} from "../index.ts";
import type { Partie, EquilibrageZou, ResultatVente } from "../index.ts";

export interface OptionsJoueur {
  croiseur: boolean;
  jour: number;
  ventes?: ResultatVente[]; // chaque vente y est notée
}

// Pièces gagnées par seconde de parcelle occupée (les récoltes suivantes arrivent toutes les pousse / 2).
export function rentabilite(eq: EquilibrageZou, id: string): number {
  const prix = eq.ressources.find((r) => r.id === id)?.prixVente ?? 0;
  const h = eq.jardin.hybrides.find((x) => x.id === id);
  if (h !== undefined) return prix / h.pousseSecondes;
  const p = plante(eq, id);
  if (p === undefined) return 0;
  return (p.recoltes * prix - p.prixGraine) / (p.pousseSecondes * (1 + (p.recoltes - 1) / 2));
}

function parcellesLibres(p: Partie, eq: EquilibrageZou): number[] {
  const libres: number[] = [];
  p.parcelles.forEach((_, i) => {
    const e = etatParcelle(p, eq, i);
    if (e !== undefined && e.ouvert && (e.etat === "vide" || e.etat === "fanee")) libres.push(i);
  });
  return libres;
}

// Une recette pas encore trouvée, dont les deux plantes sont des jardins ouverts.
function aChercher(p: Partie, eq: EquilibrageZou, a: string, b: string): boolean {
  const h = hybrideDe(eq, a, b);
  return h !== undefined && !p.recettes.includes(h.id) && h.recette.every((x) => zoneOuverte(p.etat, plante(eq, x)?.zone ?? ""));
}

// Une plante mûre gardée : à côté d'une partenaire d'une recette à chercher, encore en train de pousser, ou mûre
// aussi tant que Zou n'a pas butiné (le croiseur récolte la paire juste après le butinage).
function gardee(p: Partie, eq: EquilibrageZou, i: number): boolean {
  const apresButinage = p.butinage >= eq.jardin.croisements.intervalleSecondes - 1;
  const a = p.parcelles[i];
  return p.parcelles.some((b, j) => {
    const voisins = voisines(eq, i).includes(j) || voisines(eq, j).includes(i);
    if (a === undefined || !voisins || b.recoltes <= 0 || !aChercher(p, eq, a.plante, b.plante)) return false;
    return etatParcelle(p, eq, j)?.etat !== "mure" || !apresButinage;
  });
}

function mure(p: Partie, eq: EquilibrageZou, o: OptionsJoueur): number | undefined {
  const i = p.parcelles.findIndex((_, j) => etatParcelle(p, eq, j)?.etat === "mure" && !(o.croiseur && gardee(p, eq, j)));
  return i < 0 ? undefined : i;
}

function meilleure(eq: EquilibrageZou, ids: string[]): string | undefined {
  let choix: string | undefined;
  for (const id of ids) {
    if (rentabilite(eq, id) > 0 && (choix === undefined || rentabilite(eq, id) > rentabilite(eq, choix))) choix = id;
  }
  return choix;
}

function graines(p: Partie, eq: EquilibrageZou, o: OptionsJoueur): number {
  let n = 0;
  for (const pl of eq.jardin.plantes) n += quantite(p.poche, pl.id);
  if (o.croiseur) for (const h of eq.jardin.hybrides) n += quantite(p.poche, h.id);
  return n;
}

// Le croiseur : une parcelle libre à côté d'une partenaire plantée d'une recette à chercher, et la graine qui va avec.
function aCroiser(p: Partie, eq: EquilibrageZou, libres: number[]): { parcelle: number; graine: string } | undefined {
  const enVente = ouvrirBoutique(p, eq).articles.filter((a) => a.prix * 4 <= pieces(p, eq)).map((a) => a.plante);
  for (const i of libres) {
    for (const j of p.parcelles.map((_, k) => k)) {
      const voisin = voisines(eq, i).includes(j) || voisines(eq, j).includes(i);
      const partenaire = p.parcelles[j]?.plante ?? "";
      if (!voisin || partenaire === "" || (p.parcelles[j]?.recoltes ?? 0) <= 0) continue;
      const graine = eq.jardin.plantes.find((pl) => (quantite(p.poche, pl.id) > 0 || enVente.includes(pl.id)) && aChercher(p, eq, pl.id, partenaire));
      if (graine !== undefined) return { parcelle: i, graine: graine.id };
    }
  }
  return undefined;
}

// Un toucher : la première chose utile.
export function toucher(p: Partie, eq: EquilibrageZou, o: OptionsJoueur): void {
  const zone = prochaineZone(p.etat, eq);
  if (zone !== undefined && ouvrirJardin(p, eq, zone.id).ok) return;
  const libres = parcellesLibres(p, eq);
  const manque = libres.length - graines(p, eq, o);
  const achat = meilleure(eq, ouvrirBoutique(p, eq).articles.filter((a) => a.prix <= pieces(p, eq)).map((a) => a.plante));
  if (p.panier.length > 0 && (panierPlein(p, eq) || (manque > 0 && achat === undefined))) {
    vendre(p, eq, o);
    return;
  }
  const i = mure(p, eq, o);
  if (i !== undefined) {
    recolter(p, eq, i);
    return;
  }
  const croiser = o.croiseur ? aCroiser(p, eq, libres) : undefined;
  if (croiser !== undefined) {
    if (quantite(p.poche, croiser.graine) === 0) acheterGraine(p, eq, croiser.graine);
    else planter(p, eq, croiser.parcelle, croiser.graine);
    return;
  }
  const ids = eq.jardin.plantes.map((pl) => pl.id);
  if (o.croiseur) ids.push(...eq.jardin.hybrides.map((h) => h.id));
  const enPoche = meilleure(eq, ids.filter((id) => quantite(p.poche, id) > 0));
  if (libres[0] !== undefined && enPoche !== undefined) {
    planter(p, eq, libres[0], enPoche);
    return;
  }
  if (manque > 0 && achat !== undefined) {
    acheterGraine(p, eq, achat);
    return;
  }
  const cible = zone === undefined ? Infinity : zone.cout;
  for (const id of ["arrosoir", "herisson"]) {
    const cout = coutZou(p, eq, id);
    if (cout !== undefined && cout <= cible * 0.1 && ameliorerZou(p, eq, id).ok) return;
  }
  if (p.panier.length > 0) vendre(p, eq, o);
}

function vendre(p: Partie, eq: EquilibrageZou, o: OptionsJoueur): void {
  const r = vendrePanier(p, eq, o.jour);
  if (o.ventes !== undefined) o.ventes.push(r);
}
