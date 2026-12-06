// Un joueur simulé pour le test « 10 minutes » : il ferre à 0,3 s, touche au milieu de la zone verte une fois sur
// deux (l'autre fois, il touche à côté), garde au mieux ses 3 plus belles prises dans l'aquarium, vend quand le seau
// est plein, ouvre l'eau suivante dès qu'il peut et achète entre-temps les améliorations bon marché.
import { creerHasard, tirer } from "../../../../commun/coeur/index.ts";
import type { Hasard } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, avancerTemps, toucher, etatLigne, mettreEnAquarium, garderAuSeau, vendreSeau, seauPlein, prixVente,
  capaciteAquarium, prochaineEau, prixEau, ouvrirEau, coutMarlo, ameliorerMarlo, lireEvenements,
} from "../index.ts";
import type { EquilibrageMarlo, Partie } from "../index.ts";
import { HEURE } from "./outils.ts";

export interface Bilan {
  partie: Partie;
  ouvertures: Record<string, number>; // l'eau et la seconde de son ouverture
  prises: number;
  legendaires: number[]; // le temps joué de chaque légendaire pêché
}

const PAS = 0.05;
const AMELIORATIONS = ["canne", "moulinet", "seau", "aquarium"];

function ranger(p: Partie, eq: EquilibrageMarlo): void {
  const prise = p.prise;
  if (prise === undefined) return;
  if (p.aquarium.length < capaciteAquarium(p, eq)) {
    mettreEnAquarium(p, eq);
    return;
  }
  let moins = 0;
  p.aquarium.forEach((x, i) => { if (x.prix < (p.aquarium[moins]?.prix ?? 0)) moins = i; });
  if (prise.prix > (p.aquarium[moins]?.prix ?? 0)) {
    mettreEnAquarium(p, eq, moins);
    return;
  }
  if (seauPlein(p, eq)) vendreSeau(p, eq);
  garderAuSeau(p, eq);
}

function acheter(p: Partie, eq: EquilibrageMarlo, t: number, bilan: Bilan): void {
  const eau = prochaineEau(p, eq);
  const prix = eau === undefined ? undefined : prixEau(eq, eau);
  if (eau !== undefined && prix !== undefined) {
    const valeurSeau = p.seau.reduce((s, x) => s + prixVente(p, eq, x), 0);
    if (p.pieces + valeurSeau >= prix) {
      if (p.pieces < prix) vendreSeau(p, eq);
      if (ouvrirEau(p, eq, eau).ok) bilan.ouvertures[eau] = t;
      return;
    }
  }
  for (const id of AMELIORATIONS) {
    const cout = coutMarlo(p, eq, id);
    if (cout !== undefined && cout <= p.pieces && (prix === undefined || cout <= prix * 0.15)) ameliorerMarlo(p, eq, id);
  }
}

export function jouer(eq: EquilibrageMarlo, secondes: number, graine: number): Bilan {
  const p = creerPartie(eq, graine, HEURE);
  const bilan: Bilan = { partie: p, ouvertures: {}, prises: 0, legendaires: [] };
  jouerSeance(eq, bilan, secondes, HEURE, creerHasard(graine + 99), 0);
  return bilan;
}

// Une séance de `secondes` à partir de l'heure réelle `debut` ; `decalage` : le temps déjà joué (pour le bilan).
export function jouerSeance(eq: EquilibrageMarlo, bilan: Bilan, secondes: number, debut: number, de: Hasard, decalage: number): void {
  const p = bilan.partie;
  let intention = "";
  for (let t = 0; t < secondes; t += PAS) {
    avancerTemps(p, eq, PAS, debut + t);
    for (const e of lireEvenements(p)) {
      if (e.type === "prise" && e.rarete === "legendaire") bilan.legendaires.push(decalage + t);
    }
    const l = etatLigne(p, eq);
    if (l.phase === "repos" || l.phase === "prise" || l.phase === "fuite") {
      if (l.phase === "prise" && p.prise !== undefined) bilan.prises += 1;
      ranger(p, eq);
      if (seauPlein(p, eq)) vendreSeau(p, eq);
      acheter(p, eq, decalage + t, bilan);
      toucher(p, eq);
      intention = "";
    } else if (l.phase === "touche") {
      if (p.tempsJeu - p.ligne.mord >= 0.3) toucher(p, eq);
    } else if (l.phase === "combat") {
      if (intention === "") intention = tirer(de) < 0.5 ? "juste" : "cote";
      const centre = (l.zoneDebut + l.zoneFin) / 2;
      const marge = Math.max((l.zoneFin - l.zoneDebut) / 4, 0.07); // l'aiguille saute jusqu'à 0,125 par pas
      const dedans = l.aiguille >= l.zoneDebut && l.aiguille <= l.zoneFin;
      if (intention === "juste" && l.aiguille > centre - marge && l.aiguille < centre + marge) {
        toucher(p, eq);
        intention = "";
      } else if (intention === "cote" && !dedans && (l.aiguille < l.zoneDebut - 0.05 || l.aiguille > l.zoneFin + 0.05)) {
        toucher(p, eq);
        intention = "";
      }
    }
  }
}
