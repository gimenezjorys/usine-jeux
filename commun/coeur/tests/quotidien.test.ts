import { test } from "node:test";
import assert from "node:assert/strict";
import { creerCoffre, coffreDuJour, tirageDuJour, creerHasard, entre } from "../index.ts";

const reglage = { base: 100, bonusSerieParJour: 0.1, serieMax: 7 };

test("coffre : une fois par jour, base × multiplicateur", () => {
  const etat = creerCoffre();
  assert.equal(coffreDuJour(etat, 100, reglage, 4), 400);
  assert.equal(coffreDuJour(etat, 100, reglage, 4), 0);
  assert.equal(coffreDuJour(etat, 99, reglage, 4), 0);
  assert.equal(etat.serie, 1);
});

test("coffre : la série monte jour après jour, plafonnée, et repart à 1 après un trou", () => {
  const etat = creerCoffre();
  const gains: number[] = [];
  for (let jour = 10; jour < 20; jour++) gains.push(coffreDuJour(etat, jour, reglage));
  assert.deepEqual(gains, [100, 110, 120, 130, 140, 150, 160, 160, 160, 160]);
  assert.equal(etat.serie, 7);
  assert.equal(coffreDuJour(etat, 25, reglage), 100);
  assert.equal(etat.serie, 1);
});

test("coffre : un jour abîmé ne donne rien et ne touche pas la série", () => {
  const etat = creerCoffre();
  assert.equal(coffreDuJour(etat, Number.NaN, reglage), 0);
  assert.deepEqual(etat, creerCoffre());
});

test("tirage du jour : le même toute la journée, change avec le sel", () => {
  const liste = ["a", "b", "c", "d", "e", "f", "g", "h"];
  assert.equal(tirageDuJour(liste, 500), tirageDuJour(liste, 500));
  assert.equal(tirageDuJour(liste, 500, 2), tirageDuJour(liste, 500, 2));
  // Avec le sel 0, le même tirage que le filon de Tatou (graine = jour).
  for (let jour = 0; jour < 50; jour++) assert.equal(tirageDuJour(liste, jour), liste[entre(creerHasard(jour), 0, 7)]);
  let differents = 0;
  for (let jour = 0; jour < 50; jour++) if (tirageDuJour(liste, jour, 1) !== tirageDuJour(liste, jour)) differents += 1;
  assert.ok(differents > 20);
});

test("tirage du jour : liste vide ou jour abîmé", () => {
  assert.equal(tirageDuJour([], 3), undefined);
  assert.equal(tirageDuJour(["a"], Number.POSITIVE_INFINITY), undefined);
  assert.equal(tirageDuJour(["a"], 3), "a");
});
