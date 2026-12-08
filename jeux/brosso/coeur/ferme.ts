// Le jour : les plants poussent, on cueille, le panier se remplit, on vend à l'étal ; plants, améliorations, champs.
import { tirer, puissance, minimum, maximum, multiplicateurRenaissance, plancher } from "../../../commun/coeur/index.ts";
import type { EquilibrageBrosso, ChampEq } from "./equilibrage.ts";
import { champDe, champDuFruit, ameliorationDe, taille } from "./equilibrage.ts";
import type { Partie, Champ, Plant, Resultat } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";
import { emettre } from "./evenements.ts";
import { compterDefiBrosso, noterFruitOr, estFruitDuJour } from "./vie.ts";

export function nouveauChamp(eq: EquilibrageBrosso, id: string, plants: number): Champ {
  const liste: Plant[] = [];
  for (let i = 0; i < minimum(plants, eq.ferme.placesParChamp); i++) liste.push({ progres: 0, murs: 0, ors: 0 });
  return { id, plants: liste };
}

export function niveauDe(partie: Partie, id: string): number {
  return partie.niveaux[id] ?? 0;
}

function effet(partie: Partie, eq: EquilibrageBrosso, id: string): number {
  return (ameliorationDe(eq, id)?.effet ?? 0) * niveauDe(partie, id);
}

// La pousse d'un fruit de ce champ, en secondes (Arrosoir, « Pousse × 2 », boost « vitesse »).
export function pousseDe(partie: Partie, eq: EquilibrageBrosso, c: ChampEq): number {
  const arrosoir = maximum(0.25, 1 - effet(partie, eq, "arrosoir"));
  const double = partie.pousseDouble > 0 ? 2 : 1;
  return (c.pousseSecondes * arrosoir) / double / multiplicateurRenaissance(partie.renaissance, eq.renaissance, "vitesse");
}

export function capacitePanier(partie: Partie, eq: EquilibrageBrosso): number {
  const a = ameliorationDe(eq, "panier");
  return (a?.depart ?? 20) + (a?.effet ?? 10) * niveauDe(partie, "panier");
}

export function remplissagePanier(partie: Partie): number {
  let n = 0;
  for (const l of partie.panier) n += l.n;
  return n;
}

export function panierPlein(partie: Partie, eq: EquilibrageBrosso): boolean {
  return remplissagePanier(partie) >= capacitePanier(partie, eq);
}

function ajouterAuPanier(partie: Partie, fruit: string, dore: boolean): void {
  let ligne = partie.panier.find((l) => l.fruit === fruit);
  if (ligne === undefined) {
    ligne = { fruit, n: 0, ors: 0 };
    partie.panier.push(ligne);
  }
  ligne.n += 1;
  if (dore) ligne.ors += 1;
}

// Les plants poussent (aussi la nuit) ; l'Épouvantail cueille le jour.
export function faireTournerLaFerme(partie: Partie, eq: EquilibrageBrosso, dt: number): void {
  for (const champ of partie.champs) {
    const c = champDe(eq, champ.id);
    if (c === undefined) continue;
    const pousse = pousseDe(partie, eq, c);
    for (const p of champ.plants) {
      if (p.murs >= eq.ferme.fruitsParPlant) continue;
      p.progres += dt;
      while (p.progres >= pousse && p.murs < eq.ferme.fruitsParPlant) {
        p.progres -= pousse;
        p.murs += 1;
        if (tirer(partie.hasard) < eq.ferme.chanceOr) p.ors += 1;
      }
      if (p.murs >= eq.ferme.fruitsParPlant) p.progres = 0;
    }
  }
  epouvantail(partie, eq, dt);
}

function epouvantail(partie: Partie, eq: EquilibrageBrosso, dt: number): void {
  const n = niveauDe(partie, "epouvantail");
  if (n <= 0 || (partie.phase !== "jour" && partie.phase !== "crepuscule")) return;
  const a = ameliorationDe(eq, "epouvantail");
  const toutes = (a?.depart ?? 4) * puissance(1 - (a?.effet ?? 0.08), n - 1);
  partie.epouvantail += dt;
  if (partie.epouvantail < toutes) return;
  partie.epouvantail = 0;
  // Le fruit mûr le plus cher de la ferme.
  let meilleur: { champ: Champ; place: number; prix: number } | undefined;
  for (const champ of partie.champs) {
    const prix = champDe(eq, champ.id)?.prixFruit ?? 0;
    let place = 0;
    for (const p of champ.plants) {
      if (p.murs > 0 && (meilleur === undefined || prix > meilleur.prix)) meilleur = { champ, place, prix };
      place += 1;
    }
  }
  if (meilleur !== undefined) cueillir(partie, eq, meilleur.champ.id, meilleur.place);
}

// Toucher un plant : un fruit mûr va au panier (les fruits d'or d'abord). Le jour (et au crépuscule) seulement.
export function cueillir(partie: Partie, eq: EquilibrageBrosso, champId: string, place: number): Resultat {
  if (partie.phase === "nuit" || partie.phase === "aube") return refuse("pasLeJour");
  const champ = partie.champs.find((c) => c.id === champId);
  const c = champDe(eq, champId);
  if (champ === undefined || c === undefined) return refuse("champFerme");
  let i = 0;
  let plant: Plant | undefined;
  for (const p of champ.plants) {
    if (i === place) plant = p;
    i += 1;
  }
  if (plant === undefined || plant.murs <= 0) return refuse("rien");
  if (panierPlein(partie, eq)) return refuse("panierPlein");
  const dore = plant.ors > 0;
  plant.murs -= 1;
  if (dore) plant.ors -= 1;
  ajouterAuPanier(partie, c.fruit, dore);
  emettre(partie.evenements, { type: "cueilli", champ: champId, place, fruit: c.fruit, dore });
  compterDefiBrosso(partie, eq, "cueillir", 1);
  if (dore) noterFruitOr(partie, c.fruit);
  return reussi();
}

