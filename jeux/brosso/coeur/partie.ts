// L'état complet d'une partie de Brosso, le temps qui passe (en jeu et hors ligne) et la sauvegarde version 2 (v2 : le classement).
// Une nuit en cours n'est pas sauvegardée : au retour, c'est le crépuscule et la même nuit recommence.
import {
  creerHasard, creerCoffre, creerDefis, creerAttentesPubs, creerAlbum, creerRenaissance, lireRenaissance, creerClassement, lireClassement, copierClassement,
  avancerClassement, suivrePieces, oublierPieces,
  plancher, minimum, maximum, estFini,
} from "../../../commun/coeur/index.ts";
import type { Hasard, EtatCoffre, EtatDefis, AttentesPubs, Album, EtatRenaissance, EtatClassement, AnnonceClassement } from "../../../commun/coeur/index.ts";
import type { EquilibrageBrosso } from "./equilibrage.ts";
import type { Evenement } from "./evenements.ts";
import { faireTournerLaFerme, gainParSeconde, nouveauChamp } from "./ferme.ts";
import { suivreCycle } from "./nuit.ts";
import type { NuitEnCours, Bilan } from "./nuit.ts";
import { preparerJour } from "./vie.ts";

export const VERSION_BROSSO = 2;

export type Raison =
  | "pieces" | "lucioles" | "panierPlein" | "panierVide" | "rien" | "max" | "champFerme" | "dejaOuvert" | "ordre"
  | "pleine" | "place" | "pasLeJour" | "pasLaNuit" | "attente" | "dejaFait" | "inconnu" | "auPlus" | "trop";

export interface Resultat {
  ok: boolean;
  raison?: Raison;
  gain: number;
}

export function reussi(gain = 0): Resultat {
  return { ok: true, gain };
}

export function refuse(raison: Raison): Resultat {
  return { ok: false, raison, gain: 0 };
}

export interface Plant {
  progres: number; // secondes vers le prochain fruit
  murs: number; // fruits mûrs sur le plant (3 au plus)
  ors: number; // parmi eux, les fruits d'or
}

export interface Champ {
  id: string;
  plants: Plant[];
}

export interface LigneDePanier {
  fruit: string;
  n: number;
  ors: number;
}

export interface LanternePosee {
  place: number; // l'emplacement du chemin (index dans eq.nuit.emplacements)
  sorte: string;
  niveau: number;
  eteinte: number; // secondes où elle reste éteinte (Souffleur) ; non utile à sauver mais simple
  eclair: number; // secondes avant le prochain éclair (Champignon)
}

export type Phase = "jour" | "crepuscule" | "nuit" | "aube";

export interface Partie {
  pieces: number;
  lucioles: number;
  panier: LigneDePanier[];
  champs: Champ[]; // ouverts, dans l'ordre
  champ: string; // le champ regardé
  niveaux: Record<string, number>;
  lanternes: LanternePosee[];
  numeroNuit: number; // la prochaine nuit (ou celle en cours)
  tempsDansJour: number; // secondes de jeu depuis le lever du jour
  carnet: Album; // Grignotes chassées (et fruits d'or, marque « or »)
  coffre: EtatCoffre;
  defis: EtatDefis;
  attentes: AttentesPubs;
  pousseDouble: number; // secondes restantes
  venteDouble: boolean;
  derniereMagique: number; // numéro de la dernière nuit avec « Lanterne magique » (0 : jamais)
  premiere: { active: boolean }; // 1er jour court, Grignote dorée garantie à la nuit 3
  roiChasseApresColline: boolean;
  tempsJeu: number;
  renaissance: EtatRenaissance;
  classement: EtatClassement; // la ligue des rivaux IA : gardée quand Brosso renaît
  hasard: Hasard;
  epouvantail: number; // secondes vers la prochaine cueillette de l'Épouvantail ; non sauvé
  phase: Phase; // non sauvée
  aube: number; // secondes d'aube restantes ; non sauvées
  nuit?: NuitEnCours; // non sauvée
  bilan?: Bilan; // le bilan de la dernière nuit, jusqu'au crépuscule suivant ; non sauvé
  pause: boolean; // un moment calme pour une pub de pause ; non sauvé
  heure: number; // non sauvée
  jour: number; // non sauvé
  evenements: Evenement[]; // non sauvés
  retour: number; // non sauvé
  gainCoffre: number; // non sauvé
}

