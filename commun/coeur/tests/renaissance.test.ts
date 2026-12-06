import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerRenaissance, gemmesARecevoir, renaitre, coutBoost, peutAcheterBoost, acheterBoost, effetBoost,
  multiplicateurRenaissance, lireRenaissance, copierRenaissance,
} from "../index.ts";
import type { ReglageRenaissance, EtatRenaissance } from "../index.ts";

const reglage: ReglageRenaissance = {
  gemmesBase: 10, piecesPalier: 1000, facteurPalier: 10, gemmesPaliersMax: 3, bonusParRenaissance: 0.25,
  boosts: [
    { id: "fortune", effetParNiveau: 0.1, coutBase: 3, facteurCout: 1.5, niveauMax: 3 },
    { id: "depart", effetParNiveau: 200, coutBase: 2, facteurCout: 2, niveauMax: 2 },
  ],
};

test("gemmes : la base, plus une par palier de pièces, plafonnée", () => {
  assert.equal(gemmesARecevoir(reglage, 0), 10);
  assert.equal(gemmesARecevoir(reglage, 999), 10);
  assert.equal(gemmesARecevoir(reglage, 1000), 11);
  assert.equal(gemmesARecevoir(reglage, 10_000), 12);
  assert.equal(gemmesARecevoir(reglage, 1e12), 13);
  assert.equal(gemmesARecevoir(reglage, Number.NaN), 10);
});

test("renaître : gemmes ajoutées, renaissance comptée, bonus de gains", () => {
  const etat = creerRenaissance();
  assert.equal(multiplicateurRenaissance(etat, reglage), 1);
  assert.equal(renaitre(etat, reglage, 5000), 11);
  assert.equal(renaitre(etat, reglage, 0), 10);
  assert.deepEqual(etat, { nombre: 2, gemmes: 21, boosts: {} });
  assert.equal(multiplicateurRenaissance(etat, reglage), 1.5);
});

test("boosts : prix qui montent, achat, maximum, effet", () => {
  const etat: EtatRenaissance = { nombre: 1, gemmes: 12, boosts: {} };
  assert.equal(coutBoost(etat, reglage, "fortune"), 3);
  assert.ok(acheterBoost(etat, reglage, "fortune"));
  assert.equal(coutBoost(etat, reglage, "fortune"), 5); // 4,5 arrondi
  assert.ok(acheterBoost(etat, reglage, "fortune"));
  assert.equal(etat.gemmes, 4);
  assert.equal(peutAcheterBoost(etat, reglage, "fortune"), false); // 7 gemmes
  assert.equal(acheterBoost(etat, reglage, "fortune"), false);
  assert.equal(acheterBoost(etat, reglage, "inconnu"), false);
  assert.ok(Math.abs(effetBoost(etat, reglage, "fortune") - 0.2) < 1e-9);
  assert.ok(Math.abs(multiplicateurRenaissance(etat, reglage, "fortune") - 1.25 * 1.2) < 1e-9);
  assert.ok(acheterBoost(etat, reglage, "depart"));
  assert.ok(acheterBoost(etat, reglage, "depart") === false); // 4 gemmes demandées, 2 restent
  etat.gemmes = 100;
  assert.ok(acheterBoost(etat, reglage, "depart"));
  assert.equal(coutBoost(etat, reglage, "depart"), undefined);
  assert.equal(effetBoost(etat, reglage, "depart"), 400);
});

test("sauvegarde : copie et relecture, abîmée ou absente sans planter", () => {
  const etat: EtatRenaissance = { nombre: 2, gemmes: 7, boosts: { fortune: 2, autre: 5 } };
  assert.deepEqual(copierRenaissance(etat, reglage), { nombre: 2, gemmes: 7, boosts: { fortune: 2 } });
  assert.deepEqual(lireRenaissance(reglage, undefined), creerRenaissance());
  const abimee = { nombre: -3, gemmes: "x", boosts: { fortune: 99, depart: 1.7 } } as unknown as EtatRenaissance;
  assert.deepEqual(lireRenaissance(reglage, abimee), { nombre: 0, gemmes: 0, boosts: { fortune: 3, depart: 1 } });
  assert.deepEqual(lireRenaissance(reglage, { nombre: 1 } as EtatRenaissance), { nombre: 1, gemmes: 0, boosts: {} });
});
