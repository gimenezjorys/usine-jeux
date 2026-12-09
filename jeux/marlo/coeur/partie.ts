// L'état complet d'une partie de Marlo, le temps qui passe (en jeu et hors ligne) et la sauvegarde version 3.
// La version 1 était complète (contenu : la fiche) ; la version 2 ajoute la renaissance (absente d'une version 1 :
// aucune renaissance, aucune gemme) ; la version 3 ajoute le classement (absent avant : une ligue neuve). Une ligne en cours n'est pas sauvegardée.
import {
  creerHasard, creerCoffre, creerDefis, creerAttentesPubs, decalagePourNuit, plancher, minimum, maximum, estFini,
  creerRenaissance, lireRenaissance, creerClassement, lireClassement, copierClassement, suivrePieces, avancerClassement, oublierPieces,
} from "../../../commun/coeur/index.ts";
import type { Hasard, EtatCoffre, EtatDefis, AttentesPubs, EtatRenaissance, EtatClassement, AnnonceClassement } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo } from "./equilibrage.ts";
import { avancerLigne, ligneAuRepos } from "./ligne.ts";
import type { Ligne } from "./ligne.ts";
import { gainAquarium } from "./seau.ts";
import { finirPremiere, suivreTemps } from "./temps.ts";
import type { Evenement } from "./evenements.ts";
import { preparerJour } from "./defis.ts";

export const VERSION_MARLO = 3;

export type Raison =
  | "pieces" | "seauPlein" | "seauVide" | "aquariumPlein" | "eauFermee" | "dejaOuverte" | "max" | "occupe" | "rien"
  | "appat" | "patience" | "inconnu" | "attente" | "dejaFait";

export interface Resultat {
  ok: boolean;
  raison?: Raison;
  gain: number; // pièces gagnées par l'action (0 sinon)
}

export function reussi(gain = 0): Resultat {
  return { ok: true, gain };
}

export function refuse(raison: Raison): Resultat {
  return { ok: false, raison, gain: 0 };
}

export interface Prise {
  poisson: string;
  taille: number; // cm
  variantes: string[]; // "geant", et au plus une couleur
  prix: number; // prix de base × taille × variantes (le carnet et le poisson du jour comptent à la vente)
  unSur: number; // la rareté affichée « 1 sur X »
}

export interface FichePoisson {
  pris: number;
  record: number; // la plus grande taille (cm)
  pastilles: string[]; // les variantes déjà obtenues
}

export interface Partie {
  pieces: number;
  seau: Prise[];
  prise?: Prise; // la carte de la dernière prise, pas encore rangée (seau plein : elle attend la vente)
  poche: Record<string, number>; // appâts achetés
  appat: string; // l'appât choisi ("ver" : gratuit)
  niveaux: Record<string, number>; // canne, moulinet, seau, aquarium, porteBonheur
  eaux: string[]; // ouvertes, dans l'ordre
  eau: string; // l'eau regardée
  aquarium: Prise[];
  carnet: Record<string, FichePoisson>;
  eauxCompletes: string[]; // la récompense d'eau complète déjà payée
  coffre: EtatCoffre;
  defis: EtatDefis; // P6
  attentes: AttentesPubs; // P6
  chance: number; // secondes de « Coup de chance » restantes (P6)
  pluieMagique: number; // secondes de « Pluie magique » restantes (P6)
  venteDouble: boolean; // P6
  premiere: { active: boolean; decalageNuit: number; legendaire?: boolean }; // legendaire : déjà pêché
  tempsJeu: number;
  renaissance: EtatRenaissance; // renaissances, gemmes et boosts : gardés quand Marlo renaît (renaissance.ts)
  classement: EtatClassement; // la ligue des rivaux IA (classement.ts) : gardée quand Marlo renaît
  hasard: Hasard;
  heure: number; // l'heure réelle en secondes, donnée par l'affichage ; non sauvée
  jour: number; // le numéro du jour réel ; non sauvé
  ligne: Ligne; // non sauvée : au retour, Marlo relance
  evenements: Evenement[]; // non sauvés : lus par l'affichage (lireEvenements)
  retour: number; // le gain hors ligne du dernier retour, que « Aquarium × 2 » peut doubler ; non sauvé
  gainCoffre: number; // le coffre du jour ouvert, que « Coffre × 2 » peut doubler ; non sauvé
  vu: { temps: string; nuit: boolean }; // le temps et la nuit déjà annoncés ; non sauvé
}

