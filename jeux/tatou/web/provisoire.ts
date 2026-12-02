// PROVISOIRE : les règles de Tatou en attendant jeux/tatou/coeur/ (mission « Tatou cœur » de Paulin).
// Mêmes noms que ceux prévus dans docs/missions/jeux/tatou-coeur.md. Quand le vrai cœur est dans main,
// scene.ts importe de "../coeur/index.ts" et ce fichier disparaît.
import { creerHasard, entre, tirer } from "../../../commun/coeur/index.ts";

export interface FormuleCout { base: number; facteur: number; ajout: number }
export interface Amelioration {
  id: string; effet: string; depart: number; parNiveau: number;
  cout: FormuleCout; niveauDepart: number; niveauMax: number;
}
export interface Couche { zone: string; rangees: number; solidite: number; minerais: Array<{ ressource: string; poids: number }> }
export interface EquilibrageTatou {
  ressources: Array<{ id: string; prixVente: number }>;
  objets: Array<{ id: string; gainParSeconde: number; cout: FormuleCout; niveauDepart: number; niveauMax: number }>;
  zones: Array<{ id: string; cout: number }>;
  horsLigne: { dureeMaxSecondes: number; part: number };
  creusage: {
    largeurPuits: number; rangeesGardees: number; trajetSecondes: number; chanceMinerai: number; touchersMaxParCase: number;
    pepite: { ressource: string; chance: number };
    couches: Couche[];
    ameliorations: Amelioration[];
    dynamite: { rayon: number; rechargeSecondes: number; soliditeMaxFoisForce: number; multiplicateurPepite: number };
    quotidien: { coffreBase: number; bonusSerieParJour: number; serieMax: number; multiplicateurFilon: number };
    pubs: { multiplicateurVente: number; attenteVenteSecondes: number; dynamitesOffertes: number };
  };
}

export type IdAmelioration = "griffes" | "sac" | "lampe" | "dynamite" | "robot";
export type Direction = "gauche" | "droite" | "bas";

// Tout ce qui se sauvegarde (version 1, contenu dans la fiche). y = -1 : Tatou est à la surface.
export interface Partie {
  version: 1;
  graine: number;
  hasard: number;
  pieces: number;
  sac: string[];
  niveaux: Record<IdAmelioration, number>;
  couches: number; // couches ouvertes, 1 = Prairie
  x: number;
  y: number;
  fond: { x: number; y: number }; // où Tatou redescend
  record: number;
  vide: number; // toutes les rangées au-dessus sont vidées (le puits)
  creusees: Record<string, boolean>; // cases cassées sous cette limite
  degats: Record<string, number>;
  charges: number;
  recharge: number;
  coffre: { jour: number; serie: number };
  venteDouble: boolean;
  attentePubVente: number;
  derniereSauvegarde: number;
}

export type TypeCase = "vide" | "terre" | "dalle" | "bord";
export interface EtatCase { type: TypeCase; couche: number; degats: number; solidite: number }

export type Resultat =
  | { type: "rien" }
  | { type: "deplace"; chute: number }
  | { type: "fissure" }
  | { type: "casse"; x: number; y: number; butin: string | undefined; sacPlein: boolean; chute: number }
  | { type: "tropDur" }
  | { type: "dalle"; couche: number; prix: number | undefined };

const cle = (x: number, y: number): string => `${x},${y}`;

export function creerPartie(eq: EquilibrageTatou, graine: number): Partie {
  const niveau = (id: string): number =>
    eq.creusage.ameliorations.find((a) => a.id === id)?.niveauDepart ?? eq.objets.find((o) => o.id === id)?.niveauDepart ?? 0;
  const centre = Math.floor(eq.creusage.largeurPuits / 2);
  return {
    version: 1, graine, hasard: creerHasard(graine).etat, pieces: 0, sac: [],
    niveaux: { griffes: niveau("griffes"), sac: niveau("sac"), lampe: niveau("lampe"), dynamite: niveau("dynamite"), robot: niveau("robot") },
    couches: 1, x: centre, y: -1, fond: { x: centre, y: -1 }, record: 0, vide: 0, creusees: {}, degats: {},
    charges: niveau("dynamite"), recharge: 0, coffre: { jour: -1, serie: 0 }, venteDouble: false, attentePubVente: 0,
    derniereSauvegarde: 0,
  };
}

