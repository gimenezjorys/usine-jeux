import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, avancerTemps, pluieMagique, peutPluieMagique, peutReassort, peutDoublerVente, doublerProchaineVente, bonusHerisson, bonusCoffre,
  peutDoublerHerisson, doublerHerisson, peutDoublerCoffre, doublerCoffre, ouvrirCoffre, vendrePanier, ameliorerZou,
  sauvegarderPartie, chargerPartie, momentPubPause, notePubVue,
} from "../index.ts";
import type { SauvegardeZouBrute } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("pluie magique : au plus toutes les 4 minutes, jamais sur un autre temps", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.ok(peutPluieMagique(p));
  assert.ok(pluieMagique(p, eq).ok);
  assert.equal(peutPluieMagique(p), false);
  avancerTemps(p, eq, 239);
  assert.equal(peutPluieMagique(p), p.meteo.temps === "" && p.attentes.pluie <= 0);
  assert.ok(p.attentes.pluie > 0);
});

test("vente × 2 : la prochaine vente compte double, au plus toutes les 3 minutes ; réassort toutes les 5", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.ok(peutReassort(p));
  assert.ok(doublerProchaineVente(p, eq).ok);
  assert.equal(doublerProchaineVente(p, eq).ok, false);
  p.panier.push({ plante: "carotte", mutations: [] });
  assert.equal(vendrePanier(p, eq, 0).pieces, 10);
  assert.equal(peutDoublerVente(p), false);
  avancerTemps(p, eq, 180);
  assert.ok(peutDoublerVente(p));
});

test("hérisson × 2 une fois par retour (au moins 50 pièces), coffre × 3 une fois par jour, le bonus annoncé est celui donné, et c'est sauvé", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.etat.stock.pieces = 10000;
  for (let i = 0; i < 5; i++) ameliorerZou(p, eq, "herisson");
  const brute = JSON.parse(JSON.stringify(sauvegarderPartie(p, eq, 0))) as SauvegardeZouBrute;
  const charge = chargerPartie(eq, brute, 3600)!;
  const q = charge.partie;
  assert.ok(charge.gainHorsLigne >= 50);
  assert.ok(peutDoublerHerisson(q, eq));
  const avant = quantite(q.etat.stock, "pieces");
  assert.equal(bonusHerisson(q, eq), charge.gainHorsLigne);
  assert.equal(doublerHerisson(q, eq), charge.gainHorsLigne);
  assert.equal(quantite(q.etat.stock, "pieces"), avant + charge.gainHorsLigne);
  assert.equal(doublerHerisson(q, eq), 0);
  assert.equal(peutDoublerCoffre(q, 5), false);
  const coffre = ouvrirCoffre(q, eq, 5).pieces;
  const relu = chargerPartie(eq, JSON.parse(JSON.stringify(sauvegarderPartie(q, eq, 3600))) as SauvegardeZouBrute, 3600)!.partie;
  assert.ok(peutDoublerCoffre(relu, 5));
  const bonus = coffre * (eq.jardin.pubs.coffreDouble.multiplicateur - 1);
  assert.equal(bonusCoffre(relu, eq, 5), bonus);
  assert.equal(doublerCoffre(relu, eq, 5), bonus);
  assert.equal(bonusCoffre(relu, eq, 5), 0);
  assert.equal(doublerCoffre(relu, eq, 5), 0);
});

test("une partie de J2 (sans les champs de J4) s'ouvre toujours", () => {
  const eq = equilibrage();
  const brute: SauvegardeZouBrute = {
    version: 1, pieces: 50, attentes: { pluie: 0, reassort: 0, vente: 0, pause: 0 }, graine: 3, instant: 0,
    meteo: { temps: "", reste: 0, vues: 1 }, parcelles: [{ plante: "carotte", pousse: 20, recoltes: 1, mutations: [], eclair: false }],
  };
  const p = chargerPartie(eq, brute, 10)!.partie;
  assert.equal(p.attentes.retour, 0);
  assert.equal(p.attentes.coffre, 0);
  assert.equal(p.meteo.vues, 1);
  assert.equal(p.hasard.etat, 3);
  assert.deepEqual(avancerTemps(p, eq, 1).meteo, undefined);
});

test("pub de pause : jamais dans les 3 premières minutes, puis au plus toutes les 5 minutes", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  avancerTemps(p, eq, 179);
  assert.equal(momentPubPause(p, eq), false, "les 3 premières minutes");
  avancerTemps(p, eq, 121);
  assert.ok(momentPubPause(p, eq));
  notePubVue(p);
  assert.equal(momentPubPause(p, eq), false);
  avancerTemps(p, eq, 299);
  assert.equal(momentPubPause(p, eq), false, "5 minutes pas encore passées");
  avancerTemps(p, eq, 1);
  assert.ok(momentPubPause(p, eq));
});
