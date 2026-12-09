// La renaissance de Zou (règle de l'usine) : quand le Jardin volcan est ouvert (tous les jardins), Zou peut renaître
// dans un jardin neuf. Il reçoit des gemmes (commun/coeur/renaissance.ts) et garde : ses gemmes et ses boosts,
// l'album (et les jardins complets déjà payés), les recettes d'hybrides trouvées, les défis et le coffre du jour,
// la météo en cours, le temps joué et l'attente des pubs. Tout le reste repart à zéro : pièces, graines, panier,
// parcelles, améliorations, hérisson, jardins, boutique.
import { ajouter, effetBoost, gemmesARecevoir, renaitre, plancher, prochaineZone } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou } from "./equilibrage.ts";
import { pieces } from "./jardin.ts";
import { creerPartie } from "./partie.ts";
import type { Partie } from "./partie.ts";

// Un autre jardin (hasard des croisements et mutations) à chaque renaissance.
const PAS_DE_GRAINE = 7919;

// Le jeu est fini : tous les jardins sont ouverts.
export function peutRenaitre(partie: Partie, eq: EquilibrageZou): boolean {
  return eq.zones[0] !== undefined && prochaineZone(partie.etat, eq) === undefined;
}

// Les gemmes que donnerait une renaissance maintenant.
export function gemmesSiRenaissance(partie: Partie, eq: EquilibrageZou): number {
  return gemmesARecevoir(eq.renaissance, pieces(partie, eq));
}

// Les pièces de départ d'une partie après une renaissance (boost « depart »).
export function piecesDeDepart(partie: Partie, eq: EquilibrageZou): number {
  return plancher(effetBoost(partie.renaissance, eq.renaissance, "depart"));
}

// Renaît : renvoie la partie neuve (undefined si le jeu n'est pas fini). L'ancienne n'est plus à utiliser.
export function renaitreZou(partie: Partie, eq: EquilibrageZou): Partie | undefined {
  if (!peutRenaitre(partie, eq)) return undefined;
  renaitre(partie.renaissance, eq.renaissance, pieces(partie, eq));
  const neuve = creerPartie(eq, (partie.graine + PAS_DE_GRAINE) % 4294967296, partie.heure);
  neuve.renaissance = partie.renaissance;
  neuve.classement = partie.classement;
  neuve.album = partie.album;
  neuve.recettes = partie.recettes;
  neuve.defis = partie.defis;
  neuve.coffre = partie.coffre;
  neuve.venteDouble = partie.venteDouble;
  neuve.attentes = { ...partie.attentes, retour: 0 }; // le hérisson de l'ancien jardin ne se double plus
  neuve.meteo = partie.meteo;
  neuve.tempsJeu = partie.tempsJeu;
  ajouter(neuve.etat.stock, eq.monnaie, piecesDeDepart(neuve, eq));
  return neuve;
}
