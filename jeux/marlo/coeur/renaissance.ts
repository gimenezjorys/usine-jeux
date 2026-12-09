// La renaissance de Marlo (règle de l'usine) : les Abysses ouvertes, Marlo peut repartir pour une nouvelle saison.
// Il reçoit des gemmes (commun/coeur/renaissance.ts) et garde : ses gemmes et ses boosts, son carnet et les
// récompenses d'eau déjà payées, le premier légendaire garanti déjà consommé, les défis et le coffre du jour,
// l'attente des pubs et les pubs en cours. Tout le reste repart à zéro : pièces, seau, appâts, améliorations,
// eaux, aquarium.
import { effetBoost, gemmesARecevoir, renaitre, plancher } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo } from "./equilibrage.ts";
import { prochaineEau } from "./boutique.ts";
import { creerPartie } from "./partie.ts";
import type { Partie } from "./partie.ts";

// Un autre hasard à chaque renaissance (un grand nombre premier ajouté à la graine).
const PAS_DE_GRAINE = 7919;

// Toutes les eaux sont ouvertes (les Abysses) : le jeu est fini, Marlo peut renaître.
export function peutRenaitre(partie: Partie, eq: EquilibrageMarlo): boolean {
  return prochaineEau(partie, eq) === undefined;
}

// Les gemmes que donnerait une renaissance maintenant.
export function gemmesSiRenaissance(partie: Partie, eq: EquilibrageMarlo): number {
  return gemmesARecevoir(eq.renaissance, partie.pieces);
}

// Les pièces de départ d'une saison après une renaissance (boost « depart »).
export function piecesDeDepart(partie: Partie, eq: EquilibrageMarlo): number {
  return plancher(effetBoost(partie.renaissance, eq.renaissance, "depart"));
}

// Renaît : renvoie la partie neuve (undefined si les Abysses ne sont pas ouvertes). L'ancienne n'est plus à utiliser.
export function renaitreMarlo(partie: Partie, eq: EquilibrageMarlo): Partie | undefined {
  if (!peutRenaitre(partie, eq)) return undefined;
  renaitre(partie.renaissance, eq.renaissance, partie.pieces);
  const neuve = creerPartie(eq, (partie.hasard.etat + PAS_DE_GRAINE) % 4294967296, partie.heure);
  neuve.renaissance = partie.renaissance;
  neuve.classement = partie.classement;
  neuve.carnet = partie.carnet;
  neuve.eauxCompletes = partie.eauxCompletes;
  neuve.premiere = { ...partie.premiere, active: false };
  neuve.coffre = partie.coffre;
  neuve.gainCoffre = partie.gainCoffre;
  neuve.defis = partie.defis;
  neuve.attentes = partie.attentes;
  neuve.chance = partie.chance;
  neuve.pluieMagique = partie.pluieMagique;
  neuve.venteDouble = partie.venteDouble;
  neuve.tempsJeu = partie.tempsJeu; // les attentes des pubs et de la ligne se comptent en temps joué
  neuve.vu = partie.vu;
  neuve.pieces = piecesDeDepart(neuve, eq);
  return neuve;
}