// ---- Ce que vaut une amélioration ----

function amelioration(eq: EquilibrageTatou, id: string): Amelioration | undefined {
  return eq.creusage.ameliorations.find((a) => a.id === id);
}

export function effet(p: Partie, eq: EquilibrageTatou, id: Exclude<IdAmelioration, "robot">): number {
  const a = amelioration(eq, id);
  return a ? a.depart + a.parNiveau * p.niveaux[id] : 0;
}

export const force = (p: Partie, eq: EquilibrageTatou): number => effet(p, eq, "griffes");
export const capacite = (p: Partie, eq: EquilibrageTatou): number => effet(p, eq, "sac");
export const chargesMax = (p: Partie, eq: EquilibrageTatou): number => effet(p, eq, "dynamite");

export function gainRobot(p: Partie, eq: EquilibrageTatou): number {
  return (eq.objets.find((o) => o.id === "robot")?.gainParSeconde ?? 0) * p.niveaux.robot;
}

export function niveauMax(eq: EquilibrageTatou, id: IdAmelioration): number {
  return amelioration(eq, id)?.niveauMax ?? eq.objets.find((o) => o.id === id)?.niveauMax ?? 0;
}

export function coutTatou(p: Partie, eq: EquilibrageTatou, id: IdAmelioration): number {
  const formule = amelioration(eq, id)?.cout ?? eq.objets.find((o) => o.id === id)?.cout;
  if (!formule) return Infinity;
  return Math.floor(formule.base * formule.facteur ** p.niveaux[id] + formule.ajout);
}

export function ameliorerTatou(p: Partie, eq: EquilibrageTatou, id: IdAmelioration): boolean {
  const cout = coutTatou(p, eq, id);
  if (p.niveaux[id] >= niveauMax(eq, id) || p.pieces < cout) return false;
  p.pieces -= cout;
  p.niveaux[id] += 1;
  if (id === "dynamite") p.charges += 1;
  return true;
}

// ---- Le monde : couches, dalles, cases ----

// La couche d'une rangée (0 = Prairie), et si cette rangée est la dalle du fond de sa couche.
export function coucheDe(eq: EquilibrageTatou, y: number): { couche: number; dalle: boolean } {
  let debut = 0;
  const couches = eq.creusage.couches;
  for (let i = 0; i < couches.length; i++) {
    const fin = debut + couches[i].rangees;
    if (y < fin) return { couche: i, dalle: y === fin - 1 };
    debut = fin;
  }
  return { couche: couches.length - 1, dalle: true };
}

export function etatCase(p: Partie, eq: EquilibrageTatou, x: number, y: number): EtatCase {
  if (y < 0) return { type: "vide", couche: 0, degats: 0, solidite: 0 };
  const { couche, dalle } = coucheDe(eq, y);
  const solidite = eq.creusage.couches[couche].solidite;
  if (x < 0 || x >= eq.creusage.largeurPuits) return { type: "bord", couche, degats: 0, solidite };
  if (dalle && couche + 1 >= p.couches) return { type: "dalle", couche, degats: 0, solidite };
  if (dalle || y < p.vide || p.creusees[cle(x, y)]) return { type: "vide", couche, degats: 0, solidite };
  return { type: "terre", couche, degats: p.degats[cle(x, y)] ?? 0, solidite };
}

const estVide = (p: Partie, eq: EquilibrageTatou, x: number, y: number): boolean => etatCase(p, eq, x, y).type === "vide";

export const prixDalle = (p: Partie, eq: EquilibrageTatou): number | undefined => eq.zones[p.couches]?.cout;

function tirerNombre(p: Partie): number {
  const hasard = { etat: p.hasard };
  const valeur = tirer(hasard);
  p.hasard = hasard.etat;
  return valeur;
}

