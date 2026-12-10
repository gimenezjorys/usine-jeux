import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerPartie, planter, avancerTemps, recolter, ameliorerZou, ouvrirJardin, ouvrirCoffre, sauvegarderPartie, chargerPartie,
  etatParcelle, VERSION_ZOU,
} from "../index.ts";
import type { SauvegardeZouBrute } from "../index.ts";
import { equilibrage } from "./outils.ts";

test("la sauvegarde version 1 a tous les champs (ceux de J4 vides) et passe par JSON sans perte", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 7);
  p.etat.stock.pieces = 1000;
  ouvrirJardin(p, eq, "verger");
  ameliorerZou(p, eq, "arrosoir");
  ameliorerZou(p, eq, "herisson");
  ouvrirCoffre(p, eq, 20);
  planter(p, eq, 0, "tomate");
  planter(p, eq, 1, "carotte");
  avancerTemps(p, eq, 40);
  recolter(p, eq, 0);
  const s = sauvegarderPartie(p, eq, 5000);
  assert.equal(s.version, VERSION_ZOU);
  for (const champ of ["poche", "panier", "niveaux", "jardins", "parcelles", "boutique", "coffre", "attentes", "album", "recettes", "defis", "meteo", "butinage", "tempsJeu", "instant"]) {
    assert.ok(champ in s, champ);
  }
  assert.deepEqual(s.recettes, []);
  assert.deepEqual(s.meteo, { temps: "", reste: 0, vues: 0 });
  const json = JSON.parse(JSON.stringify(s)) as SauvegardeZouBrute;
  const c = chargerPartie(eq, json, 5000);
  assert.ok(c !== undefined);
  assert.equal(c.absence, 0);
  assert.deepEqual(sauvegarderPartie(c.partie, eq, 5000), s);
});

test("hors ligne : les plantes poussent, le hérisson rapporte 4 h au plus, à moitié", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  p.etat.niveaux.herisson = 2;
  planter(p, eq, 0, "carotte");
  const c = chargerPartie(eq, sauvegarderPartie(p, eq, 1000), 1000 + 10);
  assert.equal(c?.gainHorsLigne, 10 * 1 * 0.5);
  assert.equal(etatParcelle(c!.partie, eq, 0)?.etat, "pousse");
  const longue = chargerPartie(eq, sauvegarderPartie(p, eq, 1000), 1000 + 5 * 3600);
  assert.equal(longue?.gainHorsLigne, eq.horsLigne.dureeMaxSecondes * 1 * 0.5);
  assert.equal(etatParcelle(longue!.partie, eq, 0)?.etat, "mure");
});

test("une partie neuve ou une version inconnue : undefined", () => {
  const eq = equilibrage();
  assert.equal(chargerPartie(eq, undefined, 0), undefined);
  assert.equal(chargerPartie(eq, { version: VERSION_ZOU + 1 }, 0), undefined);
  assert.equal(chargerPartie(eq, { version: 0 }, 0), undefined);
});

test("classement : une sauvegarde sans ligue s'ouvre avec une ligue neuve, et la ligue se relit", async () => {
  const { creerPartie, sauvegarderPartie, chargerPartie, avancerClassementZou } = await import("../index.ts");
  const eq = equilibrage();
  const p = creerPartie(eq, 5);
  avancerClassementZou(p, eq, 30, true);
  const s = JSON.parse(JSON.stringify(sauvegarderPartie(p, eq, 0)));
  assert.equal(chargerPartie(eq, s, 0)!.partie.classement.ligue, p.classement.ligue);
  delete s.classement;
  s.version = 2;
  assert.equal(chargerPartie(eq, s, 0)!.partie.classement.ligue, 0);
});
