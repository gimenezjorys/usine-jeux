import { test } from "node:test";
import assert from "node:assert/strict";
import { creerPartie, ouvrirBoutique, acheterGraine, reassortir, avancerTemps, ouvrirJardin } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("la boutique : la carotte toujours là sans limite, la tomate toujours (3 à 6), rien des jardins fermés", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  const { articles, avantReassort } = ouvrirBoutique(p, eq);
  assert.equal(avantReassort, 300);
  const carotte = articles.find((a) => a.plante === "carotte");
  const tomate = articles.find((a) => a.plante === "tomate");
  assert.ok(carotte?.sansLimite);
  assert.ok(tomate !== undefined && tomate.quantite >= 3 && tomate.quantite <= 6);
  assert.ok(articles.every((a) => ["carotte", "tomate", "fraise"].includes(a.plante)));
});

test("le même numéro de réassort donne le même stock, pour tout le monde", () => {
  const eq = equilibrage();
  const a = creerPartie(eq, 1);
  const b = creerPartie(eq, 99);
  avancerTemps(a, eq, 300);
  for (let i = 0; i < 300; i++) avancerTemps(b, eq, 1);
  assert.equal(a.boutique.numero, 1);
  assert.deepEqual(a.boutique.stock, b.boutique.stock);
  avancerTemps(a, eq, 3000);
  assert.equal(a.boutique.numero, 11);
  assert.equal(a.boutique.avant, 300);
});

test("acheter : les pièces partent, la graine va en poche, le stock baisse ; jardin fermé refusé", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  p.etat.stock.pieces = 100;
  assert.ok(acheterGraine(p, eq, "carotte", 5).ok);
  assert.deepEqual([p.etat.stock.pieces, p.poche.carotte], [90, 8]);
  const tomates = p.boutique.stock.tomate ?? 0;
  assert.ok(acheterGraine(p, eq, "tomate").ok);
  assert.equal(p.boutique.stock.tomate, tomates - 1);
  assert.deepEqual(acheterGraine(p, eq, "pomme"), { ok: false, raison: "jardinFerme" });
  assert.deepEqual(acheterGraine(p, eq, "tomarotte"), { ok: false, raison: "inconnu" });
});

test("la pub « Réassort » : tout de suite, avec une graine rare du jardin le plus récent, puis attente", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  p.etat.stock.pieces = 300;
  ouvrirJardin(p, eq, "verger");
  assert.ok(reassortir(p, eq).ok);
  assert.equal(p.boutique.numero, 1);
  assert.ok((p.boutique.stock.myrtille ?? 0) >= 1);
  assert.deepEqual(reassortir(p, eq), { ok: false, raison: "attente" });
  avancerTemps(p, eq, 300);
  assert.ok(reassortir(p, eq).ok);
});
