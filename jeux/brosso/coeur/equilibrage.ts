// La forme de jeux/brosso/equilibrage.json : tous les chiffres de la fiche. L'affichage lit le JSON et passe l'objet.
import type { ReglageCoffre, ReglageClassement, ReglageRenaissance } from "../../../commun/coeur/index.ts";
import type { ReglageVague, SorteVague } from "./vagues.ts";
import type { ReglageJourDeJeu } from "./cycle.ts";

export interface ChampEq {
  id: string;
  prix: number;
  plant: string;
  fruit: string;
  pousseSecondes: number;
  prixFruit: number;
  prixPlant: number;
}

export interface AmeliorationEq {
  id: string;
  base: number;
  facteur: number;
  max: number;
  effet: number;
  depart?: number;
}

export interface SorteEq extends SorteVague {
  ombre: number;
  vitesse: number; // × la vitesse de base (traverser le chemin en traverseeSecondes)
  lucioles: number;
  vole?: boolean; // seuls le doigt et les lanternes « ciel » l'atteignent
  brume?: boolean; // invisible (et intouchable au doigt) hors de la lumière
  jumelles?: boolean; // chassée, se sépare en deux petites
  souffle?: number; // éteint la lanterne la plus proche ce nombre de secondes, une fois
  bonds?: boolean; // avance par bonds
}

export interface LanterneEq {
  id: string;
  prix: number; // lucioles
  facteur: number; // prix d'un niveau : prix × facteur^niveau
  max: number;
  rayon: number;
  ombreParSeconde?: number;
  ralenti?: number;
  eclair?: number; // ombre enlevée par éclair
  toutesLes?: number; // secondes entre deux éclairs
  ciel?: boolean;
  lucioles?: number; // bocal : + cette part de lucioles
  bonus: number; // + par niveau
  auPlus?: number;
}

export interface EquilibrageBrosso {
  zones: ChampEq[];
  ferme: { placesParChamp: number; plantsDeDepart: number; facteurPrixPlant: number; fruitsParPlant: number; chanceOr: number; multiplicateurOr: number };
  ameliorations: AmeliorationEq[];
  cycle: ReglageJourDeJeu & { premierJourSecondes: number; aubeSecondes: number };
  nuit: {
    traverseeSecondes: number;
    mangeTaux: number;
    mangeMin: number;
    doigt: { ombre: number; rayon: number; rayonParNiveau: number; attente: number };
    nuitParfaite: number;
    pleineLuneTous: number;
    doreeGarantieNuit: number;
    emplacements: number[];
    emplacementsDepart: number;
    emplacementsMax: number;
  };
  vague: Omit<ReglageVague, "sortes"> & { sortes: SorteEq[] };
  lanternes: LanterneEq[];
  horsLigne: { dureeMaxSecondes: number; part: number };
  quotidien: { coffre: ReglageCoffre; luciolesParChamp: number; fruitDuJour: number };
  carnet: { paliers: number[]; bonusParEtoile: number };
  defis: { nombre: number; recompense: number; coffreDore: number; luciolesCoffreDore: number; modeles: { id: string; cible: number; parChamps?: boolean }[] };
  pubs: {
    pause: { attenteSecondes: number; nuitMin: number };
    toutRecuperer: { luciolesParFruit: number };
    lanterneMagique: { nuitsEntre: number; lucioles: number };
    pousseDouble: { attenteSecondes: number; dureeSecondes: number };
    venteDouble: { attenteSecondes: number };
    fermeDouble: { minimum: number };
  };
  classement: ReglageClassement; // les rivaux IA de la ligue (commun/coeur/classement.ts)
  renaissance: ReglageRenaissance;
}

export function champDe(eq: EquilibrageBrosso, id: string): ChampEq | undefined {
  return eq.zones.find((z) => z.id === id);
}

export function champDuFruit(eq: EquilibrageBrosso, fruit: string): ChampEq | undefined {
  return eq.zones.find((z) => z.fruit === fruit);
}

export function sorteDe(eq: EquilibrageBrosso, id: string): SorteEq | undefined {
  return eq.vague.sortes.find((s) => s.id === id);
}

export function lanterneDe(eq: EquilibrageBrosso, id: string): LanterneEq | undefined {
  return eq.lanternes.find((l) => l.id === id);
}

export function ameliorationDe(eq: EquilibrageBrosso, id: string): AmeliorationEq | undefined {
  return eq.ameliorations.find((a) => a.id === id);
}

export function taille<T>(liste: T[]): number {
  let n = 0;
  for (const _ of liste) n += 1;
  return n;
}
