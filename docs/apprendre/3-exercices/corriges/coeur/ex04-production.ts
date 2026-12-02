// Exercice 4 : le temps est un paramètre. Le cœur ne lit jamais l'heure : l'affichage lui donne dt.
import { avancer } from "../../../../../commun/coeur/index.ts";
import type { Horloge } from "../../../../../commun/coeur/index.ts";

export interface Scierie {
  bois: number;
  parSeconde: number;
}

// Fait passer secondesReelles (le dt de l'affichage) et ajoute le bois produit ; renvoie ce qui a été produit.
// avancer() gère la pause et la vitesse : en pause, rien n'est produit.
export function tourner(scierie: Scierie, horloge: Horloge, secondesReelles: number): number {
  const secondes = avancer(horloge, secondesReelles);
  const produit = scierie.parSeconde * secondes;
  scierie.bois += produit;
  return produit;
}