export interface SauvegardeBrosso {
  version: number;
  instant: number;
  pieces: number;
  lucioles: number;
  panier: LigneDePanier[];
  champs: Champ[];
  champ: string;
  niveaux: Record<string, number>;
  lanternes: LanternePosee[];
  numeroNuit: number;
  tempsDansJour: number;
  carnet: Album;
  coffre: EtatCoffre;
  defis: EtatDefis;
  attentes: AttentesPubs;
  pousseDouble: number;
  venteDouble: boolean;
  derniereMagique: number;
  premiere: { active: boolean };
  roiChasseApresColline: boolean;
  tempsJeu: number;
  renaissance: EtatRenaissance;
  classement: EtatClassement; // version 2
  hasard: number;
}

export type SauvegardeBrossoBrute = Partial<SauvegardeBrosso>;

export function jourDe(heure: number): number {
  return plancher(heure / 86400);
}

export function creerPartie(eq: EquilibrageBrosso, graine: number, maintenant: number): Partie {
  const heure = estFini(maintenant) ? maintenant : 0;
  const premier = eq.zones[0];
  const partie: Partie = {
    pieces: 0,
    lucioles: 0,
    panier: [],
    champs: [nouveauChamp(eq, premier?.id ?? "verger", eq.ferme.plantsDeDepart)],
    champ: premier?.id ?? "verger",
    niveaux: {},
    lanternes: [],
    numeroNuit: 1,
    tempsDansJour: 0,
    carnet: creerAlbum(),
    coffre: creerCoffre(),
    defis: creerDefis(),
    attentes: creerAttentesPubs(),
    pousseDouble: 0,
    venteDouble: false,
    derniereMagique: 0,
    premiere: { active: true },
    roiChasseApresColline: false,
    tempsJeu: 0,
    renaissance: creerRenaissance(),
    classement: creerClassement(eq.classement, graine),
    hasard: creerHasard(graine),
    epouvantail: 0,
    phase: "jour",
    aube: 0,
    nuit: undefined,
    bilan: undefined,
    pause: false,
    heure,
    jour: jourDe(heure),
    evenements: [],
    retour: 0,
    gainCoffre: 0,
  };
  preparerJour(partie, eq);
  return partie;
}

// Le temps passe (secondes de jeu) : la ferme pousse, le jour tourne, la nuit avance par petits pas.
export function avancerTemps(partie: Partie, eq: EquilibrageBrosso, secondes: number, maintenant: number): void {
  if (estFini(maintenant)) {
    partie.heure = maintenant;
    partie.jour = jourDe(maintenant);
  }
  if (!estFini(secondes) || secondes <= 0) return;
  let reste = minimum(secondes, 3600);
  while (reste > 0) {
    const pas = minimum(reste, 0.1);
    reste -= pas;
    partie.tempsJeu += pas;
    partie.pousseDouble = maximum(0, partie.pousseDouble - pas);
    preparerJour(partie, eq);
    faireTournerLaFerme(partie, eq, pas);
    suivreCycle(partie, eq, pas);
  }
}

export function sauvegarderPartie(partie: Partie, maintenant: number): SauvegardeBrosso {
  return {
    version: VERSION_BROSSO,
    instant: maintenant,
    pieces: partie.pieces,
    lucioles: partie.lucioles,
    panier: partie.panier,
    champs: partie.champs,
    champ: partie.champ,
    niveaux: partie.niveaux,
    lanternes: partie.lanternes,
    numeroNuit: partie.numeroNuit,
    tempsDansJour: partie.nuit !== undefined ? eq0(partie) : partie.tempsDansJour,
    carnet: partie.carnet,
    coffre: partie.coffre,
    defis: partie.defis,
    attentes: partie.attentes,
    pousseDouble: partie.pousseDouble,
    venteDouble: partie.venteDouble,
    derniereMagique: partie.derniereMagique,
    premiere: partie.premiere,
    roiChasseApresColline: partie.roiChasseApresColline,
    tempsJeu: partie.tempsJeu,
    renaissance: partie.renaissance,
    classement: copierClassement(partie.classement),
    hasard: partie.hasard.etat,
  };
}