export interface SauvegardeMarlo {
  version: number;
  instant: number; // l'heure réelle de la sauvegarde (secondes)
  pieces: number;
  seau: Prise[];
  prise?: Prise;
  poche: Record<string, number>;
  appat: string;
  niveaux: Record<string, number>;
  eaux: string[];
  eau: string;
  aquarium: Prise[];
  carnet: Record<string, FichePoisson>;
  eauxCompletes: string[];
  coffre: EtatCoffre;
  defis: EtatDefis;
  attentes: AttentesPubs;
  chance: number;
  pluieMagique: number;
  venteDouble: boolean;
  premiere: { active: boolean; decalageNuit: number; legendaire?: boolean }; // legendaire : déjà pêché
  tempsJeu: number;
  renaissance: EtatRenaissance; // version 2
  classement: EtatClassement; // version 3
  hasard: number;
}

export function jourDe(heure: number): number {
  return plancher(heure / 86400);
}

// Une partie neuve : 0 pièce, des vers à volonté, l'étang ouvert. maintenant : l'heure réelle (secondes).
export function creerPartie(eq: EquilibrageMarlo, graine: number, maintenant: number): Partie {
  const heure = estFini(maintenant) ? maintenant : 0;
  const partie: Partie = {
    pieces: 0,
    seau: [],
    prise: undefined,
    poche: {},
    appat: "ver",
    niveaux: {},
    eaux: [eq.zones[0]?.id ?? "etang"],
    eau: eq.zones[0]?.id ?? "etang",
    aquarium: [],
    carnet: {},
    eauxCompletes: [],
    coffre: creerCoffre(),
    defis: creerDefis(),
    attentes: creerAttentesPubs(),
    chance: 0,
    pluieMagique: 0,
    venteDouble: false,
    premiere: { active: true, decalageNuit: decalagePourNuit(eq.journee, heure, eq.premiereNuitSecondes) },
    tempsJeu: 0,
    renaissance: creerRenaissance(),
    classement: creerClassement(eq.classement, graine),
    hasard: creerHasard(graine),
    heure,
    jour: jourDe(heure),
    ligne: ligneAuRepos(),
    evenements: [],
    retour: 0,
    gainCoffre: 0,
    vu: { temps: "", nuit: false },
  };
  suivreTemps(partie, eq, false);
  preparerJour(partie, eq);
  return partie;
}

// Le temps passe : le jour des défis, la météo et la nuit (événements), la ligne (le « ! », la fuite), l'aquarium.
// Rend les pièces de l'aquarium ; le reste se lit avec lireEvenements.
export function avancerTemps(partie: Partie, eq: EquilibrageMarlo, secondes: number, maintenant: number): number {
  if (estFini(maintenant)) {
    partie.heure = maintenant;
    partie.jour = jourDe(maintenant);
  }
  if (!estFini(secondes) || secondes <= 0) return 0;
  partie.tempsJeu += secondes;
  partie.chance = maximum(0, partie.chance - secondes);
  partie.pluieMagique = maximum(0, partie.pluieMagique - secondes);
  finirPremiere(partie, eq);
  preparerJour(partie, eq);
  suivreTemps(partie, eq, true);
  avancerLigne(partie, eq);
  const gain = gainAquarium(partie, eq) * secondes;
  partie.pieces += gain;
  return gain;
}

export function sauvegarderPartie(partie: Partie, maintenant: number): SauvegardeMarlo {
  return {
    version: VERSION_MARLO,
    instant: maintenant,
    pieces: partie.pieces,
    seau: partie.seau,
    prise: partie.prise,
    poche: partie.poche,
    appat: partie.appat,
    niveaux: partie.niveaux,
    eaux: partie.eaux,
    eau: partie.eau,
    aquarium: partie.aquarium,
    carnet: partie.carnet,
    eauxCompletes: partie.eauxCompletes,
    coffre: partie.coffre,
    defis: partie.defis,
    attentes: partie.attentes,
    chance: partie.chance,
    pluieMagique: partie.pluieMagique,
    venteDouble: partie.venteDouble,
    premiere: partie.premiere,
    tempsJeu: partie.tempsJeu,
    renaissance: partie.renaissance,
    classement: copierClassement(partie.classement),
    hasard: partie.hasard.etat,
  };
}

