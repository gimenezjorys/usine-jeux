import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerPartie, avancerTemps, lancer, toucher, etatLigne, aiguilleA, arrondiJoli, conditionRemplie, largeurZone,
} from "../index.ts";
import type { Partie, EquilibrageMarlo } from "../index.ts";
import { equilibrage, HEURE } from "./outils.ts";

function jusquA(p: Partie, eq: EquilibrageMarlo, phase: string, max = 30): void {
  for (let t = 0; t < max && p.ligne.phase !== phase; t += 0.05) avancerTemps(p, eq, 0.05, HEURE + p.tempsJeu);
}

// Avance jusqu'à ce que l'aiguille soit au milieu de la zone verte (ou au bord opposé pour rater).
function viser(p: Partie, eq: EquilibrageMarlo, dedans: boolean): void {
  for (let i = 0; i < 400; i++) {
    const l = etatLigne(p, eq);
    const centre = (l.zoneDebut + l.zoneFin) / 2;
    const ok = dedans ? Math.abs(l.aiguille - centre) < 0.02 : l.aiguille < l.zoneDebut - 0.03 || l.aiguille > l.zoneFin + 0.03;
    if (ok) return;
    avancerTemps(p, eq, 0.01, HEURE + p.tempsJeu);
  }
}

test("lancer : attente de 3 à 8 s, puis le « ! » ; toucher trop tôt : « Patience ! », rien de perdu", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  assert.equal(toucher(p, eq).ok, true);
  assert.equal(p.ligne.phase, "attente");
  const attente = p.ligne.mord - p.ligne.debut;
  assert.ok(attente >= 3 / 1.5 && attente <= 8, `attente ${attente}`);
  assert.deepEqual(toucher(p, eq), { ok: false, raison: "patience", gain: 0 });
  assert.equal(p.ligne.phase, "attente");
  jusquA(p, eq, "touche");
  assert.ok(p.ligne.prise !== undefined);
});

test("ferrer raté : le poisson part après 1 s ; on relance", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 2, HEURE);
  lancer(p, eq);
  jusquA(p, eq, "touche");
  avancerTemps(p, eq, 1.1, HEURE);
  assert.equal(etatLigne(p, eq).phase, "fuite");
  assert.equal(etatLigne(p, eq).rate, true);
  assert.equal(toucher(p, eq).ok, true);
  assert.equal(p.ligne.phase, "attente");
});

test("combat : toucher dans la zone verte attrape ; trois ratés et il s'échappe", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 3, HEURE);
  lancer(p, eq);
  jusquA(p, eq, "touche");
  toucher(p, eq);
  assert.equal(p.ligne.phase, "combat");
  for (let i = 0; i < 10 && p.ligne.phase === "combat"; i++) {
    viser(p, eq, true);
    toucher(p, eq);
  }
  assert.equal(p.ligne.phase, "prise");
  assert.ok(p.prise !== undefined);
  assert.equal(p.carnet[p.prise.poisson]?.pris, 1);

  const q = creerPartie(eq, 4, HEURE);
  lancer(q, eq);
  jusquA(q, eq, "touche");
  toucher(q, eq);
  for (let i = 0; i < 3; i++) {
    viser(q, eq, false);
    toucher(q, eq);
  }
  assert.equal(q.ligne.phase, "fuite");
  assert.equal(q.prise, undefined);
});

test("aiguille : aller-retour selon la rareté ; la canne élargit la zone (60 % au plus)", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 5, HEURE);
  const l = { ...p.ligne, debut: 0, allerRetour: 1.6 };
  assert.equal(aiguilleA(l, 0), 0);
  assert.equal(aiguilleA(l, 0.8), 1);
  assert.equal(aiguilleA(l, 1.6), 0);
  assert.equal(largeurZone(p, eq), 0.22);
  p.niveaux.canne = 15;
  assert.ok(Math.abs(largeurZone(p, eq) - 0.484) < 1e-9);
  p.niveaux.canne = 100;
  assert.equal(largeurZone(p, eq), 0.6);
});

test("rareté affichée arrondie joliment ; conditions des légendaires", () => {
  assert.equal(arrondiJoli(3.3), 3);
  assert.equal(arrondiJoli(49.6), 50);
  assert.equal(arrondiJoli(1234), 1200);
  assert.equal(arrondiJoli(61234), 61000);
  const c = { appat: "ver", temps: "orage", nuit: true, porteBonheur: 0, chance: false };
  assert.equal(conditionRemplie({ nuit: true, temps: "orage" }, c), true);
  assert.equal(conditionRemplie({ temps: "pluie" }, c), false);
  assert.equal(conditionRemplie({ temps: "orage", appat: "crevette" }, c), false);
});

test("le tirage suit les poids : environ 60 % de communs à l'étang, des rares", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 6, HEURE);
  p.premiere.active = false;
  const compte: Record<string, number> = {};
  for (let i = 0; i < 1500; i++) {
    lancer(p, eq);
    jusquA(p, eq, "touche");
    const id = p.ligne.prise?.poisson ?? "";
    compte[id] = (compte[id] ?? 0) + 1;
    p.ligne.phase = "repos";
  }
  const communs = (compte.gardon ?? 0) + (compte.perchette ?? 0);
  assert.ok(communs > 750 && communs < 1050, `communs : ${communs}`);
  assert.ok((compte.moustachu ?? 0) > 80, `rares : ${compte.moustachu}`);
});
