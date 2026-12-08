import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerPartie, avancerTemps, appelerNuit, lireEvenements, grignotesVisibles, toucherNuit, poserLanterne, carnetDe, defisDuJour,
  reclamerDefi, etatCoffreDore, reclamerCoffreDore, peutToutRecuperer, toutRecuperer, toutRecupererEnLucioles,
  peutLanterneMagique, lanterneMagique, lanterneMagiqueEnLucioles, lumieresVisibles, peutPousseDouble, pousseDouble,
  peutDoublerVente, doublerProchaineVente, vendrePanier, peutDoublerFerme, doublerFerme, ouvrirCoffre, peutDoublerCoffre,
  doublerCoffre, momentPubPause, notePubVue, ouvrirChamp, remplissagePanier, renaitreBrosso, peutRenaitre, gemmesSiRenaissance,
  sauvegarderPartie, chargerPartie,
} from "../index.ts";
import type { Partie, EquilibrageBrosso, Evenement } from "../index.ts";
import { equilibrage, HEURE } from "./outils.ts";

function nuitComplete(p: Partie, eq: EquilibrageBrosso, toucher: boolean): Evenement[] {
  if (p.phase === "aube") avancerTemps(p, eq, 5, HEURE);
  p.panier = [];
  appelerNuit(p, eq);
  avancerTemps(p, eq, 15.2, HEURE);
  const ev: Evenement[] = [];
  for (let i = 0; i < 4000 && p.phase === "nuit"; i++) {
    avancerTemps(p, eq, 0.1, HEURE);
    if (toucher && i % 2 === 0) {
      const g = grignotesVisibles(p, eq).filter((x) => x.visible).sort((a, b) => a.x - b.x)[0];
      if (g !== undefined) toucherNuit(p, eq, g.x, g.y);
    }
    ev.push(...lireEvenements(p));
  }
  return ev;
}

test("le carnet : silhouettes puis pages vues, nouvelle Grignote annoncée, pastille à 10", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  assert.ok(carnetDe(p, eq).grignotes.every((g) => !g.vue));
  poserLanterne(p, eq, 1, "lanterne");
  const ev = nuitComplete(p, eq, true);
  assert.ok(ev.some((e) => e.type === "nouvelleGrignote" && e.sorte === "grignote"));
  const page = carnetDe(p, eq).grignotes.find((g) => g.sorte === "grignote");
  assert.ok(page !== undefined && page.vue && page.chassees >= 6);
  p.carnet.trouves.grignote = 9;
  nuitComplete(p, eq, true);
  assert.ok((carnetDe(p, eq).grignotes.find((g) => g.sorte === "grignote")?.etoiles ?? 0) >= 1);
});

test("la Grignote dorée est garantie à la nuit 3 de la première partie ; le Roi Grignote à la pleine lune", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  p.numeroNuit = 3;
  const ev = nuitComplete(p, eq, true);
  assert.ok(ev.some((e) => e.type === "apparue" && e.sorte === "doree"));
  const q = creerPartie(eq, 1, HEURE);
  q.premiere.active = false;
  q.numeroNuit = 7;
  q.lucioles = 1e6;
  for (let i = 0; i < 3; i++) poserLanterne(q, eq, i, "feu");
  const ev2 = nuitComplete(q, eq, true);
  assert.ok(ev2.some((e) => e.type === "nuit" && e.pleineLune));
  assert.ok(ev2.some((e) => e.type === "apparue" && e.sorte === "roiGrignote"));
});

test("les défis du jour et le coffre doré", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  const defis = defisDuJour(p, eq);
  assert.equal(defis.length, 3);
  assert.equal(reclamerDefi(p, eq, defis[0].id).ok, false);
  for (const d of p.defis.liste) d.avance = d.cible;
  for (const d of defisDuJour(p, eq)) assert.ok(reclamerDefi(p, eq, d.id).ok);
  assert.equal(reclamerDefi(p, eq, defis[0].id).raison, "dejaFait");
  assert.ok(etatCoffreDore(p, eq).pret);
  const avant = p.lucioles;
  assert.ok(reclamerCoffreDore(p, eq).ok);
  assert.equal(p.lucioles, avant + 20);
  assert.equal(reclamerCoffreDore(p, eq).ok, false);
});

