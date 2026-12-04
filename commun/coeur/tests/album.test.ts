import { test } from "node:test";
import assert from "node:assert/strict";
import { creerAlbum, noterDansAlbum, etoilesDe, bonusAlbum, familleComplete } from "../index.ts";

test("noter : compte, découverte, marques sans doublon", () => {
  const album = creerAlbum();
  assert.deepEqual(noterDansAlbum(album, "tomate"), { decouverte: true, marque: false });
  assert.deepEqual(noterDansAlbum(album, "tomate", "doree"), { decouverte: false, marque: true });
  assert.deepEqual(noterDansAlbum(album, "tomate", "doree"), { decouverte: false, marque: false });
  assert.deepEqual(noterDansAlbum(album, "radis", "mouillee"), { decouverte: true, marque: true });
  assert.deepEqual(album, { trouves: { tomate: 3, radis: 1 }, marques: { tomate: ["doree"], radis: ["mouillee"] }, familles: [] });
});

test("étoiles : paliers atteints", () => {
  const album = creerAlbum();
  const paliers = [1, 3, 5];
  assert.equal(etoilesDe(album, "tomate", paliers), 0);
  for (let i = 0; i < 3; i++) noterDansAlbum(album, "tomate");
  assert.equal(etoilesDe(album, "tomate", paliers), 2);
});

test("bonus : par étoile comme Tatou, sans plafond", () => {
  const album = creerAlbum();
  for (let i = 0; i < 10; i++) noterDansAlbum(album, "or");
  assert.equal(bonusAlbum(album, "or", { paliers: [1, 10, 50], bonusParEtoile: 0.5 }), 2);
  assert.equal(bonusAlbum(album, "rien", { paliers: [1], bonusParEtoile: 0.5 }), 1);
});

test("bonus : par marque comme Zou, plafonné", () => {
  const album = creerAlbum();
  const reglage = { bonusParMarque: 0.02, bonusMax: 0.1 };
  noterDansAlbum(album, "tomate", "mouillee");
  noterDansAlbum(album, "tomate", "doree");
  assert.ok(Math.abs(bonusAlbum(album, "tomate", reglage) - 1.04) < 1e-9);
  for (const m of ["electrique", "arcenciel", "geante", "autre"]) noterDansAlbum(album, "tomate", m);
  assert.ok(Math.abs(bonusAlbum(album, "tomate", reglage) - 1.1) < 1e-9);
});

test("famille complète : une seule fois, et jamais vide", () => {
  const album = creerAlbum();
  const ids = ["tomate", "radis"];
  noterDansAlbum(album, "tomate");
  assert.equal(familleComplete(album, "jardin1", ids), false);
  noterDansAlbum(album, "radis");
  assert.equal(familleComplete(album, "jardin1", ids), true);
  assert.equal(familleComplete(album, "jardin1", ids), false);
  assert.equal(familleComplete(album, "vide", []), false);
  assert.deepEqual(album.familles, ["jardin1"]);
});
