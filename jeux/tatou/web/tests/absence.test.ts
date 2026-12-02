import { test } from "node:test";
import assert from "node:assert/strict";
import donnees from "../../equilibrage.json" with { type: "json" };
import { creerPartie, pieces } from "../../coeur/index.ts";
import type { EquilibrageTatou } from "../../coeur/index.ts";
import { gagnerPendantAbsence } from "../absence.ts";

const eq = donnees as EquilibrageTatou;

test("le robot gagne des pièces pendant l'absence, et elles sont ajoutées à la partie", () => {
  const p = creerPartie(eq, 1);
  p.etat.niveaux.robot = 1;
  const avant = pieces(p, eq);
  const gain = gagnerPendantAbsence(p, eq, 600);
  assert.ok(gain > 0);
  assert.equal(pieces(p, eq), avant + gain);
});

test("sans robot, une absence négative ou invalide ne donne rien", () => {
  const p = creerPartie(eq, 1);
  assert.equal(gagnerPendantAbsence(p, eq, 600), 0);
  p.etat.niveaux.robot = 1;
  assert.equal(gagnerPendantAbsence(p, eq, -5), 0);
  assert.equal(gagnerPendantAbsence(p, eq, Number.NaN), 0);
  assert.equal(pieces(p, eq), 0);
});

test("l'absence est plafonnée par l'équilibrage", () => {
  const p = creerPartie(eq, 1);
  p.etat.niveaux.robot = 1;
  const plafonne = gagnerPendantAbsence(p, eq, eq.horsLigne.dureeMaxSecondes);
  const q = creerPartie(eq, 1);
  q.etat.niveaux.robot = 1;
  assert.equal(gagnerPendantAbsence(q, eq, eq.horsLigne.dureeMaxSecondes * 10), plafonne);
});
