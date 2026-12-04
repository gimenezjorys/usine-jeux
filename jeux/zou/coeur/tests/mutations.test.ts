import { test } from "node:test";
import assert from "node:assert/strict";
import { creerPartie, avancerTemps, planter, recolter, vendrePanier, tirerMutations, multiplicateurMutations } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("une couleur au plus (la meilleure), plus géante ; les multiplicateurs se multiplient", () => {
  const eq = equilibrage();
  for (const m of eq.jardin.mutations) m.chance = 1;
  const p = creerPartie(eq, 4);
  assert.deepEqual(tirerMutations(p, eq, ""), ["geante", "arcEnCiel"]);
  assert.equal(multiplicateurMutations(eq, ["geante", "electrique"]), 30);
});

test("les chances : géante 5 %, mouillée 25 % sous la pluie seulement, dorée par l'engrais", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 5);
  const compte = (temps: string, id: string): number => {
    let n = 0;
    for (let i = 0; i < 4000; i++) if (tirerMutations(p, eq, temps).includes(id)) n += 1;
    return n / 4000;
  };
  assert.ok(Math.abs(compte("", "geante") - 0.05) < 0.015);
  assert.equal(compte("", "mouillee"), 0);
  assert.ok(Math.abs(compte("pluie", "mouillee") - 0.25) < 0.03);
  p.ameliorations.engrais = 45;
  assert.ok(Math.abs(compte("", "doree") - 0.1) < 0.02);
});

test("tirée quand la plante mûrit, une fois par récolte ; le prix est multiplié", () => {
  const eq = equilibrage();
  for (const m of eq.jardin.mutations) m.chance = m.id === "geante" ? 1 : 0;
  for (const a of eq.jardin.ameliorations) if (a.effet === "chanceDoree") a.depart = 0;
  const p = creerPartie(eq, 6);
  planter(p, eq, 0, "tomate");
  const ev = avancerTemps(p, eq, 40);
  assert.deepEqual(ev.mutation, [{ parcelle: 0, mutations: ["geante"] }]);
  assert.deepEqual(avancerTemps(p, eq, 5).mutation, undefined);
  const r = recolter(p, eq, 0);
  assert.deepEqual(r.mutations, ["geante"]);
  assert.deepEqual(p.parcelles[0]!.mutations, []);
  assert.equal(vendrePanier(p, eq, 3).pieces, Math.floor(7 * 3 * 1.02));
});
