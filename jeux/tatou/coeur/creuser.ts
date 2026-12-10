// Creuser : toucher une case (voisine, ou n'importe où par les galeries), ramasser son butin.
// Tatou s'accroche aux parois avec ses griffes : il ne tombe que s'il n'a plus rien à gauche, à droite ni dessous.
import { debloquer, prochaineZone, effetBoost } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou } from "./equilibrage.ts";
import { valeurEffet } from "./equilibrage.ts";
import { etatCase, cleCase, butinDeCase, placeDe, estPassable } from "./monde.ts";
import { ajouterAuSac, sacPlein } from "./sac.ts";
import { noterTrouvaille, ouvrirCoffreEnterre, compterCasse, suivreRecord, preparerJour, evenementsDe } from "./revenir.ts";
import type { Evenements } from "./revenir.ts";
import type { Partie } from "./partie.ts";

export type Direction = "gauche" | "droite" | "bas" | "haut";

// Ce que donne un toucher (les formes attendues par le web) :
// rien : pas possible (bord, trajet) ; deplace : Tatou est allé dans une case vide ; fissure : la case a perdu
// de la solidité ; casse : la case (x, y) est cassée, butin = ce qui est entré dans le sac, sacPlein = un minerai
// perdu (seulement par la dynamite) ; sacPlein : la case cache un minerai et le sac est plein, Tatou ne la creuse
// pas (le minerai attend qu'il revienne) ; tropDur : il faut de meilleures griffes ; dalle : il faut payer prix pour ouvrir la couche suivante.
// chute : rangées descendues en tombant ; corde : vers le haut sans bloc, Tatou monte à la corde de rangees,
// jusqu'au prochain plafond ou jusqu'en haut.
// toucherCase renvoie aussi le chemin : les cases où Tatou est passé, dans les galeries, avant de creuser.
// En plus, facultatifs : ce que le coup a déclenché (album, coffre, défi, record : Evenements dans revenir.ts).
export type ResultatToucher = (
  | { type: "rien" }
  | { type: "deplace"; chute: number }
  | { type: "corde"; rangees: number }
  | { type: "fissure"; x: number; y: number }
  | { type: "casse"; x: number; y: number; butin: string | undefined; sacPlein: boolean; chute: number }
  | { type: "tropDur" }
  | { type: "sacPlein"; x: number; y: number }
  | { type: "dalle"; couche: number; prix: number | undefined }
) & Evenements;

export interface ResultatCasse extends Evenements {
  butin: string | undefined;
  sacPlein: boolean;
}

// La force des griffes, × le boost « vitesse » de la renaissance.
export function forceGriffes(partie: Partie, eq: EquilibrageTatou): number {
  return valeurEffet(eq, partie.ameliorations, "force") * (1 + effetBoost(partie.renaissance, eq.renaissance, "vitesse"));
}

// La chance qu'un minerai soit une pépite géante : celle de l'équilibrage, plus la lampe.
export function chancePepite(partie: Partie, eq: EquilibrageTatou): number {
  return eq.creusage.pepite.chance + valeurEffet(eq, partie.ameliorations, "chancePepite");
}

// Le nombre de touchers pour casser une case neuve (arrondi au-dessus).
export function touchersNecessaires(solidite: number, force: number): number {
  let n = 0;
  let reste = solidite;
  while (reste > 0 && n <= solidite) {
    reste -= force;
    n += 1;
  }
  return n;
}

// Casse la case et met son butin dans le sac (la pépite est multipliée par multiplicateurPepite).
export function casserCase(partie: Partie, eq: EquilibrageTatou, x: number, y: number, multiplicateurPepite: number): ResultatCasse {
  const place = placeDe(eq, y);
  if (place === undefined) return { butin: undefined, sacPlein: false };
  partie.trous[cleCase(x, y)] = place.couche.solidite;
  const ev: Evenements = compterCasse(partie);
  const coffre = ouvrirCoffreEnterre(partie, eq, x, y);
  if (coffre !== undefined) ev.coffre = coffre;
  const butin = butinDeCase(eq, partie.graine, x, y, place.couche, chancePepite(partie, eq) * multiplicateurPepite);
  if (butin === undefined) return { ...ev, butin: undefined, sacPlein: false };
  if (ajouterAuSac(partie, eq, butin)) return { ...ev, ...noterTrouvaille(partie, eq, butin), butin, sacPlein: false };
  return { ...ev, butin: undefined, sacPlein: true };
}

