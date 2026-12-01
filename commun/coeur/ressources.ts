// Un stock de ressources : combien on a de chaque chose (bois, pièces...).
// Un objet simple { bois: 12, pieces: 40 } : il se sauvegarde tel quel.
import { estFini } from "./nombres.ts";

export interface Stock {
  [id: string]: number;
}

// Une quantité d'une ressource, gagnée ou à gagner.
export interface Gain {
  ressource: string;
  quantite: number;
}

export function creerStock(): Stock {
  return {};
}

export function quantite(stock: Stock, id: string): number {
  return stock[id] ?? 0;
}

// Ajoute n (seulement un nombre fini et positif ; le reste est ignoré).
export function ajouter(stock: Stock, id: string, n: number): void {
  if (!estFini(n) || n <= 0) return;
  stock[id] = quantite(stock, id) + n;
}

export function aAssez(stock: Stock, id: string, n: number): boolean {
  return estFini(n) && n >= 0 && quantite(stock, id) >= n;
}

// Retire n si on l'a, et dit si c'est fait. Sinon le stock ne bouge pas.
export function retirer(stock: Stock, id: string, n: number): boolean {
  if (!aAssez(stock, id, n)) return false;
  stock[id] = quantite(stock, id) - n;
  return true;
}

// Ajoute toute une liste de gains (par exemple les gains hors ligne).
export function encaisser(stock: Stock, gains: Gain[]): void {
  for (const gain of gains) ajouter(stock, gain.ressource, gain.quantite);
}
