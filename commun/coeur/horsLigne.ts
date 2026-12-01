// Les gains pendant l'absence du joueur, plafonnés par l'équilibrage.
// L'affichage mesure l'absence (avec son horloge à lui) et décide quand encaisser : encaisser(etat.stock, gains).
import type { Equilibrage } from "./equilibrage.ts";
import type { Gain } from "./ressources.ts";
import { gainsParSeconde } from "./boucle.ts";
import type { Etat } from "./boucle.ts";
import { estFini, minimum } from "./nombres.ts";

// Ce qu'a rapporté l'absence : production par seconde × durée plafonnée × part.
export function calculerHorsLigne(etat: Etat, eq: Equilibrage, secondesAbsence: number): Gain[] {
  if (!estFini(secondesAbsence) || secondesAbsence <= 0) return [];
  const duree = minimum(secondesAbsence, eq.horsLigne.dureeMaxSecondes);
  const gains: Gain[] = [];
  for (const gain of gainsParSeconde(etat, eq)) {
    const n = gain.quantite * duree * eq.horsLigne.part;
    if (estFini(n) && n > 0) gains.push({ ressource: gain.ressource, quantite: n });
  }
  return gains;
}
