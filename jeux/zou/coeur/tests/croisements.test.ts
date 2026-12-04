import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import { creerPartie, avancerTemps, planter, recolter, voisines, hybrideDe, albumDe } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("voisines : droite et dessous, sans sortir du jardin", () => {
  const eq = equilibrage();
  assert.deepEqual(voisines(eq, 0), [1, 4]);
  assert.deepEqual(voisines(eq, 3), [7]);
  assert.deepEqual(voisines(eq, 11), []);
  assert.deepEqual(voisines(eq, 12), [13, 16]);
  assert.equal(hybrideDe(eq, "tomate", "carotte")?.id, "tomarotte");
  assert.equal(hybrideDe(eq, "carotte", "fraise"), undefined);
});

test("une paire mûre voisine qui forme une recette : graine hybride en poche toutes les 10 s, recette révélée", () => {
  const eq = equilibrage();
  eq.jardin.ameliorations.forEach((a) => { if (a.effet === "chanceCroisement") a.depart = 1; });
  const p = creerPartie(eq, 3);
  p.poche.carotte = 1;
  p.poche.tomate = 1;
  planter(p, eq, 0, "carotte");
  planter(p, eq, 1, "tomate");
  const ev = avancerTemps(p, eq, 40);
  assert.equal(ev.hybride?.[0]?.hybride, "tomarotte");
  assert.equal(ev.hybride?.[0]?.nouvelle, true);
  assert.deepEqual(ev.hybride?.[0]?.parcelles, [0, 1]);
  assert.ok(quantite(p.poche, "tomarotte") >= 1);
  assert.deepEqual(albumDe(p, eq).cartes.find((c) => c.id === "tomarotte")?.recette, ["carotte", "tomate"]);
  const loin = creerPartie(eq, 3);
  loin.poche.carotte = 1;
  loin.poche.tomate = 1;
  planter(loin, eq, 0, "carotte");
  planter(loin, eq, 5, "tomate");
  assert.equal(avancerTemps(loin, eq, 40).hybride, undefined);
});

test("une récolte d'hybride rend sa graine environ une fois sur deux", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 9);
  let rendues = 0;
  for (let i = 0; i < 200; i++) {
    p.poche.tomarotte = 1;
    planter(p, eq, 0, "tomarotte");
    p.parcelles[0]!.pousse = 1000;
    const r = recolter(p, eq, 0);
    if (r.graineRendue) rendues += 1;
    p.panier = [];
  }
  assert.ok(rendues > 70 && rendues < 130, `${rendues} sur 200`);
});
