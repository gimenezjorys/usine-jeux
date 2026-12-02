import { test } from "node:test";
import assert from "node:assert/strict";
import { creerEtat, calculerHorsLigne, encaisser, quantite } from "../index.ts";
import { exemple } from "./exemple.ts";

test("l'absence rapporte une part de la production", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  e.niveaux["scierie"] = 2;
  assert.deepEqual(calculerHorsLigne(e, eq, 100), [{ ressource: "bois", quantite: 50 }]);
});

test("l'absence est plafonnée", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  e.niveaux["scierie"] = 1;
  const gains = calculerHorsLigne(e, eq, 1e9);
  assert.deepEqual(gains, [{ ressource: "bois", quantite: 7200 * 0.5 * 0.5 }]);
  encaisser(e.stock, gains);
  assert.equal(quantite(e.stock, "bois"), 1800);
});

test("une absence fausse ou négative ne rapporte rien", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  e.niveaux["scierie"] = 1;
  for (const s of [0, -50, NaN, Infinity]) assert.deepEqual(calculerHorsLigne(e, eq, s), []);
});
