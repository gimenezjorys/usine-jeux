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

test("le filon du jour : le même pour tous, quelles que soient les couches ouvertes", () => {
  const eq = equilibrage();
  const debutant = creerPartie(eq, 1);
  const ancien = creerPartie(eq, 999);
  for (const zone of ["argile", "roche", "cristal", "magma"]) ancien.etat.zones.push(zone);
  const vus = new Set<string>();
  for (let jour = 0; jour < 400; jour++) {
    const filon = filonDuJour(debutant, eq, jour);
    assert.equal(filon, filonDuJour(ancien, eq, jour));
    vus.add(filon!);
  }
  // Un minerai de n'importe quelle couche peut sortir (appât pour une couche encore fermée), et rien d'autre.
  const minerais = new Set<string>();
  for (const couche of eq.creusage.couches) for (const m of couche.minerais) minerais.add(m.ressource);
  assert.deepEqual([...vus].sort(), [...minerais].sort());
});

test("le filon du jour : rien si le jour n'est pas un nombre", () => {
  const eq = equilibrage();
  assert.equal(filonDuJour(creerPartie(eq, 1), eq, Number.NaN), undefined);
});
