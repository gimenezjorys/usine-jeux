// PROVISOIRE : la boucle « collecter, améliorer » en attendant celle du cœur (mission U1 de Paulin).
// Quand U1 est dans main : la scène appelle les noms de commun/coeur/index.ts et ce dossier disparaît.

export interface EquilibrageExemple {
  gainParGeste: number;
  bonusGesteParNiveau: number;
  gainParSecondeParNiveau: number;
  coutBase: number;
  facteurCout: number;
  bonusPubSecondes: number;
  bonusPubMinimum: number;
  momentFortTousLes: number;
}

export interface EtatExemple {
  pieces: number;
  niveau: number;
}

export function creerEtat(): EtatExemple {
  return { pieces: 0, niveau: 0 };
}

export function gainParGeste(etat: EtatExemple, eq: EquilibrageExemple): number {
  return eq.gainParGeste + eq.bonusGesteParNiveau * etat.niveau;
}

export function gainParSeconde(etat: EtatExemple, eq: EquilibrageExemple): number {
  return eq.gainParSecondeParNiveau * etat.niveau;
}

export function collecter(etat: EtatExemple, eq: EquilibrageExemple): number {
  const gain = gainParGeste(etat, eq);
  etat.pieces += gain;
  return gain;
}

export function produire(etat: EtatExemple, eq: EquilibrageExemple, secondes: number): void {
  etat.pieces += gainParSeconde(etat, eq) * secondes;
}

export function coutAmelioration(etat: EtatExemple, eq: EquilibrageExemple): number {
  return Math.ceil(eq.coutBase * eq.facteurCout ** etat.niveau);
}

export function ameliorer(etat: EtatExemple, eq: EquilibrageExemple): boolean {
  const cout = coutAmelioration(etat, eq);
  if (etat.pieces < cout) return false;
  etat.pieces -= cout;
  etat.niveau += 1;
  return true;
}

export function bonusPub(etat: EtatExemple, eq: EquilibrageExemple): number {
  return Math.max(eq.bonusPubMinimum, gainParSeconde(etat, eq) * eq.bonusPubSecondes);
}

export function ajouter(etat: EtatExemple, pieces: number): void {
  etat.pieces += pieces;
}

// Version 1 : rien à migrer encore. Une sauvegarde illisible repart de zéro.
export function migrer(): EtatExemple {
  return creerEtat();
}
