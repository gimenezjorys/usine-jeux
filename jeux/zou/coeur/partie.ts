// L'état complet d'une partie de Zou, le temps qui passe (en jeu et hors ligne), et la sauvegarde version 2
// (la version 2 ajoute la renaissance ; une version 1 s'ouvre sans renaissance).
// La version 1 est complète (contenu : la fiche) ; J4 a rempli ses champs (mutations, météo, croisements) et ajouté
// le hasard et les attentes du hérisson et du coffre, absents d'une partie de J2 : ils prennent leur valeur neuve.
import {
  creerEtat, creerStock, collecter, calculerHorsLigne, encaisser, quantite, plancher, minimum, maximum, estFini, creerHasard,
  ajouter, creerRenaissance, multiplicateurRenaissance, lireRenaissance, copierRenaissance,
  creerClassement, lireClassement, copierClassement, suivrePieces, avancerClassement, oublierPieces,
} from "../../../commun/coeur/index.ts";
import type { Etat, Stock, Niveaux, Hasard, EtatRenaissance, EtatClassement, AnnonceClassement } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou } from "./equilibrage.ts";
import { pousseDe } from "./equilibrage.ts";
import type { Parcelle } from "./jardin.ts";
import { creerParcelles, fairePousser, etatDe, vitessePousse } from "./jardin.ts";
import type { EvenementsZou } from "./evenements.ts";
import { ajouterMutation } from "./evenements.ts";
import { tirerMutations } from "./mutations.ts";
import { prochainTemps, avancerMeteo, meteoActuelle, heureValide } from "./meteo.ts";
import { avancerCroisements } from "./croisements.ts";
import { secourir } from "./secours.ts";
import type { Recolte } from "./panier.ts";
import type { Boutique } from "./boutique.ts";
import { creerBoutique, tirerStock, avancerBoutique } from "./boutique.ts";
import type { EtatCoffre, Album, EtatDefis, DefiDuJour } from "../../../commun/coeur/index.ts";
import { creerCoffre, creerAlbum, creerDefis } from "../../../commun/coeur/index.ts";

// Les attentes des pubs, en secondes (0 : la pub peut être proposée).
export interface AttentesPubs {
  pluie: number;
  reassort: number;
  vente: number;
  pause: number; // depuis la dernière pub de pause
  retour: number; // le gain du hérisson au dernier retour, que la pub peut doubler (0 : rien)
  coffre: number; // le coffre du jour ouvert, que la pub peut doubler (0 : rien)
}

// La météo en cours (J4). temps "" : aucun ; vues : nombre de temps déjà passés (les deux premiers sont fixés).
export interface MeteoPartie {
  temps: string;
  reste: number;
  vues: number;
}

export interface Partie {
  etat: Etat; // cœur commun : pièces (stock), hérisson (niveaux), jardins ouverts (zones)
  poche: Stock; // les graines, hybrides compris
  panier: Recolte[];
  ameliorations: Niveaux; // arrosoir, panier, ruche, engrais
  parcelles: Parcelle[];
  boutique: Boutique;
  coffre: EtatCoffre;
  venteDouble: boolean; // la prochaine vente compte double (pub vue)
  attentes: AttentesPubs;
  album: Album; // trouves : récoltes par plante ; marques : mutations vues ; familles : jardins complets payés
  recettes: string[]; // les hybrides déjà obtenus par croisement (J4)
  defis: EtatDefis;
  meteo: MeteoPartie;
  butinage: number; // secondes avant le prochain butinage de Zou (J4)
  tempsJeu: number; // secondes jouées depuis le début de la partie
  graine: number;
  hasard: Hasard; // croisements, mutations, éclairs : la même graine rejoue la même partie
  heure: number; // l'heure réelle en secondes (donnée par l'affichage), pour la météo commune ; non sauvée
  renaissance: EtatRenaissance; // renaissances, gemmes et boosts : gardés quand Zou renaît (renaissance.ts)
  classement: EtatClassement; // la ligue des rivaux IA (classement.ts) : gardée quand Zou renaît
}

function attentesNeuves(): AttentesPubs {
  return { pluie: 0, reassort: 0, vente: 0, pause: 0, retour: 0, coffre: 0 };
}

