import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerClassement, placeJoueur, tailleLigue, tableauClassement, suivrePieces, oublierPieces, avancerClassement,
  lancerRiposte, lireClassement, copierClassement, ecartDevant,
} from "../index.ts";
import type { AnnonceClassement, EtatClassement, ReglageClassement } from "../index.ts";

export const reglage: ReglageClassement = {
  forces: [1.15, 1.08, 1, 0.94, 0.87, 0.78, 0.68, 0.55, 0.4], noms: 40, dureeSaisonSecondes: 1200, avanceDepartSecondes: 25,
  rythmeMin: 1, fenetreRythmeSecondes: 60, fenetreBaisseSecondes: 600, humeurSecondes: 20, humeurEcart: 0.25,
  plafondAvance: 1.5, freinAvance: 0.4, plancherRetard: 0.5, elanRetard: 1.6, bonusParLigue: 0.06, ligues: 7, montee: 3, descente: 2,
  sprint: { apresPremierSecondes: 50, dureeSecondes: 15, avance: 0.05, parSaison: 2 }, riposte: { facteur: 2, dureeSecondes: 60, gratuitesParSaison: 1 },
  recompenseSecondes: [300, 220, 170, 130, 100, 80, 60, 45, 35, 25], gemmes: [3, 2, 1], alerteSecondes: 45, procheSecondes: 60,
  procheEcart: 0.1, finProcheSecondes: 60, absenceMaxSecondes: 7200,
};

// Un joueur qui gagne de plus en plus (ses améliorations) : `croissance` par minute, une vente toutes les 5 s.
function jouer(etat: EtatClassement, secondes: number, depart: number, croissance: number): AnnonceClassement[] {
  const annonces: AnnonceClassement[] = [];
  let pieces = etat.vues < 0 ? 0 : etat.vues;
  for (let t = 0; t < secondes; t += 0.5) {
    if (t % 5 === 0) pieces += depart * 5 * croissance ** (t / 60);
    suivrePieces(etat, reglage, pieces);
    annonces.push(...avancerClassement(etat, reglage, 0.5, true));
  }
  return annonces;
}

test("une saison neuve : 10 concurrents, des pseudos différents, le joueur dernier", () => {
  const etat = creerClassement(reglage, 42);
  assert.equal(tailleLigue(etat), 10);
  assert.equal(new Set(etat.rivaux.map((r) => r.nom)).size, 9);
  assert.equal(placeJoueur(etat), 10);
  assert.equal(tableauClassement(etat).map((l) => l.place).join(","), "1,2,3,4,5,6,7,8,9,10");
});

test("le joueur qui progresse monte, devient premier, se fait dépasser par un sprint, puis reprend la tête", () => {
  const etat = creerClassement(reglage, 7);
  const annonces = jouer(etat, 1190, 1, 1.25);
  const genres = annonces.map((a) => a.genre);
  assert.ok(genres.includes("monte"), "il monte");
  assert.ok(genres.includes("premier"), "il devient premier");
  const sprint = genres.indexOf("sprint");
  assert.ok(sprint > 0, "un rival sprinte");
  assert.ok(genres.indexOf("depasse", sprint) > sprint, "et le dépasse");
  assert.ok(genres.lastIndexOf("premier") > sprint, "il reprend la tête");
  assert.ok(annonces.filter((a) => a.genre === "sprint").length <= reglage.sprint.parSaison);
});

test("un joueur qui stagne reste au milieu, les rivaux restent proches", () => {
  const etat = creerClassement(reglage, 3);
  jouer(etat, 900, 2, 1);
  const place = placeJoueur(etat);
  assert.ok(place >= 2 && place <= 8, `place ${place}`);
  const tete = tableauClassement(etat)[0]!;
  assert.ok(tete.score < etat.joueur * 2, "le premier n'est pas hors d'atteinte");
});

test("fin de saison : récompense, montée de ligue, saison neuve", () => {
  const etat = creerClassement(reglage, 9);
  const annonces = jouer(etat, 1250, 1, 1.3);
  const fin = annonces.find((a) => a.genre === "fin");
  assert.ok(fin !== undefined);
  assert.ok(fin.place <= 3 && fin.gemmes > 0 && fin.pieces > 0);
  assert.equal(fin.ligue, 1);
  assert.equal(etat.saison, 2);
  assert.ok(etat.temps < 100);
});

test("absence : les rivaux avancent, le joueur peut perdre des places ; une fin de saison au plus", () => {
  const etat = creerClassement(reglage, 5);
  jouer(etat, 600, 1, 1.25);
  const avant = placeJoueur(etat);
  const annonces = avancerClassement(etat, reglage, 300, false);
  assert.ok(placeJoueur(etat) >= avant);
  if (placeJoueur(etat) > avant) assert.equal(annonces.at(-1)?.genre, "absence");
  const longue = avancerClassement(etat, reglage, 1e9, false);
  assert.equal(longue.filter((a) => a.genre === "fin").length, 1);
});

test("riposte : les gains comptent double ; une récompense oubliée ne compte pas", () => {
  const etat = creerClassement(reglage, 1);
  suivrePieces(etat, reglage, 0);
  lancerRiposte(etat, reglage, true);
  suivrePieces(etat, reglage, 100);
  assert.equal(etat.joueur, 200);
  oublierPieces(etat, 1000);
  suivrePieces(etat, reglage, 900);
  assert.equal(etat.joueur, 200);
  assert.ok(ecartDevant(etat) >= 0);
});

test("sauvegarde : copie relue à l'identique ; absente ou abîmée : un classement neuf", () => {
  const etat = creerClassement(reglage, 11);
  jouer(etat, 120, 1, 1.2);
  const relu = lireClassement(reglage, JSON.parse(JSON.stringify(copierClassement(etat))), 0);
  assert.deepEqual(relu, etat);
  assert.equal(lireClassement(reglage, undefined, 4).saison, 1);
  const abime = lireClassement(reglage, { saison: 3, rivaux: [{ nom: 999, score: Number.NaN }] } as unknown as EtatClassement, 4);
  assert.equal(tailleLigue(abime), 10);
  assert.ok(abime.rivaux.every((r) => r.nom >= 0 && r.nom < reglage.noms && r.score >= 0));
});