// Le prix d'un fruit à l'étal (fruit d'or, fruit du jour, boost « fortune »).
export function prixFruit(partie: Partie, eq: EquilibrageBrosso, fruit: string, dore: boolean): number {
  const c = champDuFruit(eq, fruit);
  if (c === undefined) return 0;
  const jour = estFruitDuJour(partie, eq, fruit) ? eq.quotidien.fruitDuJour : 1;
  const m = dore ? eq.ferme.multiplicateurOr : 1;
  return c.prixFruit * m * jour * multiplicateurRenaissance(partie.renaissance, eq.renaissance, "fortune");
}

export function valeurPanier(partie: Partie, eq: EquilibrageBrosso): number {
  let total = 0;
  for (const l of partie.panier) total += prixFruit(partie, eq, l.fruit, false) * (l.n - l.ors) + prixFruit(partie, eq, l.fruit, true) * l.ors;
  return total;
}

export function vendrePanier(partie: Partie, eq: EquilibrageBrosso): Resultat {
  if (remplissagePanier(partie) <= 0) return refuse("panierVide");
  const double = partie.venteDouble;
  const gain = plancher(valeurPanier(partie, eq) * (double ? 2 : 1));
  partie.venteDouble = false;
  partie.panier = [];
  partie.pieces += gain;
  emettre(partie.evenements, { type: "vente", gain, double });
  compterDefiBrosso(partie, eq, "vendre", gain, true);
  return reussi(gain);
}

// Ce que la ferme rapporte par seconde (hors ligne : comme si tout était cueilli et vendu).
export function gainParSeconde(partie: Partie, eq: EquilibrageBrosso): number {
  let total = 0;
  for (const champ of partie.champs) {
    const c = champDe(eq, champ.id);
    if (c === undefined) continue;
    total += (taille(champ.plants) * prixFruit(partie, eq, c.fruit, false)) / pousseDe(partie, eq, c);
  }
  return total;
}

// Un plant de plus dans un champ (8 places).
export function coutPlant(partie: Partie, eq: EquilibrageBrosso, champId: string): number | undefined {
  const champ = partie.champs.find((c) => c.id === champId);
  const c = champDe(eq, champId);
  if (champ === undefined || c === undefined) return undefined;
  const n = taille(champ.plants);
  if (n >= eq.ferme.placesParChamp) return undefined;
  return plancher(c.prixPlant * puissance(eq.ferme.facteurPrixPlant, n));
}

export function acheterPlant(partie: Partie, eq: EquilibrageBrosso, champId: string): Resultat {
  if (!partie.champs.some((c) => c.id === champId)) return refuse("champFerme");
  const cout = coutPlant(partie, eq, champId);
  if (cout === undefined) return refuse("pleine");
  if (partie.pieces < cout) return refuse("pieces");
  partie.pieces -= cout;
  partie.champs.find((c) => c.id === champId)?.plants.push({ progres: 0, murs: 0, ors: 0 });
  return reussi();
}

// Les améliorations payées en pièces : panier, arrosoir, lanterneBrosso, grenier, epouvantail.
export function coutBrosso(partie: Partie, eq: EquilibrageBrosso, id: string): number | undefined {
  const a = ameliorationDe(eq, id);
  if (a === undefined) return undefined;
  const n = niveauDe(partie, id);
  if (n >= a.max) return undefined;
  return plancher(a.base * puissance(a.facteur, n));
}

export function ameliorerBrosso(partie: Partie, eq: EquilibrageBrosso, id: string): Resultat {
  if (ameliorationDe(eq, id) === undefined) return refuse("inconnu");
  const cout = coutBrosso(partie, eq, id);
  if (cout === undefined) return refuse("max");
  if (partie.pieces < cout) return refuse("pieces");
  partie.pieces -= cout;
  partie.niveaux[id] = niveauDe(partie, id) + 1;
  return reussi();
}

export function prochainChamp(partie: Partie, eq: EquilibrageBrosso): ChampEq | undefined {
  return eq.zones.find((z) => !partie.champs.some((c) => c.id === z.id));
}

export function prixChamp(eq: EquilibrageBrosso, id: string): number | undefined {
  return champDe(eq, id)?.prix;
}

// Les champs s'ouvrent dans l'ordre ; un champ neuf arrive avec 2 plants.
export function ouvrirChamp(partie: Partie, eq: EquilibrageBrosso, id: string): Resultat {
  if (partie.champs.some((c) => c.id === id)) return refuse("dejaOuvert");
  const suivant = prochainChamp(partie, eq);
  if (suivant === undefined || suivant.id !== id) return refuse("ordre");
  if (partie.pieces < suivant.prix) return refuse("pieces");
  partie.pieces -= suivant.prix;
  partie.champs.push(nouveauChamp(eq, id, eq.ferme.plantsDeDepart));
  partie.champ = id;
  partie.pause = true;
  emettre(partie.evenements, { type: "champOuvert", champ: id });
  return reussi();
}

export function changerChamp(partie: Partie, id: string): Resultat {
  if (!partie.champs.some((c) => c.id === id)) return refuse("champFerme");
  partie.champ = id;
  return reussi();
}

export function nombreDeChamps(partie: Partie): number {
  return taille(partie.champs);
}
