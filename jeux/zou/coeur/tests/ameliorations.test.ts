import { test } from "node:test";
import assert from "node:assert/strict";
import { creerPartie, ameliorerZou, coutZou, niveauZou, avancerTemps, ouvrirCoffre, graineDuJour, ouvrirJardin } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("les prix des améliorations suivent la fiche", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  assert.deepEqual(
    ["arrosoir", "panier", "ruche", "engrais", "herisson"].map((id) => coutZou(p, eq, id)),
    [20, 25, 100, 150, 120],
  );
  p.ameliorations.arrosoir = 2;
  assert.equal(coutZou(p, eq, "arrosoir"), 31); // 20 × 1,25²
  p.ameliorations.arrosoir = 20;
  assert.equal(coutZou(p, eq, "arrosoir"), undefined);
  assert.deepEqual(ameliorerZou(p, eq, "arrosoir"), { ok: false, raison: "niveauMax" });
  assert.deepEqual(ameliorerZou(p, eq, "pelle"), { ok: false, raison: "inconnu" });
});

test("le hérisson : 0,5 pièce par seconde et par niveau", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  p.etat.stock.pieces = 120;
  assert.ok(ameliorerZou(p, eq, "herisson").ok);
  assert.equal(niveauZou(p, eq, "herisson"), 1);
  avancerTemps(p, eq, 10);
  assert.equal(p.etat.stock.pieces, 5);
});

test("le coffre du jour : 100 × jardins², +10 % par jour de série, une fois par jour", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  assert.equal(ouvrirCoffre(p, eq, 100).pieces, 100);
  assert.deepEqual(ouvrirCoffre(p, eq, 100), { ok: false, raison: "dejaFait", pieces: 0 });
  p.etat.stock.pieces = 300;
  ouvrirJardin(p, eq, "verger");
  assert.equal(ouvrirCoffre(p, eq, 101).pieces, 440); // 100 × 2² × 1,1
  assert.equal(ouvrirCoffre(p, eq, 105).pieces, 400); // série cassée
});

test("la graine du jour : la même toute la journée, parmi les plantes (pas les hybrides)", () => {
  const eq = equilibrage();
  const vues = new Set<string>();
  for (let jour = 0; jour < 200; jour++) {
    const g = graineDuJour(eq, jour);
    assert.equal(g, graineDuJour(eq, jour));
    assert.ok(eq.jardin.plantes.some((pl) => pl.id === g));
    vues.add(g ?? "");
  }
  assert.ok(vues.size > 5);
});

test("la graine du jour d'une partie : toujours une plante d'un jardin ouvert", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  for (let jour = 0; jour < 100; jour++) {
    const g = graineDuJour(eq, jour, p);
    assert.ok(eq.jardin.plantes.some((pl) => pl.id === g && p.etat.zones.includes(pl.zone)));
  }
});
