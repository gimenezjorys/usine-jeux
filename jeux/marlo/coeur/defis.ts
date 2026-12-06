// Les 3 défis du jour de Marlo (le cœur commun les tire avec le numéro du jour) et le coffre doré. Cibles « parEaux »
// et récompenses × (eaux ouvertes)², calculées le jour du tirage. Le jour est celui de l'heure réelle (partie.jour).
import { tirerDefis, compterDefi, reclamerDefi as reclamerDefiCommun, coffreDore, ouvrirCoffreDore } from "../../../commun/coeur/index.ts";
import type { ModeleDefi } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo } from "./equilibrage.ts";
import type { Partie, Resultat } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";
import { emettre } from "./evenements.ts";

function carreEaux(partie: Partie): number {
  let n = 0;
  for (const _ of partie.eaux) n += 1;
  return n * n;
}

function modeles(partie: Partie, eq: EquilibrageMarlo): ModeleDefi[] {
  const k = carreEaux(partie);
  return eq.defis.modeles.map((m) => ({ id: m.id, cible: m.parEaux === true ? m.cible * k : m.cible, recompense: eq.defis.recompense * k }));
}

// Un nouveau jour : de nouveaux défis, les compteurs repartent de zéro.
export function preparerJour(partie: Partie, eq: EquilibrageMarlo): void {
  if (partie.defis.jour !== partie.jour) partie.defis = tirerDefis(modeles(partie, eq), partie.jour, eq.defis.nombre);
}

// Fait avancer un défi (s'il est tiré aujourd'hui) ; « defiFait » quand il vient d'être rempli.
export function compterDefiMarlo(partie: Partie, eq: EquilibrageMarlo, id: string, valeur: number, auMoins = false): void {
  preparerJour(partie, eq);
  if (compterDefi(partie.defis, partie.jour, id, valeur, auMoins)) emettre(partie.evenements, { type: "defiFait", defi: id });
}

export interface DefiMarlo {
  id: string;
  cible: number;
  avance: number;
  fait: boolean;
  paye: boolean;
  recompense: number;
}

export function defisDuJour(partie: Partie, eq: EquilibrageMarlo): DefiMarlo[] {
  preparerJour(partie, eq);
  return partie.defis.liste.map((d) => ({ id: d.id, cible: d.cible, avance: d.avance, fait: d.avance >= d.cible, paye: d.paye, recompense: d.recompense }));
}

export function reclamerDefi(partie: Partie, eq: EquilibrageMarlo, id: string): Resultat {
  preparerJour(partie, eq);
  const gain = reclamerDefiCommun(partie.defis, partie.jour, id);
  if (gain <= 0) return refuse(partie.defis.liste.some((d) => d.id === id && d.paye) ? "dejaFait" : "attente");
  partie.pieces += gain;
  return reussi(gain);
}

export function etatCoffreDore(partie: Partie, eq: EquilibrageMarlo): { pret: boolean; paye: boolean; pieces: number } {
  preparerJour(partie, eq);
  return { ...coffreDore(partie.defis, partie.jour), pieces: eq.defis.coffreDore * carreEaux(partie) };
}

// Les trois défis remplis : le coffre doré, une fois par jour.
export function reclamerCoffreDore(partie: Partie, eq: EquilibrageMarlo): Resultat {
  const etat = etatCoffreDore(partie, eq);
  if (!ouvrirCoffreDore(partie.defis, partie.jour)) return refuse(etat.paye ? "dejaFait" : "attente");
  partie.pieces += etat.pieces;
  return reussi(etat.pieces);
}
