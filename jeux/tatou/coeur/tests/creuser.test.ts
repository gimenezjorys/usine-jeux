import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import { creerPartie, toucher, toucherCase, etatCase, briserDalle, devantDalle, remplissageSac } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("deux touchers cassent la terre de la Prairie, Tatou entre dans la case", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(toucher(p, eq, "bas").type, "fissure");
  assert.equal(p.y, -1);
  assert.equal(toucher(p, eq, "bas").type, "casse");
  assert.equal(p.y, 0);
  assert.equal(p.record, 0);
});

test("on ne creuse pas hors du puits, ni pendant le trajet", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.x = 0;
  assert.equal(toucher(p, eq, "gauche").type, "rien");
  p.lieu = "montee";
  assert.equal(toucher(p, eq, "bas").type, "rien");
});

test("un trou sous Tatou : il tombe jusqu'en bas, même entre deux parois", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  for (let y = 0; y < 5; y++) p.trous[`4:${y}`] = 2;
  const r = toucher(p, eq, "gauche");
  assert.equal(r.type, "deplace");
  assert.equal(r.type === "deplace" && r.chute, 5);
  assert.deepEqual([p.x, p.y], [4, 4]);
});

test("grimper accroché aux parois ne fait pas tomber, et creuser vers le haut non plus", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  for (let y = 1; y < 6; y++) p.trous[`5:${y}`] = 2;
  p.x = 5;
  p.y = 5;
  assert.equal(toucher(p, eq, "haut").type, "deplace");
  assert.deepEqual([p.x, p.y], [5, 4]);
  p.y = 1;
  assert.equal(toucher(p, eq, "haut").type, "fissure");
  assert.equal(toucher(p, eq, "haut").type, "casse");
  assert.deepEqual([p.x, p.y], [5, 0]);
});

test("à côté d'un puits déjà creusé, Tatou creuse sur le côté sans tomber", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  for (let y = 0; y < 10; y++) p.trous[`5:${y}`] = 2;
  p.x = 5;
  p.y = 3;
  assert.equal(toucher(p, eq, "gauche").type, "fissure");
  assert.equal(toucher(p, eq, "gauche").type, "casse");
  assert.deepEqual([p.x, p.y], [4, 3]);
});

test("toucher une case loin : Tatou y va par les galeries et la creuse", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  for (let y = 0; y < 10; y++) p.trous[`5:${y}`] = 2;
  p.x = 5;
  p.y = 2;
  const r = toucherCase(p, eq, 4, 8);
  assert.equal(r.resultat.type, "fissure");
  assert.deepEqual([p.x, p.y], [5, 8]);
  assert.equal(r.chemin.length, 6);
  assert.equal(toucherCase(p, eq, 5, 1).resultat.type, "deplace");
  assert.deepEqual([p.x, p.y], [5, 9]); // arrivé en (5, 1), le trou est dessous : il tombe jusqu'en bas
  assert.equal(toucherCase(p, eq, -1, 1).resultat.type, "rien");
});

test("une case qu'aucune galerie n'atteint : Tatou creuse dans sa direction", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(toucherCase(p, eq, 5, 4).resultat.type, "fissure");
  assert.equal(etatCase(p, eq, 5, 0).degats, 1);
});

test("dans une grande salle vidée, Tatou tombe jusqu'au sol", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  for (let x = 0; x < 11; x++) for (let y = 0; y < 4; y++) p.trous[`${x}:${y}`] = 2;
  p.x = 5;
  p.y = 0;
  assert.equal(toucherCase(p, eq, 5, 1).resultat.type, "deplace");
  assert.deepEqual([p.x, p.y], [5, 3]);
});

test("trop dur au-delà de touchersMaxParCase", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  eq.creusage.couches[0]!.solidite = 21;
  assert.equal(toucher(p, eq, "bas").type, "tropDur");
  p.ameliorations["griffes"] = 2;
  assert.equal(toucher(p, eq, "bas").type, "fissure");
});

test("le butin va dans le sac, sauf quand il est plein", () => {
  const eq = equilibrage();
  eq.creusage.chanceMinerai = 1;
  eq.creusage.couches[0]!.solidite = 1;
  const p = creerPartie(eq, 1);
  let perdus = 0;
  for (let i = 0; i < 12; i++) {
    const r = toucher(p, eq, "bas");
    if (r.type === "casse" && r.sacPlein) perdus++;
  }
  assert.equal(remplissageSac(p, eq), 8);
  assert.equal(perdus, 4);
});

test("la dalle : rien sans payer, elle se brise en payant la couche suivante", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.y = 28;
  p.trous["5:28"] = 2;
  assert.equal(toucher(p, eq, "bas").type, "dalle");
  assert.ok(devantDalle(p, eq));
  assert.equal(briserDalle(p, eq), false);
  p.etat.stock["pieces"] = 200;
  assert.ok(briserDalle(p, eq));
  assert.equal(quantite(p.etat.stock, "pieces"), 50);
  assert.equal(p.y, 29);
  assert.equal(etatCase(p, eq, 5, 30).type, "terre");
});

test("vers le haut : Tatou grimpe dans son puits, creuse au-dessus de lui, et ne s'envole pas dans une salle", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.x = 4;
  p.y = 3;
  for (let y = 0; y <= 3; y++) p.trous[`4:${y}`] = 2;
  assert.equal(toucher(p, eq, "haut").type, "deplace");
  assert.equal(p.y, 2);
  p.trous["4:0"] = 0;
  p.trous["4:1"] = 0;
  assert.equal(toucher(p, eq, "haut").type, "fissure");
  assert.equal(toucher(p, eq, "haut").type, "casse");
  assert.equal(p.y, 1);
  for (let x = 3; x <= 5; x++) for (let y = 4; y <= 6; y++) p.trous[`${x}:${y}`] = 2;
  p.x = 4;
  p.y = 5;
  assert.equal(toucher(p, eq, "haut").type, "rien");
  p.y = 0;
  p.trous["4:0"] = 2;
  assert.equal(toucher(p, eq, "haut").type, "deplace");
  assert.equal(p.y, -1);
  assert.equal(toucher(p, eq, "haut").type, "rien");
});
