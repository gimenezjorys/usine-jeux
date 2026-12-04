// Les croisements : toutes les 10 secondes, Zou butine. Chaque paire de plantes mûres côte à côte (gauche-droite
// ou haut-bas, dans le même jardin) qui forme une recette tente sa chance (la ruche) : une graine hybride en poche.
import { ajouter, tirer, plancher } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou, HybrideZou } from "./equilibrage.ts";
import { valeurEffet } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";
import { etatDe } from "./jardin.ts";
import type { EvenementsZou } from "./evenements.ts";
import { ajouterHybride, ajouterDefis } from "./evenements.ts";
import { compterDefiZou } from "./revenir.ts";

// L'hybride que donnent ces deux plantes (dans un sens ou dans l'autre), s'il y en a un.
export function hybrideDe(eq: EquilibrageZou, a: string, b: string): HybrideZou | undefined {
  return eq.jardin.hybrides.find((h) => (h.recette[0] === a && h.recette[1] === b) || (h.recette[0] === b && h.recette[1] === a));
}

export function estHybride(eq: EquilibrageZou, id: string): boolean {
  return eq.jardin.hybrides.some((h) => h.id === id);
}

// Les voisines de droite et du dessous d'une parcelle, dans son jardin (chaque paire n'est vue qu'une fois).
export function voisines(eq: EquilibrageZou, index: number): number[] {
  const parJardin = eq.jardin.parcellesParJardin;
  const colonnes = eq.jardin.colonnes;
  const local = index - plancher(index / parJardin) * parJardin;
  const colonne = local - plancher(local / colonnes) * colonnes;
  const liste: number[] = [];
  if (colonne + 1 < colonnes) liste.push(index + 1);
  if (local + colonnes < parJardin) liste.push(index + colonnes);
  return liste;
}

export function chanceCroisement(partie: Partie, eq: EquilibrageZou): number {
  return valeurEffet(eq, partie.ameliorations, "chanceCroisement");
}

// Un butinage : chaque paire mûre qui forme une recette tente sa chance.
export function butiner(partie: Partie, eq: EquilibrageZou, ev: EvenementsZou): void {
  const chance = chanceCroisement(partie, eq);
  partie.parcelles.forEach((a, i) => {
    if (etatDe(eq, a) !== "mure") return;
    for (const j of voisines(eq, i)) {
      const b = partie.parcelles[j];
      if (b === undefined || etatDe(eq, b) !== "mure") continue;
      const h = hybrideDe(eq, a.plante, b.plante);
      if (h === undefined || tirer(partie.hasard) >= chance) continue;
      ajouter(partie.poche, h.id, 1);
      const nouvelle = !partie.recettes.includes(h.id);
      if (nouvelle) partie.recettes.push(h.id);
      ajouterHybride(ev, { hybride: h.id, parcelles: [i, j], nouvelle });
      ajouterDefis(ev, compterDefiZou(partie, "croisement", 1));
    }
  });
}

// Le compte à rebours du butinage.
export function avancerCroisements(partie: Partie, eq: EquilibrageZou, pas: number, ev: EvenementsZou): void {
  partie.butinage -= pas;
  if (partie.butinage > 0) return;
  partie.butinage += eq.jardin.croisements.intervalleSecondes;
  if (partie.butinage <= 0) partie.butinage = eq.jardin.croisements.intervalleSecondes;
  butiner(partie, eq, ev);
}

// Une récolte d'hybride rend sa graine une fois sur deux ; vrai si c'est le cas.
export function rendreGraine(partie: Partie, eq: EquilibrageZou, id: string): boolean {
  if (!estHybride(eq, id) || tirer(partie.hasard) >= eq.jardin.croisements.chanceGraineRendue) return false;
  ajouter(partie.poche, id, 1);
  return true;
}
