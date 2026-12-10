import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerBonus, suivreGains, recalerBonus, avancerBonus, rythmeDeGains, cadeauPret, ouvrirCadeau, boostPossible, lancerBoost,
} from "../index.ts";
import type { ReglageBonus } from "../index.ts";

const reglage: ReglageBonus = {
  cadeau: { chargeSecondes: 120, gainSecondes: 45, minimum: 20, multiplicateurPub: 3 },
  boost: { facteur: 2, dureeSecondes: 300, attenteSecondes: 600, apresSecondes: 90 },
  fenetreRythmeSecondes: 300,
};

test("le cadeau se remplit en 2 min de jeu et vaut environ 45 s de gains, × 3 avec une pub", () => {
  const e = creerBonus();
  let pieces = 0;
  suivreGains(e, reglage, pieces);
  for (let t = 0; t < 120; t++) {
    pieces += 2; // 2 pièces par seconde
    suivreGains(e, reglage, pieces);
    avancerBonus(e, reglage, 1);
    if (t < 119) assert.equal(cadeauPret(e, reglage), false);
  }
  assert.equal(cadeauPret(e, reglage), true);
  assert.equal(rythmeDeGains(e), 2);
  assert.equal(ouvrirCadeau(e, reglage, true), 270);
  assert.equal(cadeauPret(e, reglage), false);
  assert.equal(ouvrirCadeau(e, reglage, false), 0);
});

test("un débutant sans gains reçoit le minimum ; une dépense ne compte pas", () => {
  const e = creerBonus();
  suivreGains(e, reglage, 100);
  suivreGains(e, reglage, 40);
  avancerBonus(e, reglage, 200);
  assert.equal(ouvrirCadeau(e, reglage, false), 20);
});

test("le boost double les gains pendant 5 min, puis attend 10 min ; il ne s'offre pas avant 90 s de jeu", () => {
  const e = creerBonus();
  suivreGains(e, reglage, 0);
  assert.equal(boostPossible(e, reglage), false);
  avancerBonus(e, reglage, 90);
  assert.equal(boostPossible(e, reglage), true);
  lancerBoost(e, reglage);
  assert.equal(suivreGains(e, reglage, 10), 10);
  assert.equal(suivreGains(e, reglage, 20), 0); // les 10 en plus étaient déjà comptés comme vus
  assert.equal(suivreGains(e, reglage, 25), 5);
  recalerBonus(e, 500); // un cadeau : pas doublé
  assert.equal(suivreGains(e, reglage, 500), 0);
  avancerBonus(e, reglage, 300);
  assert.equal(suivreGains(e, reglage, 510), 0);
  assert.equal(boostPossible(e, reglage), false);
  avancerBonus(e, reglage, 600);
  assert.equal(boostPossible(e, reglage), true);
});
