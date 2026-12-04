// PROVISOIRE : le cœur du jardin en attendant J2 (jeux/zou/coeur/). Mêmes noms que la liste « Noms partagés »
// de J2 ; quand J2 sera dans main, le web importe ../coeur/index.ts à la place de ce fichier, et ce fichier part.
// Les chiffres viennent de provisoire.json (ceux de la fiche). Chaque action rend { ok, raison } :
// le web affiche la raison (raisons.<raison> dans les textes), il ne recalcule aucune règle.
import { coffreDuJour, creerCoffre, creerHasard, entre, tirageDuJour, tirer } from "../../../commun/coeur/index.ts";
import type { EtatCoffre } from "../../../commun/coeur/index.ts";
import eqBrut from "./provisoire.json" with { type: "json" };

export type EquilibrageZou = typeof eqBrut;
export const equilibrageZou: EquilibrageZou = eqBrut;
export type IdPlante = keyof EquilibrageZou["plantes"];
export type IdAmelioration = keyof EquilibrageZou["ameliorations"];
export const AMELIORATIONS = Object.keys(eqBrut.ameliorations) as IdAmelioration[];

// Une parcelle : plante "" quand elle est vide. mutations : rempli par J4 (vide ici).
export interface Parcelle {
  plante: string;
  plantee: number; // le temps de la partie au moment de planter
  recoltes: number; // récoltes déjà faites
  mutations: string[];
}

export interface Recolte {
  plante: string;
  mutations: string[];
}

export interface Partie {
  pieces: number;
  poche: Record<string, number>; // graines en poche
  panier: Recolte[];
  niveaux: Record<string, number>;
  jardins: number; // jardins ouverts (1 au départ)
  parcelles: Parcelle[];
  temps: number; // secondes de jeu depuis le début : les plantes poussent avec lui, hors ligne compris
  reassort: { numero: number; bonus: number; stock: Record<string, number> };
  coffre: EtatCoffre;
  // Les champs de J4 et J7, déjà là et vides : la sauvegarde version 1 ne change plus.
  album: Record<string, { recoltes: number; pastilles: string[] }>;
  recettes: string[];
  defis: { jour: number; compteurs: number[]; reclames: boolean[] };
  attentesPubs: Record<string, number>;
  meteo: { sorte: string; fin: number };
}

export interface Resultat {
  ok: boolean;
  raison: string; // "" quand ok
}

export type EtatPlante = "vide" | "graine" | "pousse" | "mure";
export interface VuParcelle {
  etat: EtatPlante;
  plante: string;
  progres: number; // 0 à 1 vers la prochaine récolte
  reste: number; // secondes avant la prochaine récolte
}

const rate = (raison: string): Resultat => ({ ok: false, raison });
const reussi: Resultat = { ok: true, raison: "" };

function plante(eq: EquilibrageZou, id: string): EquilibrageZou["plantes"][IdPlante] | undefined {
  return (eq.plantes as Record<string, EquilibrageZou["plantes"][IdPlante]>)[id];
}

function parcelleVide(): Parcelle {
  return { plante: "", plantee: 0, recoltes: 0, mutations: [] };
}

export function creerPartie(eq: EquilibrageZou): Partie {
  const p: Partie = {
    pieces: eq.depart.pieces,
    poche: { ...eq.depart.poche },
    panier: [],
    niveaux: Object.fromEntries(AMELIORATIONS.map((id) => [id, 0])),
    jardins: 1,
    parcelles: Array.from({ length: eq.parcellesParJardin }, parcelleVide),
    temps: 0,
    reassort: { numero: -1, bonus: 0, stock: {} },
    coffre: creerCoffre(),
    album: {},
    recettes: [],
    defis: { jour: -1, compteurs: [], reclames: [] },
    attentesPubs: {},
    meteo: { sorte: "", fin: 0 },
  };
  remplirBoutique(p, eq);
  return p;
}

// --- Le temps -----------------------------------------------------------------------------------------------

