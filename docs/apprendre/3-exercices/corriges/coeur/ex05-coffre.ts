// Exercice 5 : un coffre au hasard rejouable. Même graine, mêmes lots : un bug se reproduit toujours.
import { tirer } from "../../../../../commun/coeur/index.ts";
import type { Hasard } from "../../../../../commun/coeur/index.ts";

export interface Lot {
  objet: string;
  poids: number; // plus il est grand, plus le lot sort souvent (poids 3 : trois fois plus qu'un poids 1)
}

// Tire un lot selon les poids ; undefined si aucun lot n'a de poids.
export function ouvrirCoffre(hasard: Hasard, lots: Lot[]): string | undefined {
  let total = 0;
  for (const lot of lots) if (lot.poids > 0) total += lot.poids;
  if (total <= 0) return undefined;
  let reste = tirer(hasard) * total; // un nombre entre 0 et total
  let dernier: string | undefined;
  for (const lot of lots) {
    if (lot.poids <= 0) continue;
    if (reste < lot.poids) return lot.objet; // le tirage tombe dans la part de ce lot
    reste -= lot.poids;
    dernier = lot.objet;
  }
  return dernier; // seulement si un arrondi a fait déborder le tirage
}
