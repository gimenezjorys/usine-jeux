import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import { creerPartie, toucher, etatCase, briserDalle, devantDalle, remplissageSac } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("deux touchers cassent la terre de la Prairie, Tatou entre dans la case", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(toucher(p, eq, "bas").type, "fissure");
  assert.equal(p.y, -1);
  assert.equal(toucher(p, eq, "bas").type, "casse");
  assert.equal(p.y, 0);
  assert.equal(p.record, 0);
});

test("on ne creuse pas hors du puits, ni pendant le trajet", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.x = 0;
  assert.equal(toucher(p, eq, "gauche").type, "rien");
  p.lieu = "montee";
  assert.equal(toucher(p, eq, "bas").type, "rien");
});

test("Tatou tombe dans les cases vides et marche à la surface", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  for (let y = 0; y < 5; y++) p.trous[`4:${y}`] = 2;
  assert.equal(toucher(p, eq, "gauche").type, "deplace");
  assert.deepEqual([p.x, p.y], [4, 4]);
});

test("trop dur au-delà de touchersMaxParCase", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  eq.creusage.couches[0]!.solidite = 21;
  assert.equal(toucher(p, eq, "bas").type, "tropDur");
  p.ameliorations["griffes"] = 2;
  assert.equal(toucher(p, eq, "bas").type, "fissure");
});

test("le butin va dans le sac, sauf quand il est plein", () => {
  const eq = equilibrage();
  eq.creusage.chanceMinerai = 1;
  eq.creusage.couches[0]!.solidite = 1;
  const p = creerPartie(eq, 1);
  let perdus = 0;
  for (let i = 0; i < 12; i++) {
    const r = toucher(p, eq, "bas");
    if (r.type === "casse" && r.sacPlein) perdus++;
  }
  assert.equal(remplissageSac(p, eq), 8);
  assert.equal(perdus, 4);
});

test("la dalle : rien sans payer, elle se brise en payant la couche suivante", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.y = 28;
  p.trous["5:28"] = 2;
  assert.equal(toucher(p, eq, "bas").type, "dalle");
  assert.ok(devantDalle(p, eq));
  assert.equal(briserDalle(p, eq), false);
  p.etat.stock["pieces"] = 200;
  assert.ok(briserDalle(p, eq));
  assert.equal(quantite(p.etat.stock, "pieces"), 50);
  assert.equal(p.y, 29);
  assert.equal(etatCase(p, eq, 5, 30).type, "terre");
});
