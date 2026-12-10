// Le fond du monde (mission T1) et les cas limites : sac plein au fond, dynamite au bord et sur la dalle,
// robot hors ligne plus d'une heure, horloge du téléphone reculée, deux onglets qui sauvegardent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, toucher, fondDuMonde, prixDalle, briserDalle, lancerDynamite, etatCase, sauvegarderPartie, chargerPartie,
  ouvrirCoffre, coffreDisponible, vendreSac, ameliorerTatou, remonter, allerAuMarchand, avancerTemps, capacite,
} from "../index.ts";
import type { EquilibrageTatou, Partie, SauvegardeTatouBrute } from "../index.ts";
import { equilibrage } from "./outils.ts";

const COUCHES = ["argile", "roche", "cristal", "magma"];

function rangees(eq: EquilibrageTatou): number {
  let n = 0;
  for (const couche of eq.creusage.couches) n += couche.rangees;
  return n;
}

// Toutes les couches ouvertes, Tatou juste au-dessus de la dalle finale, griffes au maximum.
function auFond(eq: EquilibrageTatou): Partie {
  const p = creerPartie(eq, 7);
  for (const zone of COUCHES) p.etat.zones.push(zone);
  for (const a of eq.creusage.ameliorations) p.ameliorations[a.id] = a.niveauMax;
  p.y = rangees(eq) - 2;
  p.record = p.y;
  return p;
}

const relire = (p: Partie, eq: EquilibrageTatou, instant: number, maintenant: number) =>
  chargerPartie(eq, JSON.parse(JSON.stringify(sauvegarderPartie(p, eq, instant))) as SauvegardeTatouBrute, maintenant);

test("fond du monde : pas au début, ni tant qu'une couche reste fermée", () => {
  const eq = equilibrage();
  assert.equal(fondDuMonde(creerPartie(eq, 1), eq), false);
  const p = auFond(eq);
  p.etat.zones.pop();
  assert.equal(fondDuMonde(p, eq), false);
});

test("fond du monde : la dalle finale ne se paie pas, ne se brise pas, et Tatou y est arrivé", () => {
  const eq = equilibrage();
  const p = auFond(eq);
  assert.equal(fondDuMonde(p, eq), true);
  assert.equal(prixDalle(p, eq), undefined);
  assert.deepEqual(toucher(p, eq, "bas"), { type: "dalle", couche: eq.creusage.couches.length - 1, prix: undefined });
  p.etat.stock[eq.monnaie] = 1e9;
  assert.equal(briserDalle(p, eq), false);
  assert.equal(p.y, rangees(eq) - 2);
});

test("fond du monde : la partie continue (vendre, améliorer, coffre, robot) et il reste vrai après une recharge", () => {
  const eq = equilibrage();
  const p = auFond(eq);
  for (const a of eq.creusage.ameliorations) p.ameliorations[a.id] = 0;
  p.sac["rubis"] = 2;
  assert.equal(remonter(p, eq), true);
  avancerTemps(p, eq, eq.creusage.trajetSecondes + 1);
  assert.ok(allerAuMarchand(p));
  assert.ok(vendreSac(p, eq, 20000) > 0);
  p.etat.stock[eq.monnaie] = 1e6;
  assert.equal(ameliorerTatou(p, eq, "griffes"), true);
  assert.ok(ouvrirCoffre(p, eq, 20000) > 0);
  p.etat.niveaux["robot"] = 1;
  const q = relire(p, eq, 100, 160)!;
  assert.ok(q.gainHorsLigne > 0);
  assert.equal(fondDuMonde(q.partie, eq), true);
  assert.equal(q.partie.record, rangees(eq) - 2);
});

test("une couche ajoutée sous le Magma (semaine 2) rouvre la descente", () => {
  const eq = equilibrage();
  const p = auFond(eq);
  const magma = eq.creusage.couches[eq.creusage.couches.length - 1]!;
  eq.zones.push({ id: "coeurTerre", cout: 100 } as (typeof eq.zones)[number]);
  eq.creusage.couches.push({ ...magma, zone: "coeurTerre" });
  assert.equal(fondDuMonde(p, eq), false);
});

