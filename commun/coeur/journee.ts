// Le jour et la nuit sur l'heure réelle : un cycle de `cycleSecondes` qui commence par le jour. La même nuit pour
// tout le monde au même moment. Le jeu peut passer un décalage (secondes ajoutées à l'heure) pour sa première
// partie (une nuit plus tôt). Rien n'est gardé : le moment se recalcule à chaque instant.
import { plancher } from "./nombres.ts";
import { heureValide } from "./meteo.ts";

export interface ReglageJournee {
  cycleSecondes: number; // 720 : 12 minutes
  jourSecondes: number; // 540 : 9 minutes de jour, puis la nuit
  annonceSecondes: number; // le bandeau prévient ce nombre de secondes avant le changement
}

export interface MomentJournee {
  nuit: boolean;
  reste: number; // secondes avant le changement (jour → nuit ou nuit → jour)
  annonce: boolean; // vrai dans les `annonceSecondes` d'avant le changement
}

// La place dans le cycle (entre 0 et cycleSecondes).
export function placeDansCycle(reglage: ReglageJournee, maintenant: number, decalage = 0): number {
  const heure = heureValide(maintenant + decalage);
  return heure - plancher(heure / reglage.cycleSecondes) * reglage.cycleSecondes;
}

export function momentA(reglage: ReglageJournee, maintenant: number, decalage = 0): MomentJournee {
  const place = placeDansCycle(reglage, maintenant, decalage);
  const nuit = place >= reglage.jourSecondes;
  const reste = nuit ? reglage.cycleSecondes - place : reglage.jourSecondes - place;
  return { nuit, reste, annonce: reste <= reglage.annonceSecondes };
}

// Le décalage qui fait tomber la prochaine nuit dans `dans` secondes à partir de `maintenant` (première partie).
export function decalagePourNuit(reglage: ReglageJournee, maintenant: number, dans: number): number {
  const place = placeDansCycle(reglage, maintenant);
  return reglage.jourSecondes - dans - place;
}
