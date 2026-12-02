// Exercice 6 : une boutique qui se sert du stock du cœur partagé.
import { retirer, ajouter } from "../../../../../commun/coeur/index.ts";
import type { Stock } from "../../../../../commun/coeur/index.ts";

export interface ArticleBoutique {
  id: string;
  prix: number; // en monnaie
  donne: string; // la ressource reçue
  quantite: number;
}

// Achète si on peut payer : le prix part, l'article arrive. Sinon rien ne change. Dit si c'est fait.
export function acheter(stock: Stock, article: ArticleBoutique, monnaie: string): boolean {
  if (!retirer(stock, monnaie, article.prix)) return false;
  ajouter(stock, article.donne, article.quantite);
  return true;
}
