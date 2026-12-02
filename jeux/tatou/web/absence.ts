// Onglet de nouveau visible : le robot a travaillé pendant l'absence, comme au chargement de la page
// (même calcul que chargerPartie : durée plafonnée et part de l'équilibrage). Renvoie les pièces gagnées.
import { calculerHorsLigne, encaisser } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";

export function gagnerPendantAbsence(p: Partie, eq: EquilibrageTatou, secondes: number): number {
  const gains = calculerHorsLigne(p.etat, eq, secondes);
  encaisser(p.etat.stock, gains);
  let pieces = 0;
  for (const gain of gains) if (gain.ressource === eq.monnaie) pieces += gain.quantite;
  return pieces;
}