function butin(p: Partie, eq: EquilibrageTatou, couche: number, multiplicateurPepite: number): string | undefined {
  const c = eq.creusage;
  if (tirerNombre(p) < (c.pepite.chance + effet(p, eq, "lampe")) * multiplicateurPepite) return c.pepite.ressource;
  if (tirerNombre(p) >= c.chanceMinerai) return undefined;
  const minerais = c.couches[couche].minerais;
  let reste = tirerNombre(p) * minerais.reduce((total, m) => total + m.poids, 0);
  for (const m of minerais) {
    reste -= m.poids;
    if (reste < 0) return m.ressource;
  }
  return minerais[minerais.length - 1]?.ressource;
}

// Casse une case : butin dans le sac s'il reste de la place.
function casser(p: Partie, eq: EquilibrageTatou, x: number, y: number, multiplicateurPepite: number) {
  p.creusees[cle(x, y)] = true;
  delete p.degats[cle(x, y)];
  const trouve = butin(p, eq, coucheDe(eq, y).couche, multiplicateurPepite);
  const sacPlein = trouve !== undefined && p.sac.length >= capacite(p, eq);
  if (trouve !== undefined && !sacPlein) p.sac.push(trouve);
  return { x, y, butin: sacPlein ? undefined : trouve, sacPlein };
}

// Tatou tombe tant que la case du dessous est vide ; renvoie le nombre de rangées.
function tomber(p: Partie, eq: EquilibrageTatou): number {
  let chute = 0;
  while (estVide(p, eq, p.x, p.y + 1) && chute < 1000) {
    p.y += 1;
    chute += 1;
  }
  p.record = Math.max(p.record, p.y + 1);
  const limite = p.y - eq.creusage.rangeesGardees;
  if (limite > p.vide) {
    p.vide = limite;
    for (const k of Object.keys(p.creusees)) if (Number(k.split(",")[1]) < limite) delete p.creusees[k];
  }
  return chute;
}

// ---- Les gestes du joueur ----

export function toucher(p: Partie, eq: EquilibrageTatou, direction: Direction): Resultat {
  const x = p.x + (direction === "gauche" ? -1 : direction === "droite" ? 1 : 0);
  const y = p.y + (direction === "bas" ? 1 : 0);
  if (y < 0) return { type: "rien" };
  const visee = etatCase(p, eq, x, y);
  if (visee.type === "bord") return { type: "rien" };
  if (visee.type === "dalle") return { type: "dalle", couche: visee.couche + 1, prix: prixDalle(p, eq) };
  if (visee.type === "vide") {
    p.x = x;
    p.y = y;
    return { type: "deplace", chute: tomber(p, eq) };
  }
  if (Math.ceil(visee.solidite / force(p, eq)) > eq.creusage.touchersMaxParCase) return { type: "tropDur" };
  const degats = visee.degats + force(p, eq);
  if (degats < visee.solidite) {
    p.degats[cle(x, y)] = degats;
    return { type: "fissure" };
  }
  const resultat = casser(p, eq, x, y, 1);
  p.x = x;
  p.y = y;
  return { type: "casse", ...resultat, chute: tomber(p, eq) };
}

export function remonter(p: Partie, eq: EquilibrageTatou): boolean {
  if (p.y < 0) return false;
  p.fond = { x: p.x, y: p.y };
  p.x = Math.floor(eq.creusage.largeurPuits / 2);
  p.y = -1;
  return true;
}

export function redescendre(p: Partie): boolean {
  if (p.y >= 0 || p.fond.y < 0) return false;
  p.x = p.fond.x;
  p.y = p.fond.y;
  return true;
}

export function filonDuJour(p: Partie, eq: EquilibrageTatou, jour: number): string {
  const ouverts: string[] = [];
  for (const couche of eq.creusage.couches.slice(0, p.couches)) {
    for (const m of couche.minerais) if (!ouverts.includes(m.ressource)) ouverts.push(m.ressource);
  }
  return ouverts[entre(creerHasard(jour), 0, ouverts.length - 1)];
}

