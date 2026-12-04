import { test } from "node:test";
import assert from "node:assert/strict";
import { creerPartie, lancerDynamite, etatCase, avancerTemps, offrirDynamites } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("la dynamite casse le carré de 3 x 3 sous Tatou et le fait tomber", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.y = 3;
  p.trous["5:3"] = 2;
  const r = lancerDynamite(p, eq);
  assert.equal(r.cassees.length, 8); // la case de Tatou était déjà vide
  for (const [x, y] of [[4, 3], [6, 3], [4, 4], [5, 4], [6, 4], [4, 5], [5, 5], [6, 5]]) {
    assert.equal(etatCase(p, eq, x!, y!).type, "vide");
  }
  assert.equal(p.y, 5);
  assert.equal(p.charges, 0);
  assert.equal(lancerDynamite(p, eq).cassees.length, 0);
});

test("pas au-delà de soliditeMaxFoisForce × force, et la charge n'est pas perdue", () => {
  const eq = equilibrage();
  eq.creusage.couches[0]!.solidite = 11;
  const p = creerPartie(eq, 1);
  assert.equal(lancerDynamite(p, eq).cassees.length, 0);
  assert.equal(p.charges, 1);
});

test("pépite × 3 avec la dynamite", () => {
  const eq = equilibrage();
  eq.creusage.chanceMinerai = 1;
  eq.creusage.pepite.chance = 0.2;
  const compter = (avecDynamite: boolean) => {
    let pepites = 0;
    for (let graine = 0; graine < 300; graine++) {
      const p = creerPartie(eq, graine);
      p.ameliorations["sac"] = 40;
      const butins = avecDynamite ? lancerDynamite(p, eq).butins : [];
      if (!avecDynamite) {
        p.trous["5:0"] = 0;
        for (const [x, y] of [[4, 0], [5, 0], [6, 0], [4, 1], [5, 1], [6, 1]]) {
          const c = etatCase(p, eq, x!, y!);
          if (c.minerai !== undefined) butins.push(c.minerai);
        }
      }
      pepites += butins.filter((b) => b === "pepite").length;
    }
    return pepites;
  };
  assert.equal(compter(false), 0); // etatCase ne montre jamais la pépite
  assert.ok(compter(true) > 300 * 6 * 0.45, "à 60 % par minerai, plus de 45 % de pépites");
});

test("les charges reviennent toutes les 45 secondes, jusqu'au maximum ; la pub en donne 3", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.ameliorations["dynamite"] = 3;
  p.charges = 0;
  p.lieu = "surface"; // la pub ne se propose que chez le marchand
  assert.ok(offrirDynamites(p, eq));
  p.lieu = "fond";
  assert.equal(p.charges, 3);
  assert.equal(offrirDynamites(p, eq), false);
  p.charges = 0;
  avancerTemps(p, eq, 44);
  assert.equal(p.charges, 0);
  avancerTemps(p, eq, 1);
  assert.equal(p.charges, 1);
  avancerTemps(p, eq, 1000);
  assert.equal(p.charges, 3);
});
