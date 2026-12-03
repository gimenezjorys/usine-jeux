// L'envie de revenir (fiche : « Collection, défis, coffres et record ») : l'album des minerais, les défis du jour,
// les coffres enterrés et les paliers de record. Le jour est un paramètre, comme pour le coffre du jour.
import { creerHasard, tirer, entre, ajouter, maximum, plancher, estFini, zoneOuverte } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou, GenreCoffre } from "./equilibrage.ts";
import { valeurEffet } from "./equilibrage.ts";
import { coffreEnterre, hasardCoffre, placeDe } from "./monde.ts";
import { couchesOuvertes } from "./quotidien.ts";
import type { Partie } from "./partie.ts";

export interface RecompenseCoffre {
  genre: GenreCoffre;
  pieces: number; // 0 pour la dynamite et la vente double
}

// Ce qu'un coup a déclenché, pour que l'écran le montre (champs absents : rien à montrer).
// couche : le numéro de la couche à partir de 0, comme EtatCase.couche.
export interface Evenements {
  decouverte?: string; // minerai vu pour la première fois
  etoile?: { ressource: string; etoiles: number };
  coucheComplete?: { couche: number; pieces: number };
  coffre?: RecompenseCoffre;
  defiFait?: string; // l'id du défi qui vient d'être rempli
  nouveauRecord?: boolean; // le record d'avant cette descente vient d'être battu
  palierRecord?: { metres: number; pieces: number };
}

// Une carte de l'album. couche : la première couche où ce minerai sort (-1 : la pépite, carte dorée à part).
export interface CarteAlbum {
  ressource: string;
  couche: number;
  trouves: number;
  etoiles: number;
  decouvert: boolean;
  doree: boolean;
}

// Un défi tel que l'écran le montre. id : le modèle (un seul défi par modèle chaque jour).
export interface Defi {
  id: string;
  modele: string;
  cible: number;
  avance: number;
  fait: boolean;
  paye: boolean;
  recompense: number;
  ressource?: string; // pour « rare » : le minerai à trouver
}

// Ce que la partie garde des défis du jour (sauvegardé). couches, recordDebut et rare sont figés le matin.
export interface EtatDefis {
  jour: number;
  couches: number;
  recordDebut: number;
  rare: string;
  liste: { modele: string; cible: number; avance: number; paye: boolean }[];
  coffreDorePaye: boolean;
}

export function defisVierges(): EtatDefis {
  return { jour: -1, couches: 1, recordDebut: -1, rare: "", liste: [], coffreDorePaye: false };
}

// ---------- L'album ----------

function etoilesDe(eq: EquilibrageTatou, trouves: number): number {
  let n = 0;
  for (const palier of eq.creusage.revenir.album.etoiles) if (trouves >= palier) n += 1;
  return n;
}

function carte(partie: Partie, eq: EquilibrageTatou, ressource: string, couche: number): CarteAlbum {
  const trouves = partie.album[ressource] ?? 0;
  const doree = ressource === eq.creusage.pepite.ressource;
  return { ressource, couche, trouves, etoiles: etoilesDe(eq, trouves), decouvert: trouves > 0, doree };
}

// Chaque minerai une fois, dans l'ordre des couches, puis la pépite.
export function albumDe(partie: Partie, eq: EquilibrageTatou): CarteAlbum[] {
  const cartes: CarteAlbum[] = [];
  const vus: string[] = [];
  let index = 0;
  for (const couche of eq.creusage.couches) {
    for (const minerai of couche.minerais) {
      if (vus.includes(minerai.ressource)) continue;
      vus.push(minerai.ressource);
      cartes.push(carte(partie, eq, minerai.ressource, index));
    }
    index += 1;
  }
  if (!vus.includes(eq.creusage.pepite.ressource)) cartes.push(carte(partie, eq, eq.creusage.pepite.ressource, -1));
  return cartes;
}

// Le multiplicateur de prix d'un minerai : +bonusParEtoile par étoile.
export function bonusAlbum(partie: Partie, eq: EquilibrageTatou, ressource: string): number {
  return 1 + eq.creusage.revenir.album.bonusParEtoile * etoilesDe(eq, partie.album[ressource] ?? 0);
}

