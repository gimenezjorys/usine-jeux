// J4 de bout en bout, avec le joueur simulé de J2 en « croiseur » et une graine fixe : les 10 premières minutes
// (hybride, pluie, orage, mutation rare), puis une semaine de joueur (2 parties de 10 minutes par jour).
import { test } from "node:test";
import assert from "node:assert/strict";
import { zoneOuverte } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, avancerTemps, sauvegarderPartie, chargerPartie, ouvrirCoffre, doublerCoffre, doublerHerisson, defisDuJour,
  reclamerDefi, reclamerCoffreDore, albumDe, pieces, prixRecolte,
} from "../index.ts";
import type { Partie, EquilibrageZou, ResultatVente, SauvegardeZouBrute } from "../index.ts";
import { equilibrage } from "./outils.ts";
import { toucher } from "./joueur.ts";

const GRAINE = 7;
const JOUR = 86400;
const RARES = ["electrique", "doree", "arcEnCiel"];

// Une partie de `secondes` : un toucher par seconde ; renvoie ce qui s'est passé (secondes de la pluie et de
// l'orage, -1 : pas vu ; mutations rares : tirées en mûrissant ou données par un éclair).
function jouer(p: Partie, eq: EquilibrageZou, secondes: number, jour: number, ventes: ResultatVente[]) {
  const vu = { hybrides: 0, pluie: -1, orage: -1, rares: 0 };
  for (let t = 1; t <= secondes; t++) {
    toucher(p, eq, { croiseur: true, jour, ventes });
    const ev = avancerTemps(p, eq, 1);
    vu.hybrides += ev.hybride?.length ?? 0;
    for (const m of ev.meteo ?? []) {
      if (m.quand === "debut" && m.temps === "pluie" && vu.pluie < 0) vu.pluie = t;
      if (m.quand === "debut" && m.temps === "orage" && vu.orage < 0) vu.orage = t;
    }
    for (const m of ev.mutation ?? []) if (m.mutations.some((x) => RARES.includes(x))) vu.rares += 1;
    vu.rares += ev.eclair?.length ?? 0;
  }
  return vu;
}

test("10 minutes : au moins 1 hybride, une pluie vers 3 min, un orage vers 7 min, une mutation rare", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, GRAINE, 1000 * JOUR);
  const vu = jouer(p, eq, 600, 1000, []);
  assert.ok(vu.hybrides >= 1, `${vu.hybrides} hybride`);
  assert.ok(vu.pluie >= 170 && vu.pluie <= 200, `pluie à ${vu.pluie} s`);
  assert.ok(vu.orage >= 410 && vu.orage <= 450, `orage à ${vu.orage} s`);
  assert.ok(vu.rares >= 1, "aucune mutation rare");
});

test("une semaine de joueur : hybrides atteignables, album pas complet avant le 7e jour, prix exacts", () => {
  const eq = equilibrage();
  const debut = 1000 * JOUR + 8 * 3600; // 8 h du matin
  let sauvegarde: SauvegardeZouBrute | undefined;
  let p: Partie | undefined;
  const ventes: ResultatVente[] = [];
  for (let j = 0; j < 7; j++) {
    for (const heure of [8, 19]) {
      const maintenant = debut + j * JOUR + (heure - 8) * 3600;
      const jour = 1000 + j;
      const charge = chargerPartie(eq, sauvegarde, maintenant);
      p = charge === undefined ? creerPartie(eq, GRAINE, maintenant) : charge.partie;
      doublerHerisson(p, eq);
      if (ouvrirCoffre(p, eq, jour).ok) doublerCoffre(p, eq, jour);
      defisDuJour(p, eq, jour);
      jouer(p, eq, 600, jour, ventes);
      for (const d of defisDuJour(p, eq, jour)) reclamerDefi(p, eq, jour, d.id);
      reclamerCoffreDore(p, eq, jour);
      const album = albumDe(p, eq);
      if (j < 6) assert.ok(album.trouvees < album.total, `album complet au jour ${j + 1}`);
      for (const r of p.panier) assert.ok(prixRecolte(p, eq, r, jour) <= Number.MAX_SAFE_INTEGER);
      assert.ok(pieces(p, eq) <= Number.MAX_SAFE_INTEGER);
      sauvegarde = JSON.parse(JSON.stringify(sauvegarderPartie(p, eq, maintenant + 600))) as SauvegardeZouBrute;
    }
  }
  for (const v of ventes) assert.ok(Number.isSafeInteger(v.pieces), `vente de ${v.pieces}`);
  assert.ok(p !== undefined);
  // Tous les jardins ouverts : chaque recette des 8 hybrides peut être plantée.
  for (const z of eq.zones) assert.ok(zoneOuverte(p.etat, z.id), `${z.id} fermé après 7 jours`);
});
