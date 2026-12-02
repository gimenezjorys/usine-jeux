// Exercice 7 : un prix qui monte, lu dans l'équilibrage (aucun chiffre dans le code).
import { plancher, puissance } from "../../../../../commun/coeur/index.ts";
import type { FormuleCout } from "../../../../../commun/coeur/index.ts";

// Le prix pour passer du niveau n au niveau n + 1 : plancher(base × facteur^n + ajout × n).
export function prixNiveau(formule: FormuleCout, niveau: number): number {
  return plancher(formule.base * puissance(formule.facteur, niveau) + formule.ajout * niveau);
}

// Combien de niveaux on peut acheter d'un coup avec ce budget (bouton « acheter le maximum »).
export function niveauxAchetables(formule: FormuleCout, niveau: number, budget: number, niveauMax: number): number {
  let n = niveau;
  let reste = budget;
  while (n < niveauMax) {
    const prix = prixNiveau(formule, n);
    if (prix > reste) break;
    reste -= prix;
    n += 1;
  }
  return n - niveau;
}
