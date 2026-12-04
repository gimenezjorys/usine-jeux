// Revenir chaque jour : le coffre du jour (100 × jardins², série) et la graine du jour (vendue 2 fois plus cher,
// la même pour tout le monde). Le jour est un paramètre (calculé par l'affichage) : le cœur ne lit pas la date.
import { ajouter } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";
import type { Raison } from "./jardin.ts";
import { jardinsOuverts, refuse } from "./jardin.ts";
import { coffreDuJour, tirageDuJour } from "../../../commun/coeur/index.ts";

// Parmi toutes les plantes du jeu (pas les hybrides), avec le jour pour graine.
export function graineDuJour(eq: EquilibrageZou, jour: number): string | undefined {
  return tirageDuJour(eq.jardin.plantes.map((p) => p.id), jour);
}

export function coffreDisponible(partie: Partie, jour: number): boolean {
  return jour > partie.coffre.dernierJour;
}

export interface ResultatCoffre {
  ok: boolean;
  raison: Raison;
  pieces: number;
}

export function ouvrirCoffre(partie: Partie, eq: EquilibrageZou, jour: number): ResultatCoffre {
  const n = jardinsOuverts(partie, eq);
  const q = eq.jardin.quotidien;
  const gain = coffreDuJour(partie.coffre, jour, { base: q.coffreBase, bonusSerieParJour: q.bonusSerieParJour, serieMax: q.serieMax }, n * n);
  if (gain <= 0) return { ...refuse("dejaFait"), pieces: 0 };
  ajouter(partie.etat.stock, eq.monnaie, gain);
  partie.attentes.coffre = gain; // la pub « Coffre × 2 » peut le doubler aujourd'hui
  return { ok: true, raison: "", pieces: gain };
}
