import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import { creerPartie, ouvrirCoffre, coffreDisponible, filonDuJour } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("le coffre du jour : une fois par jour, série plafonnée, couches au carré", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(ouvrirCoffre(p, eq, 100), 100);
  assert.equal(ouvrirCoffre(p, eq, 100), 0);
  assert.equal(coffreDisponible(p, 101), true);
  assert.equal(ouvrirCoffre(p, eq, 101), 110);
  p.etat.zones.push("argile");
  assert.equal(ouvrirCoffre(p, eq, 102), 480); // 100 × 2² × 1,2
  for (let jour = 103; jour < 120; jour++) ouvrirCoffre(p, eq, jour);
  assert.equal(p.serie, 7);
  assert.equal(ouvrirCoffre(p, eq, 125), 400); // un jour sauté : la série repart à 1
  assert.equal(ouvrirCoffre(p, eq, 90), 0); // l'horloge recule : rien
  assert.ok(quantite(p.etat.stock, "pieces") > 0);
});

test("le filon du jour : le même pour tous ; un débutant (Prairie seule) l'a en Prairie, les autres dans tout le jeu", () => {
  const eq = equilibrage();
  const debutant = creerPartie(eq, 1);
  const ancien = creerPartie(eq, 999);
  for (const zone of ["argile", "roche", "cristal", "magma"]) ancien.etat.zones.push(zone);
  const deLaCouche = (i: number): string[] => eq.creusage.couches[i]!.minerais.map((m) => m.ressource);
  const vusDebutant = new Set<string>();
  const vusAncien = new Set<string>();
  const moyen = creerPartie(eq, 5);
  moyen.etat.zones.push("argile");
  for (let jour = 0; jour < 400; jour++) {
    assert.equal(filonDuJour(debutant, eq, jour), filonDuJour(creerPartie(eq, 7), eq, jour));
    assert.equal(filonDuJour(moyen, eq, jour), filonDuJour(ancien, eq, jour));
    vusDebutant.add(filonDuJour(debutant, eq, jour)!);
    vusAncien.add(filonDuJour(ancien, eq, jour)!);
  }
  assert.deepEqual([...vusDebutant].sort(), [...new Set(deLaCouche(0))].sort());
  const minerais = new Set<string>();
  for (const couche of eq.creusage.couches) for (const m of couche.minerais) minerais.add(m.ressource);
  assert.deepEqual([...vusAncien].sort(), [...minerais].sort());
});

test("le filon du jour : rien si le jour n'est pas un nombre", () => {
  const eq = equilibrage();
  assert.equal(filonDuJour(creerPartie(eq, 1), eq, Number.NaN), undefined);
});
