// Le poisson tiré au « ! » : poids par rareté (appât, porte-bonheur, condition des légendaires), sa taille, ses
// variantes, son prix et la rareté affichée « 1 sur X », arrondie joliment.
import { tirer, plancher, minimum, puissance } from "../../../commun/coeur/index.ts";
import type { Hasard } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo, PoissonEq, ConditionEq } from "./equilibrage.ts";
import { poissonsDeLEau, rareteDe, appatDe } from "./equilibrage.ts";
import type { Partie, Prise } from "./partie.ts";
import { meteoMarlo, momentMarlo } from "./temps.ts";

// Ce qui compte pour un tirage : l'appât lancé, le temps et la nuit au moment du « ! ».
export interface Conditions {
  appat: string;
  temps: string;
  nuit: boolean;
  porteBonheur: number;
  chance: boolean; // « Coup de chance » en cours : rares et légendaires × 2
}

export function conditionsDe(partie: Partie, eq: EquilibrageMarlo, appat: string): Conditions {
  return {
    appat,
    temps: meteoMarlo(partie, eq).temps,
    nuit: momentMarlo(partie, eq).nuit,
    porteBonheur: partie.niveaux.porteBonheur ?? 0,
    chance: partie.chance > 0,
  };
}

export function conditionRemplie(condition: ConditionEq | undefined, c: Conditions): boolean {
  if (condition === undefined) return true;
  if (condition.nuit === true && !c.nuit) return false;
  if (condition.temps !== undefined && condition.temps !== c.temps) return false;
  if (condition.appat !== undefined && condition.appat !== c.appat) return false;
  return true;
}

// Le poids de chaque poisson de l'eau : le poids de sa rareté, partagé entre les poissons de cette rareté.
export function poids(eq: EquilibrageMarlo, eau: string, c: Conditions): Array<{ poisson: PoissonEq; poids: number }> {
  const poissons = poissonsDeLEau(eq, eau);
  const appat = appatDe(eq, c.appat);
  const liste: Array<{ poisson: PoissonEq; poids: number }> = [];
  for (const p of poissons) {
    const rarete = rareteDe(eq, p.rarete);
    if (rarete === undefined || !conditionRemplie(p.condition, c)) continue;
    let memes = 0;
    for (const autre of poissons) if (autre.rarete === p.rarete) memes += 1;
    let w = rarete.poids / memes;
    if (p.rarete === "rare") w *= (appat?.rares ?? 1) * (1 + eq.peche.raresParPorteBonheur * c.porteBonheur);
    if (p.rarete === "legendaire") w *= appat?.legendaires ?? 1;
    if (c.chance && (p.rarete === "rare" || p.rarete === "legendaire")) w *= 2;
    liste.push({ poisson: p, poids: w });
  }
  return liste;
}

// La chance de chaque variante dans ces conditions.
export function chanceVariante(eq: EquilibrageMarlo, id: string, c: Conditions): number {
  const v = eq.variantes.find((x) => x.id === id);
  if (v === undefined) return 0;
  let chance = v.chance + (v.parPorteBonheur ?? 0) * c.porteBonheur;
  if (v.chanceNuit !== undefined && c.nuit) chance = v.chanceNuit;
  if (v.chanceTemps !== undefined && v.temps === c.temps) chance = v.chanceTemps;
  return chance;
}

// « 1 sur X » arrondi joliment : deux chiffres qui comptent (1 sur 1 234 devient 1 sur 1 200).
export function arrondiJoli(x: number): number {
  if (x < 20) return plancher(x + 0.5) < 1 ? 1 : plancher(x + 0.5);
  let pas = 1;
  while (x / pas >= 100) pas *= 10;
  return plancher(x / pas + 0.5) * pas;
}

// Le prix de base × taille × variantes (sans le carnet ni le poisson du jour, comptés à la vente).
export function prixDeBase(eq: EquilibrageMarlo, p: PoissonEq, taille: number, variantes: string[]): number {
  const part = minimum(1, (taille - p.tailleMin) / (p.tailleMax - p.tailleMin));
  let prix = p.prix * (eq.peche.tailleMultMin + (eq.peche.tailleMultMax - eq.peche.tailleMultMin) * (part < 0 ? 0 : part));
  for (const id of variantes) prix *= eq.variantes.find((v) => v.id === id)?.prix ?? 1;
  return prix;
}

// Tire le poisson, sa taille et ses variantes. undefined : rien ne mord dans cette eau (ne devrait pas arriver).
// forcer : ce poisson mord à coup sûr s'il le peut (la rareté affichée reste la vraie).
export function tirerPrise(eq: EquilibrageMarlo, eau: string, c: Conditions, hasard: Hasard, forcer = ""): Prise | undefined {
  const liste = poids(eq, eau, c);
  let total = 0;
  for (const x of liste) total += x.poids;
  if (total <= 0) return undefined;
  let r = tirer(hasard) * total;
  let choisi = liste[0];
  for (const x of liste) {
    choisi = x;
    if (r < x.poids) break;
    r -= x.poids;
  }
  choisi = liste.find((x) => x.poisson.id === forcer) ?? choisi;
  if (choisi === undefined) return undefined;
  const p = choisi.poisson;
  let chanceTotale = choisi.poids / total;
  const variantes: string[] = [];
  let taille = p.tailleMin + (p.tailleMax - p.tailleMin) * tirer(hasard);
  const geant = eq.variantes.find((v) => v.id === "geant");
  if (geant !== undefined && tirer(hasard) < geant.chance) {
    variantes.push("geant");
    chanceTotale *= geant.chance;
    const min = geant.tailleMin ?? 1;
    taille = p.tailleMax * (min + ((geant.tailleMax ?? min) - min) * tirer(hasard));
  }
  // Au plus une couleur : la plus chère obtenue.
  let couleur = "";
  let prixCouleur = 0;
  let chanceCouleur = 1;
  for (const v of eq.variantes) {
    if (v.id === "geant") continue;
    const chance = chanceVariante(eq, v.id, c);
    if (tirer(hasard) < chance && v.prix > prixCouleur) {
      couleur = v.id;
      prixCouleur = v.prix;
      chanceCouleur = chance;
    }
  }
  if (couleur !== "") {
    variantes.push(couleur);
    chanceTotale *= chanceCouleur;
  }
  taille = plancher(taille + 0.5);
  return {
    poisson: p.id,
    taille,
    variantes,
    prix: prixDeBase(eq, p, taille, variantes),
    unSur: arrondiJoli(1 / chanceTotale),
  };
}

// La première partie : tant qu'aucun légendaire n'est pêché, le premier qui peut mordre mord (la Koï sous la
// première pluie, l'Esturgeon la première nuit). "" sinon.
export function legendaireDeLaPremiere(partie: Partie, eq: EquilibrageMarlo, eau: string, c: Conditions): string {
  if (!partie.premiere.active || partie.premiere.legendaire === true) return "";
  const p = poissonsDeLEau(eq, eau).find((x) => x.rarete === "legendaire" && conditionRemplie(x.condition, c));
  return p?.id ?? "";
}

// Le prix d'un appât (le lot) selon le nombre d'eaux ouvertes.
export function prixAppat(eq: EquilibrageMarlo, prixBase: number, eauxOuvertes: number): number {
  return plancher(prixBase * puissance(eq.prixAppatParEau, eauxOuvertes - 1));
}
