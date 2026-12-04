// Provisoire (DEMANDE à Paulin dans journal/demandes.md) : le moment d'une pub de pause après une vente, comme
// momentPubPause et notePubVue de Tatou. À remplacer par les noms du cœur de Zou quand ils existent.
import type { EquilibrageZou, Partie } from "../coeur/index.ts";

// Après une vente : au plus toutes les 5 minutes, jamais dans les 3 premières (fiche, « Les pubs sur les portails »).
export function momentPubPause(partie: Partie, eq: EquilibrageZou): boolean {
  const reglage = eq.jardin.pubs.pause;
  return partie.tempsJeu >= reglage.debutSecondes && partie.attentes.pause >= reglage.intervalleSecondes;
}

// Une pub de pause vient d'être montrée : l'attente repart de zéro.
export function notePubVue(partie: Partie): void {
  partie.attentes.pause = 0;
}
