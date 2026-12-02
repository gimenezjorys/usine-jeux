import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerEtat, niveau, zoneOuverte, gainsParSeconde, collecter, geste, vendre, vendreTout,
  coutAmelioration, ameliorer, prochaineZone, peutDebloquer, debloquer, quantite, ajouter,
} from "../index.ts";
import { exemple } from "./exemple.ts";

test("une partie neuve", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  assert.equal(niveau(e, "hache"), 1);
  assert.equal(niveau(e, "scierie"), 0);
  assert.ok(zoneOuverte(e, "foret"));
  assert.equal(zoneOuverte(e, "carriere"), false);
  assert.deepEqual(gainsParSeconde(e, eq), []);
});

test("un geste rapporte selon le niveau, seulement dans une zone ouverte", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  assert.equal(geste(e, eq, "hache"), 1);
  e.niveaux["hache"] = 3;
  assert.equal(geste(e, eq, "hache"), 3);
  assert.equal(quantite(e.stock, "bois"), 4);
  e.niveaux["pioche"] = 2;
  assert.equal(geste(e, eq, "pioche"), 0);
  assert.equal(geste(e, eq, "inconnu"), 0);
});

test("collecter suit le temps", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  e.niveaux["scierie"] = 2;
  collecter(e, eq, 10);
  assert.equal(quantite(e.stock, "bois"), 10);
  collecter(e, eq, -5);
  collecter(e, eq, NaN);
  assert.equal(quantite(e.stock, "bois"), 10);
});

test("vendre change une ressource en monnaie", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  ajouter(e.stock, "bois", 10);
  ajouter(e.stock, "pierre", 2);
  assert.equal(vendre(e, eq, "bois", 4), 4);
  assert.equal(vendre(e, eq, "bois", 100), 6);
  assert.equal(quantite(e.stock, "bois"), 0);
  assert.equal(vendre(e, eq, "pieces", 1), 0);
  assert.equal(vendreTout(e, eq), 8);
  assert.equal(quantite(e.stock, "pieces"), 18);
});

test("le coût d'amélioration suit la formule", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  assert.equal(coutAmelioration(e, eq, "scierie"), 25);
  e.niveaux["scierie"] = 3;
  assert.equal(coutAmelioration(e, eq, "scierie"), Math.floor(25 * 1.2 ** 3));
  e.niveaux["pioche"] = 2;
  assert.equal(coutAmelioration(e, eq, "pioche"), Math.floor(60 * 1.15 ** 2 + 5 * 2));
  e.niveaux["scierie"] = 50;
  assert.equal(coutAmelioration(e, eq, "scierie"), undefined);
});

test("améliorer coûte de la monnaie", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  assert.equal(ameliorer(e, eq, "scierie"), false);
  ajouter(e.stock, "pieces", 30);
  assert.ok(ameliorer(e, eq, "scierie"));
  assert.equal(niveau(e, "scierie"), 1);
  assert.equal(quantite(e.stock, "pieces"), 5);
});

test("on n'améliore pas un objet d'une zone fermée", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  ajouter(e.stock, "pieces", 1000);
  assert.equal(ameliorer(e, eq, "pioche"), false);
});

test("les zones se débloquent dans l'ordre et se paient", () => {
  const eq = exemple();
  eq.zones.push({ id: "mine", cout: 1000 });
  const e = creerEtat(eq);
  assert.equal(prochaineZone(e, eq)?.id, "carriere");
  ajouter(e.stock, "pieces", 2000);
  assert.equal(peutDebloquer(e, eq, "mine"), false);
  assert.equal(debloquer(e, eq, "mine"), false);
  assert.ok(debloquer(e, eq, "carriere"));
  assert.equal(quantite(e.stock, "pieces"), 1700);
  assert.equal(debloquer(e, eq, "carriere"), false);
  assert.ok(debloquer(e, eq, "mine"));
  assert.equal(prochaineZone(e, eq), undefined);
});
