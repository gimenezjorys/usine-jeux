// Le joueur simulé de J2 (tests/joueur.ts), sans le comportement « croiseur » de J4.
import { test } from "node:test";
import assert from "node:assert/strict";
import { zoneOuverte } from "../../../../commun/coeur/index.ts";
import { creerPartie, avancerTemps } from "../index.ts";
import { equilibrage } from "./outils.ts";
import { toucher } from "./joueur.ts";

test("10 minutes : le Verger s'ouvre entre 1 et 4 minutes, la Serre entre 6 et 12", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  let verger = Infinity;
  let serre = Infinity;
  for (let t = 1; t <= 12 * 60; t++) {
    toucher(p, eq, { croiseur: false, jour: 0 });
    avancerTemps(p, eq, 1);
    if (verger === Infinity && zoneOuverte(p.etat, "verger")) verger = t;
    if (serre === Infinity && zoneOuverte(p.etat, "serre")) serre = t;
  }
  assert.ok(verger >= 60 && verger <= 240, `Verger à ${verger} s`);
  assert.ok(serre >= 360 && serre <= 720, `Serre à ${serre} s`);
});
