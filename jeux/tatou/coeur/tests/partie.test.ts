import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, sauvegarderPartie, chargerPartie, avancerTemps, toucher, offrirDynamites, chargesMax, VERSION_TATOU,
} from "../index.ts";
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
  assert.deepEqual([q.retourX, q.retour, q.record, q.graine, q.serie, q.dernierJourCoffre], [p.x, p.y, p.record, 42, 3, 20000]);
  assert.deepEqual([q.lieu, q.y], ["fond", -1]); // en haut, libre d'aller au marchand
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

test("après une recharge, le haut du puits se recreuse (plus de fissure sans fin)", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.y = 20;
  const q = chargerPartie(eq, sauvegarderPartie(p, eq, 0), 0)!.partie;
  assert.deepEqual([q.y, q.lieu], [-1, "fond"]);
  const rangee = q.y;
  let coups = 0;
  while (q.y === rangee && coups < 10) {
    toucher(q, eq, "bas");
    coups += 1;
  }
  assert.ok(q.y > rangee, "Tatou entre dans la case après quelques coups");
  assert.ok(coups <= 3);
});

test("le robot hors ligne : plafonné à 1 heure, à moitié", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.etat.niveaux["robot"] = 4; // 2 pièces par seconde
  const s = sauvegarderPartie(p, eq, 0);
  assert.equal(chargerPartie(eq, s, 100)!.gainHorsLigne, 100);
  const r = chargerPartie(eq, s, 1e7)!;
  assert.equal(r.gainHorsLigne, 3600); // 2 pièces par seconde × 3600 s × 0,5
  // 3600, plus la récompense de la saison du classement finie pendant l'absence
  assert.ok(quantite(r.partie.etat.stock, "pieces") >= 3600);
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

test("version 2 : la recharge de la dynamite, la vente doublée et l'attente de la pub reviennent", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 5);
  p.charges = 0;
  p.recharge = 20;
  p.venteDouble = true;
  p.attentePubVente = 90;
  const s = sauvegarderPartie(p, eq, 0);
  assert.deepEqual([s.version, s.recharge, s.venteDouble, s.attentePubVente], [VERSION_TATOU, 20, true, 90]);
  const q = chargerPartie(eq, JSON.parse(JSON.stringify(s)) as SauvegardeTatouBrute, 0)!.partie;
  assert.deepEqual([q.charges, q.recharge, q.venteDouble, q.attentePubVente], [0, 20, true, 90]);
  assert.deepEqual(sauvegarderPartie(q, eq, 0), s);
});

test("migration 1 → 2 : une partie de version 1 s'ouvre, sans recharge ni pub en cours", () => {
  const eq = equilibrage();
  const ancienne = JSON.parse('{"version":1,"pieces":321,"sac":{"cuivre":2},"niveaux":{"griffes":4,"robot":3},"couches":["prairie","argile"],"x":2,"y":7,"record":9,"charges":0,"trous":{"2:7":1},"graine":42,"dernierJourCoffre":20000,"serie":3,"instant":500}');
  const r = chargerPartie(eq, ancienne as SauvegardeTatouBrute, 500);
  assert.ok(r !== undefined);
  const q = r.partie;
  assert.deepEqual([quantite(q.etat.stock, "pieces"), q.ameliorations["griffes"], q.etat.niveaux["robot"], q.etat.zones.length], [321, 4, 3, 2]);
  assert.deepEqual([q.retourX, q.retour, q.y, q.record, q.graine, q.serie, q.charges], [2, 7, -1, 9, 42, 3, 0]);
  assert.deepEqual([q.recharge, q.venteDouble, q.attentePubVente], [0, false, 0]);
  assert.equal(sauvegarderPartie(q, eq, 500).version, VERSION_TATOU);
});

test("une sauvegarde d'une version plus récente que celle du jeu est refusée", () => {
  const eq = equilibrage();
  assert.equal(chargerPartie(eq, { version: VERSION_TATOU + 1, pieces: 50 }, 0), undefined);
  assert.ok(chargerPartie(eq, { version: VERSION_TATOU, pieces: 50 }, 0) !== undefined);
});

test("les charges relues ne dépassent pas ce que le jeu peut donner, les 3 de la pub restent", () => {
  const eq = equilibrage();
  const trop = chargerPartie(eq, { version: 2, charges: 9999, niveaux: { dynamite: 1e9 } }, 0)!.partie;
  assert.equal(trop.charges, chargesMax(trop, eq));
  // Le maximum est 1, la pub en offre 3 : une partie sauvegardée avec ces 3 charges les retrouve.
  const p = creerPartie(eq, 1);
  p.charges = 0;
  p.lieu = "surface";
  assert.equal(offrirDynamites(p, eq), true);
  assert.equal(p.charges, 3);
  const q = chargerPartie(eq, sauvegarderPartie(p, eq, 0), 0)!.partie;
  assert.equal(q.charges, 3);
});

test("une vieille sauvegarde dont les couches sont un nombre ne plante pas", () => {
  const eq = equilibrage();
  const brute = { version: 1, pieces: 50, couches: 3, couchesCompletes: 2 } as unknown as SauvegardeTatouBrute;
  const q = chargerPartie(eq, brute, 0)!.partie;
  assert.equal(quantite(q.etat.stock, eq.monnaie), 50);
  assert.deepEqual(q.etat.zones, ["prairie"]);
});
