import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerPartie, avancerTemps, planter, etatParcelle, meteoActuelle, prochaineMeteo, pluieMagique, tempsDeTranche,
  sauvegarderPartie, chargerPartie,
} from "../index.ts";
import type { EvenementsZou } from "../index.ts";
import { equilibrage } from "./outils.ts";

function changements(ev: EvenementsZou): string[] {
  return (ev.meteo ?? []).map((m) => `${m.temps}:${m.quand}`);
}

test("première partie : la pluie à 3 min (annoncée 30 s avant), puis l'orage à 7 min", () => {
  const eq = equilibrage();
  const a = eq.jardin.meteo.annonceSecondes;
  const p = creerPartie(eq, 1, 5000);
  assert.deepEqual(changements(avancerTemps(p, eq, 179 - a)), []);
  assert.equal(prochaineMeteo(p, eq), undefined);
  assert.deepEqual(changements(avancerTemps(p, eq, 1)), ["pluie:annonce"]);
  assert.deepEqual(prochaineMeteo(p, eq), { temps: "pluie", dans: a });
  assert.deepEqual(changements(avancerTemps(p, eq, a)), ["pluie:debut"]);
  assert.equal(meteoActuelle(p, eq).vitessePousse, 1.5);
  assert.ok(changements(avancerTemps(p, eq, 60)).includes("pluie:fin"));
  avancerTemps(p, eq, 419 - a - p.tempsJeu);
  assert.equal(p.meteo.temps, "");
  assert.deepEqual(changements(avancerTemps(p, eq, 1)), ["orage:annonce"]);
  assert.deepEqual(changements(avancerTemps(p, eq, a)), ["orage:debut"]);
});

test("ensuite : le temps de la tranche de 4 minutes de l'heure réelle, le même pour tous", () => {
  const eq = equilibrage();
  const a = creerPartie(eq, 1, 0);
  a.meteo.vues = 2;
  const b = creerPartie(eq, 99, 0);
  b.meteo.vues = 2;
  const vusA: string[] = [];
  const vusB: string[] = [];
  for (let t = 0; t < 2400; t++) {
    vusA.push(...changements(avancerTemps(a, eq, 1)));
    vusB.push(...changements(avancerTemps(b, eq, 1)));
  }
  assert.deepEqual(vusA.filter((c) => !c.startsWith("arcEnCiel")), vusB.filter((c) => !c.startsWith("arcEnCiel")));
  const debuts = vusA.filter((c) => c.endsWith(":debut") && !c.startsWith("arcEnCiel"));
  assert.equal(debuts.length, 11); // les tranches 0 à 10 (la 10e commence à la dernière seconde)
  assert.equal(debuts[2], `${tempsDeTranche(eq, 2)}:debut`);
  const tires = new Set<string>();
  for (let k = 0; k < 200; k++) tires.add(tempsDeTranche(eq, k));
  assert.deepEqual([...tires].sort(), ["orage", "pluie", "soleil"]);
});

test("la pluie fait pousser 1,5 fois plus vite ; l'orage frappe une plante mûre toutes les 5 s", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 2);
  p.poche.pomme = 2;
  p.etat.zones.push("verger");
  planter(p, eq, 0, "pomme");
  assert.ok(pluieMagique(p, eq).ok);
  avancerTemps(p, eq, 20);
  assert.equal(p.parcelles[0]!.pousse, 30);
  const o = creerPartie(eq, 2);
  o.poche.carotte = 3;
  for (const i of [0, 1, 2]) planter(o, eq, i, "carotte");
  avancerTemps(o, eq, 25);
  o.meteo = { temps: "orage", reste: 60, vues: 2 };
  const ev = avancerTemps(o, eq, 12);
  assert.equal(ev.eclair?.length, 3);
  assert.ok([0, 1, 2].every((i) => etatParcelle(o, eq, i)?.mutations.includes("electrique")));
});

test("aucune météo pendant le hors ligne ; la pluie magique ne tombe pas sur un autre temps", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 2, 1000);
  assert.ok(pluieMagique(p, eq).ok);
  assert.equal(pluieMagique(p, eq).raison, "attente");
  const charge = chargerPartie(eq, sauvegarderPartie(p, eq, 1000), 1000 + 3600);
  assert.equal(charge?.partie.meteo.temps, "");
  assert.equal(charge?.partie.attentes.pluie, eq.jardin.pubs.pluieMagique.attenteSecondes);
});