export interface Case {
  x: number;
  y: number;
}

function plein(partie: Partie, eq: EquilibrageTatou, x: number, y: number): boolean {
  return !estPassable(etatCase(partie, eq, x, y).type);
}

// Tatou tient s'il a un sol : une case pleine dessous. Un trou sous lui, et il tombe jusqu'en bas.
// (Seule la grimpe le garde accroché : un pas vers le haut ne fait pas tomber.)
export function soutenu(partie: Partie, eq: EquilibrageTatou, x: number, y: number): boolean {
  return surPonton(eq, x, y) || plein(partie, eq, x, y + 1);
}

// La passerelle sous le marchand : on y marche sans tomber ; vers le bas, Tatou creuse ou passe au travers, comme ailleurs.
export function surPonton(eq: EquilibrageTatou, x: number, y: number): boolean {
  const { debut, largeur } = eq.creusage.ponton;
  return y === -1 && x >= debut && x < debut + largeur;
}

// Tatou tombe tant qu'il n'a pas de sol ; renvoie le nombre de rangées. Met le record à jour.
export function tomber(partie: Partie, eq: EquilibrageTatou): number {
  let chute = 0;
  while (!soutenu(partie, eq, partie.x, partie.y)) {
    partie.y += 1;
    chute += 1;
  }
  if (partie.y > partie.record) partie.record = partie.y;
  return chute;
}

// Vers le haut sans bloc : Tatou monte à la corde dans le vide, jusqu'au prochain bloc ou jusqu'en haut (rangée -1).
// Il y reste suspendu tant qu'il ne bouge pas ; un pas de côté ou vers le bas, et la gravité reprend.
function monterALaCorde(partie: Partie, eq: EquilibrageTatou): ResultatToucher {
  let y = partie.y;
  while (y - 1 >= -1 && estPassable(etatCase(partie, eq, partie.x, y - 1).type)) y -= 1;
  const rangees = partie.y - y;
  partie.y = y;
  return rangees > 0 ? { type: "corde", rangees } : { type: "rien" };
}

// Les règles, comme dans un jeu de plateforme : un trou dessous, Tatou tombe ; un bloc devant, il le creuse ;
// vers le haut, il creuse le bloc du dessus, ou monte à la corde s'il n'y en a pas.
// jour (facultatif) : le jour des défis ; sans lui, les défis comptent pour le dernier jour vu.
export function toucher(partie: Partie, eq: EquilibrageTatou, direction: Direction, jour?: number): ResultatToucher {
  preparerJour(partie, eq, jour);
  const avant = partie.record;
  const resultat = toucherSimple(partie, eq, direction);
  return { ...resultat, ...suivreRecord(partie, eq, avant) };
}