// Paie les couches dont tous les minerais sont trouvés, une seule fois chacune.
function payerCouchesCompletes(partie: Partie, eq: EquilibrageTatou): { couche: number; pieces: number } | undefined {
  let resultat: { couche: number; pieces: number } | undefined;
  let index = 0;
  for (const couche of eq.creusage.couches) {
    const complete = couche.minerais.every((m) => (partie.album[m.ressource] ?? 0) > 0);
    if (complete && !partie.couchesCompletes.includes(couche.zone)) {
      partie.couchesCompletes.push(couche.zone);
      const pieces = eq.creusage.revenir.album.coucheComplete * (index + 1) * (index + 1);
      ajouter(partie.etat.stock, eq.monnaie, pieces);
      resultat = { couche: index, pieces: pieces + (resultat?.pieces ?? 0) };
    }
    index += 1;
  }
  return resultat;
}

// Un minerai vient d'entrer dans le sac : l'album, les étoiles, la couche complète, le défi « rare ».
export function noterTrouvaille(partie: Partie, eq: EquilibrageTatou, ressource: string): Evenements {
  const avant = partie.album[ressource] ?? 0;
  partie.album[ressource] = avant + 1;
  const ev: Evenements = {};
  if (avant === 0) {
    ev.decouverte = ressource;
    const complete = payerCouchesCompletes(partie, eq);
    if (complete !== undefined) ev.coucheComplete = complete;
  }
  const etoiles = etoilesDe(eq, avant + 1);
  if (etoiles > etoilesDe(eq, avant)) ev.etoile = { ressource, etoiles };
  if (ressource === partie.defis.rare) {
    const fait = avancerDefi(partie, "rare", 1, false);
    if (fait !== undefined) ev.defiFait = fait;
  }
  return ev;
}

// ---------- Les défis du jour ----------

// Le minerai le plus rare (le plus petit poids) de la couche la plus profonde ouverte.
function mineraiRare(partie: Partie, eq: EquilibrageTatou): string {
  let rare = "";
  for (const couche of eq.creusage.couches) {
    if (!zoneOuverte(partie.etat, couche.zone)) continue;
    let poids = 0;
    rare = "";
    for (const minerai of couche.minerais) {
      if (minerai.poids > 0 && (rare === "" || minerai.poids < poids)) {
        rare = minerai.ressource;
        poids = minerai.poids;
      }
    }
  }
  return rare;
}

// La rangée la plus profonde qu'on peut creuser dans les couches ouvertes (au-dessus de la dernière dalle).
function fondOuvert(partie: Partie, eq: EquilibrageTatou): number {
  let rangees = 0;
  for (const couche of eq.creusage.couches) if (zoneOuverte(partie.etat, couche.zone)) rangees += couche.rangees;
  return rangees - 2;
}

function faisable(partie: Partie, eq: EquilibrageTatou, modele: string, cible: number, rare: string): boolean {
  if (modele === "dynamites") return valeurEffet(eq, partie.ameliorations, "charges") >= 1;
  if (modele === "plusProfond") return partie.record + cible <= fondOuvert(partie, eq);
  if (modele === "rare") return rare !== "";
  return true;
}

// Un nouveau jour : nombre défis tirés avec le jour pour graine, parmi ceux que cette partie peut faire.
// Les mêmes pour tout le monde quand ils sont faisables. Rien ne change si le jour est le même.
export function preparerJour(partie: Partie, eq: EquilibrageTatou, jour: number | undefined): void {
  if (!estFini(jour) || partie.defis.jour === jour) return;
  const reglage = eq.creusage.revenir.defis;
  const n = couchesOuvertes(partie, eq);
  const rare = mineraiRare(partie, eq);
  const defis: EtatDefis = { jour, couches: n, recordDebut: partie.record, rare, liste: [], coffreDorePaye: false };
  const hasard = creerHasard(jour);
  let restants = reglage.modeles.filter(() => true);
  let reste = 0;
  for (const _ of restants) reste += 1;
  let pris = 0;
  while (reste > 0 && pris < reglage.nombre) {
    const k = entre(hasard, 0, reste - 1);
    const choix = restants[k];
    if (choix === undefined) break;
    restants = restants.filter((_, i) => i !== k);
    reste -= 1;
    const cible = choix.modele === "vendre" ? choix.cible * n * n : choix.cible;
    if (!faisable(partie, eq, choix.modele, cible, rare)) continue;
    defis.liste.push({ modele: choix.modele, cible, avance: 0, paye: false });
    pris += 1;
  }
  partie.defis = defis;
}

