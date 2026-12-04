import { test } from "node:test";
import assert from "node:assert/strict";
import { creerDefis, tirerDefis, compterDefi, reclamerDefi, coffreDore, ouvrirCoffreDore } from "../index.ts";
import type { ModeleDefi } from "../index.ts";

const modeles: ModeleDefi[] = [
  { id: "recolter", cible: 40, recompense: 160 },
  { id: "mutations", cible: 3, recompense: 160 },
  { id: "croisement", cible: 1, recompense: 160 },
  { id: "vendre", cible: 120, recompense: 160 },
  { id: "geantes", cible: 2, recompense: 160 },
];

test("tirage : les mêmes pour tout le monde le même jour, sans doublon, compteurs à zéro", () => {
  const a = tirerDefis(modeles, 300, 3);
  assert.deepEqual(a, tirerDefis(modeles, 300, 3));
  assert.equal(a.jour, 300);
  assert.equal(a.liste.length, 3);
  assert.equal(new Set(a.liste.map((d) => d.id)).size, 3);
  for (const d of a.liste) assert.equal(d.avance, 0);
  let differents = 0;
  for (let jour = 0; jour < 30; jour++) {
    if (tirerDefis(modeles, jour, 3).liste.map((d) => d.id).join() !== a.liste.map((d) => d.id).join()) differents += 1;
  }
  assert.ok(differents > 10);
});

test("tirage : moins de modèles que demandé, aucun modèle, jour abîmé", () => {
  assert.equal(tirerDefis(modeles.slice(0, 2), 5, 3).liste.length, 2);
  assert.equal(tirerDefis([], 5, 3).liste.length, 0);
  assert.deepEqual(tirerDefis(modeles, Number.NaN, 3), creerDefis());
});

test("compter : ajout ou « au moins », vrai une seule fois quand le défi est rempli", () => {
  const etat = tirerDefis(modeles, 7, 5);
  assert.equal(compterDefi(etat, 7, "geantes", 1), false);
  assert.equal(compterDefi(etat, 7, "geantes", 1), true);
  assert.equal(compterDefi(etat, 7, "geantes", 1), false);
  assert.equal(compterDefi(etat, 7, "vendre", 100, true), false);
  assert.equal(compterDefi(etat, 7, "vendre", 50, true), false);
  assert.equal(compterDefi(etat, 7, "vendre", 130, true), true);
  assert.equal(etat.liste.find((d) => d.id === "vendre")?.avance, 130);
  assert.equal(compterDefi(etat, 7, "inconnu", 1), false);
  assert.equal(compterDefi(etat, 7, "recolter", Number.NaN), false);
});

test("réclamer : une fois, seulement rempli, seulement le bon jour", () => {
  const etat = tirerDefis(modeles, 7, 5);
  assert.equal(reclamerDefi(etat, 7, "croisement"), 0);
  compterDefi(etat, 7, "croisement", 1);
  assert.equal(reclamerDefi(etat, 8, "croisement"), 0);
  assert.equal(reclamerDefi(etat, 7, "croisement"), 160);
  assert.equal(reclamerDefi(etat, 7, "croisement"), 0);
});

test("coffre doré : prêt quand tout est rempli, ouvert une fois", () => {
  const etat = tirerDefis(modeles, 9, 3);
  assert.deepEqual(coffreDore(etat, 9), { pret: false, paye: false });
  for (const d of etat.liste) compterDefi(etat, 9, d.id, d.cible);
  assert.deepEqual(coffreDore(etat, 9), { pret: true, paye: false });
  assert.equal(ouvrirCoffreDore(etat, 10), false);
  assert.equal(ouvrirCoffreDore(etat, 9), true);
  assert.equal(ouvrirCoffreDore(etat, 9), false);
  assert.deepEqual(coffreDore(etat, 9), { pret: true, paye: true });
  assert.equal(coffreDore(creerDefis(), 9).pret, false);
});

test("nouveau jour : les défis d'hier ne comptent plus, le nouveau tirage repart de zéro", () => {
  let etat = tirerDefis(modeles, 20, 5);
  compterDefi(etat, 20, "recolter", 40);
  assert.equal(compterDefi(etat, 21, "recolter", 5), false);
  assert.deepEqual(coffreDore(etat, 21), { pret: false, paye: false });
  if (etat.jour !== 21) etat = tirerDefis(modeles, 21, 5);
  assert.equal(etat.liste.find((d) => d.id === "recolter")?.avance, 0);
  assert.equal(etat.coffreDorePaye, false);
});
