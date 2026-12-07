import { test } from "node:test";
import assert from "node:assert/strict";
import { creerPartie, vendrePanier, prixRecolte, capacitePanier, ameliorerZou, graineDuJour } from "../index.ts";
import { equilibrage } from "./outils.ts";

// Un jour où la graine du jour n'est ni la carotte ni la tomate.
function jourSans(ids: string[]): number {
  const eq = equilibrage();
  const p = creerPartie(eq);
  let jour = 0;
  while (ids.includes(graineDuJour(eq, jour, p) ?? "")) jour += 1;
  return jour;
}

test("vendre le panier : prix × nombre, le panier se vide", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  const jour = jourSans(["carotte", "tomate"]);
  p.panier = [{ plante: "carotte", mutations: [] }, { plante: "carotte", mutations: [] }, { plante: "tomate", mutations: [] }];
  const r = vendrePanier(p, eq, jour);
  assert.deepEqual(r, { ok: true, raison: "", pieces: 17 });
  assert.equal(p.etat.stock.pieces, 17);
  assert.deepEqual(vendrePanier(p, eq, jour), { ok: false, raison: "panierVide", pieces: 0 });
});

test("graine du jour × 2, vente double × 2, bonus d'album (2 % par mutation vue, 10 % au plus), mutations", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  const jour = jourSans(["carotte"]);
  const carotte = { plante: "carotte", mutations: [] };
  assert.equal(prixRecolte(p, eq, carotte, jour), 5);
  const jourCarotte = jourSans(eq.jardin.plantes.map((x) => x.id).filter((id) => id !== "carotte"));
  assert.equal(prixRecolte(p, eq, carotte, jourCarotte), 10);
  p.album.marques.carotte = ["mouillee", "geante"];
  assert.ok(Math.abs(prixRecolte(p, eq, carotte, jour) - 5.2) < 1e-9);
  p.album.marques.carotte = ["mouillee", "geante", "doree", "electrique", "arcEnCiel", "autre"];
  assert.ok(Math.abs(prixRecolte(p, eq, carotte, jour) - 5.5) < 1e-9);
  p.album.marques.carotte = [];
  assert.equal(prixRecolte(p, eq, { plante: "carotte", mutations: ["geante", "doree"] }, jour), 300);
  p.panier = [carotte];
  p.venteDouble = true;
  assert.equal(vendrePanier(p, eq, jour).pieces, 10);
  assert.equal(p.venteDouble, false);
});

test("le panier : 15 places, +5 par niveau", () => {
  const eq = equilibrage();
  const p = creerPartie(eq);
  assert.equal(capacitePanier(p, eq), 15);
  p.etat.stock.pieces = 25;
  assert.ok(ameliorerZou(p, eq, "panier").ok);
  assert.equal(capacitePanier(p, eq), 20);
});
