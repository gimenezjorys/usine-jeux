import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerPartie, avancerTemps, cueillir, vendrePanier, remplissagePanier, capacitePanier, acheterPlant, coutPlant, ouvrirChamp,
  ameliorerBrosso, coutBrosso, appelerNuit, momentDuCycle, lireEvenements, fruitDuJour, prixFruit,
} from "../index.ts";
import { equilibrage, HEURE } from "./outils.ts";

test("une partie neuve : 0 pièce, le Verger et 2 pommiers, c'est le jour", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  assert.equal(p.pieces, 0);
  assert.equal(p.champs.length, 1);
  assert.equal(p.champs[0].plants.length, 2);
  assert.equal(momentDuCycle(p, eq).phase, "jour");
});

test("les pommes mûrissent en 6 s, 3 au plus par plant ; cueillir puis vendre à l'étal", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  assert.equal(cueillir(p, eq, "verger", 0).raison, "rien");
  avancerTemps(p, eq, 6.05, HEURE);
  assert.equal(p.champs[0].plants[0].murs, 1);
  avancerTemps(p, eq, 30, HEURE);
  assert.equal(p.champs[0].plants[0].murs, 3);
  for (let i = 0; i < 3; i++) assert.ok(cueillir(p, eq, "verger", 0).ok);
  assert.equal(cueillir(p, eq, "verger", 0).raison, "rien");
  assert.equal(remplissagePanier(p), 3);
  const r = vendrePanier(p, eq);
  assert.ok(r.ok);
  assert.ok(r.gain >= 6);
  assert.equal(remplissagePanier(p), 0);
  assert.equal(vendrePanier(p, eq).raison, "panierVide");
  assert.ok(lireEvenements(p).some((e) => e.type === "vente"));
});

test("panier plein : le fruit reste sur le plant ; le Panier s'agrandit", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  p.panier = [{ fruit: "pomme", n: capacitePanier(p, eq), ors: 0 }];
  avancerTemps(p, eq, 7, HEURE);
  assert.equal(cueillir(p, eq, "verger", 0).raison, "panierPlein");
  assert.equal(p.champs[0].plants[0].murs, 1);
  p.pieces = 1000;
  const avant = capacitePanier(p, eq);
  assert.ok(ameliorerBrosso(p, eq, "panier").ok);
  assert.equal(capacitePanier(p, eq), avant + 10);
});

test("plants, améliorations et champs : prix, ordre, pas assez de pièces", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  assert.equal(acheterPlant(p, eq, "verger").raison, "pieces");
  assert.equal(coutPlant(p, eq, "verger"), Math.floor(10 * 1.35 ** 2));
  p.pieces = 100000;
  for (let i = 0; i < 6; i++) assert.ok(acheterPlant(p, eq, "verger").ok);
  assert.equal(acheterPlant(p, eq, "verger").raison, "pleine");
  assert.equal(ouvrirChamp(p, eq, "citrouilles").raison, "ordre");
  assert.ok(ouvrirChamp(p, eq, "mais").ok);
  assert.equal(ouvrirChamp(p, eq, "mais").raison, "dejaOuvert");
  assert.equal(p.champs[1].plants.length, 2);
  assert.equal(acheterPlant(p, eq, "vigne").raison, "champFerme");
  assert.equal(coutBrosso(p, eq, "arrosoir"), 40);
  assert.equal(ameliorerBrosso(p, eq, "rien").raison, "inconnu");
});

test("le fruit du jour se vend 2 fois plus cher, le même pour tout le monde", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  const q = creerPartie(eq, 99, HEURE);
  assert.equal(fruitDuJour(p, eq), fruitDuJour(q, eq));
  const jour = fruitDuJour(p, eq) === "pomme" ? 2 : 1;
  assert.equal(prixFruit(p, eq, "pomme", false), 2 * jour);
  assert.equal(prixFruit(p, eq, "pomme", true), 20 * jour);
});

test("le 1er jour dure 2 min, puis 15 s de crépuscule, puis la nuit ; « Appeler la nuit » panier vide", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  avancerTemps(p, eq, 119, HEURE);
  assert.equal(momentDuCycle(p, eq).phase, "jour");
  assert.ok(momentDuCycle(p, eq).annonce);
  avancerTemps(p, eq, 2, HEURE);
  assert.equal(momentDuCycle(p, eq).phase, "crepuscule");
  avancerTemps(p, eq, 15, HEURE);
  assert.equal(momentDuCycle(p, eq).phase, "nuit");
  const q = creerPartie(eq, 1, HEURE);
  q.panier = [{ fruit: "pomme", n: 1, ors: 0 }];
  assert.equal(appelerNuit(q, eq).raison, "trop");
  q.panier = [];
  assert.ok(appelerNuit(q, eq).ok);
  avancerTemps(q, eq, 0.2, HEURE);
  assert.equal(momentDuCycle(q, eq).phase, "crepuscule");
});
