import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import { creerPartie, ouvrirCoffre, coffreDisponible, filonDuJour } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("le coffre du jour : une fois par jour, série plafonnée, couches au carré", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(ouvrirCoffre(p, eq, 100), 100);
  assert.equal(ouvrirCoffre(p, eq, 100), 0);
  assert.equal(coffreDisponible(p, 101), true);
  assert.equal(ouvrirCoffre(p, eq, 101), 110);
  p.etat.zones.push("argile");
  assert.equal(ouvrirCoffre(p, eq, 102), 480); // 100 × 2² × 1,2
  for (let jour = 103; jour < 120; jour++) ouvrirCoffre(p, eq, jour);
  assert.equal(p.serie, 7);
  assert.equal(ouvrirCoffre(p, eq, 125), 400); // un jour sauté : la série repart à 1
  assert.equal(ouvrirCoffre(p, eq, 90), 0); // l'horloge recule : rien
  assert.ok(quantite(p.etat.stock, "pieces") > 0);
});

test("le filon du jour : le même pour tous, parmi les couches ouvertes", () => {
  const eq = equilibrage();
  const a = creerPartie(eq, 1);
  const b = creerPartie(eq, 999);
  const vus = new Set<string>();
  for (let jour = 0; jour < 60; jour++) {
    const filon = filonDuJour(a, eq, jour);
    assert.equal(filon, filonDuJour(b, eq, jour));
    vus.add(filon!);
  }
  assert.deepEqual([...vus].sort(), ["cuivre", "galet"]);
});
