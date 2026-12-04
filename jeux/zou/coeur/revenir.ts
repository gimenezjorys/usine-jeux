// Revenir le lendemain : l'album (une carte par plante et par hybride, pastilles de mutation, jardin complet) et
// les 3 défis du jour, avec les noms du cœur commun (J1). Le jour est un paramètre, calculé par l'affichage.
import {
  ajouter, noterDansAlbum, bonusAlbum, familleComplete, tirerDefis, compterDefi, coffreDore, ouvrirCoffreDore,
  reclamerDefi as reclamerDefiCommun,
} from "../../../commun/coeur/index.ts";
import type { ModeleDefi } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";
import type { Raison } from "./jardin.ts";
import { jardinsOuverts, refuse } from "./jardin.ts";
import type { EvenementsZou } from "./evenements.ts";

// Les modèles dont la cible grandit avec les jardins ouverts (× jardins²).
const CIBLE_PAR_JARDINS = ["vendre"];

// ---------- L'album ----------

export interface CarteZou {
  id: string;
  jardin: string;
  hybride: boolean;
  trouves: number; // récoltes
  decouverte: boolean; // false : silhouette
  recette: string[]; // hybride : les deux plantes une fois la recette trouvée, sinon vide (« ? + ? »)
  pastilles: string[]; // les mutations déjà obtenues sur cette plante
  bonus: number; // le multiplicateur de prix des pastilles (1,1 au plus)
}

export interface AlbumZou {
  cartes: CarteZou[];
  trouvees: number;
  total: number;
  jardinsComplets: string[];
}

function reglageBonus(eq: EquilibrageZou): { bonusParMarque: number; bonusMax: number } {
  return { bonusParMarque: eq.jardin.album.bonusParMarque, bonusMax: eq.jardin.album.bonusMax };
}

export function albumDe(partie: Partie, eq: EquilibrageZou): AlbumZou {
  const cartes: CarteZou[] = [];
  const carte = (id: string, jardin: string, hybride: boolean, recette: string[]): void => {
    const trouves = partie.album.trouves[id] ?? 0;
    const pastilles = (partie.album.marques[id] ?? []).filter(() => true);
    cartes.push({ id, jardin, hybride, trouves, decouverte: trouves > 0, recette, pastilles, bonus: bonusAlbum(partie.album, id, reglageBonus(eq)) });
  };
  for (const p of eq.jardin.plantes) carte(p.id, p.zone, false, []);
  for (const h of eq.jardin.hybrides) carte(h.id, h.zone, true, partie.recettes.includes(h.id) ? h.recette.filter(() => true) : []);
  let trouvees = 0;
  let total = 0;
  for (const c of cartes) {
    total += 1;
    if (c.decouverte) trouvees += 1;
  }
  return { cartes, trouvees, total, jardinsComplets: partie.album.familles.filter(() => true) };
}

// Les ids d'un jardin : ses plantes et ses hybrides.
function idsDuJardin(eq: EquilibrageZou, jardin: string): string[] {
  return [...eq.jardin.plantes.filter((p) => p.zone === jardin).map((p) => p.id), ...eq.jardin.hybrides.filter((h) => h.zone === jardin).map((h) => h.id)];
}

function jardinDeLaPlante(eq: EquilibrageZou, id: string): string {
  return eq.jardin.plantes.find((p) => p.id === id)?.zone ?? eq.jardin.hybrides.find((h) => h.id === id)?.zone ?? "";
}

