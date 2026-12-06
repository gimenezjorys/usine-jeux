// La renaissance (règle de l'usine : chaque jeu en a une, CLAUDE.md). Quand le joueur a fini le jeu, il peut tout
// recommencer : il reçoit des gemmes, garde ses boosts permanents, et chaque renaissance augmente tous ses gains.
// Le cœur commun calcule ; chaque jeu dit quand on peut renaître (fini), ce qui repart à zéro, et où s'applique
// chaque boost. Les chiffres : section `renaissance` de jeux/<nom>/equilibrage.json.
import type { Niveaux } from "./boucle.ts";
import { estFini, maximum, minimum, plancher, puissance } from "./nombres.ts";

export interface BoostRenaissance {
  id: string; // nom libre ("fortune", "vitesse", "production", "depart") : le jeu dit où il agit
  effetParNiveau: number; // 0,1 = +10 % par niveau (pour un départ : pièces par niveau)
  coutBase: number; // gemmes du niveau 1
  facteurCout: number; // le prix est multiplié par ce facteur à chaque niveau
  niveauMax: number;
}

export interface ReglageRenaissance {
  gemmesBase: number; // gemmes reçues à chaque renaissance
  piecesPalier: number; // +1 gemme si le joueur a au moins ces pièces en renaissant...
  facteurPalier: number; // ...+1 de plus à chaque fois qu'il a ce facteur de plus...
  gemmesPaliersMax: number; // ...au plus ce nombre de gemmes en plus
  bonusParRenaissance: number; // 0,25 : tous les gains × (1 + 0,25 × nombre de renaissances)
  boosts: BoostRenaissance[];
}

export interface EtatRenaissance {
  nombre: number; // renaissances faites
  gemmes: number; // gemmes à dépenser
  boosts: Niveaux; // niveau de chaque boost acheté
}

export function creerRenaissance(): EtatRenaissance {
  return { nombre: 0, gemmes: 0, boosts: {} };
}

// Les gemmes qu'une renaissance donnerait maintenant : la base, plus une par palier de pièces atteint.
export function gemmesARecevoir(reglage: ReglageRenaissance, pieces: number): number {
  let bonus = 0;
  let palier = reglage.piecesPalier;
  while (estFini(pieces) && palier > 0 && pieces >= palier && bonus < reglage.gemmesPaliersMax) {
    bonus += 1;
    if (reglage.facteurPalier <= 1) break;
    palier *= reglage.facteurPalier;
  }
  return reglage.gemmesBase + bonus;
}

// Renaît : ajoute les gemmes, compte la renaissance ; renvoie les gemmes reçues. Le jeu remet sa partie à zéro.
export function renaitre(etat: EtatRenaissance, reglage: ReglageRenaissance, pieces: number): number {
  const gemmes = gemmesARecevoir(reglage, pieces);
  etat.gemmes += gemmes;
  etat.nombre += 1;
  return gemmes;
}

function trouverBoost(reglage: ReglageRenaissance, id: string): BoostRenaissance | undefined {
  return reglage.boosts.find((b) => b.id === id);
}

export function niveauBoost(etat: EtatRenaissance, id: string): number {
  return etat.boosts[id] ?? 0;
}

// Le prix du niveau suivant, en gemmes (undefined : boost inconnu ou au maximum).
export function coutBoost(etat: EtatRenaissance, reglage: ReglageRenaissance, id: string): number | undefined {
  const boost = trouverBoost(reglage, id);
  if (boost === undefined) return undefined;
  const n = niveauBoost(etat, id);
  if (n >= boost.niveauMax) return undefined;
  return plancher(boost.coutBase * puissance(boost.facteurCout, n) + 0.5);
}

export function peutAcheterBoost(etat: EtatRenaissance, reglage: ReglageRenaissance, id: string): boolean {
  const cout = coutBoost(etat, reglage, id);
  return cout !== undefined && etat.gemmes >= cout;
}

// Achète le niveau suivant d'un boost ; dit si c'est fait.
export function acheterBoost(etat: EtatRenaissance, reglage: ReglageRenaissance, id: string): boolean {
  const cout = coutBoost(etat, reglage, id);
  if (cout === undefined || etat.gemmes < cout) return false;
  etat.gemmes -= cout;
  etat.boosts[id] = niveauBoost(etat, id) + 1;
  return true;
}

// L'effet d'un boost : effetParNiveau × niveau (0 s'il est inconnu ou pas acheté).
export function effetBoost(etat: EtatRenaissance, reglage: ReglageRenaissance, id: string): number {
  const boost = trouverBoost(reglage, id);
  return boost === undefined ? 0 : boost.effetParNiveau * niveauBoost(etat, id);
}

// Le multiplicateur de tous les gains : (1 + bonus × renaissances) × (1 + effet du boost `idBoost`, s'il est donné).
export function multiplicateurRenaissance(etat: EtatRenaissance, reglage: ReglageRenaissance, idBoost?: string): number {
  const base = 1 + reglage.bonusParRenaissance * etat.nombre;
  return idBoost === undefined ? base : base * (1 + effetBoost(etat, reglage, idBoost));
}

function entierPositif(n: number | undefined): number {
  return estFini(n) && n >= 0 ? plancher(n) : 0;
}

// Relit l'état d'une sauvegarde (absent ou abîmé : une renaissance vierge) ; les niveaux sont bornés par l'équilibrage.
export function lireRenaissance(reglage: ReglageRenaissance, brute: EtatRenaissance | undefined): EtatRenaissance {
  const etat = creerRenaissance();
  if (brute === undefined) return etat;
  etat.nombre = entierPositif(brute.nombre);
  etat.gemmes = entierPositif(brute.gemmes);
  for (const boost of reglage.boosts) {
    const n = minimum(entierPositif(brute.boosts?.[boost.id]), maximum(boost.niveauMax, 0));
    if (n > 0) etat.boosts[boost.id] = n;
  }
  return etat;
}

// Une copie prête à sauvegarder (seulement les boosts de l'équilibrage, sans parcourir l'objet : roblox-ts).
export function copierRenaissance(etat: EtatRenaissance, reglage: ReglageRenaissance): EtatRenaissance {
  const boosts: Niveaux = {};
  for (const boost of reglage.boosts) {
    const n = niveauBoost(etat, boost.id);
    if (n > 0) boosts[boost.id] = n;
  }
  return { nombre: etat.nombre, gemmes: etat.gemmes, boosts };
}
