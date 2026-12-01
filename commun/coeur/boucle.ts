// La boucle commune : collecter, vendre, améliorer un objet, débloquer une zone.
// Tous les chiffres viennent de l'équilibrage passé en paramètre ; l'état est un objet simple qu'on modifie.
import type { Equilibrage, ObjetEquilibrage, ZoneEquilibrage } from "./equilibrage.ts";
import { creerStock, ajouter, retirer, aAssez, quantite, encaisser } from "./ressources.ts";
import type { Stock, Gain } from "./ressources.ts";
import { plancher, puissance, estFini, minimum } from "./nombres.ts";

export interface Niveaux {
  [idObjet: string]: number;
}

export interface Etat {
  stock: Stock;
  niveaux: Niveaux;
  zones: string[]; // les zones débloquées
}

// Une partie neuve : le stock de départ, chaque objet à son niveau de départ, la première zone ouverte.
export function creerEtat(eq: Equilibrage): Etat {
  const etat: Etat = { stock: creerStock(), niveaux: {}, zones: [] };
  encaisser(etat.stock, eq.depart);
  for (const objet of eq.objets) etat.niveaux[objet.id] = objet.niveauDepart;
  const premiere = eq.zones[0];
  if (premiere !== undefined) etat.zones.push(premiere.id);
  return etat;
}

export function niveau(etat: Etat, idObjet: string): number {
  return etat.niveaux[idObjet] ?? 0;
}

export function zoneOuverte(etat: Etat, idZone: string): boolean {
  return etat.zones.includes(idZone);
}

function trouverObjet(eq: Equilibrage, idObjet: string): ObjetEquilibrage | undefined {
  return eq.objets.find((objet) => objet.id === idObjet);
}

// Un objet produit s'il existe, si sa zone est ouverte et s'il a au moins un niveau.
function objetActif(etat: Etat, objet: ObjetEquilibrage): boolean {
  return zoneOuverte(etat, objet.zone) && niveau(etat, objet.id) > 0;
}

function ajouterAuGain(gains: Gain[], ressource: string, n: number): void {
  const deja = gains.find((gain) => gain.ressource === ressource);
  if (deja !== undefined) deja.quantite += n;
  else gains.push({ ressource, quantite: n });
}

// Ce que rapporte une seconde de jeu, par ressource (seulement ce qui rapporte quelque chose).
export function gainsParSeconde(etat: Etat, eq: Equilibrage): Gain[] {
  const gains: Gain[] = [];
  for (const objet of eq.objets) {
    const n = objet.gainParSeconde * niveau(etat, objet.id);
    if (objetActif(etat, objet) && n > 0) ajouterAuGain(gains, objet.ressource, n);
  }
  return gains;
}

// Le temps passe : ajoute la production de `secondes` secondes (donnée par avancer()).
export function collecter(etat: Etat, eq: Equilibrage, secondes: number): void {
  if (!estFini(secondes) || secondes <= 0) return;
  for (const gain of gainsParSeconde(etat, eq)) ajouter(etat.stock, gain.ressource, gain.quantite * secondes);
}

// Le joueur touche un objet : renvoie ce qu'il a gagné (0 si l'objet ne marche pas).
export function geste(etat: Etat, eq: Equilibrage, idObjet: string): number {
  const objet = trouverObjet(eq, idObjet);
  if (objet === undefined || !objetActif(etat, objet)) return 0;
  const n = objet.gainParGeste * niveau(etat, objet.id);
  if (n <= 0) return 0;
  ajouter(etat.stock, objet.ressource, n);
  return n;
}

// Vend jusqu'à `combien` d'une ressource (pas plus qu'on n'en a) ; renvoie la monnaie gagnée.
export function vendre(etat: Etat, eq: Equilibrage, idRessource: string, combien: number): number {
  const ressource = eq.ressources.find((r) => r.id === idRessource);
  if (ressource === undefined || !estFini(combien) || combien <= 0) return 0;
  const vendu = minimum(combien, quantite(etat.stock, idRessource));
  if (vendu <= 0 || !retirer(etat.stock, idRessource, vendu)) return 0;
  const gagne = vendu * ressource.prixVente;
  ajouter(etat.stock, eq.monnaie, gagne);
  return gagne;
}

// Vend tout le stock de chaque ressource ; renvoie la monnaie gagnée.
export function vendreTout(etat: Etat, eq: Equilibrage): number {
  let gagne = 0;
  for (const ressource of eq.ressources) gagne += vendre(etat, eq, ressource.id, quantite(etat.stock, ressource.id));
  return gagne;
}

// Le prix du niveau suivant, ou undefined si l'objet n'existe pas ou est au maximum.
export function coutAmelioration(etat: Etat, eq: Equilibrage, idObjet: string): number | undefined {
  const objet = trouverObjet(eq, idObjet);
  if (objet === undefined) return undefined;
  const n = niveau(etat, idObjet);
  if (n >= objet.niveauMax) return undefined;
  const cout = plancher(objet.cout.base * puissance(objet.cout.facteur, n) + objet.cout.ajout * n);
  return estFini(cout) ? cout : undefined;
}

// Monte l'objet d'un niveau s'il est dans une zone ouverte et qu'on peut payer ; dit si c'est fait.
export function ameliorer(etat: Etat, eq: Equilibrage, idObjet: string): boolean {
  const objet = trouverObjet(eq, idObjet);
  const cout = coutAmelioration(etat, eq, idObjet);
  if (objet === undefined || cout === undefined || !zoneOuverte(etat, objet.zone)) return false;
  if (!retirer(etat.stock, eq.monnaie, cout)) return false;
  etat.niveaux[idObjet] = niveau(etat, idObjet) + 1;
  return true;
}

// La première zone pas encore débloquée (les zones s'ouvrent dans l'ordre), ou undefined.
export function prochaineZone(etat: Etat, eq: Equilibrage): ZoneEquilibrage | undefined {
  return eq.zones.find((zone) => !zoneOuverte(etat, zone.id));
}

export function peutDebloquer(etat: Etat, eq: Equilibrage, idZone: string): boolean {
  const zone = prochaineZone(etat, eq);
  return zone !== undefined && zone.id === idZone && aAssez(etat.stock, eq.monnaie, zone.cout);
}

// Débloque la zone si c'est la suivante et qu'on peut payer ; dit si c'est fait.
export function debloquer(etat: Etat, eq: Equilibrage, idZone: string): boolean {
  const zone = prochaineZone(etat, eq);
  if (zone === undefined || !peutDebloquer(etat, eq, idZone)) return false;
  if (!retirer(etat.stock, eq.monnaie, zone.cout)) return false;
  etat.zones.push(zone.id);
  return true;
}
