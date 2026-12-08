import { test } from "node:test";
import assert from "node:assert/strict";
import { creerPartie, avancerTemps, sauvegarderPartie, chargerPartie, gainParSeconde, ouvrirCoffre, coffreDisponible, VERSION_BROSSO } from "../index.ts";
import { equilibrage, HEURE } from "./outils.ts";

test("sauvegarde version 1 : tout revient ; ancienne horloge, version future, partie neuve", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 5, HEURE);
  p.pieces = 123;
  p.lucioles = 45;
  p.niveaux.panier = 2;
  avancerTemps(p, eq, 20, HEURE);
  const s = JSON.parse(JSON.stringify(sauvegarderPartie(p, HEURE + 20)));
  assert.equal(s.version, VERSION_BROSSO);
  const c = chargerPartie(eq, s, HEURE + 20);
  assert.ok(c !== undefined);
  assert.equal(c.partie.pieces, 123);
  assert.equal(c.partie.lucioles, 45);
  assert.equal(c.partie.niveaux.panier, 2);
  assert.equal(c.gainHorsLigne, 0);
  assert.equal(chargerPartie(eq, undefined, HEURE), undefined);
  assert.equal(chargerPartie(eq, { ...s, version: 99 }, HEURE), undefined);
  const recule = chargerPartie(eq, s, HEURE - 5000);
  assert.equal(recule?.gainHorsLigne, 0);
  const abime = chargerPartie(eq, { version: 1, pieces: Number.NaN, champs: [{ id: "lune", plants: [] }] }, HEURE);
  assert.equal(abime?.partie.pieces, 0);
  assert.equal(abime?.partie.champs[0].id, "verger");
});

test("hors ligne : la ferme donne des pièces, 2 h au plus, à une part ; 30 jours ne cassent rien", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 5, HEURE);
  const s = sauvegarderPartie(p, HEURE);
  const parSeconde = gainParSeconde(p, eq);
  const c = chargerPartie(eq, s, HEURE + 3600);
  assert.ok(Math.abs((c?.gainHorsLigne ?? 0) - parSeconde * 3600 * eq.horsLigne.part) < 0.01);
  const long = chargerPartie(eq, s, HEURE + 30 * 86400);
  assert.ok(Math.abs((long?.gainHorsLigne ?? 0) - parSeconde * 7200 * eq.horsLigne.part) < 0.01);
  assert.equal(long?.partie.phase, "jour");
});

test("le coffre du jour : pièces et lucioles, une fois par jour", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 5, HEURE);
  assert.ok(coffreDisponible(p));
  assert.equal(ouvrirCoffre(p, eq).gain, 100);
  assert.equal(p.lucioles, 5);
  assert.equal(ouvrirCoffre(p, eq).ok, false);
  avancerTemps(p, eq, 1, HEURE + 86400);
  assert.ok(ouvrirCoffre(p, eq).gain > 100);
});
