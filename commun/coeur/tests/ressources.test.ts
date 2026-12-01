import { test } from "node:test";
import assert from "node:assert/strict";
import { creerStock, quantite, ajouter, aAssez, retirer, encaisser } from "../index.ts";

test("ajouter, avoir assez, retirer", () => {
  const s = creerStock();
  assert.equal(quantite(s, "bois"), 0);
  ajouter(s, "bois", 5);
  assert.ok(aAssez(s, "bois", 5));
  assert.equal(aAssez(s, "bois", 6), false);
  assert.ok(retirer(s, "bois", 3));
  assert.equal(quantite(s, "bois"), 2);
});

test("retirer trop ne change rien", () => {
  const s = creerStock();
  ajouter(s, "bois", 2);
  assert.equal(retirer(s, "bois", 3), false);
  assert.equal(quantite(s, "bois"), 2);
});

test("les quantités fausses sont ignorées", () => {
  const s = creerStock();
  for (const n of [-1, 0, NaN, Infinity]) ajouter(s, "bois", n);
  assert.equal(quantite(s, "bois"), 0);
  assert.equal(retirer(s, "bois", -1), false);
  assert.equal(retirer(s, "bois", NaN), false);
});

test("encaisser une liste de gains", () => {
  const s = creerStock();
  encaisser(s, [{ ressource: "bois", quantite: 2 }, { ressource: "pierre", quantite: 1 }, { ressource: "bois", quantite: 1 }]);
  assert.equal(quantite(s, "bois"), 3);
  assert.equal(quantite(s, "pierre"), 1);
});
