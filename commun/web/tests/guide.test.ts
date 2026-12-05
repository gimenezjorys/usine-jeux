import { test } from "node:test";
import assert from "node:assert/strict";
import { coteBoite, ecrireEtat, etapeAMontrer, lireEtat, placerFleche, remplir, signaler } from "../guide-calcul.ts";

test("l'état du guide se relit, et un état illisible repart de zéro (fini pour une ancienne partie)", () => {
  const etat = { etape: 3, vus: ["planter"], fini: false, rejoue: false };
  assert.deepEqual(lireEtat(ecrireEtat(etat), false), etat);
  assert.equal(lireEtat("n'importe quoi", true).fini, true);
  assert.equal(lireEtat(undefined, false).etape, 0);
});

test("un geste fait en avance saute son étape, sauf quand le tutoriel est rejoué", () => {
  const etapes = [{ evenement: "planter" }, { evenement: "recolter" }, {}];
  const etat = lireEtat(undefined, false);
  assert.equal(signaler(etat, "recolter", etapes), false);
  assert.equal(signaler(etat, "planter", etapes), true);
  etat.etape = 1;
  assert.equal(etapeAMontrer(etat, etapes), 2);
  etat.rejoue = true;
  assert.equal(etapeAMontrer(etat, etapes), 1);
  assert.equal(etapeAMontrer({ ...etat, rejoue: false }, [{ dejaFait: () => true }]), 1);
});

test("la boîte évite la cible, la flèche la pointe, le compteur se remplit", () => {
  assert.equal(coteBoite({ x: 0, y: 600, largeur: 10, hauteur: 10 }, 720), "haut");
  assert.equal(coteBoite(undefined, 720), "bas");
  assert.equal(placerFleche({ x: 100, y: 300, largeur: 40, hauteur: 40 }, 26).versLeBas, true);
  assert.equal(placerFleche({ x: 100, y: 10, largeur: 40, hauteur: 40 }, 26).versLeBas, false);
  assert.equal(remplir("Étape {n}/{total}", { n: 2, total: 9 }), "Étape 2/9");
});