// Une récolte entre dans l'album : carte, pastilles, et le jardin complet payé une fois.
export function noterRecolte(partie: Partie, eq: EquilibrageZou, id: string, mutations: string[], ev: EvenementsZou): void {
  const nouveau = noterDansAlbum(partie.album, id, mutations[0]);
  if (nouveau.decouverte) ev.nouvellePlante = id;
  const pastilles: string[] = nouveau.marque && mutations[0] !== undefined ? [mutations[0]] : [];
  for (const m of mutations) {
    const liste = partie.album.marques[id] ?? [];
    if (liste.includes(m)) continue;
    partie.album.marques[id] = [...liste, m];
    pastilles.push(m);
  }
  if (pastilles[0] !== undefined) ev.pastille = pastilles;
  const jardin = jardinDeLaPlante(eq, id);
  if (!familleComplete(partie.album, jardin, idsDuJardin(eq, jardin))) return;
  const numero = eq.zones.findIndex((z) => z.id === jardin) + 1;
  const gain = eq.jardin.album.jardinComplet * numero * numero;
  ajouter(partie.etat.stock, eq.monnaie, gain);
  ev.jardinComplet = { jardin, pieces: gain };
}

// ---------- Les défis du jour ----------

function modeles(partie: Partie, eq: EquilibrageZou): ModeleDefi[] {
  const n = jardinsOuverts(partie, eq);
  const d = eq.jardin.defis;
  return d.modeles.map((m) => ({ id: m.id, cible: CIBLE_PAR_JARDINS.includes(m.id) ? m.cible * n * n : m.cible, recompense: d.recompense * n * n }));
}

// Un nouveau jour : 3 nouveaux défis (cibles et récompenses selon les jardins ouverts ce jour-là).
export function preparerJour(partie: Partie, eq: EquilibrageZou, jour: number): void {
  if (partie.defis.jour !== jour) partie.defis = tirerDefis(modeles(partie, eq), jour, eq.jardin.defis.nombre);
}

// Fait avancer un défi du jour tiré ; renvoie les ids qui viennent d'être remplis.
export function compterDefiZou(partie: Partie, id: string, valeur: number, auMoins = false): string[] {
  return compterDefi(partie.defis, partie.defis.jour, id, valeur, auMoins) ? [id] : [];
}

export interface DefiZou {
  id: string;
  cible: number;
  avance: number;
  fait: boolean;
  paye: boolean;
  recompense: number;
}

export function defisDuJour(partie: Partie, eq: EquilibrageZou, jour: number): DefiZou[] {
  preparerJour(partie, eq, jour);
  return partie.defis.liste.map((d) => ({ id: d.id, cible: d.cible, avance: d.avance, fait: d.avance >= d.cible, paye: d.paye, recompense: d.recompense }));
}

export interface ResultatDefi {
  ok: boolean;
  raison: Raison;
  pieces: number;
}

export function reclamerDefi(partie: Partie, eq: EquilibrageZou, jour: number, id: string): ResultatDefi {
  preparerJour(partie, eq, jour);
  const gain = reclamerDefiCommun(partie.defis, jour, id);
  if (gain <= 0) return { ...refuse(partie.defis.liste.some((d) => d.id === id && d.paye) ? "dejaFait" : "attente"), pieces: 0 };
  ajouter(partie.etat.stock, eq.monnaie, gain);
  return { ok: true, raison: "", pieces: gain };
}

export interface EtatCoffreDore {
  pret: boolean;
  paye: boolean;
  pieces: number;
}

export function etatCoffreDore(partie: Partie, eq: EquilibrageZou, jour: number): EtatCoffreDore {
  preparerJour(partie, eq, jour);
  const n = jardinsOuverts(partie, eq);
  return { ...coffreDore(partie.defis, jour), pieces: eq.jardin.defis.coffreDore * n * n };
}

// Les trois défis remplis : le coffre doré, une fois par jour.
export function reclamerCoffreDore(partie: Partie, eq: EquilibrageZou, jour: number): ResultatDefi {
  const etat = etatCoffreDore(partie, eq, jour);
  if (!ouvrirCoffreDore(partie.defis, jour)) return { ...refuse(etat.paye ? "dejaFait" : "attente"), pieces: 0 };
  ajouter(partie.etat.stock, eq.monnaie, etat.pieces);
  return { ok: true, raison: "", pieces: etat.pieces };
}
