// Exercice 9 : le joueur envoie une intention, jamais un résultat. Le serveur (ou le cœur sur le web) décide.
import { geste, ameliorer, vendreTout } from "../../../../../commun/coeur/index.ts";
import type { Etat, Equilibrage } from "../../../../../commun/coeur/index.ts";

// Une union « à étiquette » : le champ type dit quelle forme a l'objet.
export type Intention =
  | { type: "geste"; objet: string }
  | { type: "ameliorer"; objet: string }
  | { type: "vendreTout" };

// Applique une intention déjà vérifiée ; dit si quelque chose a changé.
export function traiter(etat: Etat, eq: Equilibrage, intention: Intention): boolean {
  if (intention.type === "geste") return geste(etat, eq, intention.objet) > 0; // ici intention.objet existe
  if (intention.type === "ameliorer") return ameliorer(etat, eq, intention.objet);
  return vendreTout(etat, eq) > 0;
}

// Pas plus de max intentions par seconde : un programme qui clique 1000 fois par seconde est freiné.
export interface Limiteur {
  max: number;
  debut: number; // début de la seconde en cours
  compte: number; // intentions acceptées depuis ce début
}

export function creerLimiteur(max: number): Limiteur {
  return { max, debut: 0, compte: 0 };
}

// maintenant : en secondes, donné par celui qui appelle (le cœur ne lit pas l'heure).
export function autoriser(limiteur: Limiteur, maintenant: number): boolean {
  if (maintenant - limiteur.debut >= 1) {
    limiteur.debut = maintenant;
    limiteur.compte = 0;
  }
  if (limiteur.compte >= limiteur.max) return false;
  limiteur.compte += 1;
  return true;
}
