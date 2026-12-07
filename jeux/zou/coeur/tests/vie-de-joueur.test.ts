// J9 : la vie d'un joueur, 2 parties de 10 minutes par jour (coffre du jour, hors ligne entre les deux), avec le
// joueur simulé croiseur. Cibles de la fiche : Serre au 1er jour, Jardin lunaire au 2e, Jardin volcan au 4e ou 5e.
import { test } from "node:test";
import assert from "node:assert/strict";
import { zoneOuverte } from "../../../../commun/coeur/index.ts";
import { creerPartie, avancerTemps, avancerHorsLigne, ouvrirCoffre, vendrePanier } from "../index.ts";
import type { Partie, EquilibrageZou } from "../index.ts";
import { equilibrage } from "./outils.ts";
import { toucher } from "./joueur.ts";

const JARDINS = ["serre", "lunaire", "volcan"];

function partie(p: Partie, eq: EquilibrageZou, jour: number): void {
  for (let t = 0; t < 10 * 60; t++) {
    toucher(p, eq, { croiseur: true, jour });
    avancerTemps(p, eq, 1);
  }
  if (p.panier.length > 0) vendrePanier(p, eq, jour);
}

// Le jour (1 = le premier) où chaque jardin s'ouvre.
export function jours(graine: number, eq: EquilibrageZou = equilibrage()): Record<string, number> {
  const p = creerPartie(eq, graine);
  const ouverts: Record<string, number> = {};
  for (let jour = 1; jour <= 8; jour++) {
    for (const absence of [8 * 3600, 16 * 3600]) {
      ouvrirCoffre(p, eq, jour);
      partie(p, eq, jour);
      for (const id of JARDINS) if (ouverts[id] === undefined && zoneOuverte(p.etat, id)) ouverts[id] = jour;
      avancerHorsLigne(p, eq, absence);
    }
  }
  return ouverts;
}

test("vie de joueur : Serre au 1er jour, Jardin lunaire au 1er ou 2e, Jardin volcan au 4e ou 5e", () => {
  for (const graine of [1, 2, 3]) {
    const j = jours(graine);
    assert.equal(j.serre, 1, `Serre au jour ${j.serre} (graine ${graine})`);
    // La graine du jour est toujours une plante que le joueur a (depuis le 7 déc.) : un joueur chanceux ouvre le
    // Jardin lunaire dès la fin du 1er jour.
    assert.ok(j.lunaire !== undefined && j.lunaire >= 1 && j.lunaire <= 2, `Jardin lunaire au jour ${j.lunaire} (graine ${graine})`);
    assert.ok(j.volcan !== undefined && j.volcan >= 4 && j.volcan <= 5, `Jardin volcan au jour ${j.volcan} (graine ${graine})`);
  }
});
