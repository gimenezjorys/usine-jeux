// Les pubs récompensées et la pub de pause : quand on peut les proposer, et ce qu'elles donnent.
// Le cœur ne montre aucune pub : l'affichage demande au portail, et n'appelle doubler... ou offrir... que si
// la pub est allée au bout (refusée ou en échec : rien n'est appelé, rien n'est donné).
import { ajouter, aAssez, retirer, plancher, estFini } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou } from "./equilibrage.ts";
import { chargesMax } from "./dynamite.ts";
import { couchesOuvertes } from "./quotidien.ts";
import type { Partie } from "./partie.ts";

function donnerPieces(partie: Partie, eq: EquilibrageTatou, gain: number, multiplicateur: number): number {
  const bonus = plancher(gain * (multiplicateur - 1));
  if (bonus <= 0) return 0;
  ajouter(partie.etat.stock, eq.monnaie, bonus);
  return bonus;
}

// ---- « Robot × 2 » : une fois par retour, si le robot a gagné plus de robotMinimum pièces ----

// Un retour (chargement, onglet revenu) : le gain du robot pendant l'absence peut être doublé une fois.
export function noterRetour(partie: Partie, gain: number): void {
  partie.gainRetour = estFini(gain) && gain > 0 ? gain : 0;
}

export function peutDoublerRobot(partie: Partie, eq: EquilibrageTatou, gain: number): boolean {
  return estFini(gain) && gain > eq.creusage.pubs.robotMinimum && gain <= partie.gainRetour;
}

// Pub vue : ajoute le gain une fois de plus (× multiplicateurRobot) ; renvoie les pièces ajoutées.
export function doublerRobot(partie: Partie, eq: EquilibrageTatou, gain: number): number {
  if (!peutDoublerRobot(partie, eq, gain)) return 0;
  partie.gainRetour = 0;
  return donnerPieces(partie, eq, gain, eq.creusage.pubs.multiplicateurRobot);
}

// ---- « Coffre × 2 » : une fois par jour, juste après l'ouverture du coffre du jour ----

export function peutDoublerCoffre(partie: Partie, jour: number): boolean {
  return estFini(jour) && partie.dernierJourCoffre === jour && partie.jourCoffreDouble !== jour && partie.gainCoffre > 0;
}

export function doublerCoffre(partie: Partie, eq: EquilibrageTatou, jour: number): number {
  if (!peutDoublerCoffre(partie, jour)) return 0;
  partie.jourCoffreDouble = jour;
  return donnerPieces(partie, eq, partie.gainCoffre, eq.creusage.pubs.multiplicateurCoffre);
}

// ---- « +3 dynamites » : plus aucune charge, Tatou chez le marchand, la dynamite achetée ----

export function peutOffrirDynamites(partie: Partie, eq: EquilibrageTatou): boolean {
  return partie.charges < 1 && partie.lieu === "surface" && chargesMax(partie, eq) >= 1;
}

export function offrirDynamites(partie: Partie, eq: EquilibrageTatou): boolean {
  if (!peutOffrirDynamites(partie, eq)) return false;
  partie.charges += eq.creusage.pubs.dynamitesOffertes;
  return true;
}

// L'alternative sans pub, chez le marchand : une charge pour prixChargeParCouche × (couches ouvertes) pièces.
export function prixCharge(partie: Partie, eq: EquilibrageTatou): number {
  return eq.creusage.pubs.prixChargeParCouche * couchesOuvertes(partie, eq);
}

export function peutAcheterCharge(partie: Partie, eq: EquilibrageTatou): boolean {
  return partie.lieu === "surface" && partie.charges < chargesMax(partie, eq);
}

export function acheterCharge(partie: Partie, eq: EquilibrageTatou): boolean {
  if (!peutAcheterCharge(partie, eq)) return false;
  if (!retirer(partie.etat.stock, eq.monnaie, prixCharge(partie, eq))) return false;
  partie.charges += 1;
  return true;
}

// Le joueur a-t-il de quoi payer une charge ? (pour griser le bouton)
export function assezPourCharge(partie: Partie, eq: EquilibrageTatou): boolean {
  return aAssez(partie.etat.stock, eq.monnaie, prixCharge(partie, eq));
}

// ---- La pub de pause à l'arrivée chez le marchand ----

// secondesDePartie : depuis le lancement du jeu (donné par l'affichage). Jamais dans les pauseDebutSecondes
// premières secondes, et au moins pauseIntervalleSecondes de jeu depuis la dernière pub.
export function momentPubPause(partie: Partie, eq: EquilibrageTatou, secondesDePartie: number): boolean {
  const reglage = eq.creusage.pubs;
  return partie.lieu === "surface" && estFini(secondesDePartie) && secondesDePartie >= reglage.pauseDebutSecondes
    && partie.depuisPubPause >= reglage.pauseIntervalleSecondes;
}

// Une pub (de pause ou récompensée) vient d'être montrée : le compte repart de zéro.
export function notePubVue(partie: Partie): void {
  partie.depuisPubPause = 0;
}
