// Les cas limites de la mission J2 : chaque action refusée rend { ok: false, raison } et ne change rien.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerPartie, planter, avancerTemps, recolter, acheterGraine, sauvegarderPartie, chargerPartie, etatParcelle, ouvrirBoutique, partieBloquee,
} from "../index.ts";
import type { SauvegardeZouBrute } from "../index.ts";
import { quantite } from "../../../../commun/coeur/index.ts";
import { equilibrage } from "./outils.ts";

test("panier plein : la récolte reste sur la plante", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  for (let i = 0; i < 15; i++) p.panier.push({ plante: "carotte", mutations: [] });
  planter(p, eq, 0, "carotte");
  avancerTemps(p, eq, 20);
  const r = recolter(p, eq, 0);
  assert.equal(r.raison, "panierPlein");
  assert.equal(p.panier.length, 15);
  assert.equal(etatParcelle(p, eq, 0)?.etat, "mure");
});

test("parcelle occupée, pas mûre, pas de graine, jardin pas ouvert, parcelle inconnue", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  assert.ok(planter(p, eq, 0, "carotte").ok);
  assert.deepEqual(planter(p, eq, 0, "carotte"), { ok: false, raison: "parcelleOccupee" });
  assert.equal(recolter(p, eq, 0).raison, "pasMure");
  assert.equal(recolter(p, eq, 5).raison, "pasMure");
  assert.deepEqual(planter(p, eq, 1, "fraise"), { ok: false, raison: "pasDeGraine" });
  assert.deepEqual(planter(p, eq, 12, "carotte"), { ok: false, raison: "jardinFerme" });
  assert.deepEqual(planter(p, eq, -1, "carotte"), { ok: false, raison: "inconnu" });
  assert.deepEqual(planter(p, eq, 1.5, "carotte"), { ok: false, raison: "inconnu" });
  assert.equal(p.poche.carotte, 2);
});

test("pas assez de pièces, graine épuisée", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  p.etat.stock.pieces = 1;
  assert.deepEqual(acheterGraine(p, eq, "carotte"), { ok: false, raison: "pasAssezDePieces" });
  p.etat.stock.pieces = 10000;
  const tomates = ouvrirBoutique(p, eq).articles.find((a) => a.plante === "tomate")?.quantite ?? 0;
  assert.ok(acheterGraine(p, eq, "tomate", tomates).ok);
  assert.deepEqual(acheterGraine(p, eq, "tomate"), { ok: false, raison: "graineEpuisee" });
  assert.equal(ouvrirBoutique(p, eq).articles.some((a) => a.plante === "tomate"), false);
});

test("l'horloge recule : on ne perd rien", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  p.etat.niveaux.herisson = 3;
  p.etat.stock.pieces = 50;
  planter(p, eq, 0, "tomate");
  avancerTemps(p, eq, 15);
  const c = chargerPartie(eq, sauvegarderPartie(p, eq, 100000), 50000);
  assert.ok(c !== undefined);
  assert.deepEqual([c.absence, c.gainHorsLigne, c.partie.etat.stock.pieces], [0, 0, 50 + 15 * 1.5]);
  assert.equal(c.partie.parcelles[0].pousse, 15);
});

test("30 jours d'absence : rien ne casse, le hérisson est plafonné, la boutique s'est remplie", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  p.etat.niveaux.herisson = 4;
  planter(p, eq, 0, "tomate");
  const c = chargerPartie(eq, sauvegarderPartie(p, eq, 0), 30 * 24 * 3600);
  assert.ok(c !== undefined);
  assert.equal(c.gainHorsLigne, eq.horsLigne.dureeMaxSecondes * 2 * 0.5);
  assert.equal(etatParcelle(c.partie, eq, 0)?.etat, "mure");
  assert.equal(c.partie.parcelles[0].recoltes, 3);
  assert.equal(c.partie.boutique.numero, 30 * 24 * 12);
  assert.ok(c.partie.boutique.avant > 0 && c.partie.boutique.avant <= 300);
});

test("une sauvegarde abîmée s'ouvre quand même (valeurs absurdes ignorées)", () => {
  const eq = equilibrage();
  const brute = {
    version: 1, pieces: -5, poche: { carotte: Number.NaN, pomme: 2, inconnue: 9 }, jardins: ["serre", "potager"],
    parcelles: [{ plante: "tomate", pousse: 1e9, recoltes: 99 }, { plante: "licorne", pousse: 3, recoltes: 1 }],
    niveaux: { arrosoir: 1e9, herisson: -1 }, boutique: { numero: 4, avant: -3 }, instant: Number.POSITIVE_INFINITY,
  } as unknown as SauvegardeZouBrute;
  const c = chargerPartie(eq, brute, 100);
  assert.ok(c !== undefined);
  const p = c.partie;
  assert.deepEqual(p.etat.zones, ["potager"]);
  assert.deepEqual([quantite(p.etat.stock, "pieces"), p.poche.pomme, p.poche.carotte], [0, 2, undefined]);
  assert.deepEqual([p.parcelles[0].pousse, p.parcelles[0].recoltes, p.parcelles[1].plante], [40, 3, ""]);
  assert.deepEqual([p.ameliorations.arrosoir, p.etat.niveaux.herisson], [20, 0]);
  assert.equal(c.absence, 0);
});

test("partie bloquée (Z9) : sans pièce, sans graine, sans plante, Zou offre des graines de secours", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  p.poche = {};
  p.etat.stock[eq.monnaie] = 1;
  assert.ok(partieBloquee(p, eq));
  const ev = avancerTemps(p, eq, 1);
  assert.equal(ev.secours, eq.jardin.secours.plante);
  assert.equal(quantite(p.poche, eq.jardin.secours.plante), eq.jardin.secours.quantite);
  assert.equal(partieBloquee(p, eq), false);
  assert.equal(avancerTemps(p, eq, 1).secours, undefined);
  // Avec de quoi acheter une carotte, pas de cadeau.
  p.poche = {};
  p.etat.stock[eq.monnaie] = 2;
  assert.equal(avancerTemps(p, eq, 1).secours, undefined);
});
