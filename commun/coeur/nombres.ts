// Petits calculs sans Math : roblox-ts ne connaît pas Math, et Node ne connaît pas math.
// Ces fonctions donnent le même résultat en JavaScript et en Luau.

// Arrondi vers le bas (comme Math.floor).
export function plancher(x: number): number {
  const reste = x % 1;
  return reste < 0 ? x - reste - 1 : x - reste;
}

// base multipliée par elle-même `exposant` fois (exposant entier, 0 ou plus).
export function puissance(base: number, exposant: number): number {
  let resultat = 1;
  for (let i = 0; i < exposant; i++) resultat *= base;
  return resultat;
}

// Vrai pour un vrai nombre fini : ni absent, ni NaN, ni infini (sans typeof, absent de roblox-ts).
// x + 0 === x écarte aussi un texte ou un vide venu d'un JSON abîmé ; x - x === 0 écarte NaN et l'infini.
export function estFini(x: number | undefined): x is number {
  return x !== undefined && x + 0 === x && x - x === 0;
}

// Le plus petit et le plus grand de deux nombres.
export function minimum(a: number, b: number): number {
  return a < b ? a : b;
}

export function maximum(a: number, b: number): number {
  return a > b ? a : b;
}
