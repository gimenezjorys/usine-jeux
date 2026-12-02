import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import { creerPartie, coutTatou, ameliorerTatou, niveauDe, forceGriffes, chancePepite, chargesMax } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("les coûts suivent la FormuleCout", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(coutTatou(p, eq, "griffes"), Math.floor(15 * 1.18));
  assert.equal(coutTatou(p, eq, "lampe"), 150);
  assert.equal(coutTatou(p, eq, "robot"), 120);
  p.ameliorations["dynamite"] = 10;
  assert.equal(coutTatou(p, eq, "dynamite"), undefined);
  assert.equal(coutTatou(p, eq, "inconnu"), undefined);
});

test("améliorer : payer, monter de niveau, l'effet suit", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(ameliorerTatou(p, eq, "griffes"), false);
  p.etat.stock["pieces"] = 1000;
  assert.ok(ameliorerTatou(p, eq, "griffes"));
  assert.equal(forceGriffes(p, eq), 2);
  assert.ok(ameliorerTatou(p, eq, "lampe"));
  assert.ok(Math.abs(chancePepite(p, eq) - 0.012) < 1e-12);
  assert.ok(ameliorerTatou(p, eq, "dynamite"));
  assert.equal(chargesMax(p, eq), 2);
  assert.equal(p.charges, 2);
  assert.ok(ameliorerTatou(p, eq, "robot"));
  assert.equal(niveauDe(p, eq, "robot"), 1);
  assert.equal(quantite(p.etat.stock, "pieces"), 1000 - 17 - 150 - 300 - 120);
});
