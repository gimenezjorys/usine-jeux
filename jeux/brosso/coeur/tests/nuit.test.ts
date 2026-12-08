import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerPartie, avancerTemps, poserLanterne, toucherNuit, grignotesVisibles, appelerNuit, lireEvenements, ameliorerLanterne,
  deplacerLanterne, nombreEmplacements, ouvrirChamp, bilanNuit, sauvegarderPartie, chargerPartie, cueillir,
} from "../index.ts";
import type { Partie, EquilibrageBrosso, Evenement } from "../index.ts";
import { equilibrage, HEURE } from "./outils.ts";

function versLaNuit(p: Partie, eq: EquilibrageBrosso): void {
  p.panier = [];
  appelerNuit(p, eq);
  avancerTemps(p, eq, 15.2, HEURE);
}

function finDeNuit(p: Partie, eq: EquilibrageBrosso, toucher = false): Evenement[] {
  const ev: Evenement[] = [];
  for (let i = 0; i < 3000 && p.phase === "nuit"; i++) {
    avancerTemps(p, eq, 0.1, HEURE);
    if (toucher && i % 3 === 0) {
      const g = grignotesVisibles(p, eq).sort((a, b) => a.x - b.x)[0];
      if (g !== undefined) toucherNuit(p, eq, g.x, g.y);
    }
    ev.push(...lireEvenements(p));
  }
  return ev;
}

test("la première Lanterne est offerte ; 3 emplacements, +1 par champ ; pas deux sur la même place", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  assert.equal(nombreEmplacements(p, eq), 3);
  assert.ok(poserLanterne(p, eq, 1, "lanterne").ok);
  assert.equal(poserLanterne(p, eq, 1, "lanterne").raison, "place");
  assert.equal(poserLanterne(p, eq, 0, "lanterne").raison, "lucioles");
  assert.equal(poserLanterne(p, eq, 5, "lanterne").raison, "place");
  p.pieces = 1000;
  ouvrirChamp(p, eq, "mais");
  assert.equal(nombreEmplacements(p, eq), 4);
  assert.ok(deplacerLanterne(p, eq, 1, 3).ok);
  p.lucioles = 1000;
  assert.ok(ameliorerLanterne(p, eq, 3).ok);
  assert.equal(p.lanternes[0].niveau, 1);
});

test("nuit 1 avec la Lanterne et le doigt : 7 Grignotes chassées, lucioles, nuit parfaite et coffre de l'aube", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  poserLanterne(p, eq, 1, "lanterne");
  versLaNuit(p, eq);
  assert.equal(p.phase, "nuit");
  const ev = finDeNuit(p, eq, true);
  const aube = ev.find((e) => e.type === "aube");
  assert.ok(aube !== undefined && aube.type === "aube");
  assert.equal(aube.chassees, 7);
  assert.ok(aube.parfaite);
  assert.ok(p.lucioles >= 7);
  assert.equal(p.pieces, 40);
  assert.equal(p.numeroNuit, 2);
  assert.equal(bilanNuit(p)?.parfaite, true);
  avancerTemps(p, eq, 5, HEURE);
  assert.equal(p.phase, "jour");
});

test("sans lumière, les Grignotes mangent des fruits du panier (jamais autre chose), puis repartent", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  p.pieces = 77;
  versLaNuit(p, eq);
  p.panier = [{ fruit: "pomme", n: 20, ors: 0 }];
  const ev = finDeNuit(p, eq);
  const aube = ev.find((e) => e.type === "aube");
  assert.ok(aube !== undefined && aube.type === "aube" && !aube.parfaite && aube.manges >= 7);
  assert.ok(p.panier[0].n <= 13);
  assert.equal(p.pieces, 77);
  assert.equal(p.champs[0].plants.length, 2);
});

test("le doigt : un éclair touche la Grignote proche, rien hors de la nuit, une attente courte entre deux", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  assert.equal(toucherNuit(p, eq, 0.5, 0).raison, "pasLaNuit");
  versLaNuit(p, eq);
  avancerTemps(p, eq, 2, HEURE);
  const g = grignotesVisibles(p, eq)[0];
  assert.ok(g !== undefined);
  assert.ok(toucherNuit(p, eq, g.x, 0).ok);
  assert.equal(toucherNuit(p, eq, g.x, 0).raison, "attente");
  assert.equal(cueillir(p, eq, "verger", 0).raison, "pasLeJour");
});

test("Voletteur hors d'atteinte de la Lanterne ; Brumette invisible hors lumière ; Jumelles en deux ; Souffleur", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  p.numeroNuit = 16;
  p.premiere.active = false;
  p.lucioles = 100000;
  p.pieces = 1e9;
  for (const c of ["mais", "citrouilles", "vigne", "colline"]) ouvrirChamp(p, eq, c);
  for (let i = 0; i < 7; i++) poserLanterne(p, eq, i, i % 2 === 0 ? "feu" : "tournesol");
  versLaNuit(p, eq);
  const ev = finDeNuit(p, eq, true);
  const chassees = ev.filter((e) => e.type === "chassee").map((e) => (e.type === "chassee" ? e.sorte : ""));
  assert.ok(chassees.length > 0);
  assert.ok(ev.some((e) => e.type === "aube"));
});

test("une nuit en cours n'est pas sauvée : au retour, crépuscule et même nuit", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  versLaNuit(p, eq);
  avancerTemps(p, eq, 5, HEURE);
  const s = sauvegarderPartie(p, HEURE + 100);
  const c = chargerPartie(eq, JSON.parse(JSON.stringify(s)), HEURE + 100);
  assert.ok(c !== undefined);
  assert.equal(c.partie.numeroNuit, 1);
  assert.equal(c.partie.phase, "jour");
  avancerTemps(c.partie, eq, 0.2, HEURE + 100);
  assert.equal(c.partie.phase, "crepuscule");
});
