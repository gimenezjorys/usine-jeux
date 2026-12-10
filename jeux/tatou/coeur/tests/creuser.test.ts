import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import { creerPartie, toucher, toucherCase, etatCase, briserDalle, devantDalle, remplissageSac, capacite } from "../index.ts";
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

test("le butin va dans le sac ; sac plein, Tatou ne casse plus une case à minerai (rien de perdu)", () => {
  const eq = equilibrage();
  eq.creusage.chanceMinerai = 1;
  eq.creusage.couches[0]!.solidite = 1;
  const p = creerPartie(eq, 1);
  let perdus = 0;
  let gardes = 0;
  const cap = capacite(p, eq);
  for (let i = 0; i < cap + 4; i++) {
    const r = toucher(p, eq, "bas");
    if (r.type === "casse" && r.sacPlein) perdus++;
    if (r.type === "sacPlein") gardes++;
  }
  assert.equal(remplissageSac(p, eq), cap);
  assert.equal(perdus, 0);
  assert.equal(gardes, 4);
});

test("la dalle : rien sans payer, elle se brise en payant la couche suivante", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.y = 28;
  p.record = 28;
  p.recordPaye = 25; // le palier de 25 m est déjà payé
  p.trous["5:28"] = 2;
  assert.equal(toucher(p, eq, "bas").type, "dalle");
  assert.ok(devantDalle(p, eq));
  assert.equal(briserDalle(p, eq), false);
  p.etat.stock["pieces"] = 200;
  assert.ok(briserDalle(p, eq));
  assert.equal(quantite(p.etat.stock, "pieces"), 150);
  assert.equal(p.y, 29);
  assert.equal(etatCase(p, eq, 5, 30).type, "terre");
});

test("vers le haut : un bloc, Tatou le creuse ; pas de bloc, il monte à la corde jusqu'au plafond ou jusqu'en haut", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.x = 4;
  p.y = 6;
  for (let y = 3; y <= 6; y++) p.trous[`4:${y}`] = 2; // un puits de 3 à 6, de la terre au-dessus
  assert.deepEqual(toucher(p, eq, "haut"), { type: "corde", rangees: 3 });
  assert.equal(p.y, 3);
  assert.equal(toucher(p, eq, "haut").type, "fissure");
  const casse = toucher(p, eq, "haut");
  assert.equal(casse.type, "casse");
  assert.equal(p.y, 3); // il creuse sans tomber ni bouger
  for (let y = 0; y <= 1; y++) p.trous[`4:${y}`] = 2;
  assert.deepEqual(toucher(p, eq, "haut"), { type: "corde", rangees: 4 }); // le puits est ouvert : jusqu'en haut
  assert.equal(p.y, -1);
  assert.equal(toucher(p, eq, "haut").type, "rien"); // le ciel
  const pas = toucher(p, eq, "droite"); // un pas de côté sur l'herbe : il marche
  assert.deepEqual([pas.type, p.x, p.y], ["deplace", 5, -1]);
  const retour = toucher(p, eq, "gauche"); // au-dessus du puits : il tombe jusqu'en bas
  assert.deepEqual([retour.type, p.x, p.y], ["deplace", 4, 6]);
});

test("en haut, Tatou marche librement et creuse vers le bas", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  for (const direction of ["gauche", "gauche", "droite", "droite", "droite"] as const) assert.equal(toucher(p, eq, direction).type, "deplace");
  assert.deepEqual([p.x, p.y], [6, -1]);
  assert.equal(toucher(p, eq, "bas").type, "fissure");
});

test("la passerelle du marchand : Tatou y marche sans tomber, et vers le bas il creuse ou passe au travers", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  const { debut, largeur } = eq.creusage.ponton;
  for (let y = 0; y < 5; y++) p.trous[`${debut}:${y}`] = 2;
  p.x = debut + 1;
  assert.equal(toucher(p, eq, "gauche").type, "deplace");
  assert.deepEqual([p.x, p.y], [debut, -1]);
  p.y = 4;
  assert.equal(toucher(p, eq, "haut").type, "corde");
  assert.equal(p.y, -1);
  const r = toucher(p, eq, "bas");
  assert.equal(r.type === "deplace" && r.chute, 4);
  assert.deepEqual([p.x, p.y], [debut, 4]);
  p.x = debut + largeur - 1;
  p.y = -1;
  assert.equal(toucher(p, eq, "bas").type, "fissure");
  assert.equal(toucher(p, eq, "bas").type, "casse");
  assert.deepEqual([p.x, p.y], [debut + largeur - 1, 0]);
});