// maintenant : l'heure réelle en secondes (la météo commune en dépend).
export function creerPartie(eq: EquilibrageZou, graine = 0, maintenant = 0): Partie {
  const ameliorations: Niveaux = {};
  for (const a of eq.jardin.ameliorations) ameliorations[a.id] = a.niveauDepart;
  const poche = creerStock();
  encaisser(poche, eq.jardin.poche);
  const partie: Partie = {
    etat: creerEtat(eq), poche, panier: [], ameliorations, parcelles: creerParcelles(eq), boutique: creerBoutique(eq),
    coffre: creerCoffre(), venteDouble: false, attentes: attentesNeuves(),
    album: creerAlbum(), recettes: [], defis: creerDefis(), meteo: { temps: "", reste: 0, vues: 0 },
    butinage: eq.jardin.croisements.intervalleSecondes, tempsJeu: 0, graine: estFini(graine) ? graine : 0,
    hasard: creerHasard(estFini(graine) ? graine : 0), heure: heureValide(maintenant), renaissance: creerRenaissance(),
    classement: creerClassement(eq.classement, graine),
  };
  partie.boutique.stock = tirerStock(partie, eq, 0);
  return partie;
}

// Ce que le hérisson rapporte de plus grâce à la renaissance (bonus des renaissances × boost « production »).
export function multiplicateurHerisson(partie: Partie, eq: EquilibrageZou): number {
  return multiplicateurRenaissance(partie.renaissance, eq.renaissance, "production");
}

function attendre(n: number, secondes: number): number {
  return maximum(0, n - secondes);
}

// Au plus ce nombre de pas par appel (une seconde par pas, sauf pour un très long appel).
const PAS_MAXIMUM = 3600;

function pasMures(partie: Partie, eq: EquilibrageZou): boolean[] {
  return partie.parcelles.map((p) => etatDe(eq, p) !== "mure");
}

// Les plantes qui viennent de mûrir tirent leurs mutations sous ce temps ("" : aucun, comme hors ligne).
function tirerSiMure(partie: Partie, eq: EquilibrageZou, avant: boolean[], temps: string, ev: EvenementsZou): void {
  partie.parcelles.forEach((p, i) => {
    if (avant[i] !== true || etatDe(eq, p) !== "mure") return;
    p.mutations = tirerMutations(partie, eq, temps);
    if (p.mutations[0] !== undefined) ajouterMutation(ev, { parcelle: i, mutations: p.mutations.filter(() => true) });
  });
}

function avancerPas(partie: Partie, eq: EquilibrageZou, pas: number, ev: EvenementsZou): void {
  const avant = pasMures(partie, eq);
  const prochain = prochainTemps(partie, eq);
  const avantPieces = quantite(partie.etat.stock, eq.monnaie);
  collecter(partie.etat, eq, pas);
  const herisson = quantite(partie.etat.stock, eq.monnaie) - avantPieces;
  if (herisson > 0) ajouter(partie.etat.stock, eq.monnaie, herisson * (multiplicateurHerisson(partie, eq) - 1));
  fairePousser(partie, eq, pas, meteoActuelle(partie, eq).vitessePousse);
  tirerSiMure(partie, eq, avant, partie.meteo.temps, ev);
  avancerBoutique(partie, eq, pas);
  partie.tempsJeu += pas;
  partie.heure += pas;
  avancerMeteo(partie, eq, pas, prochain, ev);
  avancerCroisements(partie, eq, pas, ev);
  const offerte = secourir(partie, eq);
  if (offerte !== "") ev.secours = offerte;
  const a = partie.attentes;
  a.pluie = attendre(a.pluie, pas);
  a.reassort = attendre(a.reassort, pas);
  a.vente = attendre(a.vente, pas);
  a.pause += pas;
}

