// La renaissance de Tatou (règle de l'usine) : au fond du monde, Tatou peut renaître dans un puits neuf.
// Il reçoit des gemmes (commun/coeur/renaissance.ts) et garde : ses gemmes et ses boosts, l'album et ses récompenses
// déjà payées, les défis et le coffre du jour, les paliers de record déjà payés (pas de pièces gagnées deux fois)
// et l'attente des pubs. Tout le reste repart à zéro : pièces, sac, améliorations, robot, couches, puits.
import { ajouter, effetBoost, gemmesARecevoir, renaitre, plancher } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou } from "./equilibrage.ts";
import { fondDuMonde } from "./creuser.ts";
import { creerPartie, pieces } from "./partie.ts";
import type { Partie } from "./partie.ts";

// Un autre puits à chaque renaissance (un grand nombre premier ajouté à la graine).
const PAS_DE_GRAINE = 7919;

export function peutRenaitre(partie: Partie, eq: EquilibrageTatou): boolean {
  return fondDuMonde(partie, eq);
}

// Les gemmes que donnerait une renaissance maintenant.
export function gemmesSiRenaissance(partie: Partie, eq: EquilibrageTatou): number {
  return gemmesARecevoir(eq.renaissance, pieces(partie, eq));
}

// Les pièces de départ d'une partie après une renaissance (boost « depart »).
export function piecesDeDepart(partie: Partie, eq: EquilibrageTatou): number {
  return plancher(effetBoost(partie.renaissance, eq.renaissance, "depart"));
}

// Renaît : renvoie la partie neuve (undefined si le fond du monde n'est pas atteint). L'ancienne n'est plus à utiliser.
export function renaitreTatou(partie: Partie, eq: EquilibrageTatou): Partie | undefined {
  if (!peutRenaitre(partie, eq)) return undefined;
  renaitre(partie.renaissance, eq.renaissance, pieces(partie, eq));
  const neuve = creerPartie(eq, (partie.graine + PAS_DE_GRAINE) % 4294967296);
  neuve.renaissance = partie.renaissance;
  neuve.classement = partie.classement;
  neuve.album = partie.album;
  neuve.couchesCompletes = partie.couchesCompletes;
  neuve.defis = partie.defis;
  neuve.recordPaye = partie.recordPaye;
  neuve.dernierJourCoffre = partie.dernierJourCoffre;
  neuve.serie = partie.serie;
  neuve.gainCoffre = partie.gainCoffre;
  neuve.jourCoffreDouble = partie.jourCoffreDouble;
  neuve.venteDouble = partie.venteDouble;
  neuve.attentePubVente = partie.attentePubVente;
  neuve.depuisPubPause = partie.depuisPubPause;
  ajouter(neuve.etat.stock, eq.monnaie, piecesDeDepart(neuve, eq));
  return neuve;
}