// Ce qu'on lit d'une sauvegarde : n'importe quoi (abîmée, d'une autre version). Les champs absents prennent
// leur valeur neuve : c'est la migration (une version 1 n'a pas de renaissance, elle repart d'une vierge).
export type SauvegardeMarloBrute = Partial<SauvegardeMarlo>;

export interface Chargement {
  partie: Partie;
  gainHorsLigne: number; // ce que l'aquarium a rapporté pendant l'absence (déjà compté dans les pièces)
  absence: number; // secondes
  classement: AnnonceClassement[]; // ce que les rivaux ont fait pendant l'absence
}

function nombre(x: number | undefined, defaut: number): number {
  return x !== undefined && estFini(x) ? x : defaut;
}

// undefined : pas de sauvegarde (partie neuve), ou d'une version plus récente que ce jeu.
export function chargerPartie(eq: EquilibrageMarlo, s: SauvegardeMarloBrute | undefined, maintenant: number): Chargement | undefined {
  if (s === undefined || (s.version !== undefined && s.version > VERSION_MARLO)) return undefined;
  const neuve = creerPartie(eq, nombre(s.hasard, 1), maintenant);
  const ouvertes = (s.eaux ?? neuve.eaux).filter((id) => eq.zones.some((z) => z.id === id));
  const partie: Partie = {
    ...neuve,
    pieces: maximum(0, nombre(s.pieces, 0)),
    seau: s.seau ?? [],
    prise: s.prise,
    poche: s.poche ?? {},
    appat: s.appat ?? "ver",
    niveaux: s.niveaux ?? {},
    eaux: ouvertes[0] === undefined ? neuve.eaux : ouvertes,
    eau: s.eau !== undefined && ouvertes.includes(s.eau) ? s.eau : neuve.eau,
    aquarium: s.aquarium ?? [],
    carnet: s.carnet ?? {},
    eauxCompletes: s.eauxCompletes ?? [],
    coffre: s.coffre ?? neuve.coffre,
    defis: s.defis ?? neuve.defis,
    attentes: s.attentes ?? neuve.attentes,
    chance: nombre(s.chance, 0),
    pluieMagique: nombre(s.pluieMagique, 0),
    venteDouble: s.venteDouble ?? false,
    premiere: s.premiere ?? neuve.premiere,
    tempsJeu: nombre(s.tempsJeu, 0),
    renaissance: lireRenaissance(eq.renaissance, s.renaissance),
    classement: lireClassement(eq.classement, s.classement, nombre(s.hasard, 1)),
  };
  suivreTemps(partie, eq, false);
  // L'horloge qui recule ne fait rien perdre : l'absence compte pour 0.
  const absence = maximum(0, nombre(maintenant, 0) - nombre(s.instant, nombre(maintenant, 0)));
  const gainHorsLigne = avancerHorsLigne(partie, eq, absence);
  return { partie, gainHorsLigne, absence, classement: avancerClassementMarlo(partie, eq, absence, false) };
}

// Le jeu fermé ou caché pendant `absence` secondes : l'aquarium rapporte (2 h au plus, à moitié). Rend le gain.
export function avancerHorsLigne(partie: Partie, eq: EquilibrageMarlo, absence: number): number {
  if (!estFini(absence) || absence <= 0) return 0;
  const gain = gainAquarium(partie, eq) * minimum(absence, eq.horsLigne.dureeMaxSecondes) * eq.horsLigne.part;
  partie.pieces += gain;
  partie.retour = gain;
  return gain;
}

// Le classement des rivaux avance (en jeu : enLigne ; une absence : non). Les pièces gagnées comptent au score ;
// une fin de saison paie sa récompense (pièces et gemmes de renaissance), qui ne compte pas au score.
export function avancerClassementMarlo(partie: Partie, eq: EquilibrageMarlo, secondes: number, enLigne: boolean): AnnonceClassement[] {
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
