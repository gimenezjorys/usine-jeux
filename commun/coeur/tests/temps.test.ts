import { test } from "node:test";
import assert from "node:assert/strict";
import {
  tempsDeTranche, meteoA, prochaineMeteo, heureValide, momentA, decalagePourNuit,
  creerAttentesPubs, peutPub, notePub, attentePub,
} from "../index.ts";
import type { ReglageMeteo } from "../index.ts";

const meteo: ReglageMeteo = {
  intervalleSecondes: 240, dureeSecondes: 60, annonceSecondes: 10,
  temps: [{ id: "pluie", poids: 50 }, { id: "orage", poids: 25 }, { id: "", poids: 25 }],
  suites: [{ apres: "pluie", temps: "arcEnCiel", chance: 1, dureeSecondes: 30 }],
};

test("météo : la même tranche donne le même temps, et les poids sont respectés", () => {
  assert.equal(tempsDeTranche(meteo, 42), tempsDeTranche(meteo, 42));
  let pluies = 0;
  for (let k = 0; k < 2000; k++) if (tempsDeTranche(meteo, k) === "pluie") pluies++;
  assert.ok(pluies > 850 && pluies < 1150, `pluies : ${pluies}`);
});

test("météo : un temps dure 60 s au début de sa tranche, puis l'arc-en-ciel suit la pluie", () => {
  let k = 0;
  while (tempsDeTranche(meteo, k) !== "pluie") k++;
  const debut = k * 240;
  assert.deepEqual(meteoA(meteo, debut + 10), { temps: "pluie", reste: 50 });
  assert.deepEqual(meteoA(meteo, debut + 70), { temps: "arcEnCiel", reste: 20 });
  assert.deepEqual(meteoA(meteo, debut + 100), { temps: "", reste: 0 });
});

test("météo : l'annonce vient 10 s avant, le script de première partie passe devant l'heure réelle", () => {
  let k = 1;
  while (tempsDeTranche(meteo, k) === "") k++;
  const p = prochaineMeteo(meteo, (k - 1) * 240 + 235);
  assert.equal(p.dans, 5);
  assert.equal(p.annonce, true);
  const script = { tempsJeu: 175, premieres: [{ temps: "pluie", versSecondes: 180 }] };
  assert.deepEqual(prochaineMeteo(meteo, 0, script), { temps: "pluie", dans: 5, annonce: true });
  assert.deepEqual(meteoA(meteo, 0, { ...script, tempsJeu: 200 }), { temps: "pluie", reste: 40 });
  assert.deepEqual(meteoA(meteo, 0, { ...script, tempsJeu: 100 }), { temps: "", reste: 0 });
  assert.equal(heureValide(Number.NaN), 0);
});

test("journée : 9 minutes de jour, 3 de nuit, annonce 10 s avant, décalage pour la première nuit", () => {
  const r = { cycleSecondes: 720, jourSecondes: 540, annonceSecondes: 10 };
  assert.deepEqual(momentA(r, 7200), { nuit: false, reste: 540, annonce: false });
  assert.deepEqual(momentA(r, 7200 + 535), { nuit: false, reste: 5, annonce: true });
  assert.equal(momentA(r, 7200 + 600).nuit, true);
  const d = decalagePourNuit(r, 1000, 360);
  assert.equal(momentA(r, 1000, d).reste, 360);
  assert.equal(momentA(r, 1000 + 361, d).nuit, true);
});

test("pubs : attente propre à chaque pub, jamais au début, horloge qui recule", () => {
  const a = creerAttentesPubs();
  const r = { attenteSecondes: 300, debutSecondes: 180 };
  assert.equal(peutPub(a, "pause", 100, r), false);
  assert.equal(peutPub(a, "pause", 200, r), true);
  notePub(a, "pause", 200);
  assert.equal(peutPub(a, "pause", 300, r), false);
  assert.equal(attentePub(a, "pause", 300, r), 200);
  assert.equal(peutPub(a, "chance", 300, r), true);
  assert.equal(peutPub(a, "pause", 500, r), true);
  assert.equal(peutPub(a, "pause", 50, { attenteSecondes: 300 }), true);
});
