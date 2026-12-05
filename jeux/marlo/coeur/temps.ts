// Le temps qu'il fait et le moment de la journée pour une partie : le cœur commun (P1) sur l'heure réelle,
// avec le scenario de la première partie (une pluie vers la minute 3, une nuit vers la minute 6).
import { meteoA, prochaineMeteo, momentA } from "../../../commun/coeur/index.ts";
import type { MeteoInstant, AnnonceMeteo, MomentJournee, ScriptMeteo } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";

function scenario(partie: Partie, eq: EquilibrageMarlo): ScriptMeteo | undefined {
  return partie.premiere.active ? { tempsJeu: partie.tempsJeu, premieres: eq.premiereMeteo } : undefined;
}

export function meteoMarlo(partie: Partie, eq: EquilibrageMarlo): MeteoInstant {
  if (partie.pluieMagique > 0) return { temps: "pluie", reste: partie.pluieMagique };
  return meteoA(eq.meteo, partie.heure, scenario(partie, eq));
}

export function prochaineMeteoMarlo(partie: Partie, eq: EquilibrageMarlo): AnnonceMeteo {
  return prochaineMeteo(eq.meteo, partie.heure, scenario(partie, eq));
}

export function momentMarlo(partie: Partie, eq: EquilibrageMarlo): MomentJournee {
  return momentA(eq.journee, partie.heure, partie.premiere.active ? partie.premiere.decalageNuit : 0);
}

// La première partie s'arrête après sa première nuit (et la fin de son scenario météo) : ensuite, l'heure réelle.
export function finirPremiere(partie: Partie, eq: EquilibrageMarlo): void {
  if (!partie.premiere.active) return;
  const finNuit = eq.premiereNuitSecondes + eq.journee.cycleSecondes - eq.journee.jourSecondes;
  if (partie.tempsJeu >= finNuit) partie.premiere.active = false;
}
