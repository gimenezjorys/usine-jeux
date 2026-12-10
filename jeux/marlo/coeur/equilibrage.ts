// La forme de jeux/marlo/equilibrage.json : tous les chiffres de la fiche. L'affichage lit le JSON et passe l'objet.
import type { ReglageMeteo, ReglageJournee, ReglageCoffre, ReglageRenaissance, ReglageBonus, ReglageClassement } from "../../../commun/coeur/index.ts";

export type IdRarete = "commun" | "peuCommun" | "rare" | "legendaire";

export interface EauEq {
  id: string;
  prix: number;
}

export interface RareteEq {
  id: IdRarete;
  poids: number;
  allerRetour: number; // secondes pour un aller-retour de l'aiguille
  touches: number; // touches réussies demandées
}

// La condition d'un légendaire (l'indice du carnet) : toutes celles données doivent être vraies.
export interface ConditionEq {
  nuit?: boolean;
  temps?: string;
  appat?: string;
}

export interface PoissonEq {
  id: string;
  eau: string;
  rarete: IdRarete;
  prix: number;
  tailleMin: number;
  tailleMax: number;
  condition?: ConditionEq;
}

export interface AppatEq {
  id: string;
  rares: number; // multiplicateur du poids des rares
  legendaires: number;
  lot: number; // combien on en achète d'un coup (0 : gratuit, à volonté)
  prixBase: number; // × prixAppatParEau^(eaux ouvertes − 1)
}

export interface AmeliorationEq {
  id: string;
  base: number;
  facteur: number;
  max: number;
}

export interface VarianteEq {
  id: string;
  prix: number;
  chance: number;
  chanceNuit?: number;
  chanceTemps?: number;
  temps?: string;
  parPorteBonheur?: number;
  tailleMin?: number; // géant : la taille × entre tailleMin et tailleMax du maximum
  tailleMax?: number;
}

export interface PecheEq {
  attenteMin: number;
  attenteMax: number;
  moulinetParNiveau: number;
  pluieDivise: number;
  fenetreFerrer: number;
  zoneVerte: number;
  zoneParNiveauCanne: number;
  zoneMax: number;
  ratesMax: number;
  tailleMultMin: number;
  tailleMultMax: number;
  raresParPorteBonheur: number;
  bandeauUnSur: number;
}

export interface EquilibrageMarlo {
  monnaie: string;
  zones: EauEq[];
  raretes: RareteEq[];
  ressources: PoissonEq[];
  appats: AppatEq[];
  prixAppatParEau: number;
  ameliorations: AmeliorationEq[];
  peche: PecheEq;
  variantes: VarianteEq[];
  seau: { base: number; parNiveau: number };
  aquarium: { base: number; parNiveau: number; max: number; diviseur: number };
  horsLigne: { dureeMaxSecondes: number; part: number };
  meteo: ReglageMeteo;
  premiereMeteo: Array<{ temps: string; versSecondes: number }>;
  premiereNuitSecondes: number;
  journee: ReglageJournee;
  quotidien: { coffre: ReglageCoffre; poissonDuJour: number };
  carnet: { bonusParPastille: number; bonusMax: number; eauComplete: number };
  defis: DefisEq;
  pubs: PubsEq;
  bonus: ReglageBonus; // le cadeau, le boost × 2, le prochain objectif (commun/coeur/bonus.ts)
  classement: ReglageClassement; // les rivaux IA de la ligue (commun/coeur/classement.ts)
  renaissance: ReglageRenaissance; // la renaissance, Abysses ouvertes (commun/coeur/renaissance.ts)
}

// Un modèle de défi du jour ; parEaux : la cible × (eaux ouvertes)², comme la récompense.
export interface ModeleDefiEq {
  id: string;
  cible: number;
  parEaux?: boolean;
}

export interface DefisEq {
  nombre: number;
  recompense: number; // × (eaux ouvertes)²
  coffreDore: number; // × (eaux ouvertes)²
  modeles: ModeleDefiEq[];
}

export interface PubsEq {
  coupDeChance: { dureeSecondes: number; attenteSecondes: number };
  pluieMagique: { dureeSecondes: number; attenteSecondes: number };
  venteDouble: { multiplicateur: number; attenteSecondes: number };
  aquariumDouble: { multiplicateur: number; minimum: number };
  coffreDouble: { multiplicateur: number };
  pause: { intervalleSecondes: number; debutSecondes: number; portailSecondes: number };
}

export function poissonDe(eq: EquilibrageMarlo, id: string): PoissonEq | undefined {
  return eq.ressources.find((p) => p.id === id);
}

export function rareteDe(eq: EquilibrageMarlo, id: string): RareteEq | undefined {
  return eq.raretes.find((r) => r.id === id);
}

export function appatDe(eq: EquilibrageMarlo, id: string): AppatEq | undefined {
  return eq.appats.find((a) => a.id === id);
}

export function poissonsDeLEau(eq: EquilibrageMarlo, eau: string): PoissonEq[] {
  return eq.ressources.filter((p) => p.eau === eau);
}

// Le numéro de l'eau (1 pour l'étang), 0 si inconnue.
export function numeroEau(eq: EquilibrageMarlo, eau: string): number {
  let n = 0;
  for (const z of eq.zones) {
    n += 1;
    if (z.id === eau) return n;
  }
  return 0;
}