// C1 : toucher une plante qui pousse la fait grandir d'arroserSecondes (× la vitesse de l'arrosoir). Elle peut mûrir
// d'un coup : ses mutations se tirent alors sous le temps qu'il fait. Renvoie undefined si la plante ne pousse pas.
export function arroser(partie: Partie, eq: EquilibrageZou, index: number): EvenementsZou | undefined {
  const parcelle = partie.parcelles[index];
  const pousse = parcelle === undefined ? undefined : pousseDe(eq, parcelle.plante);
  if (parcelle === undefined || pousse === undefined) return undefined;
  const etat = etatDe(eq, parcelle);
  if (etat !== "graine" && etat !== "pousse") return undefined;
  const ev: EvenementsZou = {};
  const avant = pasMures(partie, eq);
  parcelle.pousse = minimum(parcelle.pousse + eq.jardin.arroserSecondes * vitessePousse(partie, eq), pousse.pousseSecondes);
  tirerSiMure(partie, eq, avant, partie.meteo.temps, ev);
  return ev;
}

// Le temps de jeu passe, seconde par seconde : les plantes poussent (plus vite sous la pluie) et tirent leurs
// mutations en mûrissant, la météo change, Zou butine, le hérisson rapporte, la boutique se remplit, les pubs
// reviennent. maintenant (facultatif) : l'heure réelle en secondes, pour recaler la météo commune.
export function avancerTemps(partie: Partie, eq: EquilibrageZou, secondes: number, maintenant?: number): EvenementsZou {
  const ev: EvenementsZou = {};
  if (!estFini(secondes) || secondes <= 0) return ev;
  const pasMax = maximum(1, secondes / PAS_MAXIMUM);
  let reste = secondes;
  while (reste > 0) {
    const pas = minimum(reste, pasMax);
    avancerPas(partie, eq, pas, ev);
    reste -= pas;
  }
  if (maintenant !== undefined && estFini(maintenant)) partie.heure = maintenant;
  return ev;
}

// L'absence : les plantes poussent (sans météo), la boutique se remplit ; le hérisson rapporte, plafonné.
// Une horloge qui recule compte comme aucune absence : on ne perd rien. Renvoie les pièces du hérisson.
// Les plantes qui mûrissent tirent leurs mutations sans météo ; le gain est gardé pour la pub « Hérisson × 2 ».
export function avancerHorsLigne(partie: Partie, eq: EquilibrageZou, absence: number): number {
  if (!estFini(absence) || absence <= 0) return 0;
  const avant = pasMures(partie, eq);
  fairePousser(partie, eq, absence);
  tirerSiMure(partie, eq, avant, "", {});
  avancerBoutique(partie, eq, absence);
  const gains = calculerHorsLigne(partie.etat, eq, absence);
  const fois = multiplicateurHerisson(partie, eq);
  let gain = 0;
  for (const g of gains) {
    g.quantite *= fois;
    if (g.ressource === eq.monnaie) gain += g.quantite;
  }
  encaisser(partie.etat.stock, gains);
  partie.attentes.retour = gain >= eq.jardin.pubs.herissonDouble.minimum ? gain : 0;
  return gain;
}

// Le classement des rivaux avance (en jeu : enLigne ; une absence : non). Les pièces gagnées comptent au score ;
// une fin de saison paie sa récompense (pièces et gemmes de renaissance), qui ne compte pas au score.
export function avancerClassementZou(partie: Partie, eq: EquilibrageZou, secondes: number, enLigne: boolean): AnnonceClassement[] {
  if (!(secondes > 0)) return [];
  suivrePieces(partie.classement, eq.classement, quantite(partie.etat.stock, eq.monnaie));
  const annonces = avancerClassement(partie.classement, eq.classement, secondes, enLigne);
  for (const annonce of annonces) {
    if (annonce.genre !== "fin") continue;
    ajouter(partie.etat.stock, eq.monnaie, annonce.pieces);
    partie.renaissance.gemmes += annonce.gemmes;
  }
  oublierPieces(partie.classement, quantite(partie.etat.stock, eq.monnaie));
  return annonces;
}

export const VERSION_ZOU = 3;

export interface SauvegardeZou {
  version: number;
  pieces: number;
  poche: Stock;
  panier: Recolte[];
  niveaux: Niveaux; // améliorations et hérisson
  jardins: string[];
  parcelles: Parcelle[];
  boutique: Boutique;
  coffre: EtatCoffre;
  venteDouble: boolean;
  attentes: AttentesPubs;
  album: Album;
  recettes: string[];
  defis: EtatDefis;
  meteo: MeteoPartie;
  butinage: number;
  tempsJeu: number;
  graine: number;
  hasard: number; // l'état du hasard de la partie
  renaissance: EtatRenaissance; // version 2
  classement: EtatClassement; // version 3
  instant: number; // l'heure de la sauvegarde, en secondes (donnée par l'affichage)
}