// Fait passer le temps de la partie (jeu ouvert) : les plantes poussent, le hérisson rapporte, la boutique se remplit.
// Une horloge qui recule ne fait rien perdre : un temps négatif est ignoré.
export function avancerTemps(p: Partie, eq: EquilibrageZou, secondes: number): void {
  if (!(secondes > 0)) return;
  p.temps += secondes;
  p.pieces += gainHerisson(p, eq) * secondes;
  remplirBoutique(p, eq);
}

export function gainHerisson(p: Partie, eq: EquilibrageZou): number {
  return (p.niveaux.herisson ?? 0) * eq.ameliorations.herisson.effet;
}

// Le retour après une absence (jeu fermé, onglet caché) : les plantes poussent, le hérisson rapporte
// 1 heure au plus, à moitié. Renvoie les pièces gagnées.
export function revenirApres(p: Partie, eq: EquilibrageZou, absence: number): number {
  if (!(absence > 0)) return 0;
  const duree = Math.min(absence, eq.horsLigne.absenceMax);
  p.temps += duree;
  const gain = Math.floor(gainHerisson(p, eq) * Math.min(duree, eq.horsLigne.maxSecondes) * eq.horsLigne.part);
  p.pieces += gain;
  remplirBoutique(p, eq);
  return gain;
}

// --- Le jardin ----------------------------------------------------------------------------------------------

function vitesse(p: Partie, eq: EquilibrageZou): number {
  return 1 + (p.niveaux.arrosoir ?? 0) * eq.ameliorations.arrosoir.effet;
}

export function etatParcelle(p: Partie, eq: EquilibrageZou, i: number): VuParcelle {
  const parcelle = p.parcelles[i];
  const fiche = parcelle ? plante(eq, parcelle.plante) : undefined;
  if (!parcelle || !fiche) return { etat: "vide", plante: "", progres: 0, reste: 0 };
  const age = (p.temps - parcelle.plantee) * vitesse(p, eq);
  const prochaine = fiche.pousse + parcelle.recoltes * (fiche.pousse / 2);
  const debut = parcelle.recoltes === 0 ? 0 : prochaine - fiche.pousse / 2;
  const reste = Math.max(0, (prochaine - age) / vitesse(p, eq));
  if (age >= prochaine) return { etat: "mure", plante: parcelle.plante, progres: 1, reste: 0 };
  const progres = Math.max(0, (age - debut) / (prochaine - debut));
  const etat: EtatPlante = parcelle.recoltes === 0 && progres < 1 / 3 ? "graine" : "pousse";
  return { etat, plante: parcelle.plante, progres, reste };
}

export function planter(p: Partie, eq: EquilibrageZou, i: number, graine: string): Resultat {
  const parcelle = p.parcelles[i];
  if (!parcelle) return rate("jardinFerme");
  if (parcelle.plante !== "") return rate("parcelleOccupee");
  if (!plante(eq, graine) || (p.poche[graine] ?? 0) <= 0) return rate("plusDeGraine");
  p.poche[graine] = (p.poche[graine] ?? 0) - 1;
  p.parcelles[i] = { plante: graine, plantee: p.temps, recoltes: 0, mutations: [] };
  return reussi;
}

export function capacitePanier(p: Partie, eq: EquilibrageZou): number {
  return eq.panierDepart + (p.niveaux.panier ?? 0) * eq.ameliorations.panier.effet;
}

// Une plante mûre va dans le panier ; panier plein : la récolte reste sur la plante.
export function recolter(p: Partie, eq: EquilibrageZou, i: number): Resultat & { plante: string } {
  const vu = etatParcelle(p, eq, i);
  const parcelle = p.parcelles[i];
  const fiche = plante(eq, vu.plante);
  if (vu.etat === "vide" || !parcelle || !fiche) return { ...rate("parcelleVide"), plante: "" };
  if (vu.etat !== "mure") return { ...rate("pasMure"), plante: vu.plante };
  if (p.panier.length >= capacitePanier(p, eq)) return { ...rate("panierPlein"), plante: vu.plante };
  p.panier.push({ plante: vu.plante, mutations: [...parcelle.mutations] });
  parcelle.recoltes += 1;
  if (parcelle.recoltes >= fiche.recoltes) p.parcelles[i] = parcelleVide();
  return { ...reussi, plante: vu.plante };
}

