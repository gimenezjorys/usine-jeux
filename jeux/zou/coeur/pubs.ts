// Ce dont les pubs récompensées de la fiche ont besoin. Le cœur dit quand une pub peut être proposée et donne la
// récompense ; l'affichage l'ouvre par le SDK du portail (commun/portails/) et n'appelle la récompense que si la
// pub a été vue jusqu'au bout. Les attentes sont dans partie.attentes (sauvées).
// « Pluie magique » : pluieMagique (meteo.ts) ; « Réassort » : reassortir (boutique.ts).
import { ajouter, plancher } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";
import type { Resultat } from "./jardin.ts";
import { reussi, refuse } from "./jardin.ts";

// Au plus toutes les 4 minutes, et seulement s'il n'y a pas déjà un temps en cours.
export function peutPluieMagique(partie: Partie): boolean {
  return partie.attentes.pluie <= 0 && partie.meteo.temps === "";
}

// Au plus toutes les 5 minutes.
export function peutReassort(partie: Partie): boolean {
  return partie.attentes.reassort <= 0;
}

// Au plus toutes les 3 minutes, et pas si la prochaine vente compte déjà double.
export function peutDoublerVente(partie: Partie): boolean {
  return partie.attentes.vente <= 0 && !partie.venteDouble;
}

// La prochaine vente compte double (vendrePanier).
export function doublerProchaineVente(partie: Partie, eq: EquilibrageZou): Resultat {
  if (!peutDoublerVente(partie)) return refuse("attente");
  partie.venteDouble = true;
  partie.attentes.vente = eq.jardin.pubs.venteDouble.attenteSecondes;
  return reussi();
}

// Dans la fenêtre du retour : une fois par retour, si le hérisson a rapporté au moins le minimum.
export function peutDoublerHerisson(partie: Partie, eq: EquilibrageZou): boolean {
  return partie.attentes.retour > 0 && partie.attentes.retour >= eq.jardin.pubs.herissonDouble.minimum;
}

// Rend les pièces ajoutées (0 si la pub ne pouvait pas être proposée).
export function doublerHerisson(partie: Partie, eq: EquilibrageZou): number {
  if (!peutDoublerHerisson(partie, eq)) return 0;
  const gain = plancher(partie.attentes.retour * (eq.jardin.pubs.herissonDouble.multiplicateur - 1));
  partie.attentes.retour = 0;
  ajouter(partie.etat.stock, eq.monnaie, gain);
  return gain;
}

// Dans la fenêtre du coffre du jour, une fois par jour.
export function peutDoublerCoffre(partie: Partie, jour: number): boolean {
  return partie.coffre.dernierJour === jour && partie.attentes.coffre > 0;
}

export function doublerCoffre(partie: Partie, eq: EquilibrageZou, jour: number): number {
  if (!peutDoublerCoffre(partie, jour)) return 0;
  const gain = plancher(partie.attentes.coffre * (eq.jardin.pubs.coffreDouble.multiplicateur - 1));
  partie.attentes.coffre = 0;
  ajouter(partie.etat.stock, eq.monnaie, gain);
  return gain;
}

// Pub de pause, après une vente (fiche, « Les pubs sur les portails ») : au plus toutes les 5 minutes, jamais dans
// les 3 premières minutes de la partie.
export function momentPubPause(partie: Partie, eq: EquilibrageZou): boolean {
  const reglage = eq.jardin.pubs.pause;
  return partie.tempsJeu >= reglage.debutSecondes && partie.attentes.pause >= reglage.intervalleSecondes;
}

// Une pub de pause vient d'être montrée : l'attente repart de zéro.
export function notePubVue(partie: Partie): void {
  partie.attentes.pause = 0;
}
