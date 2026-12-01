// PROVISOIRE (mission U3) : version de commun/coeur/hasard.ts proposée à Paulin. Mêmes tirages, sans Math.
// Testée : 1,2 million de tirages identiques à la version actuelle, et compile en roblox-ts. À supprimer une fois copiée.
// Hasard avec graine (mulberry32) : la même graine donne toujours la même suite.
// Remplace Math.random, absent du cœur. Pas de Math du tout : roblox-ts ne le connaît pas.

export interface Hasard {
  etat: number;
}

export function creerHasard(graine: number): Hasard {
  return { etat: graine >>> 0 };
}

// Multiplication sur 32 bits (comme Math.imul), en deux moitiés de 16 bits pour rester exacte.
function multiplier32(a: number, b: number): number {
  const aHaut = (a >>> 16) & 0xffff;
  const aBas = a & 0xffff;
  const bBas = b & 0xffff;
  const b32 = b >>> 0;
  return (aBas * b32 + ((aHaut * bBas) & 0xffff) * 65536) >>> 0;
}

// Arrondi vers le bas (comme Math.floor), juste en JavaScript comme en Luau.
export function plancher(x: number): number {
  const reste = x % 1;
  return reste < 0 ? x - reste - 1 : x - reste;
}

// Un nombre entre 0 (compris) et 1 (exclu).
export function tirer(hasard: Hasard): number {
  hasard.etat = (hasard.etat + 0x6d2b79f5) >>> 0;
  let t = hasard.etat;
  t = multiplier32(t ^ (t >>> 15), t | 1);
  t ^= t + multiplier32(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// Un entier entre min et max, compris tous les deux.
export function entre(hasard: Hasard, min: number, max: number): number {
  return min + plancher(tirer(hasard) * (max - min + 1));
}
