// La forme de jeux/tatou/equilibrage.json : l'équilibrage du cœur commun, plus la partie « creusage ».
// (La partie « roblox » du JSON sert plus tard, au portage : le cœur ne la lit pas.)
import type { Equilibrage, FormuleCout, Niveaux } from "../../../commun/coeur/index.ts";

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
  trajetSecondes: number; // remonter ou redescendre
  chanceMinerai: number;
  touchersMaxParCase: number; // au-delà : « trop dur »
  pepite: { ressource: string; chance: number };
  couches: CoucheTatou[];
  ameliorations: AmeliorationTatou[];
  dynamite: { rayon: number; rechargeSecondes: number; soliditeMaxFoisForce: number; multiplicateurPepite: number };
  quotidien: { coffreBase: number; bonusSerieParJour: number; serieMax: number; multiplicateurFilon: number };
  pubs: { multiplicateurVente: number; attenteVenteSecondes: number; dynamitesOffertes: number };
}

export interface EquilibrageTatou extends Equilibrage {
  creusage: CreusageTatou;
}

// La valeur d'un effet : la somme, sur les améliorations qui le donnent, de depart + parNiveau × niveau.
export function valeurEffet(eq: EquilibrageTatou, niveaux: Niveaux, effet: string): number {
  let total = 0;
  for (const amelioration of eq.creusage.ameliorations) {
    if (amelioration.effet === effet) total += amelioration.depart + amelioration.parNiveau * (niveaux[amelioration.id] ?? 0);
  }
  return total;
}
