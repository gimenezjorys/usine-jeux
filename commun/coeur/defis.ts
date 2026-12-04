// Les défis du jour, pour tous les jeux. Le jeu passe seulement les modèles possibles pour cette partie
// (cible et récompense déjà calculées) ; le tirage prend le jour pour graine. Un nouveau jour : le jeu appelle
// tirerDefis, et les compteurs repartent de zéro ; les défis d'un autre jour ne comptent plus et ne paient plus.
import { creerHasard, entre } from "./hasard.ts";
import { estFini, maximum } from "./nombres.ts";

// Un modèle de défi, préparé par le jeu. id : un seul défi par id chaque jour.
export interface ModeleDefi {
  id: string;
  cible: number;
  recompense: number;
}

export interface DefiDuJour {
  id: string;
  cible: number;
  avance: number;
  paye: boolean;
  recompense: number;
}

// Ce que la partie garde des défis (sauvegardé). jour : -1 avant le premier tirage.
export interface EtatDefis {
  jour: number;
  liste: DefiDuJour[];
  coffreDorePaye: boolean;
}

export function creerDefis(): EtatDefis {
  return { jour: -1, liste: [], coffreDorePaye: false };
}

// nombre défis tirés parmi les modèles, avec le jour pour graine (tous les modèles s'il y en a moins).
export function tirerDefis(modeles: ModeleDefi[], jour: number, nombre: number): EtatDefis {
  if (!estFini(jour)) return creerDefis();
  const etat: EtatDefis = { jour, liste: [], coffreDorePaye: false };
  const hasard = creerHasard(jour);
  let restants = modeles.filter(() => true);
  let reste = 0;
  for (const _ of restants) reste += 1;
  let pris = 0;
  while (reste > 0 && pris < nombre) {
    const k = entre(hasard, 0, reste - 1);
    const choix = restants[k];
    if (choix === undefined) break;
    restants = restants.filter((_, i) => i !== k);
    reste -= 1;
    etat.liste.push({ id: choix.id, cible: choix.cible, avance: 0, paye: false, recompense: choix.recompense });
    pris += 1;
  }
  return etat;
}

// Fait avancer un défi du jour (ajoute valeur, ou garde la plus grande si auMoins) ; vrai s'il vient d'être rempli.
export function compterDefi(etat: EtatDefis, jour: number, id: string, valeur: number, auMoins = false): boolean {
  if (etat.jour !== jour || !estFini(valeur)) return false;
  const defi = etat.liste.find((d) => d.id === id);
  if (defi === undefined) return false;
  const dejaFait = defi.avance >= defi.cible;
  defi.avance = auMoins ? maximum(defi.avance, valeur) : defi.avance + valeur;
  return !dejaFait && defi.avance >= defi.cible;
}

// Paie un défi rempli, une seule fois ; renvoie sa récompense (0 sinon). Le jeu l'encaisse.
export function reclamerDefi(etat: EtatDefis, jour: number, id: string): number {
  if (etat.jour !== jour) return 0;
  const defi = etat.liste.find((d) => d.id === id);
  if (defi === undefined || defi.paye || defi.avance < defi.cible) return 0;
  defi.paye = true;
  return defi.recompense;
}

// Le coffre doré : prêt quand tous les défis du jour sont remplis.
export function coffreDore(etat: EtatDefis, jour: number): { pret: boolean; paye: boolean } {
  if (etat.jour !== jour) return { pret: false, paye: false };
  const pret = etat.liste.some(() => true) && etat.liste.every((d) => d.avance >= d.cible);
  return { pret, paye: etat.coffreDorePaye };
}

// Ouvre le coffre doré, une seule fois par jour ; vrai si c'est fait (le jeu paie alors).
export function ouvrirCoffreDore(etat: EtatDefis, jour: number): boolean {
  const coffre = coffreDore(etat, jour);
  if (!coffre.pret || coffre.paye) return false;
  etat.coffreDorePaye = true;
  return true;
}