// Ce qu'on relit : tout peut manquer ou être abîmé (JSON lu par l'affichage).
export interface SauvegardeZouBrute {
  version?: number;
  pieces?: number;
  poche?: { [id: string]: number };
  panier?: { plante?: string; mutations?: string[] }[];
  niveaux?: { [id: string]: number };
  jardins?: string[];
  parcelles?: { plante?: string; pousse?: number; recoltes?: number; mutations?: string[]; eclair?: boolean }[];
  boutique?: { numero?: number; avant?: number; stock?: { [id: string]: number } };
  coffre?: { dernierJour?: number; serie?: number };
  venteDouble?: boolean;
  attentes?: { pluie?: number; reassort?: number; vente?: number; pause?: number; retour?: number; coffre?: number };
  album?: { trouves?: { [id: string]: number }; marques?: { [id: string]: string[] }; familles?: string[] };
  recettes?: string[];
  defis?: { jour?: number; liste?: { id?: string; cible?: number; avance?: number; paye?: boolean; recompense?: number }[]; coffreDorePaye?: boolean };
  meteo?: { temps?: string; reste?: number; vues?: number };
  butinage?: number;
  tempsJeu?: number;
  graine?: number;
  hasard?: number;
  renaissance?: EtatRenaissance;
  classement?: EtatClassement;
  instant?: number;
}

function copier(liste: string[]): string[] {
  return liste.filter(() => true);
}

// Une copie limitée aux ids connus (aucun Map ni objet partagé dans la sauvegarde).
function copierStock(stock: Stock, ids: string[]): Stock {
  const copie: Stock = {};
  for (const id of ids) {
    const n = quantite(stock, id);
    if (n > 0) copie[id] = n;
  }
  return copie;
}

function idsGraines(eq: EquilibrageZou): string[] {
  return [...eq.jardin.plantes.map((p) => p.id), ...eq.jardin.hybrides.map((h) => h.id)];
}

export function sauvegarderPartie(partie: Partie, eq: EquilibrageZou, maintenant: number): SauvegardeZou {
  const ids = idsGraines(eq);
  const niveaux: Niveaux = {};
  for (const a of eq.jardin.ameliorations) niveaux[a.id] = partie.ameliorations[a.id] ?? 0;
  for (const o of eq.objets) niveaux[o.id] = partie.etat.niveaux[o.id] ?? 0;
  const trouves: { [id: string]: number } = {};
  const marques: { [id: string]: string[] } = {};
  for (const id of ids) {
    const n = partie.album.trouves[id];
    if (n !== undefined) trouves[id] = n;
    const m = partie.album.marques[id];
    if (m !== undefined) marques[id] = copier(m);
  }
  const d = partie.defis;
  return {
    version: VERSION_ZOU, pieces: quantite(partie.etat.stock, eq.monnaie), poche: copierStock(partie.poche, ids),
    panier: partie.panier.map((r) => ({ plante: r.plante, mutations: copier(r.mutations) })), niveaux,
    jardins: copier(partie.etat.zones),
    parcelles: partie.parcelles.map((p) => ({ plante: p.plante, pousse: p.pousse, recoltes: p.recoltes, mutations: copier(p.mutations), eclair: p.eclair })),
    boutique: { numero: partie.boutique.numero, avant: partie.boutique.avant, stock: copierStock(partie.boutique.stock, ids) },
    coffre: { dernierJour: partie.coffre.dernierJour, serie: partie.coffre.serie }, venteDouble: partie.venteDouble,
    attentes: { ...partie.attentes }, album: { trouves, marques, familles: copier(partie.album.familles) },
    recettes: copier(partie.recettes),
    defis: { jour: d.jour, liste: d.liste.map((x) => ({ ...x })), coffreDorePaye: d.coffreDorePaye },
    meteo: { ...partie.meteo }, butinage: partie.butinage, tempsJeu: partie.tempsJeu, graine: partie.graine,
    hasard: partie.hasard.etat, renaissance: copierRenaissance(partie.renaissance, eq.renaissance), classement: copierClassement(partie.classement),
    instant: estFini(maintenant) ? maintenant : 0,
  };
}

