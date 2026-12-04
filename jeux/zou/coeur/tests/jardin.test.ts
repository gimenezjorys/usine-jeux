import { test } from "node:test";
import assert from "node:assert/strict";
import { creerPartie, planter, etatParcelle, avancerTemps, recolter, ouvrirJardin, prixJardin, jardinDe, ameliorerZou, pieces } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("12 parcelles par jardin, la partie commence avec 3 carottes et 1 tomate, 0 pièce", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  assert.equal(p.parcelles.length, 12 * eq.zones.length);
  assert.equal(jardinDe(eq, 11), "potager");
  assert.equal(jardinDe(eq, 12), "verger");
  assert.equal(jardinDe(eq, 1000), undefined);
  assert.deepEqual([p.poche.carotte, p.poche.tomate, pieces(p, eq)], [3, 1, 0]);
});

test("une carotte : graine, pousse, mûre en 20 s, puis récoltée la parcelle fane (libre)", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  assert.ok(planter(p, eq, 0, "carotte").ok);
  assert.equal(p.poche.carotte, 2);
  assert.equal(etatParcelle(p, eq, 0)?.etat, "graine");
  avancerTemps(p, eq, 10);
  assert.equal(etatParcelle(p, eq, 0)?.etat, "pousse");
  avancerTemps(p, eq, 9.9);
  assert.equal(etatParcelle(p, eq, 0)?.etat, "pousse");
  avancerTemps(p, eq, 0.1);
  assert.equal(etatParcelle(p, eq, 0)?.etat, "mure");
  const r = recolter(p, eq, 0);
  assert.ok(r.ok && r.fanee && r.nouvelle);
  assert.equal(etatParcelle(p, eq, 0)?.etat, "fanee");
  assert.ok(planter(p, eq, 0, "carotte").ok, "une parcelle fanée se replante");
});

test("une tomate donne 3 récoltes, une toutes les 20 s après la première", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  planter(p, eq, 0, "tomate");
  avancerTemps(p, eq, 40);
  for (let i = 0; i < 3; i++) {
    assert.equal(etatParcelle(p, eq, 0)?.etat, "mure", `récolte ${i + 1}`);
    const r = recolter(p, eq, 0);
    assert.equal(r.fanee, i === 2);
    if (i < 2) {
      avancerTemps(p, eq, 19);
      assert.equal(etatParcelle(p, eq, 0)?.etat, "pousse");
      avancerTemps(p, eq, 1);
    }
  }
  assert.equal(p.panier.length, 3);
});

test("l'arrosoir fait pousser plus vite (8 % par niveau)", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  p.etat.stock.pieces = 1000;
  assert.ok(ameliorerZou(p, eq, "arrosoir").ok);
  planter(p, eq, 0, "carotte");
  assert.ok(Math.abs((etatParcelle(p, eq, 0)?.secondesRestantes ?? 0) - 20 / 1.08) < 1e-9);
  avancerTemps(p, eq, 18.6);
  assert.equal(etatParcelle(p, eq, 0)?.etat, "mure");
});

test("les jardins s'ouvrent dans l'ordre, contre leur prix", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  assert.equal(prixJardin(p, eq, "verger"), 300);
  assert.equal(prixJardin(p, eq, "potager"), undefined);
  p.etat.stock.pieces = 299;
  assert.deepEqual(ouvrirJardin(p, eq, "verger"), { ok: false, raison: "pasAssezDePieces" });
  assert.deepEqual(ouvrirJardin(p, eq, "serre"), { ok: false, raison: "pasLeSuivant" });
  assert.deepEqual(ouvrirJardin(p, eq, "potager"), { ok: false, raison: "dejaOuvert" });
  assert.deepEqual(ouvrirJardin(p, eq, "nulle-part"), { ok: false, raison: "inconnu" });
  p.etat.stock.pieces = 300;
  assert.ok(ouvrirJardin(p, eq, "verger").ok);
  assert.equal(p.etat.stock.pieces, 0);
  assert.ok(planter(p, eq, 12, "carotte").ok);
});
