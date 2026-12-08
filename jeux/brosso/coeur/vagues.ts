// Les vagues (N1) : qui arrive, quand, avec quelle solidité. Écrit pour ne rien savoir de Brosso, pour que le cœur
// commun puisse le reprendre (DEMANDE à Paulin, jeu n°5). Même graine, même numéro : même vague.
import { creerHasard, tirer, minimum, plancher, puissance } from "../../../commun/coeur/index.ts";

export interface SorteVague {
  id: string;
  des: number; // permise à partir de ce numéro
  poids: number; // poids du tirage ordinaire (0 : jamais tirée ainsi)
  unSur?: number; // rare : chaque arrivée a une chance sur N d'être de cette sorte
  chefTous?: number; // chef : arrive en dernier, les numéros multiples de ce nombre
}

export interface ReglageVague {
  base: number;
  pas: number; // + pas × numéro
  max: number;
  dureeSecondes: number; // les arrivées s'étalent sur cette durée
  facteurSolidite: number; // solidité = facteur ^ numéro
  sortes: SorteVague[];
}

export interface Arrivee {
  sorte: string;
  temps: number; // secondes après le début de la vague
  solidite: number; // à multiplier par l'ombre de la sorte
}

function tirerSorte(sortes: SorteVague[], numero: number, r: number): string {
  let total = 0;
  for (const s of sortes) if (s.des <= numero && s.poids > 0) total += s.poids;
  let reste = r * total;
  let choisie = "";
  for (const s of sortes) {
    if (s.des > numero || s.poids <= 0) continue;
    if (choisie === "") choisie = s.id;
    if (reste < s.poids) return s.id;
    reste -= s.poids;
  }
  return choisie;
}

export function nombreDArrivees(reglage: ReglageVague, numero: number): number {
  return minimum(reglage.max, plancher(reglage.base + reglage.pas * numero));
}

export function preparerVague(reglage: ReglageVague, numero: number, graine: number): Arrivee[] {
  const hasard = creerHasard(graine + numero * 7919);
  const n = nombreDArrivees(reglage, numero);
  const solidite = puissance(reglage.facteurSolidite, numero);
  const liste: Arrivee[] = [];
  for (let i = 0; i < n; i++) {
    let sorte = tirerSorte(reglage.sortes, numero, tirer(hasard));
    for (const s of reglage.sortes) {
      if (s.unSur !== undefined && s.unSur > 0 && s.des <= numero && tirer(hasard) < 1 / s.unSur) sorte = s.id;
    }
    const temps = n <= 1 ? 0 : (reglage.dureeSecondes * i) / (n - 1);
    liste.push({ sorte, temps, solidite });
  }
  for (const s of reglage.sortes) {
    if (s.chefTous !== undefined && s.chefTous > 0 && numero >= s.des && numero % s.chefTous === 0) {
      liste.push({ sorte: s.id, temps: reglage.dureeSecondes + 3, solidite });
    }
  }
  return liste;
}
