// La renaissance de Marlo : seulement les Abysses ouvertes, ce qui est gardé, ce qui repart, les boosts, la sauvegarde,
// et un joueur simulé qui refait le jeu plus vite après sa renaissance.
import { test } from "node:test";
import assert from "node:assert/strict";
import { acheterBoost, coutBoost, creerHasard } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, peutRenaitre, gemmesSiRenaissance, renaitreMarlo, prixVente, gainAquarium, sauvegarderPartie, chargerPartie,
  ouvrirCoffre, defisDuJour, reclamerDefi, reclamerCoffreDore, VERSION_MARLO,
} from "../index.ts";
import type { Partie, Prise, EquilibrageMarlo, SauvegardeMarloBrute } from "../index.ts";
import { dureeAttente } from "../ligne.ts";
import { equilibrage, HEURE } from "./outils.ts";
import { jouerSeance } from "./joueur.ts";
import type { Bilan } from "./joueur.ts";

function prise(poisson: string, prix: number): Prise {
  return { poisson, taille: 20, variantes: [], prix, unSur: 1 };
}

// Une partie aux Abysses ouvertes.
function auxAbysses(eq: EquilibrageMarlo, pieces: number): Partie {
  const p = creerPartie(eq, 3, HEURE);
  p.eaux = eq.zones.map((z) => z.id);
  p.eau = "abysses";
  p.pieces = pieces;
  return p;
}

test("pas de renaissance avant les Abysses", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  p.eaux = eq.zones.slice(0, 4).map((z) => z.id);
  assert.equal(peutRenaitre(p, eq), false);
  assert.equal(renaitreMarlo(p, eq), undefined);
  assert.equal(p.renaissance.nombre, 0);
});

test("renaître : gemmes, saison neuve, le carnet, le légendaire garanti et le coffre gardés", () => {
  const eq = equilibrage();
  const p = auxAbysses(eq, 5_000_000);
  ouvrirCoffre(p, eq);
  p.carnet.gardon = { pris: 3, record: 20, pastilles: ["geant"] };
  p.eauxCompletes = ["etang"];
  p.premiere = { active: false, decalageNuit: 0, legendaire: true };
  p.aquarium.push(prise("lanterne", 25000));
  p.seau.push(prise("gardon", 4));
  p.niveaux.canne = 5;
  p.poche.crevette = 3;
  p.tempsJeu = 5000;
  assert.ok(peutRenaitre(p, eq));
  const gemmes = gemmesSiRenaissance(p, eq);
  assert.equal(gemmes, eq.renaissance.gemmesBase + 2); // 1 000 000 et 4 000 000 pièces : deux paliers
  const n = renaitreMarlo(p, eq)!;
  assert.equal(n.renaissance.nombre, 1);
  assert.equal(n.renaissance.gemmes, gemmes);
  assert.equal(n.pieces, 0);
  assert.deepEqual(n.eaux, ["etang"]);
  assert.equal(n.eau, "etang");
  assert.deepEqual([n.aquarium, n.seau, n.niveaux, n.poche], [[], [], {}, {}]);
  assert.deepEqual(n.carnet.gardon, { pris: 3, record: 20, pastilles: ["geant"] });
  assert.deepEqual(n.eauxCompletes, ["etang"]);
  assert.deepEqual(n.premiere, { active: false, decalageNuit: 0, legendaire: true });
  assert.equal(n.coffre.dernierJour, p.coffre.dernierJour);
  assert.equal(n.tempsJeu, 5000);
  assert.equal(peutRenaitre(n, eq), false);
  assert.equal(renaitreMarlo(n, eq), undefined);
});

test("les boosts : prix, attente du flotteur, aquarium, pièces de départ", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  const gardon = prise("gardon", 100);
  const prix = prixVente(p, eq, gardon);
  p.aquarium.push(prise("moustachu", 600));
  const aquarium = gainAquarium(p, eq);
  const r = eq.renaissance;
  const effet = (id: string): number => r.boosts.find((b) => b.id === id)!.effetParNiveau;
  const bonus = 1 + r.bonusParRenaissance;
  p.renaissance = { nombre: 1, gemmes: 100, boosts: {} };
  assert.ok(Math.abs(prixVente(p, eq, gardon) - prix * bonus) < 1e-9);
  assert.ok(Math.abs(gainAquarium(p, eq) - aquarium * bonus) < 1e-9);
  for (const id of ["fortune", "vitesse", "production", "depart"]) assert.ok(acheterBoost(p.renaissance, r, id));
  assert.ok(Math.abs(prixVente(p, eq, gardon) - prix * bonus * (1 + effet("fortune"))) < 1e-9);
  assert.ok(Math.abs(gainAquarium(p, eq) - aquarium * bonus * (1 + effet("production"))) < 1e-9);
  // Même tirage (même hasard) : l'attente est divisée par 1 + l'effet du boost « vitesse ».
  const q = creerPartie(eq, 1, HEURE);
  q.hasard = creerHasard(42);
  p.hasard = creerHasard(42);
  assert.ok(Math.abs(dureeAttente(p, eq) - dureeAttente(q, eq) / (1 + effet("vitesse"))) < 1e-9);
  const fin = auxAbysses(eq, 0);
  fin.renaissance = p.renaissance;
  assert.equal(renaitreMarlo(fin, eq)!.pieces, eq.renaissance.boosts.find((b) => b.id === "depart")!.effetParNiveau);
});