test("cas limite : sac plein au fond, une case à minerai n'est pas creusée (rien de perdu), la terre seule oui", () => {
  const eq = equilibrage();
  const p = auFond(eq);
  p.x = 0;
  p.sac["galet"] = capacite(p, eq);
  const avecMinerai = etatCase(p, eq, 1, p.y).minerai !== undefined;
  let r = toucher(p, eq, "droite");
  for (let i = 0; i < 30 && r.type === "fissure"; i++) r = toucher(p, eq, "droite");
  assert.equal(r.type, avecMinerai ? "sacPlein" : "casse");
  if (r.type === "casse") assert.equal(r.butin, undefined);
  assert.equal(quantite(p.sac, "galet"), capacite(p, eq));
  assert.equal(toucher(p, eq, "bas").type, "dalle");
});

test("cas limite : dynamite au bord de la grille et sur la dalle finale", () => {
  const eq = equilibrage();
  const p = auFond(eq);
  p.x = 0;
  p.charges = 1;
  const r = lancerDynamite(p, eq);
  assert.ok(r.cassees.every((c) => c.x >= 0 && c.y < rangees(eq) - 1));
  assert.equal(etatCase(p, eq, 0, rangees(eq) - 1).type, "dalle");
  assert.equal(p.y, rangees(eq) - 2);
  // Sur la dalle, rien d'autre à casser : la charge n'est pas perdue.
  const q = auFond(eq);
  q.x = 0;
  q.trous["0:" + q.y] = 9999; // la case de Tatou et sa voisine : déjà creusées
  q.trous["1:" + q.y] = 9999;
  q.charges = 1;
  assert.equal(lancerDynamite(q, eq).cassees.length, 0);
  assert.equal(q.charges, 1);
});

test("cas limite : robot hors ligne plus d'une heure, gain plafonné à la durée maximale", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.etat.niveaux["robot"] = 3;
  const uneHeure = relire(p, eq, 0, eq.horsLigne.dureeMaxSecondes)!.gainHorsLigne;
  const dixHeures = relire(p, eq, 0, 10 * eq.horsLigne.dureeMaxSecondes)!.gainHorsLigne;
  assert.ok(uneHeure > 0);
  assert.equal(dixHeures, uneHeure);
});

test("cas limite : horloge du téléphone reculée, aucun gain négatif et aucun coffre deux fois", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.etat.niveaux["robot"] = 3;
  p.etat.stock[eq.monnaie] = 500;
  const recule = relire(p, eq, 10000, 4000)!;
  assert.equal(recule.gainHorsLigne, 0);
  assert.equal(quantite(recule.partie.etat.stock, eq.monnaie), 500);
  assert.ok(ouvrirCoffre(p, eq, 20000) > 0);
  assert.equal(ouvrirCoffre(p, eq, 20000), 0);
  assert.equal(coffreDisponible(p, 19999), false);
  assert.equal(ouvrirCoffre(p, eq, 19999), 0);
  const relu = relire(p, eq, 10000, 10000)!.partie;
  assert.equal(ouvrirCoffre(relu, eq, 20000), 0);
});

test("cas limite : deux onglets qui sauvegardent, la plus récente gagne", () => {
  const eq = equilibrage();
  const stockage: { [cle: string]: string } = {};
  const onglet = (pieces: number, instant: number): void => {
    const p = creerPartie(eq, 1);
    p.etat.stock[eq.monnaie] = pieces;
    stockage["usine.tatou"] = JSON.stringify(sauvegarderPartie(p, eq, instant));
  };
  onglet(50, 100);
  onglet(80, 200);
  const q = chargerPartie(eq, JSON.parse(stockage["usine.tatou"]!) as SauvegardeTatouBrute, 200)!;
  assert.equal(quantite(q.partie.etat.stock, eq.monnaie), 80);
});