// Fait avancer le défi d'un modèle (ajout, ou au moins valeur) ; renvoie son id s'il vient d'être rempli.
function avancerDefi(partie: Partie, modele: string, valeur: number, auMoins: boolean): string | undefined {
  for (const defi of partie.defis.liste) {
    if (defi.modele !== modele) continue;
    const dejaFait = defi.avance >= defi.cible;
    defi.avance = auMoins ? maximum(defi.avance, valeur) : defi.avance + valeur;
    if (!dejaFait && defi.avance >= defi.cible) return defi.modele;
  }
  return undefined;
}

export function compterCasse(partie: Partie): Evenements {
  const fait = avancerDefi(partie, "casser", 1, false);
  return fait === undefined ? {} : { defiFait: fait };
}

export function compterDynamite(partie: Partie): Evenements {
  const fait = avancerDefi(partie, "dynamites", 1, false);
  return fait === undefined ? {} : { defiFait: fait };
}

export function compterVente(partie: Partie, eq: EquilibrageTatou, jour: number, pieces: number): void {
  preparerJour(partie, eq, jour);
  avancerDefi(partie, "vendre", pieces, true);
}

function recompenseDefi(partie: Partie, eq: EquilibrageTatou): number {
  return eq.creusage.revenir.defis.recompense * partie.defis.couches * partie.defis.couches;
}

// Les défis du jour, pour l'écran (les tire si le jour a changé : les compteurs repartent de zéro).
export function defisDuJour(partie: Partie, eq: EquilibrageTatou, jour: number): Defi[] {
  preparerJour(partie, eq, jour);
  const recompense = recompenseDefi(partie, eq);
  return partie.defis.liste.map((d) => {
    const defi: Defi = { id: d.modele, modele: d.modele, cible: d.cible, avance: d.avance, fait: d.avance >= d.cible, paye: d.paye, recompense };
    if (d.modele === "rare") defi.ressource = partie.defis.rare;
    return defi;
  });
}

// Paie un défi rempli (une fois) ; renvoie les pièces.
export function reclamerDefi(partie: Partie, eq: EquilibrageTatou, jour: number, id: string): number {
  preparerJour(partie, eq, jour);
  const defi = partie.defis.liste.find((d) => d.modele === id);
  if (defi === undefined || defi.paye || defi.avance < defi.cible) return 0;
  defi.paye = true;
  const pieces = recompenseDefi(partie, eq);
  ajouter(partie.etat.stock, eq.monnaie, pieces);
  return pieces;
}

// Le coffre doré : prêt quand tous les défis du jour sont remplis.
export function etatCoffreDore(partie: Partie, eq: EquilibrageTatou, jour: number): { pieces: number; pret: boolean; paye: boolean } {
  preparerJour(partie, eq, jour);
  const liste = partie.defis.liste;
  const pret = liste.some(() => true) && liste.every((d) => d.avance >= d.cible);
  const n = partie.defis.couches;
  return { pieces: eq.creusage.revenir.defis.coffreDore * n * n, pret, paye: partie.defis.coffreDorePaye };
}

export function reclamerCoffreDore(partie: Partie, eq: EquilibrageTatou, jour: number): number {
  const coffre = etatCoffreDore(partie, eq, jour);
  if (!coffre.pret || coffre.paye) return 0;
  partie.defis.coffreDorePaye = true;
  ajouter(partie.etat.stock, eq.monnaie, coffre.pieces);
  return coffre.pieces;
}

// Relit les défis d'une sauvegarde (abîmés ou d'un autre équilibrage : des défis vierges, retirés au prochain jour).
export function lireDefis(eq: EquilibrageTatou, brut: EtatDefis | undefined): EtatDefis {
  if (brut === undefined || !estFini(brut.jour) || !estFini(brut.couches) || !estFini(brut.recordDebut)) return defisVierges();
  const defis: EtatDefis = {
    jour: brut.jour, couches: maximum(1, plancher(brut.couches)), recordDebut: plancher(brut.recordDebut),
    rare: "", liste: [], coffreDorePaye: brut.coffreDorePaye === true,
  };
  for (const couche of eq.creusage.couches) {
    for (const minerai of couche.minerais) if (minerai.ressource === brut.rare) defis.rare = minerai.ressource;
  }
  for (const d of brut.liste ?? []) {
    const connu = eq.creusage.revenir.defis.modeles.some((m) => m.modele === d.modele);
    if (!connu || !estFini(d.cible) || !estFini(d.avance) || d.avance < 0) return defisVierges();
    defis.liste.push({ modele: d.modele, cible: d.cible, avance: d.avance, paye: d.paye === true });
  }
  return defis;
}

