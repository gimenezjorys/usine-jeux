// Les mutations : tirées quand une plante mûrit (une fois par récolte). Une couleur au plus (la meilleure),
// et en plus « géante » ; les multiplicateurs se multiplient au prix (prixRecolte).
import { tirer } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou, MutationZou } from "./equilibrage.ts";
import { valeurEffet } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";

// L'id de la mutation dont la chance vient de l'engrais doré.
const DOREE = "doree";

function mutation(eq: EquilibrageZou, id: string): MutationZou | undefined {
  return eq.jardin.mutations.find((m) => m.id === id);
}

// La chance d'une mutation sous ce temps ("" : aucun, comme hors ligne).
export function chanceMutation(partie: Partie, eq: EquilibrageZou, m: MutationZou, temps: string): number {
  let chance = m.chance;
  if (temps !== "" && m.meteo === temps) chance += m.chanceMeteo;
  if (m.id === DOREE) chance += valeurEffet(eq, partie.ameliorations, "chanceDoree");
  return chance;
}

// Ajoute une couleur en gardant la meilleure (le plus grand multiplicateur) ; les autres mutations restent.
export function ajouterCouleur(eq: EquilibrageZou, mutations: string[], id: string): string[] {
  const nouvelle = mutation(eq, id);
  if (nouvelle === undefined || mutations.includes(id)) return mutations;
  if (!nouvelle.couleur) return [...mutations, id];
  for (const autre of mutations) {
    const m = mutation(eq, autre);
    if (m !== undefined && m.couleur && m.multiplicateur >= nouvelle.multiplicateur) return mutations;
  }
  return [...mutations.filter((autre) => mutation(eq, autre)?.couleur !== true), id];
}

// Le tirage d'une plante qui mûrit : chaque mutation tente sa chance, une seule couleur reste.
export function tirerMutations(partie: Partie, eq: EquilibrageZou, temps: string): string[] {
  let mutations: string[] = [];
  for (const m of eq.jardin.mutations) {
    const chance = chanceMutation(partie, eq, m, temps);
    if (chance > 0 && tirer(partie.hasard) < chance) mutations = ajouterCouleur(eq, mutations, m.id);
  }
  return mutations;
}

// Le multiplicateur de prix de ces mutations.
export function multiplicateurMutations(eq: EquilibrageZou, mutations: string[]): number {
  let total = 1;
  for (const id of mutations) total *= mutation(eq, id)?.multiplicateur ?? 1;
  return total;
}
