import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, planter, recolter, vendrePanier, albumDe, defisDuJour, reclamerDefi, reclamerCoffreDore, etatCoffreDore,
} from "../index.ts";
import type { Partie, EquilibrageZou } from "../index.ts";
import { equilibrage } from "./outils.ts";

function recolte(p: Partie, eq: EquilibrageZou, plante: string, mutations: string[] = []) {
  p.poche[plante] = 1;
  planter(p, eq, 0, plante);
  p.parcelles[0]!.pousse = 1000;
  p.parcelles[0]!.mutations = mutations;
  p.parcelles[0]!.recoltes = 1;
  return recolter(p, eq, 0);
}

test("l'album : cartes en silhouette, pastilles de mutation, recette en « ? + ? »", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  const vide = albumDe(p, eq);
  assert.equal(vide.total, 19);
  assert.equal(vide.trouvees, 0);
  assert.deepEqual(vide.cartes.find((c) => c.id === "tomarotte")?.recette, []);
  const r = recolte(p, eq, "carotte", ["geante", "mouillee"]);
  assert.equal(r.nouvellePlante, "carotte");
  assert.deepEqual(r.pastille, ["geante", "mouillee"]);
  assert.equal(recolte(p, eq, "carotte", ["geante"]).pastille, undefined);
  const carte = albumDe(p, eq).cartes.find((c) => c.id === "carotte");
  assert.deepEqual(carte?.pastilles, ["geante", "mouillee"]);
  assert.equal(carte?.bonus, 1.04);
});

test("tout un jardin trouvé, avec ses hybrides : 50 × (numéro du jardin)² pièces, une fois", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.etat.zones.push("verger");
  recolte(p, eq, "pomme");
  assert.equal(recolte(p, eq, "myrtille").jardinComplet, undefined);
  const r = recolte(p, eq, "fraisetille");
  assert.deepEqual(r.jardinComplet, { jardin: "verger", pieces: 200 });
  assert.equal(recolte(p, eq, "pomme").jardinComplet, undefined);
  assert.deepEqual(albumDe(p, eq).jardinsComplets, ["verger"]);
});

test("les 3 défis du jour : tirés avec le jour, comptés, payés une fois, puis le coffre doré", () => {
  const eq = equilibrage();
  eq.jardin.defis.modeles = [{ id: "recolter", cible: 2 }, { id: "geantes", cible: 1 }, { id: "vendre", cible: 30 }];
  const p = creerPartie(eq, 1);
  const defis = defisDuJour(p, eq, 12);
  assert.deepEqual(defis.map((d) => d.id).sort(), ["geantes", "recolter", "vendre"]);
  assert.equal(defis[0]?.recompense, 40);
  assert.equal(reclamerDefi(p, eq, 12, "recolter").raison, "attente");
  assert.deepEqual(recolte(p, eq, "carotte", ["geante"]).defiFait, ["geantes"]);
  assert.deepEqual(recolte(p, eq, "carotte").defiFait, ["recolter"]);
  p.panier.push({ plante: "cactusDragon", mutations: [] });
  assert.deepEqual(vendrePanier(p, eq, 12).defiFait, ["vendre"]);
  assert.equal(etatCoffreDore(p, eq, 12).pret, true);
  for (const id of ["recolter", "geantes", "vendre"]) assert.equal(reclamerDefi(p, eq, 12, id).pieces, 40);
  assert.equal(reclamerDefi(p, eq, 12, "recolter").raison, "dejaFait");
  const avant = quantite(p.etat.stock, "pieces");
  assert.equal(reclamerCoffreDore(p, eq, 12).pieces, 150);
  assert.equal(quantite(p.etat.stock, "pieces"), avant + 150);
  assert.equal(reclamerCoffreDore(p, eq, 12).ok, false);
  assert.equal(defisDuJour(p, eq, 13)[0]?.avance, 0);
});