export function vendreSac(p: Partie, eq: EquilibrageTatou, jour: number): number {
  if (p.y >= 0 || p.sac.length === 0) return 0;
  const filon = filonDuJour(p, eq, jour);
  const q = eq.creusage.quotidien;
  let total = 0;
  for (const id of p.sac) {
    const prix = eq.ressources.find((r) => r.id === id)?.prixVente ?? 0;
    total += prix * (id === filon ? q.multiplicateurFilon : 1);
  }
  if (p.venteDouble) total *= eq.creusage.pubs.multiplicateurVente;
  p.venteDouble = false;
  p.sac = [];
  p.pieces += total;
  return total;
}

export function briserDalle(p: Partie, eq: EquilibrageTatou): boolean {
  const prix = prixDalle(p, eq);
  if (prix === undefined || p.pieces < prix) return false;
  p.pieces -= prix;
  p.couches += 1;
  tomber(p, eq);
  return true;
}

// Casse le carré de 3 x 3 sous Tatou ; renvoie les cases cassées (undefined : pas de charge).
export function lancerDynamite(p: Partie, eq: EquilibrageTatou) {
  if (p.charges < 1 || p.y < 0) return undefined;
  p.charges -= 1;
  const d = eq.creusage.dynamite;
  const limite = d.soliditeMaxFoisForce * force(p, eq);
  const cassees = [];
  for (let dy = 0; dy <= 2 * d.rayon; dy++) {
    for (let dx = -d.rayon; dx <= d.rayon; dx++) {
      const x = p.x + dx;
      const y = p.y + dy;
      const visee = etatCase(p, eq, x, y);
      if (visee.type === "terre" && visee.solidite <= limite) cassees.push(casser(p, eq, x, y, d.multiplicateurPepite));
    }
  }
  return { cassees, chute: tomber(p, eq) };
}

export function avancerTemps(p: Partie, eq: EquilibrageTatou, secondes: number): void {
  if (secondes <= 0) return;
  p.pieces += gainRobot(p, eq) * secondes;
  p.attentePubVente = Math.max(0, p.attentePubVente - secondes);
  const max = chargesMax(p, eq);
  if (p.charges >= max) {
    p.recharge = 0;
    return;
  }
  p.recharge += secondes;
  while (p.recharge >= eq.creusage.dynamite.rechargeSecondes && p.charges < max) {
    p.recharge -= eq.creusage.dynamite.rechargeSecondes;
    p.charges += 1;
  }
}

export const coffreDisponible = (p: Partie, jour: number): boolean => p.coffre.jour !== jour;

export function ouvrirCoffre(p: Partie, eq: EquilibrageTatou, jour: number): number {
  if (!coffreDisponible(p, jour)) return 0;
  const q = eq.creusage.quotidien;
  const serie = p.coffre.jour === jour - 1 ? Math.min(p.coffre.serie + 1, q.serieMax) : 1;
  const montant = Math.floor(q.coffreBase * p.couches ** 2 * (1 + q.bonusSerieParJour * (serie - 1)));
  p.coffre = { jour, serie };
  p.pieces += montant;
  return montant;
}

// ---- Sauvegarde (version 1) ----

export function sauvegarderPartie(p: Partie, maintenant: number): Partie {
  return { ...p, derniereSauvegarde: maintenant };
}

// maintenant : secondes réelles. Le robot rapporte pendant l'absence (plafonnée, à moitié).
export function chargerPartie(eq: EquilibrageTatou, brute: unknown, maintenant: number) {
  const p = brute as Partie;
  if (typeof p !== "object" || p === null || p.version !== 1 || typeof p.pieces !== "number") return undefined;
  const absence = Math.min(Math.max(0, maintenant - p.derniereSauvegarde), eq.horsLigne.dureeMaxSecondes);
  const gainHorsLigne = Math.floor(gainRobot(p, eq) * absence * eq.horsLigne.part);
  p.pieces += gainHorsLigne;
  return { partie: p, gainHorsLigne };
}
