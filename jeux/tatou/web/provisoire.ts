// Provisoire, en attendant `fondDuMonde` du cœur (mission T1 de Paulin) : la dernière dalle n'a pas de prix,
// c'est le fond du monde. Quand le cœur l'exporte, la scène lit son état et ce fichier disparaît.
export function fondDuMonde(prixDalle: number | undefined): boolean {
  return prixDalle === undefined;
}
