import { test } from "node:test";
import assert from "node:assert/strict";
import { creerPartie, etatCase, coucheDe } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("les couches se suivent, la dernière rangée de chacune est sa dalle", () => {
  const eq = equilibrage();
  assert.deepEqual(coucheDe(eq, -1), { couche: 0, dalle: false });
  assert.deepEqual(coucheDe(eq, 0), { couche: 0, dalle: false });
  assert.deepEqual(coucheDe(eq, 29), { couche: 0, dalle: true });
  assert.deepEqual(coucheDe(eq, 30), { couche: 1, dalle: false });
  assert.deepEqual(coucheDe(eq, 10000), { couche: 4, dalle: true });
});

test("lire les cases : surface, bords, terre, dalle, couche fermée", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 7);
  assert.equal(etatCase(p, eq, 5, -1).type, "air");
  assert.deepEqual([etatCase(p, eq, -1, 3).type, etatCase(p, eq, -1, 40).couche], ["bord", 1]);
  assert.equal(etatCase(p, eq, 11, 3).type, "bord");
  const terre = etatCase(p, eq, 5, 0);
  assert.deepEqual([terre.type, terre.solidite, terre.couche], ["terre", 2, 0]);
  assert.equal(etatCase(p, eq, 5, 29).type, "dalle");
  assert.equal(etatCase(p, eq, 5, 30).type, "fermee");
  p.etat.zones.push("argile");
  assert.equal(etatCase(p, eq, 5, 29).type, "vide");
  assert.equal(etatCase(p, eq, 5, 30).solidite, eq.creusage.couches[1]!.solidite);
});

test("la même graine donne le même monde, une autre graine un autre", () => {
  const eq = equilibrage();
  const lire = (graine: number) => {
    const p = creerPartie(eq, graine);
    const minerais: (string | undefined)[] = [];
    for (let y = 0; y < 20; y++) for (let x = 0; x < 11; x++) minerais.push(etatCase(p, eq, x, y).minerai);
    return minerais;
  };
  assert.deepEqual(lire(3), lire(3));
  assert.notDeepEqual(lire(3), lire(4));
  const trouves = lire(3).filter((m) => m !== undefined);
  assert.ok(trouves.length > 60 && trouves.length < 160, `${trouves.length} minerais sur 220 cases`);
  assert.ok(trouves.every((m) => m === "galet" || m === "cuivre"));
});
