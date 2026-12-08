// Revenir : le coffre du jour, le fruit du jour, le carnet des Grignotes (et des fruits d'or), les 3 défis du jour et
// le coffre doré. Le jour est celui de l'heure réelle donnée par l'affichage (partie.jour).
import {
  coffreDuJour, tirageDuJour, noterDansAlbum, etoilesDe, tirerDefis, compterDefi, reclamerDefi as reclamerDefiCommun,
  coffreDore, ouvrirCoffreDore, minimum,
} from "../../../commun/coeur/index.ts";
import type { ModeleDefi } from "../../../commun/coeur/index.ts";
import type { EquilibrageBrosso } from "./equilibrage.ts";
import { taille } from "./equilibrage.ts";
import type { Partie, Resultat } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";
import { emettre } from "./evenements.ts";

function carreChamps(partie: Partie): number {
  const n = taille(partie.champs);
  return n * n;
}

// --- Le coffre et le fruit du jour ---

export function coffreDisponible(partie: Partie): boolean {
  return partie.jour > partie.coffre.dernierJour;
}

export function ouvrirCoffre(partie: Partie, eq: EquilibrageBrosso): Resultat {
  const gain = coffreDuJour(partie.coffre, partie.jour, eq.quotidien.coffre, carreChamps(partie));
  if (gain <= 0) return refuse("dejaFait");
  partie.pieces += gain;
  partie.lucioles += eq.quotidien.luciolesParChamp * taille(partie.champs);
  partie.gainCoffre = gain;
  return reussi(gain);
}

export function fruitDuJour(partie: Partie, eq: EquilibrageBrosso): string {
  return tirageDuJour(eq.zones.map((z) => z.fruit), partie.jour, 2) ?? "";
}

export function estFruitDuJour(partie: Partie, eq: EquilibrageBrosso, fruit: string): boolean {
  return fruitDuJour(partie, eq) === fruit;
}

// --- Le carnet ---

export function bonusCarnet(partie: Partie, eq: EquilibrageBrosso, sorte: string): number {
  return minimum(3, etoilesDe(partie.carnet, sorte, eq.carnet.paliers)) * eq.carnet.bonusParEtoile;
}

export function noterChassee(partie: Partie, eq: EquilibrageBrosso, sorte: string): void {
  const avant = etoilesDe(partie.carnet, sorte, eq.carnet.paliers);
  const n = noterDansAlbum(partie.carnet, sorte);
  if (n.decouverte) emettre(partie.evenements, { type: "nouvelleGrignote", sorte });
  const apres = etoilesDe(partie.carnet, sorte, eq.carnet.paliers);
  if (apres > avant) emettre(partie.evenements, { type: "pastille", sorte, etoiles: apres });
}

export function noterFruitOr(partie: Partie, fruit: string): void {
  const n = noterDansAlbum(partie.carnet, fruit, "or");
  emettre(partie.evenements, { type: "fruitOr", fruit, nouveau: n.marque });
}

export interface PageCarnet {
  sorte: string;
  vue: boolean; // déjà chassée (sinon silhouette)
  chassees: number;
  etoiles: number; // pastilles (10, 100, 1 000)
  bonus: number; // + part de lucioles
}

export function carnetDe(partie: Partie, eq: EquilibrageBrosso): { grignotes: PageCarnet[]; fruitsOr: string[] } {
  const grignotes = eq.vague.sortes.map((s) => {
    const n = partie.carnet.trouves[s.id] ?? 0;
    return { sorte: s.id, vue: n > 0, chassees: n, etoiles: etoilesDe(partie.carnet, s.id, eq.carnet.paliers), bonus: bonusCarnet(partie, eq, s.id) };
  });
  const fruitsOr = eq.zones.map((z) => z.fruit).filter((f) => (partie.carnet.marques[f] ?? []).includes("or"));
  return { grignotes, fruitsOr };
}

// --- Les défis du jour ---

function modeles(partie: Partie, eq: EquilibrageBrosso): ModeleDefi[] {
  const k = carreChamps(partie);
  return eq.defis.modeles.map((m) => ({ id: m.id, cible: m.parChamps === true ? m.cible * k : m.cible, recompense: eq.defis.recompense * k }));
}

export function preparerJour(partie: Partie, eq: EquilibrageBrosso): void {
  if (partie.defis.jour !== partie.jour) partie.defis = tirerDefis(modeles(partie, eq), partie.jour, eq.defis.nombre);
}

export function compterDefiBrosso(partie: Partie, eq: EquilibrageBrosso, id: string, valeur: number, auMoins = false): void {
  preparerJour(partie, eq);
  if (compterDefi(partie.defis, partie.jour, id, valeur, auMoins)) emettre(partie.evenements, { type: "defiFait", defi: id });
}

export interface DefiBrosso {
  id: string;
  cible: number;
  avance: number;
  fait: boolean;
  paye: boolean;
  recompense: number;
}

export function defisDuJour(partie: Partie, eq: EquilibrageBrosso): DefiBrosso[] {
  preparerJour(partie, eq);
  return partie.defis.liste.map((d) => ({ id: d.id, cible: d.cible, avance: d.avance, fait: d.avance >= d.cible, paye: d.paye, recompense: d.recompense }));
}

export function reclamerDefi(partie: Partie, eq: EquilibrageBrosso, id: string): Resultat {
  preparerJour(partie, eq);
  const gain = reclamerDefiCommun(partie.defis, partie.jour, id);
  if (gain <= 0) return refuse(partie.defis.liste.some((d) => d.id === id && d.paye) ? "dejaFait" : "attente");
  partie.pieces += gain;
  return reussi(gain);
}

export function etatCoffreDore(partie: Partie, eq: EquilibrageBrosso): { pret: boolean; paye: boolean; pieces: number; lucioles: number } {
  preparerJour(partie, eq);
  return { ...coffreDore(partie.defis, partie.jour), pieces: eq.defis.coffreDore * carreChamps(partie), lucioles: eq.defis.luciolesCoffreDore };
}

export function reclamerCoffreDore(partie: Partie, eq: EquilibrageBrosso): Resultat {
  const etat = etatCoffreDore(partie, eq);
  if (!ouvrirCoffreDore(partie.defis, partie.jour)) return refuse(etat.paye ? "dejaFait" : "attente");
  partie.pieces += etat.pieces;
  partie.lucioles += etat.lucioles;
  return reussi(etat.pieces);
}
