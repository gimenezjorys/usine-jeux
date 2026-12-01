// Hasard avec graine (mulberry32) : la même graine donne toujours la même suite.
// Remplace Math.random, absent du cœur.

export interface Hasard {
  etat: number;
}

export function creerHasard(graine: number): Hasard {
  return { etat: graine >>> 0 };
}

// Un nombre entre 0 (compris) et 1 (exclu).
export function tirer(hasard: Hasard): number {
  hasard.etat = (hasard.etat + 0x6d2b79f5) >>> 0;
  let t = hasard.etat;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// Un entier entre min et max, compris tous les deux.
export function entre(hasard: Hasard, min: number, max: number): number {
  return min + Math.floor(tirer(hasard) * (max - min + 1));
}
