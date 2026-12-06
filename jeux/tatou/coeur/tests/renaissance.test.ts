// La renaissance de Tatou : seulement au fond du monde, ce qui est gardé, ce qui repart, les boosts, la sauvegarde,
// et un joueur simulé qui refait le jeu plus vite après sa renaissance.
import { test } from "node:test";
import assert from "node:assert/strict";
import { acheterBoost, coutBoost, plancher, quantite } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, fondDuMonde, peutRenaitre, gemmesSiRenaissance, renaitreTatou, prixDeVente, forceGriffes, avancerTemps,
  sauvegarderPartie, chargerPartie, ameliorerTatou, ouvrirCoffre, VERSION_TATOU,
} from "../index.ts";
import type { Partie, EquilibrageTatou, SauvegardeTatouBrute } from "../index.ts";
import { equilibrage } from "./outils.ts";
import { jouerSur, nouveauJoueur } from "./joueur.ts";

function piecesDe(p: Partie, eq: EquilibrageTatou): number {
  return quantite(p.etat.stock, eq.monnaie);
}

// Une partie arrivée au fond du monde : toutes les couches ouvertes, la dalle finale atteinte.
function auFond(eq: EquilibrageTatou, pieces: number): Partie {
  const p = creerPartie(eq, 3);
  p.etat.zones = eq.zones.map((z) => z.id);
  let rangees = 0;
  for (const couche of eq.creusage.couches) rangees += couche.rangees;
  p.record = rangees;
  p.etat.stock[eq.monnaie] = pieces;
  return p;
}

test("pas de renaissance avant le fond du monde", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(peutRenaitre(p, eq), false);
  assert.equal(renaitreTatou(p, eq), undefined);
  assert.equal(p.renaissance.nombre, 0);
});

test("renaître : gemmes, puits neuf, l'album et le coffre gardés", () => {
  const eq = equilibrage();
  const p = auFond(eq, 50_000);
  ouvrirCoffre(p, eq, 20);
  p.album = { galet: 40 };
  ameliorerTatou(p, eq, "griffes");
  assert.ok(peutRenaitre(p, eq));
  const gemmes = gemmesSiRenaissance(p, eq);
  assert.equal(gemmes, eq.renaissance.gemmesBase + 2); // 10 000 et 40 000 pièces : deux paliers
  const n = renaitreTatou(p, eq)!;
  assert.equal(n.renaissance.nombre, 1);
  assert.equal(n.renaissance.gemmes, gemmes);
  assert.equal(piecesDe(n, eq), 0);
  assert.deepEqual(n.etat.zones, [eq.zones[0]!.id]);
  assert.equal(n.record, -1);
  assert.equal(fondDuMonde(n, eq), false);
  assert.notEqual(n.graine, p.graine);
  assert.equal(n.ameliorations["griffes"], creerPartie(eq, 1).ameliorations["griffes"]);
  assert.deepEqual(n.album, { galet: 40 });
  assert.equal(n.dernierJourCoffre, 20);
  assert.equal(renaitreTatou(n, eq), undefined);
});

test("les boosts : prix, griffes, robot, pièces de départ", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  const prix = prixDeVente(p, eq, "galet", 0);
  const force = forceGriffes(p, eq);
  p.renaissance = { nombre: 1, gemmes: 100, boosts: {} };
  assert.equal(prixDeVente(p, eq, "galet", 0), prix * 1.25);
  for (const id of ["fortune", "vitesse", "production", "depart"]) assert.ok(acheterBoost(p.renaissance, eq.renaissance, id));
  assert.ok(Math.abs(prixDeVente(p, eq, "galet", 0) - prix * 1.25 * 1.1) < 1e-9);
  assert.ok(Math.abs(forceGriffes(p, eq) - force * 1.15) < 1e-9);
  p.etat.niveaux["robot"] = 2;
  avancerTemps(p, eq, 10); // 2 × 0,5 pièce par seconde × 1,25 × 1,25
  assert.ok(Math.abs(piecesDe(p, eq) - 10 * 1 * 1.25 * 1.25) < 1e-9);
  // Au fond du monde, la partie neuve commence avec les pièces du boost « depart ».
  const fond = auFond(eq, 0);
  fond.renaissance = p.renaissance;
  assert.equal(piecesDe(renaitreTatou(fond, eq)!, eq), eq.renaissance.boosts.find((b) => b.id === "depart")!.effetParNiveau);
});