function toucherSimple(partie: Partie, eq: EquilibrageTatou, direction: Direction): ResultatToucher {
  if (partie.lieu !== "fond") return { type: "rien" };
  const x = direction === "gauche" ? partie.x - 1 : direction === "droite" ? partie.x + 1 : partie.x;
  const y = direction === "bas" ? partie.y + 1 : direction === "haut" ? partie.y - 1 : partie.y;
  if (y < -1) return { type: "rien" };
  const visee = etatCase(partie, eq, x, y);
  if (visee.type === "bord") return { type: "rien" };
  if (visee.type === "dalle" || visee.type === "fermee") return { type: "dalle", couche: visee.couche, prix: prixDalle(partie, eq) };
  if (visee.type !== "terre") {
    if (direction === "haut") return monterALaCorde(partie, eq);
    partie.x = x;
    partie.y = y;
    return { type: "deplace", chute: tomber(partie, eq) };
  }
  const force = forceGriffes(partie, eq);
  if (force <= 0 || touchersNecessaires(visee.solidite, force) > eq.creusage.touchersMaxParCase) return { type: "tropDur" };
  if (visee.minerai !== undefined && sacPlein(partie, eq)) return { type: "sacPlein", x, y };
  if (visee.degats + force < visee.solidite) {
    partie.trous[cleCase(x, y)] = visee.degats + force;
    return { type: "fissure", x, y };
  }
  const casse = casserCase(partie, eq, x, y, 1);
  if (direction === "haut") return { ...casse, type: "casse", x, y, chute: 0 }; // le trou s'ouvre, la corde suivra
  partie.x = x;
  partie.y = y;
  return { ...casse, type: "casse", x, y, chute: tomber(partie, eq) };
}

// Le prix de la couche suivante (la dalle à briser), ou undefined s'il n'y en a plus.
export function prixDalle(partie: Partie, eq: EquilibrageTatou): number | undefined {
  return prochaineZone(partie.etat, eq)?.cout;
}

// Le fond du monde : toutes les couches sont ouvertes et Tatou est déjà descendu jusqu'à la dalle finale,
// celle qui ne se paie pas. Lu dans le record : il le reste quand Tatou remonte, et après une recharge
// (aucun changement de sauvegarde). Une couche ajoutée plus tard (semaine 2) le rouvre d'elle-même.
export function fondDuMonde(partie: Partie, eq: EquilibrageTatou): boolean {
  let rangees = 0;
  for (const couche of eq.creusage.couches) rangees += couche.rangees;
  return rangees > 0 && prochaineZone(partie.etat, eq) === undefined && partie.record >= rangees - 2;
}

// Vrai si la case sous Tatou est une dalle qu'on peut briser en payant.
export function devantDalle(partie: Partie, eq: EquilibrageTatou): boolean {
  return partie.lieu === "fond" && etatCase(partie, eq, partie.x, partie.y + 1).type === "dalle";
}

// Paie la couche suivante (debloquer du cœur commun) : la dalle disparaît et Tatou tombe. Dit si c'est fait.
export function briserDalle(partie: Partie, eq: EquilibrageTatou): boolean {
  const zone = prochaineZone(partie.etat, eq);
  if (zone === undefined || !devantDalle(partie, eq)) return false;
  if (!debloquer(partie.etat, eq, zone.id)) return false;
  const avant = partie.record;
  partie.y += 1;
  tomber(partie, eq);
  suivreRecord(partie, eq, avant);
  return true;
}

export interface ResultatToucherCase extends Evenements {
  resultat: ResultatToucher;
  chemin: Case[]; // les cases traversées dans les galeries avant le geste (sans la case de départ)
} // les événements : les mêmes que dans resultat



