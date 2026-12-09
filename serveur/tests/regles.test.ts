import { test } from "node:test";
import assert from "node:assert/strict";
import { creerFrein, lirePaquet, seauDe, tableau } from "../regles.ts";

const bon = { jeu: "zou", portail: "itch", partie: "0123456789abcdef", jalons: [{ jalon: "ouvert", secondes: 0 }, { jalon: "vente", secondes: 95 }] };

test("un paquet bien formé est lu ; un jalon abîmé est laissé de côté, le reste compte", () => {
  assert.deepEqual(lirePaquet(JSON.stringify(bon)), bon);
  const abime = { ...bon, jalons: [...bon.jalons, { jalon: "<script>", secondes: 3 }, { jalon: "fin", secondes: -1 }] };
  assert.deepEqual(lirePaquet(JSON.stringify(abime))?.jalons, bon.jalons);
});

test("un paquet d'un jeu ou d'un portail inconnu, ou mal formé, est refusé", () => {
  assert.equal(lirePaquet(JSON.stringify({ ...bon, jeu: "autre" })), undefined);
  assert.equal(lirePaquet(JSON.stringify({ ...bon, portail: "ailleurs" })), undefined);
  assert.equal(lirePaquet(JSON.stringify({ ...bon, partie: "court" })), undefined);
  assert.equal(lirePaquet(JSON.stringify({ ...bon, jalons: [] })), undefined);
  assert.equal(lirePaquet("pas du json"), undefined);
  assert.equal(lirePaquet("x".repeat(5000)), undefined);
});

test("une durée tombe dans le premier seau qui la contient", () => {
  assert.equal(seauDe(0), 0);
  assert.equal(seauDe(10), 0);
  assert.equal(seauDe(11), 1);
  assert.equal(seauDe(1e9), 17);
});

test("le tableau range les étapes en entonnoir, avec la part perdue et le temps médian", () => {
  const etapes = tableau([
    { jalon: "ouvert", seau: 0, n: 100 },
    { jalon: "tuto-1", seau: 1, n: 60 }, { jalon: "tuto-1", seau: 2, n: 20 },
    { jalon: "vente", seau: 3, n: 40 },
  ]);
  assert.deepEqual(etapes.map((e) => e.jalon), ["ouvert", "tuto-1", "vente"]);
  assert.equal(etapes[1]?.part, 0.8);
  assert.equal(etapes[1]?.medianeSecondes, 30);
  assert.equal(etapes[2]?.perte, 0.5);
});

test("le frein laisse passer une rafale puis bloque une adresse trop pressée", () => {
  let t = 0;
  const frein = creerFrein(() => t);
  let passes = 0;
  for (let i = 0; i < 40; i++) if (frein("a")) passes += 1;
  assert.equal(passes, 15);
  assert.equal(frein("b"), true);
  t += 60000;
  assert.equal(frein("a"), true);
});
