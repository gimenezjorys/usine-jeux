import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerPartie, chargerPartie, sauvegarderPartie, avancerTemps, toucher, lancer, mettreEnAquarium, garderAuSeau, meteoMarlo, momentMarlo,
  prochaineMeteoMarlo,
} from "../index.ts";
import { equilibrage, HEURE } from "./outils.ts";
import { jouer } from "./joueur.ts";

test("horloge qui recule : on ne perd rien, rien n'est gagné", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  p.pieces = 99;
  p.aquarium.push({ poisson: "gardon", taille: 20, variantes: [], prix: 600, unSur: 3 });
  const c = chargerPartie(eq, sauvegarderPartie(p, HEURE), HEURE - 5000);
  assert.equal(c?.gainHorsLigne, 0);
  assert.equal(c?.partie.pieces, 99);
  assert.equal(avancerTemps(p, eq, -3, HEURE), 0);
});

test("sauvegarde abîmée ou vide : une partie qui marche ; plus récente : undefined", () => {
  const eq = equilibrage();
  assert.equal(chargerPartie(eq, undefined, HEURE), undefined);
  assert.equal(chargerPartie(eq, { version: 9 }, HEURE), undefined);
  const c = chargerPartie(eq, { version: 1, pieces: Number.NaN, eaux: ["inconnue"], eau: "lac" }, HEURE);
  assert.equal(c?.partie.pieces, 0);
  assert.deepEqual(c?.partie.eaux, ["etang"]);
  assert.equal(c?.partie.eau, "etang");
});

test("rien à ranger, eau pas ouverte, lancer deux fois", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 2, HEURE);
  assert.deepEqual(garderAuSeau(p, eq), { ok: false, raison: "rien", gain: 0 });
  assert.deepEqual(mettreEnAquarium(p, eq), { ok: false, raison: "rien", gain: 0 });
  p.eau = "lac";
  assert.deepEqual(lancer(p, eq), { ok: false, raison: "eauFermee", gain: 0 });
  p.eau = "etang";
  assert.equal(toucher(p, eq).ok, true);
  assert.deepEqual(lancer(p, eq), { ok: false, raison: "occupe", gain: 0 });
});

test("première partie : une pluie vers la minute 3, une nuit vers la minute 6, puis l'heure réelle", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 4, HEURE);
  avancerTemps(p, eq, 170, HEURE + 170);
  assert.equal(prochaineMeteoMarlo(p, eq).annonce, true);
  avancerTemps(p, eq, 30, HEURE + 200);
  assert.equal(meteoMarlo(p, eq).temps, "pluie");
  avancerTemps(p, eq, 170, HEURE + 370);
  assert.equal(momentMarlo(p, eq).nuit, true);
  avancerTemps(p, eq, 200, HEURE + 570);
  assert.equal(p.premiere.active, false);
});

test("10 minutes de jeu (joueur simulé, 9 parties) : la Rivière s'ouvre entre 1 et 4 min, le Lac entre 7 et 12", () => {
  const eq = equilibrage();
  const riviere: number[] = [];
  const lac: number[] = [];
  for (let g = 1; g <= 9; g++) {
    const b = jouer(eq, 780, g);
    riviere.push(b.ouvertures.riviere ?? 9999);
    lac.push(b.ouvertures.lac ?? 9999);
  }
  const mediane = (l: number[]): number => [...l].sort((a, b) => a - b)[4] ?? 0;
  assert.ok(mediane(riviere) >= 60 && mediane(riviere) <= 240, `Rivière : ${riviere.map(Math.round).join(", ")}`);
  assert.ok(mediane(lac) >= 420 && mediane(lac) <= 720, `Lac : ${lac.map(Math.round).join(", ")}`);
});