function positif(n: number | undefined): number | undefined {
  return estFini(n) && n >= 0 ? n : undefined;
}

function entierPositif(n: number | undefined): number | undefined {
  const p = positif(n);
  return p === undefined ? undefined : plancher(p);
}

function textes(liste: string[] | undefined, permis: string[]): string[] {
  const resultat: string[] = [];
  for (const t of liste ?? []) if (permis.includes(t) && !resultat.includes(t)) resultat.push(t);
  return resultat;
}

function lireStock(brut: { [id: string]: number } | undefined, ids: string[]): Stock {
  const stock: Stock = {};
  for (const id of ids) {
    const n = entierPositif(brut?.[id]);
    if (n !== undefined && n > 0) stock[id] = n;
  }
  return stock;
}

function lireParcelle(eq: EquilibrageZou, brute: SauvegardeZouBrute["parcelles"], index: number, mutations: string[], partie: Partie): void {
  const p = brute?.[index];
  const pousse = p === undefined ? undefined : pousseDe(eq, p.plante ?? "");
  const recoltes = entierPositif(p?.recoltes);
  if (p === undefined || pousse === undefined || recoltes === undefined) return;
  partie.parcelles[index] = {
    plante: pousse.id, pousse: minimum(positif(p.pousse) ?? 0, pousse.pousseSecondes), recoltes: minimum(recoltes, pousse.recoltes),
    mutations: textes(p.mutations, mutations), eclair: p.eclair === true,
  };
}

function lireDefis(brute: SauvegardeZouBrute["defis"], ids: string[]): EtatDefis {
  const defis = creerDefis();
  const jour = brute?.jour;
  if (brute === undefined || !estFini(jour)) return defis;
  defis.jour = plancher(jour);
  for (const x of brute.liste ?? []) {
    const cible = positif(x.cible);
    const recompense = positif(x.recompense);
    if (x.id === undefined || !ids.includes(x.id) || cible === undefined || recompense === undefined) continue;
    const defi: DefiDuJour = { id: x.id, cible, avance: positif(x.avance) ?? 0, paye: x.paye === true, recompense };
    defis.liste.push(defi);
  }
  defis.coffreDorePaye = brute.coffreDorePaye === true;
  return defis;
}

export interface ChargementZou {
  partie: Partie;
  gainHorsLigne: number; // les pièces du hérisson pendant l'absence
  absence: number; // secondes (0 si l'horloge a reculé)
  classement: AnnonceClassement[]; // ce que les rivaux ont fait pendant l'absence
}