// Une nuit en cours se sauve comme le début du crépuscule (la même nuit recommencera).
function eq0(partie: Partie): number {
  return partie.nuit?.debutCrepuscule ?? partie.tempsDansJour;
}

export interface Chargement {
  partie: Partie;
  gainHorsLigne: number;
  absence: number;
  classement: AnnonceClassement[]; // ce que les rivaux ont fait pendant l'absence
}

function nombre(x: number | undefined, defaut: number): number {
  return x !== undefined && estFini(x) ? x : defaut;
}

export function chargerPartie(eq: EquilibrageBrosso, s: SauvegardeBrossoBrute | undefined, maintenant: number): Chargement | undefined {
  if (s === undefined || (s.version !== undefined && s.version > VERSION_BROSSO)) return undefined;
  const neuve = creerPartie(eq, nombre(s.hasard, 1), maintenant);
  const champs = (s.champs ?? neuve.champs).filter((c) => eq.zones.some((z) => z.id === c.id));
  const partie: Partie = {
    ...neuve,
    pieces: maximum(0, nombre(s.pieces, 0)),
    lucioles: maximum(0, nombre(s.lucioles, 0)),
    panier: s.panier ?? [],
    champs: champs[0] === undefined ? neuve.champs : champs,
    champ: s.champ !== undefined && champs.some((c) => c.id === s.champ) ? s.champ : neuve.champ,
    niveaux: s.niveaux ?? {},
    lanternes: (s.lanternes ?? []).map((l) => ({ ...l, eteinte: 0, eclair: 0 })),
    numeroNuit: maximum(1, plancher(nombre(s.numeroNuit, 1))),
    tempsDansJour: maximum(0, nombre(s.tempsDansJour, 0)),
    carnet: s.carnet ?? neuve.carnet,
    coffre: s.coffre ?? neuve.coffre,
    defis: s.defis ?? neuve.defis,
    attentes: s.attentes ?? neuve.attentes,
    pousseDouble: nombre(s.pousseDouble, 0),
    venteDouble: s.venteDouble ?? false,
    derniereMagique: nombre(s.derniereMagique, 0),
    premiere: s.premiere ?? neuve.premiere,
    roiChasseApresColline: s.roiChasseApresColline ?? false,
    tempsJeu: nombre(s.tempsJeu, 0),
    renaissance: lireRenaissance(eq.renaissance, s.renaissance),
    classement: lireClassement(eq.classement, s.classement, nombre(s.hasard, 1)), // une version 1 : ligue neuve
  };
  preparerJour(partie, eq);
  const absence = maximum(0, nombre(maintenant, 0) - nombre(s.instant, nombre(maintenant, 0)));
  const gainHorsLigne = avancerHorsLigne(partie, eq, absence);
  oublierPieces(partie.classement, partie.pieces); // le gain hors ligne ne compte pas au score
  const classement = absence > 0 ? avancerClassementBrosso(partie, eq, absence, false) : [];
  return { partie, gainHorsLigne, absence, classement };
}

// Jeu fermé ou caché : la ferme donne des pièces (2 h au plus, à moitié). Aucune nuit jeu fermé.
export function avancerHorsLigne(partie: Partie, eq: EquilibrageBrosso, absence: number): number {
  if (!estFini(absence) || absence <= 0) return 0;
  const gain = gainParSeconde(partie, eq) * minimum(absence, eq.horsLigne.dureeMaxSecondes) * eq.horsLigne.part;
  partie.pieces += gain;
  partie.retour = gain;
  return gain;
}

// Le classement des rivaux avance (en jeu : enLigne ; une absence : non). Les pièces gagnées comptent au score ;
// une fin de saison paie sa récompense (pièces et gemmes de renaissance), qui ne compte pas au score.
export function avancerClassementBrosso(partie: Partie, eq: EquilibrageBrosso, secondes: number, enLigne: boolean): AnnonceClassement[] {
  if (!(secondes > 0)) return [];
  suivrePieces(partie.classement, eq.classement, partie.pieces);
  const annonces = avancerClassement(partie.classement, eq.classement, secondes, enLigne);
  for (const annonce of annonces) {
    if (annonce.genre !== "fin") continue;
    partie.pieces += annonce.pieces;
    partie.renaissance.gemmes += annonce.gemmes;
  }
  oublierPieces(partie.classement, partie.pieces);
  return annonces;
}
