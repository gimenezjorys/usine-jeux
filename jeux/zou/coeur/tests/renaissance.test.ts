// La renaissance de Zou : seulement quand tous les jardins sont ouverts, ce qui est gardé, ce qui repart, les boosts,
// la sauvegarde, et le joueur simulé croiseur qui refait le jeu plus vite après sa renaissance.
import { test } from "node:test";
import assert from "node:assert/strict";
import { acheterBoost, coutBoost, quantite, zoneOuverte } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, peutRenaitre, gemmesSiRenaissance, renaitreZou, prixRecolte, vitessePousse, avancerTemps, avancerHorsLigne,
  sauvegarderPartie, chargerPartie, ameliorerZou, ouvrirCoffre, vendrePanier, VERSION_ZOU,
} from "../index.ts";
import type { Partie, EquilibrageZou, SauvegardeZouBrute } from "../index.ts";
import { equilibrage } from "./outils.ts";
import { toucher } from "./joueur.ts";

function piecesDe(p: Partie, eq: EquilibrageZou): number {
  return quantite(p.etat.stock, eq.monnaie);
}

// Une partie où tous les jardins sont ouverts.
function finie(eq: EquilibrageZou, pieces: number): Partie {
  const p = creerPartie(eq, 3);
  p.etat.zones = eq.zones.map((z) => z.id);
  p.etat.stock[eq.monnaie] = pieces;
  return p;
}

test("pas de renaissance avant le Jardin volcan", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.etat.zones = eq.zones.slice(0, -1).map((z) => z.id);
  assert.equal(peutRenaitre(p, eq), false);
  assert.equal(renaitreZou(p, eq), undefined);
  assert.equal(p.renaissance.nombre, 0);
});

test("renaître : gemmes, jardin neuf, l'album, les recettes et le coffre gardés", () => {
  const eq = equilibrage();
  const p = finie(eq, 500_000);
  ouvrirCoffre(p, eq, 20);
  p.album.trouves = { carotte: 40 };
  p.recettes = [eq.jardin.hybrides[0]!.id];
  ameliorerZou(p, eq, "arrosoir");
  p.parcelles[0]!.plante = "carotte";
  p.panier.push({ plante: "carotte", mutations: [] });
  assert.ok(peutRenaitre(p, eq));
  const gemmes = gemmesSiRenaissance(p, eq);
  assert.equal(gemmes, eq.renaissance.gemmesBase + 2); // 100 000 et 400 000 pièces : deux paliers
  const n = renaitreZou(p, eq)!;
  assert.equal(n.renaissance.nombre, 1);
  assert.equal(n.renaissance.gemmes, gemmes);
  assert.equal(piecesDe(n, eq), 0);
  assert.deepEqual(n.etat.zones, [eq.zones[0]!.id]);
  assert.notEqual(n.graine, p.graine);
  assert.equal(n.ameliorations["arrosoir"], creerPartie(eq, 1).ameliorations["arrosoir"]);
  assert.equal(n.parcelles[0]!.plante, "");
  assert.equal(n.panier.length, 0);
  assert.deepEqual(n.poche, creerPartie(eq, 1).poche);
  assert.deepEqual(n.album.trouves, { carotte: 40 });
  assert.deepEqual(n.recettes, p.recettes);
  assert.equal(n.coffre.dernierJour, 20);
  assert.equal(peutRenaitre(n, eq), false);
  assert.equal(renaitreZou(n, eq), undefined);
});

test("les boosts : prix, pousse, hérisson, pièces de départ", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  const recolte = { plante: "carotte", mutations: [] };
  const prix = prixRecolte(p, eq, recolte, 0);
  const vitesse = vitessePousse(p, eq);
  p.renaissance = { nombre: 1, gemmes: 100, boosts: {} };
  const bonus = 1 + eq.renaissance.bonusParRenaissance; // une renaissance
  assert.equal(prixRecolte(p, eq, recolte, 0), prix * bonus);
  for (const id of ["fortune", "vitesse", "production", "depart"]) assert.ok(acheterBoost(p.renaissance, eq.renaissance, id));
  assert.ok(Math.abs(prixRecolte(p, eq, recolte, 0) - prix * bonus * 1.1) < 1e-9);
  assert.ok(Math.abs(vitessePousse(p, eq) - vitesse * 1.15) < 1e-9);
  p.panier.push(recolte);
  assert.equal(vendrePanier(p, eq, 0).pieces, Math.floor(prix * bonus * 1.1));
  p.etat.stock[eq.monnaie] = 0;
  p.etat.niveaux["herisson"] = 2;
  avancerTemps(p, eq, 10); // 2 × 0,5 pièce par seconde × bonus × 1,25 (production)
  assert.ok(Math.abs(piecesDe(p, eq) - 10 * 1 * bonus * 1.25) < 1e-9);
  const avant = piecesDe(p, eq);
  avancerHorsLigne(p, eq, 100);
  assert.ok(Math.abs(piecesDe(p, eq) - avant - 100 * 1 * eq.horsLigne.part * bonus * 1.25) < 1e-9);
  const fin = finie(eq, 0);
  fin.renaissance = p.renaissance;
  assert.equal(piecesDe(renaitreZou(fin, eq)!, eq), eq.renaissance.boosts.find((b) => b.id === "depart")!.effetParNiveau);
});

