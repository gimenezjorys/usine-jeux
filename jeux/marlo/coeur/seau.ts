// Garder ou vendre : la carte de la prise va au seau ou à l'aquarium. Seau plein : la carte attend la vente.
// Aquarium plein : le poisson choisi sort et se vend à son prix (on ne perd jamais rien).
// Chaque poisson de l'aquarium rapporte son prix ÷ 600 par seconde, aussi hors ligne (partie.ts).
import { minimum, multiplicateurRenaissance } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo } from "./equilibrage.ts";
import type { Partie, Prise, Resultat } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";
import { bonusCarnet } from "./carnet.ts";
import { estPoissonDuJour } from "./quotidien.ts";
import { compterDefiMarlo } from "./defis.ts";

function taille<T>(liste: T[]): number {
  let n = 0;
  for (const _ of liste) n += 1;
  return n;
}

export function capaciteSeau(partie: Partie, eq: EquilibrageMarlo): number {
  return eq.seau.base + eq.seau.parNiveau * (partie.niveaux.seau ?? 0);
}

export function capaciteAquarium(partie: Partie, eq: EquilibrageMarlo): number {
  return minimum(eq.aquarium.max, eq.aquarium.base + eq.aquarium.parNiveau * (partie.niveaux.aquarium ?? 0));
}

// Le prix de vente d'une prise maintenant : son prix × le bonus du carnet × 2 si c'est le poisson du jour
// × la renaissance (bonus des renaissances et boost « fortune »).
export function prixVente(partie: Partie, eq: EquilibrageMarlo, prise: Prise): number {
  const jour = estPoissonDuJour(partie, eq, prise.poisson) ? eq.quotidien.poissonDuJour : 1;
  const renaissance = multiplicateurRenaissance(partie.renaissance, eq.renaissance, "fortune");
  return prise.prix * (1 + bonusCarnet(partie, eq, prise.poisson)) * jour * renaissance;
}

export function garderAuSeau(partie: Partie, eq: EquilibrageMarlo): Resultat {
  const prise = partie.prise;
  if (prise === undefined) return refuse("rien");
  if (taille(partie.seau) >= capaciteSeau(partie, eq)) return refuse("seauPlein");
  partie.seau.push(prise);
  partie.prise = undefined;
  return reussi();
}

// La carte va à l'aquarium. Plein : `sortie` (le numéro du poisson qui sort, à partir de 0) est vendu d'abord.
export function mettreEnAquarium(partie: Partie, eq: EquilibrageMarlo, sortie?: number): Resultat {
  const prise = partie.prise;
  if (prise === undefined) return refuse("rien");
  let gain = 0;
  if (taille(partie.aquarium) >= capaciteAquarium(partie, eq)) {
    const sort = sortie === undefined ? undefined : partie.aquarium[sortie];
    if (sort === undefined) return refuse("aquariumPlein");
    gain = prixVente(partie, eq, sort);
    partie.pieces += gain;
    partie.aquarium = partie.aquarium.filter((_, i) => i !== sortie);
  }
  partie.aquarium.push(prise);
  partie.prise = undefined;
  return reussi(gain);
}

// Vend tout le seau à l'étal. Rend les pièces gagnées.
export function vendreSeau(partie: Partie, eq: EquilibrageMarlo): Resultat {
  if (taille(partie.seau) === 0) return refuse("seauVide");
  let gain = 0;
  for (const p of partie.seau) gain += prixVente(partie, eq, p);
  if (partie.venteDouble) {
    gain *= eq.pubs.venteDouble.multiplicateur;
    partie.venteDouble = false;
  }
  partie.seau = [];
  partie.pieces += gain;
  compterDefiMarlo(partie, eq, "vendre", gain, true);
  return reussi(gain);
}

// Pièces par seconde de tout l'aquarium (sans le poisson du jour : il ne compte qu'à la vente), × la renaissance
// (bonus des renaissances et boost « production ») : en jeu comme hors ligne.
export function gainAquarium(partie: Partie, eq: EquilibrageMarlo): number {
  let total = 0;
  for (const p of partie.aquarium) total += (p.prix * (1 + bonusCarnet(partie, eq, p.poisson))) / eq.aquarium.diviseur;
  return total * multiplicateurRenaissance(partie.renaissance, eq.renaissance, "production");
}

export function remplissageSeau(partie: Partie): number {
  return taille(partie.seau);
}
