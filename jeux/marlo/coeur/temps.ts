// Le temps qu'il fait et le moment de la journée pour une partie : le cœur commun (P1) sur l'heure réelle,
// avec le scenario de la première partie (une pluie vers la minute 3, une nuit vers la minute 6).
import { meteoA, prochaineMeteo, momentA } from "../../../commun/coeur/index.ts";
import type { MeteoInstant, AnnonceMeteo, MomentJournee, ScriptMeteo } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";
import { emettre } from "./evenements.ts";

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

// Ce que le décor montre maintenant : le temps (pluie magique comprise), combien il dure encore, la nuit.
export function meteoActuelle(partie: Partie, eq: EquilibrageMarlo): { temps: string; reste: number; nuit: boolean; magique: boolean } {
  const m = meteoMarlo(partie, eq);
  return { temps: m.temps, reste: m.reste, nuit: momentMarlo(partie, eq).nuit, magique: partie.pluieMagique > 0 };
}

// Le bandeau du moment (10 s avant) : un temps qui arrive, ou la nuit (le jour) qui tombe. undefined : rien à dire.
export interface Annonce {
  genre: "meteo" | "nuit" | "jour";
  temps: string; // pour « meteo »
  dans: number; // secondes
}

export function prochaineAnnonce(partie: Partie, eq: EquilibrageMarlo): Annonce | undefined {
  const meteo = prochaineMeteoMarlo(partie, eq);
  if (meteo.annonce && meteoMarlo(partie, eq).temps === "") return { genre: "meteo", temps: meteo.temps, dans: meteo.dans };
  const moment = momentMarlo(partie, eq);
  if (moment.annonce) return { genre: moment.nuit ? "jour" : "nuit", temps: "", dans: moment.reste };
  return undefined;
}

// Note le temps et la nuit vus ; avec emettre, range « meteo » et « nuit » quand ils changent.
export function suivreTemps(partie: Partie, eq: EquilibrageMarlo, emettreChangements: boolean): void {
  const temps = meteoMarlo(partie, eq).temps;
  const nuit = momentMarlo(partie, eq).nuit;
  if (emettreChangements && temps !== partie.vu.temps) emettre(partie.evenements, { type: "meteo", temps });
  if (emettreChangements && nuit !== partie.vu.nuit) emettre(partie.evenements, { type: "nuit", nuit });
  partie.vu = { temps, nuit };
}
