// La renaissance de Brosso (règle de l'usine) : la Colline aux étoiles ouverte et le Roi Grignote chassé après,
// Brosso peut recommencer plus fort. Gardés : gemmes et boosts, carnet, défis et coffre du jour, attentes des pubs.
// La ligue du classement est gardée aussi. Le reste repart à zéro (pièces, lucioles, plants, champs, lanternes, améliorations, numéro de la nuit).
import { effetBoost, gemmesARecevoir, renaitre, plancher, peutAcheterBoost, acheterBoost as acheterBoostCommun, coutBoost } from "../../../commun/coeur/index.ts";
import type { EquilibrageBrosso } from "./equilibrage.ts";
import type { Partie, Resultat } from "./partie.ts";
import { creerPartie, reussi, refuse } from "./partie.ts";

const PAS_DE_GRAINE = 7919;

export function peutRenaitre(partie: Partie): boolean {
  return partie.roiChasseApresColline && partie.phase !== "nuit";
}

export function gemmesSiRenaissance(partie: Partie, eq: EquilibrageBrosso): number {
  return gemmesARecevoir(eq.renaissance, partie.pieces);
}

export function piecesDeDepart(partie: Partie, eq: EquilibrageBrosso): number {
  return plancher(effetBoost(partie.renaissance, eq.renaissance, "depart"));
}

// Renaît : rend la partie neuve (undefined si ce n'est pas encore la fin). L'ancienne n'est plus à utiliser.
export function renaitreBrosso(partie: Partie, eq: EquilibrageBrosso): Partie | undefined {
  if (!peutRenaitre(partie)) return undefined;
  renaitre(partie.renaissance, eq.renaissance, partie.pieces);
  const neuve = creerPartie(eq, (partie.hasard.etat + PAS_DE_GRAINE) % 4294967296, partie.heure);
  neuve.renaissance = partie.renaissance;
  neuve.classement = partie.classement;
  neuve.carnet = partie.carnet;
  neuve.coffre = partie.coffre;
  neuve.defis = partie.defis;
  neuve.attentes = partie.attentes;
  neuve.premiere = { active: false };
  neuve.tempsJeu = partie.tempsJeu;
  neuve.pieces = piecesDeDepart(neuve, eq);
  return neuve;
}

export function prixBoost(partie: Partie, eq: EquilibrageBrosso, id: string): number | undefined {
  return coutBoost(partie.renaissance, eq.renaissance, id);
}

export function acheterBoost(partie: Partie, eq: EquilibrageBrosso, id: string): Resultat {
  if (!peutAcheterBoost(partie.renaissance, eq.renaissance, id)) return refuse(prixBoost(partie, eq, id) === undefined ? "max" : "pieces");
  acheterBoostCommun(partie.renaissance, eq.renaissance, id);
  return reussi();
}
