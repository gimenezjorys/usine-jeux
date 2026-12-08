// Le moment de la journée en temps de jeu (N1) : jour, crépuscule, puis la nuit, sans heure réelle (aucune nuit jeu
// fermé). Écrit pour ne rien savoir de Brosso (DEMANDE à Paulin : le monter dans commun/coeur pour le jeu n°5).
import { maximum } from "../../../commun/coeur/index.ts";

export interface ReglageJourDeJeu {
  jourSecondes: number; // le jour dure ce temps de jeu
  crepusculeSecondes: number; // puis le crépuscule
  annonceSecondes: number; // le bandeau prévient avant la fin du jour
}

export interface MomentDeJeu {
  phase: "jour" | "crepuscule" | "nuit";
  reste: number; // secondes avant la phase suivante (0 la nuit : elle finit quand la vague est passée)
  annonce: boolean;
}

// tempsDansJour : secondes de jeu depuis le dernier lever du jour.
export function momentDeJeu(reglage: ReglageJourDeJeu, tempsDansJour: number): MomentDeJeu {
  const t = maximum(0, tempsDansJour);
  if (t < reglage.jourSecondes) {
    const reste = reglage.jourSecondes - t;
    return { phase: "jour", reste, annonce: reste <= reglage.annonceSecondes };
  }
  const fin = reglage.jourSecondes + reglage.crepusculeSecondes;
  if (t < fin) return { phase: "crepuscule", reste: fin - t, annonce: true };
  return { phase: "nuit", reste: 0, annonce: false };
}
