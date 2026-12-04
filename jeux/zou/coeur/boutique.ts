// La boutique de graines : un réassort toutes les 5 minutes, tiré avec le numéro du réassort pour graine
// (le même pour tout le monde). Les graines « sans limite » des jardins ouverts sont toujours là.
import { creerHasard, tirer, entre, quantite, ajouter, retirer, aAssez, zoneOuverte, plancher, maximum, estFini } from "../../../commun/coeur/index.ts";
import type { Stock } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou, PlanteZou } from "./equilibrage.ts";
import { plante } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";
import type { Resultat } from "./jardin.ts";
import { reussi, refuse } from "./jardin.ts";

export interface Boutique {
  numero: number; // le numéro du réassort en cours
  avant: number; // secondes avant le prochain réassort
  stock: Stock; // les graines limitées qui restent
}

// Le stock du réassort `numero` : chaque plante tire sa chance et sa quantité, dans l'ordre de la liste, même
// celles des jardins fermés (le tirage reste le même pour tous) ; seules restent celles des jardins ouverts.
export function tirerStock(partie: Partie, eq: EquilibrageZou, numero: number): Stock {
  const hasard = creerHasard(numero);
  const stock: Stock = {};
  for (const p of eq.jardin.plantes) {
    const present = tirer(hasard) < p.boutique.chance;
    const n = entre(hasard, p.boutique.min, p.boutique.max);
    if (present && !p.boutique.sansLimite && n > 0 && zoneOuverte(partie.etat, p.zone)) stock[p.id] = n;
  }
  return stock;
}

export function creerBoutique(eq: EquilibrageZou): Boutique {
  return { numero: 0, avant: eq.jardin.boutique.reassortSecondes, stock: {} };
}

// Le compte à rebours ; un ou plusieurs réassorts passés (absence) : un seul tirage, avec le dernier numéro.
export function avancerBoutique(partie: Partie, eq: EquilibrageZou, secondes: number): boolean {
  if (!estFini(secondes) || secondes <= 0) return false;
  const periode = eq.jardin.boutique.reassortSecondes;
  const boutique = partie.boutique;
  boutique.avant -= secondes;
  if (boutique.avant > 0) return false;
  const passes = 1 + plancher(-boutique.avant / periode);
  boutique.numero += passes;
  boutique.avant += passes * periode;
  boutique.stock = tirerStock(partie, eq, boutique.numero);
  return true;
}

export interface ArticleBoutique {
  plante: string;
  prix: number;
  quantite: number; // 0 si sans limite
  sansLimite: boolean;
}

function enVente(partie: Partie, p: PlanteZou): boolean {
  return zoneOuverte(partie.etat, p.zone) && (p.boutique.sansLimite || quantite(partie.boutique.stock, p.id) > 0);
}

// Ce que montre la boutique, dans l'ordre des plantes, et le compte à rebours.
export function ouvrirBoutique(partie: Partie, eq: EquilibrageZou): { articles: ArticleBoutique[]; avantReassort: number } {
  const articles: ArticleBoutique[] = [];
  for (const p of eq.jardin.plantes) {
    if (!enVente(partie, p)) continue;
    const sansLimite = p.boutique.sansLimite;
    articles.push({ plante: p.id, prix: p.prixGraine, quantite: sansLimite ? 0 : quantite(partie.boutique.stock, p.id), sansLimite });
  }
  return { articles, avantReassort: maximum(0, partie.boutique.avant) };
}

// Achète `combien` graines (1 par défaut) : elles vont dans la poche.
export function acheterGraine(partie: Partie, eq: EquilibrageZou, idPlante: string, combien = 1): Resultat {
  const p = plante(eq, idPlante);
  if (p === undefined || !estFini(combien) || combien < 1 || combien !== plancher(combien)) return refuse("inconnu");
  if (!zoneOuverte(partie.etat, p.zone)) return refuse("jardinFerme");
  if (!p.boutique.sansLimite && quantite(partie.boutique.stock, p.id) < combien) return refuse("graineEpuisee");
  const prix = p.prixGraine * combien;
  if (!aAssez(partie.etat.stock, eq.monnaie, prix)) return refuse("pasAssezDePieces");
  retirer(partie.etat.stock, eq.monnaie, prix);
  if (!p.boutique.sansLimite) retirer(partie.boutique.stock, p.id, combien);
  ajouter(partie.poche, p.id, combien);
  return reussi();
}

// La pub « Réassort » : un réassort tout de suite (le compte à rebours repart), avec au moins une graine limitée
// du jardin ouvert le plus récent. Au plus une fois par attente.
export function reassortir(partie: Partie, eq: EquilibrageZou): Resultat {
  if (partie.attentes.reassort > 0) return refuse("attente");
  const boutique = partie.boutique;
  boutique.numero += 1;
  boutique.avant = eq.jardin.boutique.reassortSecondes;
  boutique.stock = tirerStock(partie, eq, boutique.numero);
  let recent = "";
  for (const zone of eq.zones) if (zoneOuverte(partie.etat, zone.id)) recent = zone.id;
  const rares = eq.jardin.plantes.filter((p) => p.zone === recent && !p.boutique.sansLimite);
  const premiere = rares[0];
  if (premiere !== undefined && !rares.some((p) => quantite(boutique.stock, p.id) > 0)) {
    boutique.stock[premiere.id] = maximum(1, premiere.boutique.min);
  }
  partie.attentes.reassort = eq.jardin.pubs.reassort.attenteSecondes;
  return reussi();
}