test("sauvegarde version 5 : la renaissance relue ; une version 4 s'ouvre sans renaissance ; le robot hors ligne boosté", () => {
  const eq = equilibrage();
  assert.equal(VERSION_TATOU, 5);
  const p = creerPartie(eq, 1);
  p.renaissance = { nombre: 2, gemmes: 7, boosts: { production: 1 } };
  p.etat.niveaux["robot"] = 1;
  const s = JSON.parse(JSON.stringify(sauvegarderPartie(p, eq, 0))) as SauvegardeTatouBrute;
  const relue = chargerPartie(eq, s, 100)!;
  assert.deepEqual(relue.partie.renaissance, p.renaissance);
  // 100 s × 0,5 pièce × part hors ligne × (1 + 2 × 0,25) × (1 + 0,25)
  assert.ok(Math.abs(relue.gainHorsLigne - 100 * 0.5 * eq.horsLigne.part * 1.5 * 1.25) < 1e-9);
  const ancienne = { ...s, version: 4 } as SauvegardeTatouBrute;
  delete ancienne.renaissance;
  assert.deepEqual(chargerPartie(eq, ancienne, 0)!.partie.renaissance, { nombre: 0, gemmes: 0, boosts: {} });
});

// Une vie de joueur (deux parties de 10 minutes par jour, comme dix-minutes.test.ts) jusqu'au fond du monde :
// renvoie la partie où il l'atteint et la partie elle-même.
function jusquAuFond(eq: EquilibrageTatou, depart: Partie, maxParties: number): { parties: number; partie: Partie } {
  let p = depart;
  const joueur = nouveauJoueur();
  let instant = 0;
  for (let n = 1; n <= maxParties; n++) {
    if (n % 2 === 1) ouvrirCoffre(p, eq, 1000 + (n + 1) / 2);
    jouerSur(p, eq, joueur, 600, 0.12, 1000 + plancher((n + 1) / 2), false, () => undefined);
    if (fondDuMonde(p, eq)) return { parties: n, partie: p };
    instant += 600;
    const brute = JSON.parse(JSON.stringify(sauvegarderPartie(p, eq, instant))) as SauvegardeTatouBrute;
    instant += n % 2 === 1 ? 7 * 3600 : 17 * 3600;
    p = chargerPartie(eq, brute, instant)!.partie;
    joueur.auFond = false;
  }
  return { parties: maxParties + 1, partie: p };
}

// Il dépense ses gemmes : le boost le moins cher d'abord.
function depenserGemmes(p: Partie, eq: EquilibrageTatou): void {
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

test("vie de joueur : après une renaissance, le fond du monde revient nettement plus vite", () => {
  const eq = equilibrage();
  const lignes: string[] = [];
  for (const graine of [1, 2, 3]) {
    const premiere = jusquAuFond(eq, creerPartie(eq, graine), 20);
    assert.ok(premiere.parties <= 20, `graine ${graine} : pas de fond du monde en 10 jours`);
    const neuve = renaitreTatou(premiere.partie, eq)!;
    depenserGemmes(neuve, eq);
    const seconde = jusquAuFond(eq, neuve, 20);
    lignes.push(`graine ${graine} : ${premiere.parties} parties, puis ${seconde.parties} (gemmes ${neuve.renaissance.gemmes + 0}, boosts ${JSON.stringify(neuve.renaissance.boosts)})`);
    assert.ok(seconde.parties <= premiere.parties * 0.8, `graine ${graine} : ${premiere.parties} puis ${seconde.parties} parties`);
    assert.ok(seconde.parties >= 2, `graine ${graine} : la seconde vie est trop courte (${seconde.parties} partie)`);
  }
  console.log(lignes.join("\n"));
});
