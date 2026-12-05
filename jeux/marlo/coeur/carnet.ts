// Le carnet : une page par poisson (combien de fois pêché, record de taille, pastilles des variantes obtenues).
// Chaque pastille : +2 % au prix de ce poisson (8 % au plus). Une eau complète paie une fois 50 × (numéro)².
import { minimum, puissance } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo } from "./equilibrage.ts";
import { poissonsDeLEau, numeroEau, poissonDe } from "./equilibrage.ts";
import type { Partie, Prise } from "./partie.ts";

export interface NouveauDansCarnet {
  nouveau: boolean; // premier de cette espèce
  record: boolean; // plus grand que l'ancien record (pas au premier)
  pastilles: string[]; // variantes obtenues pour la première fois sur ce poisson
  eauComplete: string; // "" sinon
  gain: number; // la récompense de l'eau complète
}

export function bonusCarnet(partie: Partie, eq: EquilibrageMarlo, poisson: string): number {
  const fiche = partie.carnet[poisson];
  if (fiche === undefined) return 0;
  let n = 0;
  for (const _ of fiche.pastilles) n += 1;
  return minimum(eq.carnet.bonusMax, n * eq.carnet.bonusParPastille);
}

// Note la prise ; paie l'eau complète. Rend ce qui est nouveau (et la récompense, déjà comptée dans les pièces).
export function noterPrise(partie: Partie, eq: EquilibrageMarlo, prise: Prise): NouveauDansCarnet {
  const avant = partie.carnet[prise.poisson];
  const fiche = avant ?? { pris: 0, record: 0, pastilles: [] };
  const resultat: NouveauDansCarnet = {
    nouveau: avant === undefined, record: avant !== undefined && prise.taille > fiche.record, pastilles: [], eauComplete: "", gain: 0,
  };
  fiche.pris += 1;
  if (prise.taille > fiche.record) fiche.record = prise.taille;
  for (const v of prise.variantes) {
    if (!fiche.pastilles.includes(v)) {
      fiche.pastilles.push(v);
      resultat.pastilles.push(v);
    }
  }
  partie.carnet[prise.poisson] = fiche;
  const eau = poissonDe(eq, prise.poisson)?.eau ?? "";
  if (eau !== "" && !partie.eauxCompletes.includes(eau) && poissonsDeLEau(eq, eau).every((p) => partie.carnet[p.id] !== undefined)) {
    partie.eauxCompletes.push(eau);
    resultat.eauComplete = eau;
    resultat.gain = eq.carnet.eauComplete * puissance(numeroEau(eq, eau), 2);
    partie.pieces += resultat.gain;
  }
  return resultat;
}

// Combien d'espèces pêchées sur le total.
export function progresCarnet(partie: Partie, eq: EquilibrageMarlo): { trouves: number; total: number } {
  let trouves = 0;
  let total = 0;
  for (const p of eq.ressources) {
    total += 1;
    if (partie.carnet[p.id] !== undefined) trouves += 1;
  }
  return { trouves, total };
}
