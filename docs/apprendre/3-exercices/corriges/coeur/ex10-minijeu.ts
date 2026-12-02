// Exercice 10 : ouvrir et fermer une partie du mini-jeu, avec la sauvegarde et les gains d'absence.
import { creerEtat, migrer, charger, sauvegarder, calculerHorsLigne, encaisser } from "../../../../../commun/coeur/index.ts";
import type { Etat, Equilibrage, Gain, Sauvegarde, SauvegardeBrute } from "../../../../../commun/coeur/index.ts";

export interface Ouverture {
  etat: Etat;
  gainsAbsence: Gain[]; // à montrer au joueur : « Pendant ton absence : +120 bois »
}

// brute : ce qu'on a relu (ou undefined la première fois). maintenant : l'heure de l'affichage, en secondes.
export function ouvrir(brute: SauvegardeBrute | undefined, eq: Equilibrage, maintenant: number): Ouverture {
  const sauvegarde = migrer(brute);
  if (sauvegarde === undefined) return { etat: creerEtat(eq), gainsAbsence: [] };
  const etat = charger(sauvegarde, eq);
  const gainsAbsence = calculerHorsLigne(etat, eq, maintenant - sauvegarde.instant);
  encaisser(etat.stock, gainsAbsence);
  return { etat, gainsAbsence };
}

// Ce qu'on écrit en partant (l'affichage le transforme en texte ou l'envoie au DataStore).
export function fermer(etat: Etat, eq: Equilibrage, maintenant: number): Sauvegarde {
  return sauvegarder(etat, eq, maintenant);
}
