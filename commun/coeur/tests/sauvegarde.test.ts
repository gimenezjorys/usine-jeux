import { test } from "node:test";
import assert from "node:assert/strict";
import { creerEtat, sauvegarder, migrer, charger, ajouter, quantite, VERSION_SAUVEGARDE } from "../index.ts";
import type { SauvegardeBrute } from "../index.ts";
import { exemple } from "./exemple.ts";

test("sauvegarder puis relire (en passant par du texte) redonne le même état", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  ajouter(e.stock, "bois", 12.5);
  ajouter(e.stock, "pieces", 40);
  e.niveaux["scierie"] = 3;
  e.zones.push("carriere");
  const s = sauvegarder(e, eq, 1000);
  assert.equal(s.version, VERSION_SAUVEGARDE);
  assert.equal(s.instant, 1000);
  const relue = migrer(JSON.parse(JSON.stringify(s)) as SauvegardeBrute);
  assert.ok(relue !== undefined);
  assert.deepEqual(sauvegarder(charger(relue, eq), eq, 0), sauvegarder(e, eq, 0));
});

test("la sauvegarde est une copie", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  const s = sauvegarder(e, eq, 0);
  ajouter(e.stock, "bois", 5);
  e.zones.push("carriere");
  assert.equal(s.stock["bois"], 0);
  assert.deepEqual(s.zones, ["foret"]);
});

test("ce qui n'est pas une sauvegarde donne une partie neuve", () => {
  assert.equal(migrer(undefined), undefined);
  assert.equal(migrer({}), undefined);
  assert.equal(migrer({ version: 0 }), undefined);
});

test("une sauvegarde abîmée ou d'un ancien équilibrage s'ouvre quand même", () => {
  const eq = exemple();
  const brute = JSON.parse('{"version":1,"stock":{"bois":-3,"pieces":"beaucoup","pierre":null,"or":9},"niveaux":{"hache":999,"scierie":2.7,"vieux":4},"zones":["foret","carriere","lune"]}');
  const s = migrer(brute as SauvegardeBrute);
  assert.ok(s !== undefined);
  const e = charger(s, eq);
  assert.equal(quantite(e.stock, "bois"), 0);
  assert.equal(quantite(e.stock, "pieces"), 0);
  assert.equal(e.stock["or"], undefined);
  assert.equal(e.niveaux["hache"], 50);
  assert.equal(e.niveaux["scierie"], 2);
  assert.equal(e.niveaux["vieux"], undefined);
  assert.deepEqual(e.zones, ["foret", "carriere"]);
  assert.equal(s.instant, 0);
});
