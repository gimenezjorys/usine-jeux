// Exercice 8 (corrigé) : les tests des corrigés du cœur. Lancer : node --test docs/apprendre/3-exercices/corriges/tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { creerHorloge, creerHasard, creerStock, ajouter, quantite, creerEtat, coutAmelioration } from "../../../../../commun/coeur/index.ts";
import type { Equilibrage, SauvegardeBrute } from "../../../../../commun/coeur/index.ts";
import { creerCompteur, cliquer, remettreAZero } from "../coeur/ex01-compteur.ts";
import { creerJoueur, gagnerExperience } from "../coeur/ex02-joueur.ts";
import { trouverParId, prixAPayer, taille } from "../coeur/ex03-trouver.ts";
import { tourner } from "../coeur/ex04-production.ts";
import { ouvrirCoffre } from "../coeur/ex05-coffre.ts";
import { acheter } from "../coeur/ex06-boutique.ts";
import { prixNiveau, niveauxAchetables } from "../coeur/ex07-prix.ts";
import { traiter, creerLimiteur, autoriser } from "../coeur/ex09-intentions.ts";
import { ouvrir, fermer } from "../coeur/ex10-minijeu.ts";

function exemple(): Equilibrage {
  const chemin = new URL("../../../../../commun/coeur/equilibrage.exemple.json", import.meta.url);
  return JSON.parse(readFileSync(chemin, "utf8")) as Equilibrage;
}

test("1. le compteur compte et garde son record", () => {
  const c = creerCompteur();
  cliquer(c);
  assert.equal(cliquer(c), 2);
  remettreAZero(c);
  cliquer(c);
  assert.deepEqual(c, { clics: 1, record: 2 });
});

test("2. l'expérience fait monter de plusieurs niveaux d'un coup, le titre arrive au niveau 5", () => {
  const j = creerJoueur("Paulin");
  assert.equal(j.titre, undefined);
  assert.equal(gagnerExperience(j, 35, [10, 20, 30, 40, 50], 5), 3);
  assert.equal(j.niveau, 4);
  assert.equal(gagnerExperience(j, 100, [10, 20, 30, 40, 50], 5), 2); // plus de seuil après 50
  assert.equal(j.titre, "veteran");
  assert.equal(gagnerExperience(j, -5, [], 5), 0);
});

test("3. trouver par id, prix soldé, taille", () => {
  const articles = [{ id: "pelle", prix: 10 }, { id: "casque", prix: 30, solde: 20 }];
  assert.equal(trouverParId(articles, "pelle")?.prix, 10);
  assert.equal(prixAPayer(articles, "casque"), 20);
  assert.equal(prixAPayer(articles, "lune"), undefined);
  assert.equal(taille(articles), 2);
});

test("4. la scierie suit le temps, et rien en pause", () => {
  const h = creerHorloge();
  const s = { bois: 0, parSeconde: 2 };
  tourner(s, h, 1.5);
  h.enPause = true;
  tourner(s, h, 10);
  assert.equal(s.bois, 3);
});

test("5. le coffre : même graine, mêmes lots ; les poids sont respectés", () => {
  const lots = [{ objet: "bois", poids: 6 }, { objet: "gemme", poids: 1 }, { objet: "rien", poids: 0 }];
  const tirages = (graine: number) => {
    const h = creerHasard(graine);
    return Array.from({ length: 700 }, () => ouvrirCoffre(h, lots));
  };
  assert.deepEqual(tirages(5), tirages(5));
  const gemmes = tirages(5).filter((o) => o === "gemme").length;
  assert.ok(gemmes > 60 && gemmes < 140, `${gemmes} gemmes sur 700`);
  assert.ok(!tirages(5).includes("rien"));
  assert.equal(ouvrirCoffre(creerHasard(1), []), undefined);
});

test("6. la boutique : on paie, on reçoit ; sans assez, rien ne change", () => {
  const stock = creerStock();
  ajouter(stock, "pieces", 15);
  const graines = { id: "graines", prix: 10, donne: "graine", quantite: 3 };
  assert.ok(acheter(stock, graines, "pieces"));
  assert.equal(acheter(stock, graines, "pieces"), false);
  assert.deepEqual([quantite(stock, "pieces"), quantite(stock, "graine")], [5, 3]);
});

test("7. le prix suit la même formule que le cœur commun ; acheter le maximum", () => {
  const eq = exemple();
  const etat = creerEtat(eq);
  const scierie = eq.objets.find((o) => o.id === "scierie")!;
  for (let n = 0; n < 10; n++) {
    etat.niveaux["scierie"] = n;
    assert.equal(prixNiveau(scierie.cout, n), coutAmelioration(etat, eq, "scierie"));
  }
  assert.equal(niveauxAchetables(scierie.cout, 0, 25 + 30 + 35, 50), 2); // 25, puis 30, puis 36 : trop cher
  assert.equal(niveauxAchetables(scierie.cout, 49, 1e9, 50), 1);
});

test("9. les intentions passent par le cœur ; le limiteur freine", () => {
  const eq = exemple();
  const etat = creerEtat(eq);
  assert.ok(traiter(etat, eq, { type: "geste", objet: "hache" }));
  assert.equal(traiter(etat, eq, { type: "ameliorer", objet: "scierie" }), false); // pas assez de pièces
  assert.ok(traiter(etat, eq, { type: "vendreTout" }));
  const l = creerLimiteur(2);
  assert.deepEqual([autoriser(l, 10), autoriser(l, 10.2), autoriser(l, 10.5), autoriser(l, 11)], [true, true, false, true]);
});

test("10. le mini-jeu : partie neuve, puis fermer et rouvrir avec les gains d'absence", () => {
  const eq = exemple();
  const neuve = ouvrir(undefined, eq, 0);
  assert.deepEqual(neuve.gainsAbsence, []);
  neuve.etat.niveaux["scierie"] = 2; // 1 bois par seconde
  const texte = JSON.stringify(fermer(neuve.etat, eq, 1000));
  const retour = ouvrir(JSON.parse(texte) as SauvegardeBrute, eq, 1100);
  assert.deepEqual(retour.gainsAbsence, [{ ressource: "bois", quantite: 50 }]);
  assert.equal(quantite(retour.etat.stock, "bois"), 50);
});
