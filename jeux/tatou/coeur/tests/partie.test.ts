import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import { creerPartie, sauvegarderPartie, chargerPartie, avancerTemps, toucher, VERSION_TATOU } from "../index.ts";
import type { SauvegardeTatouBrute } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("une partie neuve", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 42);
  assert.deepEqual([p.x, p.y, p.lieu, p.charges], [5, -1, "fond", 1]);
  assert.deepEqual(p.etat.zones, ["prairie"]);
  assert.equal(p.ameliorations["griffes"], 1);
});

test("le robot rapporte en jeu", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.etat.niveaux["robot"] = 2;
  avancerTemps(p, eq, 10);
  assert.equal(quantite(p.etat.stock, "pieces"), 10);
});

test("sauvegarder puis relire (par du texte) : tout revient, Tatou chez le marchand", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 42);
  for (let i = 0; i < 40; i++) toucher(p, eq, i % 3 === 0 ? "bas" : "gauche");
  p.etat.stock["pieces"] = 77;
  p.etat.niveaux["robot"] = 1;
  p.sac["cuivre"] = 2;
  p.dernierJourCoffre = 20000;
  p.serie = 3;
  const s = sauvegarderPartie(p, eq, 1000);
  assert.equal(s.version, VERSION_TATOU);
  const r = chargerPartie(eq, JSON.parse(JSON.stringify(s)) as SauvegardeTatouBrute, 1000);
  assert.ok(r !== undefined);
  const q = r.partie;
  assert.deepEqual([q.x, q.y, q.record, q.graine, q.serie, q.dernierJourCoffre], [p.x, p.y, p.record, 42, 3, 20000]);
  assert.equal(q.lieu, "surface");
  assert.equal(quantite(q.sac, "cuivre"), 2);
  assert.equal(r.gainHorsLigne, 0);
  assert.deepEqual(sauvegarderPartie(q, eq, 1000), s);
});

test("au-dessus de la fenêtre gardée, le puits est vidé", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.y = 20;
  p.trous["3:2"] = 1; // loin au-dessus : pas gardé
  p.trous["3:18"] = 1;
  const s = sauvegarderPartie(p, eq, 0);
  assert.deepEqual(s.trous, { "3:18": 1 });
  const q = chargerPartie(eq, s, 0)!.partie;
  assert.equal(q.videJusque, 13);
  assert.equal(q.trous["3:18"], 1);
});

test("le robot hors ligne : plafonné à 2 heures, à moitié", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.etat.niveaux["robot"] = 4; // 2 pièces par seconde
  const s = sauvegarderPartie(p, eq, 0);
  assert.equal(chargerPartie(eq, s, 100)!.gainHorsLigne, 100);
  const r = chargerPartie(eq, s, 1e7)!;
  assert.equal(r.gainHorsLigne, 7200);
  assert.equal(quantite(r.partie.etat.stock, "pieces"), 7200);
});

test("une sauvegarde abîmée s'ouvre quand même, une non-sauvegarde donne undefined", () => {
  const eq = equilibrage();
  assert.equal(chargerPartie(eq, undefined, 0), undefined);
  assert.equal(chargerPartie(eq, {}, 0), undefined);
  const brute = JSON.parse('{"version":1,"pieces":-4,"sac":{"galet":"x","cuivre":3},"niveaux":{"griffes":999,"robot":2.5},"couches":["prairie","argile","lune"],"x":40,"y":"bas","charges":null}');
  const r = chargerPartie(eq, brute as SauvegardeTatouBrute, 0);
  assert.ok(r !== undefined);
  const q = r.partie;
  assert.equal(quantite(q.etat.stock, "pieces"), 0);
  assert.equal(quantite(q.sac, "galet"), 0);
  assert.equal(quantite(q.sac, "cuivre"), 3);
  assert.equal(q.ameliorations["griffes"], 60);
  assert.equal(q.etat.niveaux["robot"], 2);
  assert.deepEqual(q.etat.zones, ["prairie", "argile"]);
  assert.deepEqual([q.x, q.y, q.charges], [5, -1, 1]);
});