test("« Tout récupérer » : les fruits grignotés reviennent (pub ou lucioles), une fois par nuit ; jamais la nuit", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  p.panier = [];
  appelerNuit(p, eq);
  avancerTemps(p, eq, 15.2, HEURE);
  p.panier = [{ fruit: "pomme", n: 20, ors: 0 }];
  assert.equal(peutToutRecuperer(p), false);
  for (let i = 0; i < 4000 && p.phase === "nuit"; i++) avancerTemps(p, eq, 0.1, HEURE);
  assert.ok(remplissagePanier(p) < 20);
  assert.ok(peutToutRecuperer(p));
  assert.ok(toutRecuperer(p, eq).ok);
  assert.ok(remplissagePanier(p) >= 20);
  assert.equal(toutRecuperer(p, eq).ok, false);
  assert.equal(toutRecupererEnLucioles(p, eq).ok, false);
});

test("« Lanterne magique » : au crépuscule, un Feu de camp de plus pour la nuit, une nuit sur deux", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  assert.equal(peutLanterneMagique(p, eq), false);
  appelerNuit(p, eq);
  avancerTemps(p, eq, 1, HEURE);
  assert.ok(lanterneMagique(p, eq).ok);
  avancerTemps(p, eq, 15, HEURE);
  assert.ok(lumieresVisibles(p, eq).some((l) => l.place === -1 && l.sorte === "feu"));
  for (let i = 0; i < 4000 && p.phase === "nuit"; i++) avancerTemps(p, eq, 0.1, HEURE);
  avancerTemps(p, eq, 5, HEURE);
  appelerNuit(p, eq);
  avancerTemps(p, eq, 1, HEURE);
  assert.equal(peutLanterneMagique(p, eq), false);
  p.derniereMagique = 0;
  p.lucioles = 10;
  assert.equal(lanterneMagiqueEnLucioles(p, eq).raison, "lucioles");
  p.lucioles = 50;
  assert.ok(lanterneMagiqueEnLucioles(p, eq).ok);
});

test("Pousse × 2, Vente × 2, Ferme × 2, Coffre × 2 et la pub de pause", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  assert.ok(peutPousseDouble(p, eq));
  assert.ok(pousseDouble(p, eq).ok);
  assert.equal(peutPousseDouble(p, eq), false);
  avancerTemps(p, eq, 3.1, HEURE);
  assert.equal(p.champs[0].plants[0].murs, 1);
  assert.equal(peutDoublerVente(p, eq), false);
  p.panier = [{ fruit: "pomme", n: 10, ors: 0 }];
  assert.ok(doublerProchaineVente(p, eq).ok);
  const r = vendrePanier(p, eq);
  assert.ok(r.gain >= 40);
  const c = chargerPartie(eq, sauvegarderPartie(p, HEURE), HEURE + 7200);
  assert.ok(c !== undefined && peutDoublerFerme(c.partie, eq));
  const pieces = c.partie.pieces;
  assert.ok(doublerFerme(c.partie, eq).ok);
  assert.ok(c.partie.pieces > pieces);
  assert.equal(peutDoublerFerme(c.partie, eq), false);
  assert.equal(peutDoublerCoffre(p), false);
  ouvrirCoffre(p, eq);
  assert.ok(doublerCoffre(p).ok);
  assert.equal(doublerCoffre(p).ok, false);
  assert.equal(momentPubPause(p, eq), false);
  p.pieces = 1000;
  ouvrirChamp(p, eq, "mais");
  assert.ok(momentPubPause(p, eq));
  notePubVue(p);
  assert.equal(momentPubPause(p, eq), false);
});

test("la fin : la Colline ouverte et le Roi chassé après ; la renaissance garde gemmes et carnet", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  assert.equal(peutRenaitre(p), false);
  p.pieces = 1e9;
  for (const c of ["mais", "citrouilles", "vigne", "colline"]) ouvrirChamp(p, eq, c);
  p.premiere.active = false;
  p.numeroNuit = 7;
  p.lucioles = 1e9;
  for (let i = 0; i < 7; i++) poserLanterne(p, eq, i, "feu");
  for (const l of p.lanternes) l.niveau = 20;
  const ev = nuitComplete(p, eq, true);
  assert.ok(ev.some((e) => e.type === "finDuJeu"));
  assert.ok(peutRenaitre(p));
  assert.ok(gemmesSiRenaissance(p, eq) >= 10);
  const n = renaitreBrosso(p, eq);
  assert.ok(n !== undefined);
  assert.equal(n.champs.length, 1);
  assert.equal(n.lanternes.length, 0);
  assert.equal(n.numeroNuit, 1);
  assert.ok(n.renaissance.gemmes >= 10);
  assert.ok((n.carnet.trouves.roiGrignote ?? 0) >= 1);
});
