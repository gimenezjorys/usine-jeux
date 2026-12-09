import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerPartie, avancerTemps, garderAuSeau, mettreEnAquarium, vendreSeau, gainAquarium, capaciteSeau, capaciteAquarium,
  acheterAppat, choisirAppat, lancer, ameliorerMarlo, coutMarlo, ouvrirEau, prochaineEau, changerEau, prixLotAppat,
  ouvrirCoffre, coffreDisponible, poissonDuJour, sauvegarderPartie, chargerPartie, prixVente, bonusCarnet, toucher,
} from "../index.ts";
import type { Prise, Partie, EquilibrageMarlo } from "../index.ts";
import { equilibrage, HEURE } from "./outils.ts";

function prise(poisson: string, prix: number, variantes: string[] = []): Prise {
  return { poisson, taille: 20, variantes, prix, unSur: 3 };
}

function sansJour(p: Partie, eq: EquilibrageMarlo): void {
  // Un jour où le poisson du jour n'est pas un poisson de l'étang : les prix restent simples.
  for (let j = 20000; j < 20100; j++) {
    p.jour = j;
    if (!["gardon", "perchette", "carpeRonde", "moustachu"].includes(poissonDuJour(p, eq))) return;
  }
}

test("seau : la carte va au seau ; plein, elle attend la vente ; vendre paie tout", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  sansJour(p, eq);
  assert.equal(capaciteSeau(p, eq), 10);
  for (let i = 0; i < 10; i++) {
    p.prise = prise("gardon", 4);
    assert.equal(garderAuSeau(p, eq).ok, true);
  }
  p.prise = prise("gardon", 4);
  assert.deepEqual(garderAuSeau(p, eq), { ok: false, raison: "seauPlein", gain: 0 });
  assert.ok(p.prise !== undefined);
  assert.deepEqual(lancer(p, eq), { ok: false, raison: "seauPlein", gain: 0 });
  assert.equal(vendreSeau(p, eq).gain, 40);
  assert.equal(p.pieces, 40);
  assert.deepEqual(vendreSeau(p, eq), { ok: false, raison: "seauVide", gain: 0 });
  assert.equal(lancer(p, eq).ok, true);
  assert.equal(p.seau.length, 1);
});

test("aquarium : 3 places, gain = prix ÷ 600 par seconde ; plein, le poisson choisi sort vendu", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 2, HEURE);
  sansJour(p, eq);
  for (const prix of [600, 1200, 1800]) {
    p.prise = prise("moustachu", prix);
    assert.equal(mettreEnAquarium(p, eq).ok, true);
  }
  assert.equal(gainAquarium(p, eq), 6);
  assert.equal(avancerTemps(p, eq, 10, HEURE + 10), 60);
  p.prise = prise("moustachu", 3000);
  assert.deepEqual(mettreEnAquarium(p, eq), { ok: false, raison: "aquariumPlein", gain: 0 });
  const r = mettreEnAquarium(p, eq, 0);
  assert.equal(r.ok, true);
  assert.equal(r.gain, 600);
  assert.deepEqual(p.aquarium.map((x) => x.prix), [1200, 1800, 3000]);
  p.niveaux.aquarium = 50;
  assert.equal(capaciteAquarium(p, eq), 20);
});

test("carnet : pastilles des variantes (+2 % chacune, 8 % au plus), poisson du jour × 2", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 3, HEURE);
  p.carnet.gardon = { pris: 4, record: 20, pastilles: ["geant", "dore", "fantome", "arcEnCiel", "autre"] };
  assert.equal(bonusCarnet(p, eq, "gardon"), 0.08);
  const jour = poissonDuJour(p, eq);
  assert.equal(prixVente(p, eq, prise(jour, 100)), 200);
});

test("boutique : améliorations au prix de la fiche, appâts par lot, retour au ver tout seul", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 4, HEURE);
  assert.equal(coutMarlo(p, eq, "canne"), 20);
  assert.deepEqual(ameliorerMarlo(p, eq, "canne"), { ok: false, raison: "pieces", gain: 0 });
  p.pieces = 1000;
  assert.equal(ameliorerMarlo(p, eq, "canne").ok, true);
  assert.equal(coutMarlo(p, eq, "canne"), 25);
  p.niveaux.canne = 15;
  assert.deepEqual(ameliorerMarlo(p, eq, "canne"), { ok: false, raison: "max", gain: 0 });
  assert.deepEqual(choisirAppat(p, eq, "grillon"), { ok: false, raison: "appat", gain: 0 });
  assert.equal(prixLotAppat(p, eq, "grillon"), 30);
  assert.equal(acheterAppat(p, eq, "grillon").ok, true);
  assert.equal(p.poche.grillon, 10);
  assert.equal(choisirAppat(p, eq, "grillon").ok, true);
  p.poche.grillon = 1;
  lancer(p, eq);
  assert.equal(p.ligne.appat, "grillon");
  assert.equal(p.appat, "ver");
});

test("eaux : dans l'ordre, au prix de la fiche ; on ne change pas d'eau pendant qu'un poisson mord", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 5, HEURE);
  assert.equal(prochaineEau(p, eq), "riviere");
  assert.deepEqual(ouvrirEau(p, eq, "lac"), { ok: false, raison: "eauFermee", gain: 0 });
  assert.deepEqual(ouvrirEau(p, eq, "riviere"), { ok: false, raison: "pieces", gain: 0 });
  p.pieces = 100000;
  assert.equal(ouvrirEau(p, eq, "riviere").ok, true);
  assert.equal(p.eau, "riviere");
  assert.equal(prixLotAppat(p, eq, "grillon"), 180);
  assert.deepEqual(changerEau(p, "lac"), { ok: false, raison: "eauFermee", gain: 0 });
  toucher(p, eq);
  assert.deepEqual(changerEau(p, "etang"), { ok: false, raison: "occupe", gain: 0 });
});

test("coffre du jour : 100 × (eaux ouvertes)², une fois par jour", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 6, HEURE);
  assert.equal(coffreDisponible(p), true);
  assert.equal(ouvrirCoffre(p, eq).gain, 100);
  assert.equal(coffreDisponible(p), false);
  assert.equal(ouvrirCoffre(p, eq).ok, false);
  p.eaux.push("riviere");
  avancerTemps(p, eq, 1, HEURE + 86400);
  assert.equal(ouvrirCoffre(p, eq).gain, 440);
});

test("sauvegarde complète (v2) ; au retour, l'aquarium a rapporté (2 h au plus, à moitié) ; la ligne repart au repos", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 7, HEURE);
  p.pieces = 50;
  p.aquarium.push(prise("moustachu", 600));
  p.seau.push(prise("gardon", 4));
  p.niveaux.canne = 3;
  p.carnet.gardon = { pris: 1, record: 20, pastilles: [] };
  toucher(p, eq);
  const s = JSON.parse(JSON.stringify(sauvegarderPartie(p, HEURE)));
  assert.equal(s.version, 3);
  const c = chargerPartie(eq, s, HEURE + 3600);
  assert.ok(c !== undefined);
  assert.equal(c.gainHorsLigne, 1800);
  assert.ok(c.partie.pieces >= 1850); // plus la récompense de saison du classement
  assert.equal(c.partie.ligne.phase, "repos");
  assert.equal(c.partie.niveaux.canne, 3);
  assert.equal(c.partie.seau.length, 1);
  const longue = chargerPartie(eq, s, HEURE + 30 * 86400);
  assert.equal(longue?.gainHorsLigne, 3600);
});
