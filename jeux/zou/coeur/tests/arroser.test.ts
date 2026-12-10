import { test } from "node:test";
import assert from "node:assert/strict";
import { ajouter, quantite } from "../../../../commun/coeur/index.ts";
import { arroser, creerPartie, etatParcelle, ouvrirJardin, planter } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("C1 : toucher une plante qui pousse la fait grandir d'une seconde ; une plante mûre ou vide ne bouge pas", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 3);
  assert.equal(arroser(p, eq, 0), undefined);
  planter(p, eq, 0, "carotte");
  const avant = etatParcelle(p, eq, 0)!.secondesRestantes;
  assert.ok(arroser(p, eq, 0) !== undefined);
  assert.equal(etatParcelle(p, eq, 0)!.secondesRestantes, avant - eq.jardin.arroserSecondes);
  for (let i = 0; i < 40; i++) arroser(p, eq, 0);
  assert.equal(etatParcelle(p, eq, 0)!.etat, "mure");
  assert.equal(arroser(p, eq, 0), undefined);
});

test("C2 : ouvrir le Verger donne ses graines", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 3);
  ajouter(p.etat.stock, eq.monnaie, 1000);
  assert.equal(ouvrirJardin(p, eq, "verger").ok, true);
  for (const g of eq.jardin.cadeauJardin["verger"]!) assert.equal(quantite(p.poche, g.ressource), g.quantite);
});
