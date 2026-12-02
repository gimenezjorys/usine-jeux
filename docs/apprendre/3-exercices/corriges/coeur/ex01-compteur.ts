// Exercice 1 : un compteur de clics. Le cœur compte, l'affichage montre.

export interface Compteur {
  clics: number;
  record: number; // le plus grand nombre de clics jamais atteint
}

export function creerCompteur(): Compteur {
  return { clics: 0, record: 0 };
}

// Un clic : ajoute 1, met le record à jour, renvoie le nouveau total (l'affichage s'en sert).
export function cliquer(compteur: Compteur): number {
  compteur.clics += 1;
  if (compteur.clics > compteur.record) compteur.record = compteur.clics;
  return compteur.clics;
}

// Repart de zéro mais garde le record.
export function remettreAZero(compteur: Compteur): void {
  compteur.clics = 0;
}
