// Revenir chaque jour : le coffre du jour (100 × (eaux ouvertes)², série) et le poisson du jour (vendu 2 fois plus
// cher, le même pour tout le monde). Le jour est celui de l'heure réelle donnée par l'affichage (partie.jour).
import { coffreDuJour, tirageDuJour, puissance } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo } from "./equilibrage.ts";
import type { Partie, Resultat } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";

export function coffreDisponible(partie: Partie): boolean {
  return partie.jour > partie.coffre.dernierJour;
}

export function ouvrirCoffre(partie: Partie, eq: EquilibrageMarlo): Resultat {
  let n = 0;
  for (const _ of partie.eaux) n += 1;
  const gain = coffreDuJour(partie.coffre, partie.jour, eq.quotidien.coffre, puissance(n, 2));
  if (gain <= 0) return refuse("rien");
  partie.pieces += gain;
  partie.gainCoffre = gain;
  return reussi(gain);
}

// Le poisson du jour, tiré parmi les poissons qui ne sont pas légendaires.
export function poissonDuJour(partie: Partie, eq: EquilibrageMarlo): string {
  const liste = eq.ressources.filter((p) => p.rarete !== "legendaire").map((p) => p.id);
  return tirageDuJour(liste, partie.jour, 1) ?? "";
}

export function estPoissonDuJour(partie: Partie, eq: EquilibrageMarlo, poisson: string): boolean {
  return poissonDuJour(partie, eq) === poisson;
}
