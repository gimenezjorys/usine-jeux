import { test } from "node:test";
import assert from "node:assert/strict";
import donnees from "../../equilibrage.json" with { type: "json" };
import {
  ameliorerTatou, avancerTemps, briserDalle, chargerPartie, creerPartie, etatCase, lancerDynamite, ouvrirCoffre,
  redescendre, remonter, sauvegarderPartie, toucher, vendreSac,
} from "../provisoire.ts";
import type { EquilibrageTatou } from "../provisoire.ts";

const eq = donnees as EquilibrageTatou;

test("creuser, remonter, vendre, améliorer : 2 minutes à 3 touchers par seconde", () => {
  const p = creerPartie(eq, 42);
  let bloque = false;
  for (let seconde = 0; seconde < 120; seconde++) {
    for (let i = 0; i < 3; i++) {
      // Zigzag : vide chaque rangée d'un mur à l'autre, puis descend.
      const versLaGauche = p.y % 2 === 0;
      const bord = versLaGauche ? p.x === 0 : p.x === eq.creusage.largeurPuits - 1;
      const r = toucher(p, eq, p.y < 0 || bord ? "bas" : versLaGauche ? "gauche" : "droite");
      if (r.type === "dalle" && !briserDalle(p, eq)) bloque = true;
    }
    avancerTemps(p, eq, 1);
    if (p.sac.length >= 8 || bloque) {
      bloque = false;
      remonter(p, eq);
      vendreSac(p, eq, 1);
      for (const id of ["griffes", "sac", "robot"] as const) ameliorerTatou(p, eq, id);
      redescendre(p);
    }
  }
  assert.ok(p.couches >= 2, `couches ${p.couches}, profondeur ${p.record}`);
  assert.ok(p.niveaux.griffes > 1);
  assert.ok(Number.isFinite(p.pieces) && p.pieces >= 0);
});

test("la dalle bloque, puis s'ouvre en payant", () => {
  const p = creerPartie(eq, 1);
  p.y = 28;
  p.vide = 29;
  assert.equal(etatCase(p, eq, p.x, 29).type, "dalle");
  assert.deepEqual(toucher(p, eq, "bas"), { type: "dalle", couche: 1, prix: 150 });
  p.pieces = 200;
  assert.equal(briserDalle(p, eq), true);
  assert.equal(p.couches, 2);
  assert.equal(p.pieces, 50);
});

test("dynamite, coffre du jour et robot hors ligne", () => {
  const p = creerPartie(eq, 7);
  p.y = 0;
  p.creusees["5,0"] = true;
  assert.equal(lancerDynamite(p, eq)?.cassees.length, 8);
  assert.equal(lancerDynamite(p, eq), undefined);
  avancerTemps(p, eq, 45);
  assert.equal(p.charges, 1);
  assert.equal(ouvrirCoffre(p, eq, 10), 100);
  assert.equal(ouvrirCoffre(p, eq, 10), 0);
  assert.equal(ouvrirCoffre(p, eq, 11), 110);
  p.niveaux.robot = 2;
  const relue = chargerPartie(eq, JSON.parse(JSON.stringify(sauvegarderPartie(p, 1000))), 1000 + 10000);
  assert.equal(relue?.gainHorsLigne, 3600); // 1 pièce/s, 2 h au plus, à moitié
});
