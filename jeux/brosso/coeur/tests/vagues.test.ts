import { test } from "node:test";
import assert from "node:assert/strict";
import { preparerVague, momentDeJeu } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("une vague : 5 + 2 × n arrivées étalées, même graine même vague, solidité qui monte", () => {
  const eq = equilibrage();
  const v1 = preparerVague(eq.vague, 1, 42);
  assert.equal(v1.length, 7);
  assert.ok(v1.every((a) => a.sorte === "grignote" || a.sorte === "doree"));
  assert.deepEqual(preparerVague(eq.vague, 5, 42), preparerVague(eq.vague, 5, 42));
  assert.ok(preparerVague(eq.vague, 10, 1)[0].solidite > v1[0].solidite);
  for (let i = 1; i < v1.length; i++) assert.ok(v1[i].temps >= v1[i - 1].temps);
  assert.equal(preparerVague(eq.vague, 100, 1).filter((a) => a.sorte !== "roiGrignote").length, 60);
});

test("le Roi Grignote arrive en dernier les nuits de pleine lune (7, 14…) seulement", () => {
  const eq = equilibrage();
  const v7 = preparerVague(eq.vague, 7, 3);
  assert.equal(v7[v7.length - 1].sorte, "roiGrignote");
  assert.ok(!preparerVague(eq.vague, 8, 3).some((a) => a.sorte === "roiGrignote"));
  assert.ok(preparerVague(eq.vague, 14, 3).some((a) => a.sorte === "roiGrignote"));
});

test("les sortes n'arrivent qu'à partir de leur nuit", () => {
  const eq = equilibrage();
  for (let g = 0; g < 20; g++) assert.ok(!preparerVague(eq.vague, 5, g).some((a) => a.sorte === "voletteur" || a.sorte === "souffleur"));
  const tard = [] as string[];
  for (let g = 0; g < 20; g++) for (const a of preparerVague(eq.vague, 16, g)) tard.push(a.sorte);
  for (const s of ["filou", "pataud", "voletteur", "brumette", "jumelles", "souffleur"]) assert.ok(tard.includes(s), s);
});

test("le moment en temps de jeu : jour, annonce, crépuscule, nuit", () => {
  const r = { jourSecondes: 180, crepusculeSecondes: 15, annonceSecondes: 10 };
  assert.deepEqual(momentDeJeu(r, 0), { phase: "jour", reste: 180, annonce: false });
  assert.equal(momentDeJeu(r, 175).annonce, true);
  assert.equal(momentDeJeu(r, 185).phase, "crepuscule");
  assert.equal(momentDeJeu(r, 200).phase, "nuit");
  assert.equal(momentDeJeu(r, -5).phase, "jour");
});