// ---------- Les coffres enterrés ----------

function choisirGenre(eq: EquilibrageTatou, tirage: number): GenreCoffre {
  const liste = eq.creusage.revenir.coffres.tirage;
  let total = 0;
  for (const g of liste) if (g.poids > 0) total += g.poids;
  let reste = tirage * total;
  for (const g of liste) {
    if (g.poids <= 0) continue;
    if (reste < g.poids) return g.genre;
    reste -= g.poids;
  }
  return "pieces";
}

// La case (x, y) vient d'être cassée : si elle cachait un coffre, sa récompense (tirée avec la case : la même si on
// recharge). Dynamite inutile (pas achetée, déjà pleine) ou vente déjà doublée : des pièces à la place.
export function ouvrirCoffreEnterre(partie: Partie, eq: EquilibrageTatou, x: number, y: number): RecompenseCoffre | undefined {
  if (!coffreEnterre(eq, partie.graine, x, y)) return undefined;
  const reglage = eq.creusage.revenir.coffres;
  const hasard = hasardCoffre(partie.graine, x, y);
  tirer(hasard); // ce tirage-là a placé le coffre
  let genre = choisirGenre(eq, tirer(hasard));
  const chargesMax = valeurEffet(eq, partie.ameliorations, "charges");
  if (genre === "dynamite" && partie.charges >= chargesMax) genre = "pieces";
  if (genre === "venteDouble" && partie.venteDouble) genre = "pieces";
  if (genre === "dynamite") {
    partie.charges = chargesMax;
    partie.recharge = 0;
    return { genre, pieces: 0 };
  }
  if (genre === "venteDouble") {
    partie.venteDouble = true;
    return { genre, pieces: 0 };
  }
  const n = (placeDe(eq, y)?.index ?? 0) + 1;
  const pieces = reglage.pieces * n * n * entre(hasard, reglage.multiplicateurMin, reglage.multiplicateurMax);
  ajouter(partie.etat.stock, eq.monnaie, pieces);
  return { genre: "pieces", pieces };
}

// ---------- Le record ----------

// Après un coup : « Nouveau record ! » (une fois par descente, s'il y avait déjà un record), les paliers payés une
// fois chacun, et le défi « plus profond ». avant : le record avant le coup. Mètres = rangée + 1.
export function suivreRecord(partie: Partie, eq: EquilibrageTatou, avant: number): Evenements {
  const ev: Evenements = {};
  if (partie.record <= avant) return ev;
  if (partie.recordVu >= 0 && avant <= partie.recordVu) ev.nouveauRecord = true;
  const reglage = eq.creusage.revenir.record;
  const n = couchesOuvertes(partie, eq);
  let palier = partie.recordPaye;
  let pieces = 0;
  while (reglage.palierMetres > 0 && palier + reglage.palierMetres <= partie.record + 1) {
    palier += reglage.palierMetres;
    pieces += reglage.pieces * n * n;
  }
  if (palier > partie.recordPaye) {
    partie.recordPaye = palier;
    ajouter(partie.etat.stock, eq.monnaie, pieces);
    ev.palierRecord = { metres: palier, pieces };
  }
  const fait = avancerDefi(partie, "plusProfond", partie.record - partie.defis.recordDebut, true);
  if (fait !== undefined) ev.defiFait = fait;
  return ev;
}

// Le dernier palier déjà atteint pour un record (une ancienne partie ne touche pas d'un coup les paliers passés).
export function palierAtteint(eq: EquilibrageTatou, record: number): number {
  const palier = eq.creusage.revenir.record.palierMetres;
  return palier > 0 ? plancher(maximum(0, record + 1) / palier) * palier : 0;
}

// Ne garde que les champs d'événements d'un résultat.
export function evenementsDe(r: Evenements): Evenements {
  const ev: Evenements = {};
  if (r.decouverte !== undefined) ev.decouverte = r.decouverte;
  if (r.etoile !== undefined) ev.etoile = r.etoile;
  if (r.coucheComplete !== undefined) ev.coucheComplete = r.coucheComplete;
  if (r.coffre !== undefined) ev.coffre = r.coffre;
  if (r.defiFait !== undefined) ev.defiFait = r.defiFait;
  if (r.nouveauRecord !== undefined) ev.nouveauRecord = r.nouveauRecord;
  if (r.palierRecord !== undefined) ev.palierRecord = r.palierRecord;
  return ev;
}
