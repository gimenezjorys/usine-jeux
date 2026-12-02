// Les améliorations de Tatou (griffes, sac, lampe, dynamite) ; le robot passe par le cœur commun.
import { coutAmelioration, ameliorer, niveau, retirer, plancher, puissance, estFini } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou, AmeliorationTatou } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";

function trouverAmelioration(eq: EquilibrageTatou, id: string): AmeliorationTatou | undefined {
  return eq.creusage.ameliorations.find((a) => a.id === id);
}

// Le niveau d'une amélioration de Tatou ou d'un objet du cœur commun (le robot).
export function niveauDe(partie: Partie, eq: EquilibrageTatou, id: string): number {
  if (trouverAmelioration(eq, id) !== undefined) return partie.ameliorations[id] ?? 0;
  return niveau(partie.etat, id);
}

// Le niveau maximum d'une amélioration de Tatou ou d'un objet du cœur commun (0 si l'id n'existe pas).
export function niveauMax(eq: EquilibrageTatou, id: string): number {
  const amelioration = trouverAmelioration(eq, id);
  if (amelioration !== undefined) return amelioration.niveauMax;
  return eq.objets.find((objet) => objet.id === id)?.niveauMax ?? 0;
}

// Le prix du niveau suivant (FormuleCout du cœur commun), ou undefined au maximum ou si l'id n'existe pas.
export function coutTatou(partie: Partie, eq: EquilibrageTatou, id: string): number | undefined {
  const amelioration = trouverAmelioration(eq, id);
  if (amelioration === undefined) return coutAmelioration(partie.etat, eq, id);
  const n = niveauDe(partie, eq, id);
  if (n >= amelioration.niveauMax) return undefined;
  const formule = amelioration.cout;
  const cout = plancher(formule.base * puissance(formule.facteur, n) + formule.ajout * n);
  return estFini(cout) ? cout : undefined;
}

// Achète le niveau suivant ; dit si c'est fait. Une charge de dynamite de plus est donnée remplie.
export function ameliorerTatou(partie: Partie, eq: EquilibrageTatou, id: string): boolean {
  const amelioration = trouverAmelioration(eq, id);
  if (amelioration === undefined) return ameliorer(partie.etat, eq, id);
  const cout = coutTatou(partie, eq, id);
  if (cout === undefined || !retirer(partie.etat.stock, eq.monnaie, cout)) return false;
  partie.ameliorations[id] = niveauDe(partie, eq, id) + 1;
  if (amelioration.effet === "charges") partie.charges += amelioration.parNiveau;
  return true;
}