// --- Vendre, la graine du jour, le coffre -------------------------------------------------------------------

export function graineDuJour(p: Partie, eq: EquilibrageZou, jour: number): string {
  const liste = eq.jardins.slice(0, p.jardins).flatMap((j) => j.graines);
  return tirageDuJour(liste, jour) ?? "";
}

export function prixVente(p: Partie, eq: EquilibrageZou, id: string, jour: number): number {
  const fiche = plante(eq, id);
  if (!fiche) return 0;
  return fiche.vente * (graineDuJour(p, eq, jour) === id ? eq.graineDuJour.multiplicateur : 1);
}

export function vendrePanier(p: Partie, eq: EquilibrageZou, jour: number): Resultat & { gain: number } {
  if (p.panier.length === 0) return { ...rate("panierVide"), gain: 0 };
  const gain = Math.floor(p.panier.reduce((somme, r) => somme + prixVente(p, eq, r.plante, jour), 0));
  p.pieces += gain;
  p.panier = [];
  return { ...reussi, gain };
}

export function coffreDisponible(p: Partie, jour: number): boolean {
  return jour > p.coffre.dernierJour;
}

export function ouvrirCoffre(p: Partie, eq: EquilibrageZou, jour: number): Resultat & { gain: number } {
  const gain = coffreDuJour(p.coffre, jour, eq.coffre, p.jardins * p.jardins);
  if (gain <= 0) return { ...rate("coffreDejaOuvert"), gain: 0 };
  p.pieces += gain;
  return { ...reussi, gain };
}

// --- La boutique de graines ---------------------------------------------------------------------------------

export interface ArticleBoutique {
  plante: string;
  prix: number;
  reste: number; // ce qu'il reste (sans sens si sansLimite)
  sansLimite: boolean;
}

function numeroReassort(p: Partie, eq: EquilibrageZou): number {
  return Math.floor(p.temps / eq.boutique.reassortSecondes);
}

function tirerStock(p: Partie, eq: EquilibrageZou): Record<string, number> {
  const hasard = creerHasard(p.reassort.numero * 7919 + p.reassort.bonus * 104729 + 1);
  const stock: Record<string, number> = {};
  for (const id of eq.jardins.slice(0, p.jardins).flatMap((j) => j.graines)) {
    const fiche = plante(eq, id);
    if (!fiche) continue;
    if (fiche.sansLimite) stock[id] = 1;
    else if (tirer(hasard) < fiche.chance) stock[id] = entre(hasard, fiche.min, fiche.max);
  }
  return stock;
}

// Le réassort toutes les 5 minutes (le numéro du réassort sert de graine au tirage).
function remplirBoutique(p: Partie, eq: EquilibrageZou): void {
  const numero = numeroReassort(p, eq);
  if (numero === p.reassort.numero) return;
  p.reassort = { numero, bonus: 0, stock: {} };
  p.reassort.stock = tirerStock(p, eq);
}

// Un réassort tout de suite (la récompense d'une pub, J7).
export function reassortir(p: Partie, eq: EquilibrageZou): void {
  p.reassort.bonus += 1;
  p.reassort.stock = tirerStock(p, eq);
}

export function ouvrirBoutique(p: Partie, eq: EquilibrageZou): { articles: ArticleBoutique[]; avantReassort: number } {
  const articles: ArticleBoutique[] = [];
  for (const [id, reste] of Object.entries(p.reassort.stock)) {
    const fiche = plante(eq, id);
    if (fiche) articles.push({ plante: id, prix: fiche.graine, reste, sansLimite: fiche.sansLimite });
  }
  const avantReassort = (p.reassort.numero + 1) * eq.boutique.reassortSecondes - p.temps;
  return { articles, avantReassort: Math.max(0, avantReassort) };
}