// Relit une sauvegarde (undefined : partie neuve) et fait passer l'absence. Une valeur abîmée garde sa valeur neuve.
// Une version 1 (avant la renaissance) se relit telle quelle : aucune renaissance faite, aucune gemme.
export function chargerPartie(eq: EquilibrageZou, brute: SauvegardeZouBrute | undefined, maintenant: number): ChargementZou | undefined {
  if (brute === undefined || !estFini(brute.version) || brute.version < 1 || brute.version > VERSION_ZOU) return undefined;
  const partie = creerPartie(eq, brute.graine ?? 0, maintenant);
  const hasard = entierPositif(brute.hasard);
  if (hasard !== undefined) partie.hasard = creerHasard(hasard);
  const ids = idsGraines(eq);
  const mutations = eq.jardin.mutations.map((m) => m.id);
  const pieces = positif(brute.pieces);
  if (pieces !== undefined) partie.etat.stock[eq.monnaie] = pieces;
  if (brute.poche !== undefined) partie.poche = lireStock(brute.poche, ids);
  for (const r of brute.panier ?? []) {
    if (r.plante !== undefined && ids.includes(r.plante)) partie.panier.push({ plante: r.plante, mutations: textes(r.mutations, mutations) });
  }
  for (const a of eq.jardin.ameliorations) {
    const n = entierPositif(brute.niveaux?.[a.id]);
    if (n !== undefined) partie.ameliorations[a.id] = minimum(n, a.niveauMax);
  }
  for (const o of eq.objets) {
    const n = entierPositif(brute.niveaux?.[o.id]);
    if (n !== undefined) partie.etat.niveaux[o.id] = minimum(n, o.niveauMax);
  }
  // Les jardins s'ouvrent dans l'ordre : on garde le début de la liste.
  const jardins = textes(brute.jardins, eq.zones.map((z) => z.id));
  for (const zone of eq.zones) {
    if (!jardins.includes(zone.id)) break;
    if (!partie.etat.zones.includes(zone.id)) partie.etat.zones.push(zone.id);
  }
  partie.parcelles.forEach((_, i) => lireParcelle(eq, brute.parcelles, i, mutations, partie));
  const numero = entierPositif(brute.boutique?.numero);
  if (numero !== undefined) {
    partie.boutique.numero = numero;
    partie.boutique.stock = lireStock(brute.boutique?.stock, eq.jardin.plantes.filter((p) => !p.boutique.sansLimite).map((p) => p.id));
  }
  const avant = positif(brute.boutique?.avant);
  if (avant !== undefined) partie.boutique.avant = minimum(avant, eq.jardin.boutique.reassortSecondes);
  const jour = brute.coffre?.dernierJour;
  if (estFini(jour)) partie.coffre.dernierJour = plancher(jour);
  partie.coffre.serie = minimum(entierPositif(brute.coffre?.serie) ?? 0, eq.jardin.quotidien.serieMax);
  partie.venteDouble = brute.venteDouble === true;
  const pubs = eq.jardin.pubs;
  partie.attentes = {
    pluie: minimum(positif(brute.attentes?.pluie) ?? 0, pubs.pluieMagique.attenteSecondes),
    reassort: minimum(positif(brute.attentes?.reassort) ?? 0, pubs.reassort.attenteSecondes),
    vente: minimum(positif(brute.attentes?.vente) ?? 0, pubs.venteDouble.attenteSecondes),
    pause: minimum(positif(brute.attentes?.pause) ?? 0, pubs.pause.intervalleSecondes),
    retour: 0, // le hérisson de ce retour le remplit (avancerHorsLigne)
    coffre: positif(brute.attentes?.coffre) ?? 0,
  };
  for (const id of ids) {
    const n = entierPositif(brute.album?.trouves?.[id]);
    if (n !== undefined && n > 0) partie.album.trouves[id] = n;
    const m = textes(brute.album?.marques?.[id], mutations);
    if (m[0] !== undefined) partie.album.marques[id] = m;
  }
  partie.album.familles = textes(brute.album?.familles, eq.zones.map((z) => z.id));
  partie.recettes = textes(brute.recettes, eq.jardin.hybrides.map((h) => h.id));
  partie.defis = lireDefis(brute.defis, eq.jardin.defis.modeles.map((m) => m.id));
  const temps = brute.meteo?.temps ?? "";
  const tempsConnus = [...eq.jardin.meteo.temps.map((t) => t.id), "arcEnCiel"];
  if (tempsConnus.includes(temps)) partie.meteo = { temps, reste: positif(brute.meteo?.reste) ?? 0, vues: entierPositif(brute.meteo?.vues) ?? 0 };
  else partie.meteo.vues = entierPositif(brute.meteo?.vues) ?? 0;
  partie.butinage = minimum(positif(brute.butinage) ?? partie.butinage, eq.jardin.croisements.intervalleSecondes);
  partie.tempsJeu = positif(brute.tempsJeu) ?? 0;
  partie.renaissance = lireRenaissance(eq.renaissance, brute.renaissance);
  partie.classement = lireClassement(eq.classement, brute.classement, partie.graine); // une version 2 : ligue neuve
  // La météo ne passe pas pendant l'absence (fiche) : le temps en cours s'arrête au retour.
  partie.meteo.temps = "";
  partie.meteo.reste = 0;
  const instant = brute.instant;
  const absence = estFini(instant) && estFini(maintenant) ? maximum(0, maintenant - instant) : 0;
  const gainHorsLigne = avancerHorsLigne(partie, eq, absence);
  const classement = absence > 0 ? avancerClassementZou(partie, eq, absence, false) : [];
  return { partie, gainHorsLigne, absence, classement };
}
