// La forme de jeux/<nom>/equilibrage.json : tous les chiffres d'un jeu, et rien d'autre.
// L'affichage lit le JSON et passe l'objet au cœur (le cœur ne lit pas de fichier).
import type { Gain } from "./ressources.ts";

// Ce que coûte le niveau suivant : plancher(base × facteur^niveau + ajout × niveau).
export interface FormuleCout {
  base: number;
  facteur: number; // 1.15 : chaque niveau coûte 15 % de plus
  ajout: number; // en plus, par niveau (0 pour une formule seulement exponentielle)
}

// Une ressource qu'on récolte puis qu'on vend.
export interface RessourceEquilibrage {
  id: string;
  prixVente: number; // en monnaie, pour une unité
}

// Un objet qu'on améliore : il produit une ressource, seul (par seconde) ou à chaque geste.
export interface ObjetEquilibrage {
  id: string;
  zone: string; // il ne marche que si sa zone est débloquée
  ressource: string; // ce qu'il produit (une ressource ou la monnaie)
  gainParSeconde: number; // par niveau
  gainParGeste: number; // par niveau
  cout: FormuleCout;
  niveauDepart: number;
  niveauMax: number;
}

// Une zone, débloquée dans l'ordre de la liste. La première est ouverte dès le début.
export interface ZoneEquilibrage {
  id: string;
  cout: number; // en monnaie
}

export interface Equilibrage {
  monnaie: string; // l'id de la monnaie dans le stock, par exemple "pieces"
  depart: Gain[]; // ce qu'on a en commençant une partie
  ressources: RessourceEquilibrage[];
  objets: ObjetEquilibrage[];
  zones: ZoneEquilibrage[];
  horsLigne: {
    dureeMaxSecondes: number; // l'absence n'en rapporte pas plus
    part: number; // 0.5 : la moitié de ce qu'on aurait gagné en jouant
  };
}