test("sauvegarde version 2 : la renaissance relue ; une version 1 s'ouvre sans renaissance ; l'aquarium hors ligne boosté", () => {
  const eq = equilibrage();
  assert.equal(VERSION_MARLO, 3);
  const p = creerPartie(eq, 1, HEURE);
  p.renaissance = { nombre: 2, gemmes: 7, boosts: { production: 1 } };
  p.aquarium.push(prise("moustachu", 600));
  const s = JSON.parse(JSON.stringify(sauvegarderPartie(p, HEURE))) as SauvegardeMarloBrute;
  const relue = chargerPartie(eq, s, HEURE + 100)!;
  assert.deepEqual(relue.partie.renaissance, p.renaissance);
  // 600 ÷ diviseur par seconde × 100 s × part hors ligne × (1 + 2 × bonus) × (1 + effet « production »)
  const production = eq.renaissance.boosts.find((b) => b.id === "production")!.effetParNiveau;
  const attendu = (600 / eq.aquarium.diviseur) * 100 * eq.horsLigne.part * (1 + 2 * eq.renaissance.bonusParRenaissance) * (1 + production);
  assert.ok(Math.abs(relue.gainHorsLigne - attendu) < 1e-6, `${relue.gainHorsLigne} au lieu de ${attendu}`);
  const ancienne = { ...s, version: 1 } as SauvegardeMarloBrute;
  delete ancienne.renaissance;
  assert.deepEqual(chargerPartie(eq, ancienne, HEURE)!.partie.renaissance, { nombre: 0, gemmes: 0, boosts: {} });
  assert.equal(chargerPartie(eq, { ...s, version: 4 }, HEURE), undefined, "plus récente que le jeu : partie neuve");
  // une version 2 n'a pas de classement : une ligue neuve de 10, le joueur 10e
  const v2 = { ...s, version: 2 } as SauvegardeMarloBrute;
  delete v2.classement;
  assert.equal(chargerPartie(eq, v2, HEURE)!.partie.classement.rivaux.length, 9);
});

// Une vie de joueur (2 parties de 10 minutes par jour, 8 h et 20 h, comme vie.ts) jusqu'aux Abysses : renvoie la
// partie (séance) où elles s'ouvrent, et la partie elle-même.
const JOUR = 86400;
const SEANCES = [8 * 3600, 20 * 3600];

function jusquAuxAbysses(eq: EquilibrageMarlo, depart: Partie, maxSeances: number, graine: number): { seances: number; partie: Partie } {
  const debut = HEURE - (HEURE % JOUR);
  const bilan: Bilan = { partie: depart, ouvertures: {}, prises: 0, legendaires: [] };
  const de = creerHasard(graine + 7);
  let fin = debut + SEANCES[0]!;
  for (let n = 0; n < maxSeances; n++) {
    const heure = debut + Math.floor(n / 2) * JOUR + SEANCES[n % 2]!;
    bilan.partie = chargerPartie(eq, JSON.parse(JSON.stringify(sauvegarderPartie(bilan.partie, fin))), heure)!.partie;
    ouvrirCoffre(bilan.partie, eq);
    jouerSeance(eq, bilan, 600, heure, de, n * 10000);
    const p = bilan.partie;
    for (const d of defisDuJour(p, eq)) if (d.fait && !d.paye) reclamerDefi(p, eq, d.id);
    reclamerCoffreDore(p, eq);
    fin = heure + 600;
    if (peutRenaitre(p, eq)) return { seances: n + 1, partie: p };
  }
  return { seances: maxSeances + 1, partie: bilan.partie };
}

// Il dépense ses gemmes : le boost le moins cher d'abord.
function depenserGemmes(p: Partie, eq: EquilibrageMarlo): void {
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

test("vie de joueur : après une renaissance, les Abysses reviennent nettement plus vite", () => {
  const eq = equilibrage();
  const lignes: string[] = [];
  const resultats: Array<[number, number]> = [];
  for (const graine of [1, 2, 3, 4, 5]) {
    const premiere = jusquAuxAbysses(eq, creerPartie(eq, graine, HEURE - (HEURE % JOUR) + SEANCES[0]!), 20, graine);
    assert.ok(premiere.seances <= 20, `graine ${graine} : pas d'Abysses en 10 jours`);
    const neuve = renaitreMarlo(premiere.partie, eq)!;
    const gemmes = neuve.renaissance.gemmes;
    depenserGemmes(neuve, eq);
    const seconde = jusquAuxAbysses(eq, neuve, 20, graine + 100);
    lignes.push(`graine ${graine} : ${premiere.seances} parties, puis ${seconde.seances} (gemmes ${gemmes}, boosts ${JSON.stringify(neuve.renaissance.boosts)})`);
    resultats.push([premiere.seances, seconde.seances]);
  }
  console.log(lignes.join("\n"));
  // Les Abysses dépendent beaucoup de la chance (légendaires) : chaque vie est plus courte, et toutes ensemble
  // font au plus 80 % des parties de la première vie.
  let avantTotal = 0;
  let apresTotal = 0;
  for (const [avant, apres] of resultats) {
    assert.ok(apres < avant && apres >= 2, lignes.join(" | "));
    avantTotal += avant;
    apresTotal += apres;
  }
  assert.ok(apresTotal <= avantTotal * 0.8, `${apresTotal} parties après, ${avantTotal} avant : ${lignes.join(" | ")}`);
});
