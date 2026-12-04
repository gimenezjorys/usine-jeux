// Revenir chaque jour : le coffre du jour (avec la série) et le tirage du jour (le même pour tout le monde).
// Le jour est un paramètre (par exemple le nombre de jours depuis 1970, calculé par l'affichage) : le cœur ne lit
// pas la date. Rien ne connaît un jeu : les chiffres arrivent dans le réglage, le multiplicateur vient du jeu.
import { creerHasard, tirer, entre } from "./hasard.ts";
import { plancher, minimum, estFini } from "./nombres.ts";

// Ce que la partie garde du coffre (sauvegardé). dernierJour : -1 tant que le coffre n'a jamais été ouvert.
export interface EtatCoffre {
  dernierJour: number;
  serie: number;
}

// Le réglage du coffre, lu dans equilibrage.json par le jeu.
export interface ReglageCoffre {
  base: number; // pièces du coffre au premier jour de série
  bonusSerieParJour: number; // 0.1 : +10 % par jour de série
  serieMax: number; // la série ne dépasse pas ce nombre de jours
}

export function creerCoffre(): EtatCoffre {
  return { dernierJour: -1, serie: 0 };
}

// Ouvre le coffre du jour (une fois par jour) : la série monte si le coffre a été ouvert hier, sinon repart à 1.
// Renvoie les pièces : base × multiplicateur × (1 + bonus × (série − 1)), arrondi vers le bas ; 0 si déjà ouvert.
export function coffreDuJour(etat: EtatCoffre, jour: number, reglage: ReglageCoffre, multiplicateur = 1): number {
  if (!estFini(jour) || jour <= etat.dernierJour) return 0;
  etat.serie = jour === etat.dernierJour + 1 ? minimum(etat.serie + 1, reglage.serieMax) : 1;
  etat.dernierJour = jour;
  return plancher(reglage.base * multiplicateur * (1 + reglage.bonusSerieParJour * (etat.serie - 1)));
}

// Un élément de la liste tiré avec le jour pour graine : le même toute la journée, pour tout le monde.
// sel (0, 1, 2…) donne un autre tirage le même jour ; avec 0, c'est le tirage du filon de Tatou.
export function tirageDuJour<T>(liste: T[], jour: number, sel = 0): T | undefined {
  let n = 0;
  for (const _ of liste) n += 1;
  if (n === 0 || !estFini(jour)) return undefined;
  const hasard = creerHasard(jour);
  for (let i = 0; i < sel; i++) tirer(hasard);
  return liste[entre(hasard, 0, n - 1)];
}
