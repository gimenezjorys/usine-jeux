import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, capacite, remonter, redescendre, partirAPied, avancerTemps, vendreSac, prixDeVente, filonDuJour,
  peutDoublerVente, doublerProchaineVente,
} from "../index.ts";
import { equilibrage } from "./outils.ts";

test("le sac a 8 places, +4 par niveau", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(capacite(p, eq), 8);
  p.ameliorations["sac"] = 3;
  assert.equal(capacite(p, eq), 16);
});

test("remonter prend trajetSecondes, puis redescendre", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.y = 5;
  assert.ok(remonter(p, eq));
  assert.equal(redescendre(p, eq), false);
  avancerTemps(p, eq, 1);
  assert.equal(p.lieu, "montee");
  avancerTemps(p, eq, 1);
  assert.equal(p.lieu, "surface");
  assert.ok(redescendre(p, eq));
  avancerTemps(p, eq, 2);
  assert.equal(p.lieu, "fond");
});

test("déjà en haut, remonter est immédiat ; devant le marchand, Tatou repart à pied sur la rangée du haut", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.ok(remonter(p, eq));
  assert.equal(p.lieu, "surface");
  p.y = 12; // la profondeur gardée pour « Redescendre »
  assert.ok(partirAPied(p));
  assert.deepEqual([p.lieu, p.y], ["fond", -1]);
  assert.equal(partirAPied(p), false);
});

test("vendre à la surface : prix × filon du jour × vente double", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  const jour = 20000;
  const filon = filonDuJour(p, eq, jour);
  const autre = filon === "galet" ? "cuivre" : "galet";
  p.sac["galet"] = 3;
  p.sac["cuivre"] = 2;
  assert.equal(vendreSac(p, eq, jour), 0); // pas à la surface
  p.lieu = "surface";
  const attendu = 3 * prixDeVente(p, eq, "galet", jour) + 2 * prixDeVente(p, eq, "cuivre", jour);
  assert.equal(prixDeVente(p, eq, filon!, jour), 2 * eq.ressources.find((r) => r.id === filon)!.prixVente);
  assert.equal(prixDeVente(p, eq, autre, jour), eq.ressources.find((r) => r.id === autre)!.prixVente);
  assert.equal(vendreSac(p, eq, jour), attendu);
  assert.equal(quantite(p.sac, "galet"), 0);
  assert.equal(quantite(p.etat.stock, "pieces"), attendu);
});

test("la vente double : une fois, puis attendre 3 minutes", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.lieu = "surface";
  assert.ok(doublerProchaineVente(p, eq));
  assert.equal(peutDoublerVente(p), false);
  p.sac["galet"] = 4;
  const prix = prixDeVente(p, eq, "galet", -1);
  assert.equal(vendreSac(p, eq, -1), 4 * prix);
  assert.equal(p.venteDouble, false);
  assert.equal(peutDoublerVente(p), false);
  avancerTemps(p, eq, 180);
  assert.ok(peutDoublerVente(p));
});
