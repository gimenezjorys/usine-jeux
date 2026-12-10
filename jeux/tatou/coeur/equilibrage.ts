// La forme de jeux/tatou/equilibrage.json : l'équilibrage du cœur commun, plus la partie « creusage ».
// (La partie « roblox » du JSON sert plus tard, au portage : le cœur ne la lit pas.)
import type { Equilibrage, FormuleCout, Niveaux, ReglageBonus, ReglageClassement, ReglageRenaissance } from "../../../commun/coeur/index.ts";

export interface MineraiTatou {
  ressource: string;
  poids: number; // plus il est grand, plus ce minerai sort souvent dans sa couche
}

export interface CoucheTatou {
  zone: string; // l'id de la zone du cœur commun (débloquée en payant la dalle)
  rangees: number; // la dernière rangée est la dalle
  solidite: number;
  chanceMinerai?: number; // si absent : creusage.chanceMinerai (une couche profonde peut être plus riche)
  minerais: MineraiTatou[];
}

export interface AmeliorationTatou {
  id: string;
  effet: string; // "force", "capacite", "chancePepite" ou "charges"
  depart: number; // valeur = depart + parNiveau × niveau
  parNiveau: number;
  cout: FormuleCout;
  niveauDepart: number;
  niveauMax: number;
}

export interface CreusageTatou {
  largeurPuits: number;
  rangeesGardees: number; // rangées autour de Tatou gardées dans la sauvegarde
  trajetSecondes: number; // redescendre ; et la remontée la plus longue
  corde: { baseSecondes: number; rangeeSecondes: number }; // la vitesse de la corde : grimper dans le vide et « Remonter »
  ponton: { debut: number; largeur: number }; // la passerelle sous le marchand, sur la rangée du haut (colonnes)
  chanceMinerai: number;
  touchersMaxParCase: number; // au-delà : « trop dur »
  pepite: { ressource: string; chance: number };
  couches: CoucheTatou[];
  ameliorations: AmeliorationTatou[];
  dynamite: { rayon: number; rechargeSecondes: number; soliditeMaxFoisForce: number; multiplicateurPepite: number };
  quotidien: { coffreBase: number; bonusSerieParJour: number; serieMax: number; multiplicateurFilon: number };
  pubs: {
    multiplicateurVente: number; attenteVenteSecondes: number; dynamitesOffertes: number;
    venteRemplissageMin: number; // « Vente × 2 » proposée seulement si le sac est rempli au moins à cette part
    multiplicateurRobot: number; robotMinimum: number; // « Robot × 2 » : seulement si le gain dépasse robotMinimum
    multiplicateurCoffre: number; prixChargeParCouche: number; // une charge en pièces : prix × couches ouvertes
    pauseIntervalleSecondes: number; pauseDebutSecondes: number; // pub de pause à la surface
    ecartPropositionsSecondes: number; // l'affichage : jamais deux propositions de pub dans cet écart
  };
  revenir: RevenirTatou;
}

export type GenreCoffre = "pieces" | "dynamite" | "venteDouble";

// Modèles de défi : casser (cases), rare (le minerai le plus rare de la couche la plus profonde ouverte),
// plusProfond (rangées sous le record du matin), vendre (pièces en une vente : cible × couches²), dynamites (lancers).
export interface RevenirTatou {
  album: { etoiles: number[]; bonusParEtoile: number; coucheComplete: number }; // coucheComplete × (numéro de couche)²
  defis: { nombre: number; modeles: { modele: string; cible: number }[]; recompense: number; coffreDore: number }; // × couches²
  coffres: {
    chance: number; rangeeMin: number; pieces: number; multiplicateurMin: number; multiplicateurMax: number; // pièces × couche² × multiplicateur
    tirage: { genre: GenreCoffre; poids: number }[];
  };
  record: { palierMetres: number; pieces: number }; // pièces × couches² par palier
}

export interface EquilibrageTatou extends Equilibrage {
  creusage: CreusageTatou;
  bonus: ReglageBonus; // le cadeau, le boost × 2, le prochain objectif (commun/coeur/bonus.ts)
  classement: ReglageClassement; // les rivaux IA de la ligue (commun/coeur/classement.ts)
  renaissance: ReglageRenaissance; // la renaissance au fond du monde (commun/coeur/renaissance.ts)
}

// La valeur d'un effet : la somme, sur les améliorations qui le donnent, de depart + parNiveau × niveau.
export function valeurEffet(eq: EquilibrageTatou, niveaux: Niveaux, effet: string): number {
  let total = 0;
  for (const amelioration of eq.creusage.ameliorations) {
    if (amelioration.effet === effet) total += amelioration.depart + amelioration.parNiveau * (niveaux[amelioration.id] ?? 0);
  }
  return total;
}