const VOISINS: Case[] = [{ x: -1, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

interface Galeries {
  venue: Record<string, Case>; // la case d'où Tatou arrive
  distance: Record<string, number>; // le nombre de pas depuis Tatou
}

// Les cases vides que Tatou peut atteindre en grimpant dans les galeries (la surface comprise).
function galeries(partie: Partie, eq: EquilibrageTatou): Galeries {
  const depart: Case = { x: partie.x, y: partie.y };
  const g: Galeries = { venue: {}, distance: {} };
  g.venue[cleCase(depart.x, depart.y)] = depart;
  g.distance[cleCase(depart.x, depart.y)] = 0;
  const file: Case[] = [depart];
  for (const ici of file) {
    const pas = (g.distance[cleCase(ici.x, ici.y)] ?? 0) + 1;
    for (const d of VOISINS) {
      const x = ici.x + d.x;
      const y = ici.y + d.y;
      if (y < -1 || g.venue[cleCase(x, y)] !== undefined || plein(partie, eq, x, y)) continue;
      g.venue[cleCase(x, y)] = ici;
      g.distance[cleCase(x, y)] = pas;
      file.push({ x, y });
    }
  }
  return g;
}

// Le chemin de Tatou jusqu'à arrivee (sans sa case de départ), rangé du premier pas au dernier.
function remonterChemin(g: Galeries, ici: Case, depart: Case, chemin: Case[]): void {
  if (ici.x === depart.x && ici.y === depart.y) return;
  remonterChemin(g, g.venue[cleCase(ici.x, ici.y)]!, depart, chemin);
  chemin.push(ici);
}

function cheminVers(g: Galeries, arrivee: Case, depart: Case): Case[] {
  const chemin: Case[] = [];
  remonterChemin(g, arrivee, depart, chemin);
  return chemin;
}

// D'où creuser la case (x, y) : depuis sa droite, sa gauche ou au-dessus d'elle.
function postes(x: number, y: number): { poste: Case; direction: Direction }[] {
  return [
    { poste: { x, y: y - 1 }, direction: "bas" },
    { poste: { x: x + 1, y }, direction: "gauche" },
    { poste: { x: x - 1, y }, direction: "droite" },
  ];
}

function aller(partie: Partie, fin: Case): void {
  partie.x = fin.x;
  partie.y = fin.y;
  if (partie.y > partie.record) partie.record = partie.y;
}

// Vers une case loin de Tatou qu'il ne peut pas atteindre : il creuse dans sa direction (indulgent pour les doigts).
function directionVers(partie: Partie, x: number, y: number): Direction | undefined {
  const dx = x - partie.x;
  const dy = y - partie.y;
  if (dy > 0 && (dx < 0 ? -dx : dx) <= dy) return "bas";
  if (dx !== 0) return dx < 0 ? "gauche" : "droite";
  return undefined;
}

// Le toucher sur une case précise : Tatou y va par les galeries si elle est vide, ou va à côté et la creuse.
// Il ne tombe pas au fond des trous : il s'accroche aux parois. jour : comme pour toucher.
export function toucherCase(partie: Partie, eq: EquilibrageTatou, x: number, y: number, jour?: number): ResultatToucherCase {
  preparerJour(partie, eq, jour);
  const avant = partie.record;
  const r = toucherCaseSimple(partie, eq, x, y);
  const ev: Evenements = { ...evenementsDe(r.resultat), ...suivreRecord(partie, eq, avant) };
  return { ...ev, resultat: { ...r.resultat, ...ev }, chemin: r.chemin };
}

function toucherCaseSimple(partie: Partie, eq: EquilibrageTatou, x: number, y: number): ResultatToucherCase {
  const rien: ResultatToucherCase = { resultat: { type: "rien" }, chemin: [] };
  if (partie.lieu !== "fond") return rien;
  const cible = y < -1 ? -1 : y;
  const visee = etatCase(partie, eq, x, cible);
  if (visee.type === "bord") return rien;
  const depart: Case = { x: partie.x, y: partie.y };
  const g = galeries(partie, eq);
  if (estPassable(visee.type)) {
    if (g.venue[cleCase(x, cible)] === undefined) return rien;
    const chemin = cheminVers(g, { x, y: cible }, depart);
    aller(partie, { x, y: cible });
    return { resultat: { type: "deplace", chute: tomber(partie, eq) }, chemin };
  }
  let meilleur: { poste: Case; direction: Direction; distance: number } | undefined;
  for (const { poste, direction } of postes(x, cible)) {
    const distance = g.distance[cleCase(poste.x, poste.y)];
    if (distance === undefined) continue;
    if (meilleur === undefined || distance < meilleur.distance) meilleur = { poste, direction, distance };
  }
  if (meilleur !== undefined) {
    const chemin = cheminVers(g, meilleur.poste, depart);
    aller(partie, meilleur.poste);
    return { resultat: toucherSimple(partie, eq, meilleur.direction), chemin };
  }
  const direction = directionVers(partie, x, cible);
  return direction === undefined ? rien : { resultat: toucherSimple(partie, eq, direction), chemin: [] };
}