export function acheterGraine(p: Partie, eq: EquilibrageZou, id: string): Resultat {
  const fiche = plante(eq, id);
  const reste = p.reassort.stock[id];
  if (!fiche || reste === undefined) return rate("absente");
  if (!fiche.sansLimite && reste <= 0) return rate("epuisee");
  if (p.pieces < fiche.graine) return rate("pasAssez");
  p.pieces -= fiche.graine;
  if (!fiche.sansLimite) p.reassort.stock[id] = reste - 1;
  p.poche[id] = (p.poche[id] ?? 0) + 1;
  return reussi;
}

// --- Les améliorations et les jardins -----------------------------------------------------------------------

export function coutZou(p: Partie, eq: EquilibrageZou, id: IdAmelioration): number | undefined {
  const a = eq.ameliorations[id];
  const niveau = p.niveaux[id] ?? 0;
  if (niveau >= a.max) return undefined;
  return Math.floor(a.base * a.facteur ** niveau);
}

export function ameliorerZou(p: Partie, eq: EquilibrageZou, id: IdAmelioration): Resultat {
  const cout = coutZou(p, eq, id);
  if (cout === undefined) return rate("auMax");
  if (p.pieces < cout) return rate("pasAssez");
  p.pieces -= cout;
  p.niveaux[id] = (p.niveaux[id] ?? 0) + 1;
  return reussi;
}

export function prixJardin(p: Partie, eq: EquilibrageZou): number | undefined {
  return eq.jardins[p.jardins]?.prix;
}

export function ouvrirJardin(p: Partie, eq: EquilibrageZou): Resultat {
  const prix = prixJardin(p, eq);
  if (prix === undefined) return rate("tousOuverts");
  if (p.pieces < prix) return rate("pasAssez");
  p.pieces -= prix;
  p.jardins += 1;
  for (let i = 0; i < eq.parcellesParJardin; i++) p.parcelles.push(parcelleVide());
  // Les graines du nouveau jardin arrivent tout de suite dans la boutique.
  for (const [id, n] of Object.entries(tirerStock(p, eq))) if (p.reassort.stock[id] === undefined) p.reassort.stock[id] = n;
  return reussi;
}

// --- La sauvegarde (version 1) ------------------------------------------------------------------------------

export const VERSION_ZOU = 1;
export type SauvegardeZou = Partie & { instant: number };

export function sauvegarderPartie(p: Partie, instant: number): SauvegardeZou {
  return { ...JSON.parse(JSON.stringify(p)) as Partie, instant };
}

// Une sauvegarde lue (peut-être abîmée) : une partie sûre et ce que le hérisson a gagné pendant l'absence.
export function chargerPartie(brut: unknown, eq: EquilibrageZou, instant: number): { partie: Partie; gainHorsLigne: number; absence: number } {
  const neuve = creerPartie(eq);
  if (typeof brut !== "object" || brut === null) return { partie: neuve, gainHorsLigne: 0, absence: 0 };
  const lu = brut as Partial<SauvegardeZou>;
  const p: Partie = { ...neuve, ...lu };
  if (!Array.isArray(p.parcelles) || !Array.isArray(p.panier) || !Number.isFinite(p.pieces) || !Number.isFinite(p.temps)) {
    return { partie: neuve, gainHorsLigne: 0, absence: 0 };
  }
  p.niveaux = { ...neuve.niveaux, ...p.niveaux };
  while (p.parcelles.length < p.jardins * eq.parcellesParJardin) p.parcelles.push(parcelleVide());
  delete (p as Partial<SauvegardeZou>).instant;
  const absence = Number.isFinite(lu.instant) ? Math.max(0, instant - (lu.instant ?? instant)) : 0;
  const gainHorsLigne = revenirApres(p, eq, absence);
  return { partie: p, gainHorsLigne, absence };
}