test("sauvegarde version 2 : la renaissance relue ; une version 1 s'ouvre sans renaissance", () => {
  const eq = equilibrage();
  assert.equal(VERSION_ZOU, 3);
  const p = creerPartie(eq, 1);
  p.renaissance = { nombre: 2, gemmes: 7, boosts: { production: 1 } };
  const s = JSON.parse(JSON.stringify(sauvegarderPartie(p, eq, 0))) as SauvegardeZouBrute;
  assert.equal(s.version, 3);
  assert.deepEqual(chargerPartie(eq, s, 0)!.partie.renaissance, p.renaissance);
  const ancienne = { ...s, version: 1 } as SauvegardeZouBrute;
  delete ancienne.renaissance;
  const relue = chargerPartie(eq, ancienne, 0)!.partie;
  assert.deepEqual(relue.renaissance, { nombre: 0, gemmes: 0, boosts: {} });
  assert.equal(sauvegarderPartie(relue, eq, 0).version, 3);
});

// Une vie de joueur (deux parties de 10 minutes par jour, comme vie-de-joueur.test.ts) jusqu'au Jardin volcan :
// renvoie le numéro de la partie où il s'ouvre. Les jours continuent après jourAvant (le coffre et les défis suivent).
function jusquAuVolcan(eq: EquilibrageZou, p: Partie, maxParties: number, jourAvant = 0): number {
  for (let n = 1; n <= maxParties; n++) {
    const jour = jourAvant + Math.floor((n + 1) / 2);
    if (n % 2 === 1) ouvrirCoffre(p, eq, jour);
    for (let t = 0; t < 10 * 60; t++) {
      toucher(p, eq, { croiseur: true, jour });
      avancerTemps(p, eq, 1);
    }
    if (p.panier.length > 0) vendrePanier(p, eq, jour);
    if (zoneOuverte(p.etat, "volcan")) return n;
    avancerHorsLigne(p, eq, n % 2 === 1 ? 8 * 3600 : 16 * 3600);
  }
  return maxParties + 1;
}

// Il dépense ses gemmes : le boost le moins cher d'abord.
function depenserGemmes(p: Partie, eq: EquilibrageZou): void {
  for (;;) {
    let choix: string | undefined;
    let prix = Infinity;
    for (const b of eq.renaissance.boosts) {
      const cout = coutBoost(p.renaissance, eq.renaissance, b.id);
      if (cout !== undefined && cout <= p.renaissance.gemmes && cout < prix) { prix = cout; choix = b.id; }
    }
    if (choix === undefined) return;
    acheterBoost(p.renaissance, eq.renaissance, choix);
  }
}

test("vie de joueur : après une renaissance, le Jardin volcan revient nettement plus vite", () => {
  const eq = equilibrage();
  const lignes: string[] = [];
  for (const graine of [1, 2, 3]) {
    const p = creerPartie(eq, graine);
    const premiere = jusquAuVolcan(eq, p, 20);
    assert.ok(premiere <= 20, `graine ${graine} : pas de Jardin volcan en 10 jours`);
    const neuve = renaitreZou(p, eq)!;
    // Le joueur simulé ne croise que pour une recette inconnue ; un vrai joueur recroise ce qu'il connaît (les graines
    // d'hybrides sont perdues) : on lui fait tout rechercher, sinon il ne plante plus aucun hybride.
    neuve.recettes = [];
    depenserGemmes(neuve, eq);
    const boosts = JSON.stringify(neuve.renaissance.boosts);
    const seconde = jusquAuVolcan(eq, neuve, 20, Math.floor((premiere + 1) / 2));
    lignes.push(`graine ${graine} : ${premiere} parties, puis ${seconde} (boosts ${boosts})`);
    assert.ok(seconde <= premiere * 0.8, `graine ${graine} : ${premiere} puis ${seconde} parties`);
    assert.ok(seconde >= 2, `graine ${graine} : la seconde vie est trop courte (${seconde} partie)`);
  }
  console.log(lignes.join("\n"));
});
