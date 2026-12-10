// La forme de jeux/zou/equilibrage.json : l'équilibrage du cœur commun (jardins = zones, plantes et hybrides =
// ressources, hérisson = l'objet du cœur commun qui rapporte seul), plus la section « jardin ».
// Les hybrides, mutations, la météo, l'album, les défis et les pubs sont déjà là : J4 et la suite les lisent.
import type { Equilibrage, FormuleCout, Gain, Niveaux, ReglageBonus, ReglageClassement, ReglageRenaissance } from "../../../commun/coeur/index.ts";

// Présence à la boutique à chaque réassort : chance, puis une quantité entre min et max.
// sansLimite : toujours là, en quantité illimitée (chance, min et max ne servent pas).
export interface BoutiquePlante {
  chance: number;
  min: number;
  max: number;
  sansLimite: boolean;
}

export interface PlanteZou {
  id: string; // aussi l'id de sa ressource (prix de vente)
  zone: string; // le jardin dont la boutique la vend
  prixGraine: number;
  pousseSecondes: number;
  recoltes: number; // une récolte, puis une autre toutes les pousse / 2 secondes, puis la plante fane
  boutique: BoutiquePlante;
}

// Jamais vendu en boutique : né d'un croisement (J4).
export interface HybrideZou {
  id: string;
  zone: string; // le jardin dont il complète l'album
  recette: string[]; // deux plantes voisines
  pousseSecondes: number;
  recoltes: number;
}

export interface AmeliorationZou {
  id: string;
  effet: string; // "vitesse", "capacite", "chanceCroisement" ou "chanceDoree"
  depart: number; // valeur = depart + parNiveau × niveau
  parNiveau: number;
  cout: FormuleCout;
  niveauDepart: number;
  niveauMax: number;
}

// Une mutation (J4). couleur : une seule couleur par récolte (la meilleure). chance : toujours ;
// chanceMeteo : en plus pendant le temps `meteo`. La chance de « doree » vient de l'engrais (effet chanceDoree).
export interface MutationZou {
  id: string;
  multiplicateur: number;
  couleur: boolean;
  chance: number;
  meteo: string;
  chanceMeteo: number;
}

export interface TempsZou {
  id: string;
  poids: number;
  vitessePousse: number;
}

export interface MeteoZou {
  intervalleSecondes: number;
  dureeSecondes: number;
  annonceSecondes: number;
  eclairSecondes: number;
  temps: TempsZou[];
  arcEnCiel: { chance: number; dureeSecondes: number };
  premieres: { temps: string; versSecondes: number }[]; // la première partie : pluie, puis orage
}

export interface PubsZou {
  pluieMagique: { dureeSecondes: number; attenteSecondes: number };
  reassort: { attenteSecondes: number };
  venteDouble: { multiplicateur: number; attenteSecondes: number };
  herissonDouble: { multiplicateur: number; minimum: number };
  coffreDouble: { multiplicateur: number };
  pause: { intervalleSecondes: number; debutSecondes: number };
}

export interface JardinZou {
  parcellesParJardin: number;
  colonnes: number;
  poche: Gain[]; // les graines en poche au début
  secours: { plante: string; quantite: number }; // offertes quand la partie est bloquée (secours.ts)
  arroserSecondes: number; // toucher une plante qui pousse : autant de secondes de pousse (× la vitesse de l'arrosoir)
  cadeauJardin: Record<string, Gain[]>; // les graines offertes à l'ouverture d'un jardin : il rapporte tout de suite
  plantes: PlanteZou[];
  hybrides: HybrideZou[];
  ameliorations: AmeliorationZou[];
  boutique: { reassortSecondes: number };
  quotidien: { coffreBase: number; bonusSerieParJour: number; serieMax: number; multiplicateurGraineDuJour: number };
  album: { bonusParMarque: number; bonusMax: number; jardinComplet: number }; // jardinComplet × (numéro du jardin)²
  defis: { nombre: number; recompense: number; coffreDore: number; modeles: { id: string; cible: number }[] }; // × jardins²
  croisements: { intervalleSecondes: number; chanceGraineRendue: number };
  mutations: MutationZou[];
  meteo: MeteoZou;
  pubs: PubsZou;
}

export interface EquilibrageZou extends Equilibrage {
  jardin: JardinZou;
  bonus: ReglageBonus; // le cadeau, le boost × 2, le prochain objectif (commun/coeur/bonus.ts)
  classement: ReglageClassement; // les rivaux IA de la ligue (commun/coeur/classement.ts)
  renaissance: ReglageRenaissance; // la renaissance quand le Jardin volcan est ouvert (commun/coeur/renaissance.ts)
}

// La valeur d'un effet : la somme, sur les améliorations qui le donnent, de depart + parNiveau × niveau.
export function valeurEffet(eq: EquilibrageZou, niveaux: Niveaux, effet: string): number {
  let total = 0;
  for (const amelioration of eq.jardin.ameliorations) {
    if (amelioration.effet === effet) total += amelioration.depart + amelioration.parNiveau * (niveaux[amelioration.id] ?? 0);
  }
  return total;
}

// Une plante ou un hybride : ce qu'il faut pour le faire pousser.
export interface Pousse {
  id: string;
  pousseSecondes: number;
  recoltes: number;
}

export function plante(eq: EquilibrageZou, id: string): PlanteZou | undefined {
  return eq.jardin.plantes.find((p) => p.id === id);
}

export function pousseDe(eq: EquilibrageZou, id: string): Pousse | undefined {
  const p = plante(eq, id);
  if (p !== undefined) return p;
  return eq.jardin.hybrides.find((h) => h.id === id);
}
