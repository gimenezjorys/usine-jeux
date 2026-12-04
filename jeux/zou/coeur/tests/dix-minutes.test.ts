// Un joueur simulé : un toucher par seconde, une graine achetée par toucher. Il ouvre le jardin suivant dès qu'il
// peut, vend quand le panier est plein ou qu'il lui manque des pièces, récolte, replante chaque parcelle libre avec
// la graine la plus rentable qu'il a, achète en boutique la plus rentable qu'il peut payer, et n'achète l'arrosoir
// ou le hérisson que s'ils coûtent moins de 10 % du jardin suivant (il économise).
import { test } from "node:test";
import assert from "node:assert/strict";
import { prochaineZone, quantite, zoneOuverte } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, avancerTemps, planter, etatParcelle, recolter, vendrePanier, ouvrirBoutique, acheterGraine,
  ameliorerZou, coutZou, ouvrirJardin, pieces, panierPlein, plante,
} from "../index.ts";
import type { Partie, EquilibrageZou } from "../index.ts";
import { equilibrage } from "./outils.ts";

const JOUR = 0;

// Pièces gagnées par seconde de parcelle occupée (les récoltes suivantes arrivent toutes les pousse / 2).
function rentabilite(eq: EquilibrageZou, id: string): number {
  const p = plante(eq, id);
  const prix = eq.ressources.find((r) => r.id === id)?.prixVente ?? 0;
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

function mure(p: Partie, eq: EquilibrageZou): number | undefined {
  const i = p.parcelles.findIndex((_, j) => etatParcelle(p, eq, j)?.etat === "mure");
  return i < 0 ? undefined : i;
}

function meilleure(eq: EquilibrageZou, ids: string[]): string | undefined {
  let choix: string | undefined;
  for (const id of ids) {
    if (rentabilite(eq, id) > 0 && (choix === undefined || rentabilite(eq, id) > rentabilite(eq, choix))) choix = id;
  }
  return choix;
}

function graines(p: Partie, eq: EquilibrageZou): number {
  let n = 0;
  for (const pl of eq.jardin.plantes) n += quantite(p.poche, pl.id);
  return n;
}

// Un toucher : la première chose utile.
function toucher(p: Partie, eq: EquilibrageZou): void {
  const zone = prochaineZone(p.etat, eq);
  if (zone !== undefined && ouvrirJardin(p, eq, zone.id).ok) return;
  const libres = parcellesLibres(p, eq);
  const manque = libres.length - graines(p, eq);
  const achat = meilleure(eq, ouvrirBoutique(p, eq).articles.filter((a) => a.prix <= pieces(p, eq)).map((a) => a.plante));
  if (p.panier.length > 0 && (panierPlein(p, eq) || (manque > 0 && achat === undefined))) {
    vendrePanier(p, eq, JOUR);
    return;
  }
  const i = mure(p, eq);
  if (i !== undefined) {
    recolter(p, eq, i);
    return;
  }
  const enPoche = meilleure(eq, eq.jardin.plantes.filter((pl) => quantite(p.poche, pl.id) > 0).map((pl) => pl.id));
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
  if (p.panier.length > 0) vendrePanier(p, eq, JOUR);
}

test("10 minutes : le Verger s'ouvre entre 1 et 4 minutes, la Serre entre 6 et 12", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  let verger = Infinity;
  let serre = Infinity;
  for (let t = 1; t <= 12 * 60; t++) {
    toucher(p, eq);
    avancerTemps(p, eq, 1);
    if (verger === Infinity && zoneOuverte(p.etat, "verger")) verger = t;
    if (serre === Infinity && zoneOuverte(p.etat, "serre")) serre = t;
  }
  assert.ok(verger >= 60 && verger <= 240, `Verger à ${verger} s`);
  assert.ok(serre >= 360 && serre <= 720, `Serre à ${serre} s`);
});
