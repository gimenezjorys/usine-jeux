// Les bonus de tous les jeux (améliorations du 10 déc. 2026, docs/idees/ameliorations-dec-2026.md) :
// - le cadeau qui se remplit : toutes les `chargeSecondes` de jeu, un cadeau d'environ `gainSecondes` de gains ;
// - le boost « gains × 2 pendant 5 min », contre une pub choisie, au plus une fois toutes les `attenteSecondes`.
// L'état n'est pas sauvegardé : il repart à zéro à chaque ouverture du jeu (aucune migration).
// Les gains se lisent sur les pièces du joueur : chaque hausse compte, une dépense ne retire rien.
import { maximum, minimum, plancher } from "./nombres.ts";

export interface ReglageBonus {
  cadeau: { chargeSecondes: number; gainSecondes: number; minimum: number; multiplicateurPub: number };
  boost: { facteur: number; dureeSecondes: number; attenteSecondes: number; apresSecondes: number };
  fenetreRythmeSecondes: number; // le rythme de gains se mesure sur ces dernières secondes (à peu près)
}

export interface EtatBonus {
  vues: number; // les pièces vues la dernière fois (-1 : pas encore)
  gagnes: number; // les gains de la fenêtre de rythme
  temps: number; // la durée de cette fenêtre
  charge: number; // secondes de jeu dans le cadeau
  boost: number; // secondes de boost qui restent
  attenteBoost: number; // secondes avant le prochain boost possible
  joue: number; // secondes de jeu depuis l'ouverture
}

export function creerBonus(): EtatBonus {
  return { vues: -1, gagnes: 0, temps: 0, charge: 0, boost: 0, attenteBoost: 0, joue: 0 };
}

// À chaque image : les pièces du joueur. Renvoie les pièces à lui donner en plus (boost actif), déjà comptées comme vues.
export function suivreGains(etat: EtatBonus, reglage: ReglageBonus, pieces: number): number {
  if (etat.vues < 0) {
    etat.vues = pieces;
    return 0;
  }
  const hausse = pieces - etat.vues;
  etat.vues = pieces;
  if (hausse <= 0) return 0;
  etat.gagnes += hausse;
  if (etat.boost <= 0) return 0;
  const enPlus = hausse * (reglage.boost.facteur - 1);
  etat.vues = pieces + enPlus;
  return enPlus;
}

// Les pièces ont changé sans que ce soit un gain du jeu (cadeau, chargement, renaissance) : on repart de là.
export function recalerBonus(etat: EtatBonus, pieces: number): void {
  etat.vues = pieces;
}

// Le temps de jeu passe (rien quand le jeu est en pause ou qu'une fenêtre couvre l'écran).
export function avancerBonus(etat: EtatBonus, reglage: ReglageBonus, secondes: number): void {
  if (secondes <= 0) return;
  etat.joue += secondes;
  etat.charge = minimum(reglage.cadeau.chargeSecondes, etat.charge + secondes);
  etat.boost = maximum(0, etat.boost - secondes);
  etat.attenteBoost = maximum(0, etat.attenteBoost - secondes);
  etat.temps += secondes;
  const fenetre = reglage.fenetreRythmeSecondes;
  if (etat.temps > fenetre) {
    etat.gagnes = (etat.gagnes * fenetre) / etat.temps;
    etat.temps = fenetre;
  }
}

// Les pièces gagnées par seconde ces dernières minutes.
export function rythmeDeGains(etat: EtatBonus): number {
  return etat.temps > 0 ? etat.gagnes / etat.temps : 0;
}

export function cadeauPret(etat: EtatBonus, reglage: ReglageBonus): boolean {
  return etat.charge >= reglage.cadeau.chargeSecondes;
}

// De 0 (vide) à 1 (prêt).
export function remplissageCadeau(etat: EtatBonus, reglage: ReglageBonus): number {
  return minimum(1, etat.charge / reglage.cadeau.chargeSecondes);
}

// Les pièces du cadeau, sans pub.
export function valeurCadeau(etat: EtatBonus, reglage: ReglageBonus): number {
  return maximum(reglage.cadeau.minimum, plancher(rythmeDeGains(etat) * reglage.cadeau.gainSecondes));
}

// Ouvre le cadeau : renvoie les pièces à donner (0 s'il n'est pas prêt) et le remet à zéro.
export function ouvrirCadeau(etat: EtatBonus, reglage: ReglageBonus, avecPub: boolean): number {
  if (!cadeauPret(etat, reglage)) return 0;
  etat.charge = 0;
  return valeurCadeau(etat, reglage) * (avecPub ? reglage.cadeau.multiplicateurPub : 1);
}

export function boostPossible(etat: EtatBonus, reglage: ReglageBonus): boolean {
  return etat.boost <= 0 && etat.attenteBoost <= 0 && etat.joue >= reglage.boost.apresSecondes;
}

export function lancerBoost(etat: EtatBonus, reglage: ReglageBonus): void {
  etat.boost = reglage.boost.dureeSecondes;
  etat.attenteBoost = reglage.boost.dureeSecondes + reglage.boost.attenteSecondes;
}
