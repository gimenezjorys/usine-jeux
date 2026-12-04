// Les améliorations : arrosoir, panier, ruche, engrais doré (section jardin), et le hérisson (l'objet du cœur commun).
import { coutAmelioration, ameliorer, aAssez, retirer, plancher, puissance, estFini } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";
import type { Resultat } from "./jardin.ts";
import { reussi, refuse } from "./jardin.ts";

function estObjet(eq: EquilibrageZou, id: string): boolean {
  return eq.objets.some((o) => o.id === id);
}

export function niveauZou(partie: Partie, eq: EquilibrageZou, id: string): number {
  return (estObjet(eq, id) ? partie.etat.niveaux[id] : partie.ameliorations[id]) ?? 0;
}

// Le prix du niveau suivant, ou undefined (inconnue ou au maximum).
export function coutZou(partie: Partie, eq: EquilibrageZou, id: string): number | undefined {
  if (estObjet(eq, id)) return coutAmelioration(partie.etat, eq, id);
  const amelioration = eq.jardin.ameliorations.find((a) => a.id === id);
  if (amelioration === undefined) return undefined;
  const n = niveauZou(partie, eq, id);
  if (n >= amelioration.niveauMax) return undefined;
  const cout = plancher(amelioration.cout.base * puissance(amelioration.cout.facteur, n) + amelioration.cout.ajout * n);
  return estFini(cout) ? cout : undefined;
}

export function ameliorerZou(partie: Partie, eq: EquilibrageZou, id: string): Resultat {
  const inconnue = !estObjet(eq, id) && !eq.jardin.ameliorations.some((a) => a.id === id);
  if (inconnue) return refuse("inconnu");
  const cout = coutZou(partie, eq, id);
  if (cout === undefined) return refuse("niveauMax");
  if (!aAssez(partie.etat.stock, eq.monnaie, cout)) return refuse("pasAssezDePieces");
  if (estObjet(eq, id)) return ameliorer(partie.etat, eq, id) ? reussi() : refuse("jardinFerme");
  retirer(partie.etat.stock, eq.monnaie, cout);
  partie.ameliorations[id] = niveauZou(partie, eq, id) + 1;
  return reussi();
}
