import { test } from "node:test";
import assert from "node:assert/strict";
import { creerPartie, sauvegarderPartie, chargerPartie, renaitreBrosso, acheterBoost, peutRenaitre } from "../index.ts";
import type { Partie, EquilibrageBrosso } from "../index.ts";
import { jouer, jalonsVides } from "./joueur.ts";
import type { Jalons } from "./joueur.ts";
import { equilibrage, HEURE } from "./outils.ts";

// Une journée : deux parties de 10 minutes, l'absence entre les deux (hors ligne) et la nuit réelle.
function journee(p: Partie, eq: EquilibrageBrosso, jour: number, j: Jalons): Partie {
  const h = HEURE + jour * 86400;
  let q = chargerPartie(eq, JSON.parse(JSON.stringify(sauvegarderPartie(p, h - 80000))), h)?.partie ?? p;
  jouer(q, eq, 600, j, h);
  q = chargerPartie(eq, JSON.parse(JSON.stringify(sauvegarderPartie(q, h + 600))), h + 600 + 4 * 3600)?.partie ?? q;
  jouer(q, eq, 600, j, h + 600 + 4 * 3600);
  return q;
}

function jourDe(j: Jalons, champ: string): number {
  const t = j.champs[champ];
  return t === undefined ? 99 : Math.floor(t / 1200) + 1;
}

test("10 minutes : 2 nuits, la 1re parfaite, le Maïs entre 4 et 8 min, une Grignote dorée avant la minute 10", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 3, HEURE);
  const j = jalonsVides();
  jouer(p, eq, 600, j);
  assert.ok(j.nuits >= 2, `nuits ${j.nuits}`);
  assert.ok(j.parfaites >= 1);
  const mais = j.champs.mais ?? 9999;
  assert.ok(mais >= 240 && mais <= 480, `Maïs à ${mais} s`);
  assert.ok(j.doree > 0 && j.doree <= 600, `dorée à ${j.doree}`);
});

test("vie de joueur : Citrouilles au 1er jour, Vigne au 2e ou 3e, Colline au 4e à 6e ; le Roi vu dès la 1re journée", () => {
  const eq = equilibrage();
  let p = creerPartie(eq, 3, HEURE);
  const j = jalonsVides();
  jouer(p, eq, 600, j);
  p = journee(p, eq, 0.05, j);
  for (let jour = 1; jour <= 5 && j.champs.colline === undefined; jour++) p = journee(p, eq, jour, j);
  assert.ok(jourDe(j, "citrouilles") <= 1, JSON.stringify(j.champs));
  assert.ok(jourDe(j, "vigne") >= 2 && jourDe(j, "vigne") <= 3, JSON.stringify(j.champs));
  assert.ok(jourDe(j, "colline") >= 4 && jourDe(j, "colline") <= 6, JSON.stringify(j.champs));
  assert.ok(j.roi > 0 && j.roi < 2400, `roi ${j.roi}`);
});

test("vie de joueur : après des renaissances et des boosts, les champs reviennent nettement plus vite", () => {
  const eq = equilibrage();
  const sans = jalonsVides();
  jouer(creerPartie(eq, 3, HEURE), eq, 1200, sans);
  let p = creerPartie(eq, 3, HEURE);
  p.roiChasseApresColline = true;
  p.pieces = 1e9;
  assert.ok(peutRenaitre(p));
  for (let i = 0; i < 3; i++) {
    p = renaitreBrosso(p, eq) ?? p;
    p.roiChasseApresColline = true;
  }
  p.roiChasseApresColline = false;
  for (const b of ["fortune", "vitesse", "depart", "fortune", "production"]) acheterBoost(p, eq, b);
  assert.equal(peutRenaitre(p), false);
  const avec = jalonsVides();
  jouer(p, eq, 1200, avec);
  const tSans = sans.champs.citrouilles ?? 9999;
  const tAvec = avec.champs.citrouilles ?? 9999;
  assert.ok(tAvec < tSans * 0.75, `citrouilles ${tAvec} contre ${tSans}`);
});
