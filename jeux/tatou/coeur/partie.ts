// L'état complet d'une partie de Tatou, le temps qui passe, et la sauvegarde version 5 (contenu : la fiche).
import {
  creerEtat, creerStock, collecter, calculerHorsLigne, encaisser, quantite, plancher, minimum, maximum, estFini,
  ajouter, creerRenaissance, multiplicateurRenaissance, lireRenaissance, copierRenaissance,
  creerClassement, lireClassement, copierClassement, suivrePieces, avancerClassement, oublierPieces,
} from "../../../commun/coeur/index.ts";
import type { Etat, Stock, Niveaux, EtatRenaissance, EtatClassement, AnnonceClassement } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou } from "./equilibrage.ts";
import { cleCase } from "./monde.ts";
import { avancerTrajet } from "./sac.ts";
import { chargesMax, rechargerDynamite } from "./dynamite.ts";
import { defisVierges, lireDefis, palierAtteint } from "./revenir.ts";
import type { EtatDefis } from "./revenir.ts";
import { noterRetour } from "./pubs.ts";

// fond : Tatou creuse ou marche (la rangée du haut comprise) ; montee et descente : le rappel ; surface : chez le marchand.
export type Lieu = "fond" | "montee" | "surface" | "descente";

export interface Partie {
  etat: Etat; // cœur commun : pièces (stock), robot (niveaux), couches ouvertes (zones)
  sac: Stock; // les minerais ramassés, pas encore vendus
  ameliorations: Niveaux; // griffes, sac, lampe, dynamite
  graine: number; // la graine du monde
  x: number; // colonne de Tatou (0 à largeurPuits - 1)
  y: number; // rangée de Tatou : -1 à la surface du puits, puis 0, 1, 2... en descendant
  record: number; // la rangée la plus profonde atteinte
  lieu: Lieu;
  retour: number; // la rangée où « Redescendre » ramène Tatou (-1 : aucune) ; sauvegardée comme y
  retourX: number; // et sa colonne
  trajet: number; // secondes qui restent au rappel en cours
  trous: { [cle: string]: number }; // dégâts des cases touchées, clé « x:y »
  videJusque: number; // les rangées au-dessus sont vides (le puits vidé d'une sauvegarde)
  charges: number; // dynamites prêtes
  recharge: number; // secondes vers la prochaine charge
  dernierJourCoffre: number;
  serie: number;
  venteDouble: boolean; // la prochaine vente compte double (pub vue)
  attentePubVente: number; // secondes avant de pouvoir reproposer « Vente × 2 »
  album: Stock; // combien de fois chaque minerai a été trouvé
  couchesCompletes: string[]; // les couches (zones) dont la récompense d'album est payée
  defis: EtatDefis; // les défis du jour
  recordPaye: number; // le dernier palier de record payé, en mètres
  recordVu: number; // le record au début de la descente (pas sauvegardé : sert à « Nouveau record ! »)
  gainRetour: number; // le gain du robot au dernier retour, encore doublable par « Robot × 2 » (pas sauvegardé)
  gainCoffre: number; // le contenu du dernier coffre du jour ouvert (pour « Coffre × 2 »)
  jourCoffreDouble: number; // le jour où « Coffre × 2 » a été vu (-1 : jamais)
  depuisPubPause: number; // secondes de jeu depuis la dernière pub (pub de pause à la surface)
  renaissance: EtatRenaissance; // renaissances, gemmes et boosts : gardés quand Tatou renaît (renaissance.ts)
  classement: EtatClassement; // la ligue des rivaux IA (classement.ts) : gardée quand Tatou renaît
}

// Une partie neuve : Tatou au milieu, en haut du puits, chaque amélioration à son niveau de départ.
export function creerPartie(eq: EquilibrageTatou, graine: number): Partie {
  const ameliorations: Niveaux = {};
  for (const amelioration of eq.creusage.ameliorations) ameliorations[amelioration.id] = amelioration.niveauDepart;
  const partie: Partie = {
    etat: creerEtat(eq), sac: creerStock(), ameliorations, graine: estFini(graine) ? graine >>> 0 : 0,
    x: plancher(eq.creusage.largeurPuits / 2), y: -1, record: -1, lieu: "fond", retour: -1, retourX: 0, trajet: 0, trous: {}, videJusque: 0,
    charges: 0, recharge: 0, dernierJourCoffre: -1, serie: 0, venteDouble: false, attentePubVente: 0,
    album: {}, couchesCompletes: [], defis: defisVierges(), recordPaye: 0, recordVu: -1,
    gainRetour: 0, gainCoffre: 0, jourCoffreDouble: -1, depuisPubPause: 0, renaissance: creerRenaissance(),
    classement: creerClassement(eq.classement, graine),
  };
  partie.charges = chargesMax(partie, eq);
  return partie;
}

// Les pièces du joueur (elles sont dans le stock du cœur commun).
export function pieces(partie: Partie, eq: EquilibrageTatou): number {
  return quantite(partie.etat.stock, eq.monnaie);
}

// Ce que le robot rapporte de plus grâce à la renaissance (bonus des renaissances × boost « production »).
export function multiplicateurRobot(partie: Partie, eq: EquilibrageTatou): number {
  return multiplicateurRenaissance(partie.renaissance, eq.renaissance, "production");
}

// Le temps du jeu passe (les secondes rendues par avancer() du cœur commun) : robot, rappel, dynamite, pub.
export function avancerTemps(partie: Partie, eq: EquilibrageTatou, secondes: number): void {
  if (!estFini(secondes) || secondes <= 0) return;
  const avant = pieces(partie, eq);
  collecter(partie.etat, eq, secondes);
  const robot = pieces(partie, eq) - avant;
  if (robot > 0) ajouter(partie.etat.stock, eq.monnaie, robot * (multiplicateurRobot(partie, eq) - 1));
  avancerTrajet(partie, secondes);
  rechargerDynamite(partie, eq, secondes);
  partie.attentePubVente = maximum(0, partie.attentePubVente - secondes);
  partie.depuisPubPause += secondes;
}

// Le robot a travaillé pendant l'absence (plafonnée par l'équilibrage) : encaisse et renvoie les pièces gagnées.
// Le classement des rivaux avance (en jeu : enLigne ; une absence : non). Les pièces gagnées comptent au score ;
// une fin de saison paie sa récompense (pièces et gemmes de renaissance), qui ne compte pas au score.
export function avancerClassementTatou(partie: Partie, eq: EquilibrageTatou, secondes: number, enLigne: boolean): AnnonceClassement[] {
  if (!(secondes > 0)) return [];
  suivrePieces(partie.classement, eq.classement, pieces(partie, eq));
  const annonces = avancerClassement(partie.classement, eq.classement, secondes, enLigne);
  for (const annonce of annonces) {
    if (annonce.genre !== "fin") continue;
    ajouter(partie.etat.stock, eq.monnaie, annonce.pieces);
    partie.renaissance.gemmes += annonce.gemmes;
  }
  oublierPieces(partie.classement, pieces(partie, eq));
  return annonces;
}

export function encaisserAbsence(partie: Partie, eq: EquilibrageTatou, secondes: number): number {
  const gains = calculerHorsLigne(partie.etat, eq, secondes);
  const fois = multiplicateurRobot(partie, eq);
  let gain = 0;
  for (const g of gains) {
    g.quantite *= fois;
    if (g.ressource === eq.monnaie) gain += g.quantite;
  }
  encaisser(partie.etat.stock, gains);
  return gain;
}

export const VERSION_TATOU = 6;

export interface SauvegardeTatou {
  version: number;
  pieces: number;
  sac: Stock;
  niveaux: Niveaux; // améliorations et robot
  couches: string[];
  x: number;
  y: number;
  record: number;
  charges: number;
  trous: { [cle: string]: number }; // seulement les rangeesGardees rangées autour de Tatou
  graine: number;
  dernierJourCoffre: number;
  serie: number;
  recharge: number; // version 2 : secondes vers la prochaine charge de dynamite
  venteDouble: boolean; // version 2 : la prochaine vente compte double (pub vue)
  attentePubVente: number; // version 2 : secondes avant de pouvoir reproposer « Vente × 2 »
  album: Stock; // version 3 : trouvés par minerai
  couchesCompletes: string[]; // version 3
  defis: EtatDefis; // version 3
  recordPaye: number; // version 3 : en mètres
  gainCoffre: number; // version 4
  jourCoffreDouble: number; // version 4
  depuisPubPause: number; // version 4
  renaissance: EtatRenaissance; // version 5
  classement: EtatClassement; // version 6
  instant: number; // secondes, donné par l'affichage : sert au robot hors ligne
}

// Ce qu'on relit : peut-être ancien ou abîmé.
export interface SauvegardeTatouBrute {
  version?: number;
  pieces?: number;
  sac?: Stock;
  niveaux?: Niveaux;
  couches?: string[];
  x?: number;
  y?: number;
  record?: number;
  charges?: number;
  trous?: { [cle: string]: number };
  graine?: number;
  dernierJourCoffre?: number;
  serie?: number;
  recharge?: number;
  venteDouble?: boolean;
  attentePubVente?: number;
  album?: Stock;
  couchesCompletes?: string[];
  defis?: EtatDefis;
  recordPaye?: number;
  gainCoffre?: number;
  jourCoffreDouble?: number;
  depuisPubPause?: number;
  renaissance?: EtatRenaissance;
  classement?: EtatClassement;
  instant?: number;
}

export interface ChargementTatou {
  partie: Partie;
  gainHorsLigne: number; // pièces gagnées par le robot pendant l'absence (déjà ajoutées)
  classement: AnnonceClassement[]; // ce que les rivaux ont fait pendant l'absence
}

function demiFenetre(eq: EquilibrageTatou): number {
  return plancher(eq.creusage.rangeesGardees / 2);
}

function entierPositif(n: number | undefined): number | undefined {
  return estFini(n) && n >= 0 ? plancher(n) : undefined;
}

// Une copie de la partie, prête à écrire. maintenant : l'heure de l'affichage, en secondes.
export function sauvegarderPartie(partie: Partie, eq: EquilibrageTatou, maintenant: number): SauvegardeTatou {
  const sac: Stock = {};
  for (const ressource of eq.ressources) sac[ressource.id] = quantite(partie.sac, ressource.id);
  const niveaux: Niveaux = {};
  for (const amelioration of eq.creusage.ameliorations) niveaux[amelioration.id] = partie.ameliorations[amelioration.id] ?? 0;
  for (const objet of eq.objets) niveaux[objet.id] = partie.etat.niveaux[objet.id] ?? 0;
  const trous: { [cle: string]: number } = {};
  const demi = demiFenetre(eq);
  const profond = partie.y < 0 && partie.retour >= 0; // en haut, avec une profondeur où redescendre
  const centre = profond ? partie.retour : partie.y;
  for (let y = centre - demi; y <= centre + demi; y++) {
    for (let x = 0; x < eq.creusage.largeurPuits; x++) {
      const degats = partie.trous[cleCase(x, y)];
      if (degats !== undefined) trous[cleCase(x, y)] = degats;
    }
  }
  return {
    version: VERSION_TATOU, pieces: quantite(partie.etat.stock, eq.monnaie), sac, niveaux,
    couches: partie.etat.zones.filter(() => true), x: profond ? partie.retourX : partie.x, y: centre, record: partie.record,
    charges: partie.charges, trous, graine: partie.graine, dernierJourCoffre: partie.dernierJourCoffre,
    serie: partie.serie, recharge: partie.recharge, venteDouble: partie.venteDouble,
    attentePubVente: partie.attentePubVente, album: copierAlbum(partie.album, eq),
    couchesCompletes: partie.couchesCompletes.filter(() => true), defis: copierDefis(partie.defis),
    recordPaye: partie.recordPaye, gainCoffre: partie.gainCoffre, jourCoffreDouble: partie.jourCoffreDouble,
    depuisPubPause: minimum(partie.depuisPubPause, eq.creusage.pubs.pauseIntervalleSecondes),
    renaissance: copierRenaissance(partie.renaissance, eq.renaissance), classement: copierClassement(partie.classement), instant: estFini(maintenant) ? maintenant : 0,
  };
}

function copierAlbum(album: Stock | undefined, eq: EquilibrageTatou): Stock {
  const copie: Stock = {};
  for (const ressource of eq.ressources) {
    const n = entierPositif(album?.[ressource.id]);
    if (n !== undefined && n > 0) copie[ressource.id] = n;
  }
  return copie;
}

// Une liste de la sauvegarde, ou une liste vide si le champ manque ou a une autre forme (l'ancien provisoire
// du web écrivait `couches` comme un nombre) : une sauvegarde abîmée ne fait jamais planter le chargement.
function listeOuVide(liste: string[] | undefined): string[] {
  // Un nombre n'a pas de premier élément : il compte comme une liste vide (sans typeof, absent de roblox-ts).
  return liste !== undefined && liste[0] !== undefined ? liste : [];
}

function copierDefis(defis: EtatDefis): EtatDefis {
  return { ...defis, liste: defis.liste.map((d) => ({ ...d })) };
}

// Amène une sauvegarde ancienne à la version actuelle, une étape par version. La version 1 ne gardait ni la
// recharge de la dynamite, ni la vente doublée, ni l'attente avant la pub : elle repart sans (comme avant).
// La version 2 n'avait ni album ni défis : un album vide, aucun défi en cours, et les paliers de record déjà
// atteints comptent comme payés (pas de pluie de pièces non méritées). La version 3 n'avait rien des pubs de B4 :
// aucun coffre à doubler, et la pub de pause à la surface attend son intervalle complet. La version 4 n'avait pas
// de renaissance : aucune faite, aucune gemme. La version 5 n'avait pas de classement : une ligue neuve (lireClassement).
function migrerTatou(brute: SauvegardeTatouBrute, eq: EquilibrageTatou): SauvegardeTatouBrute {
  let sauvegarde = brute;
  if ((sauvegarde.version ?? 1) < 2) {
    sauvegarde = { ...sauvegarde, version: 2, recharge: 0, venteDouble: false, attentePubVente: 0 };
  }
  if ((sauvegarde.version ?? 1) < 3) {
    const record = maximum(entierPositif(sauvegarde.record) ?? -1, estFini(sauvegarde.y) ? plancher(sauvegarde.y) : -1);
    sauvegarde = {
      ...sauvegarde, version: 3, album: {}, couchesCompletes: [], defis: defisVierges(), recordPaye: palierAtteint(eq, record),
    };
  }
  if ((sauvegarde.version ?? 1) < 4) {
    sauvegarde = { ...sauvegarde, version: 4, gainCoffre: 0, jourCoffreDouble: -1, depuisPubPause: 0 };
  }
  if ((sauvegarde.version ?? 1) < 5) {
    sauvegarde = { ...sauvegarde, version: 5, renaissance: creerRenaissance() };
  }
  if ((sauvegarde.version ?? 1) < 6) {
    sauvegarde = { ...sauvegarde, version: 6, classement: undefined };
  }
  return sauvegarde;
}

// Relit une sauvegarde (undefined si ce n'en est pas une, ou si elle vient d'une version plus récente que celle
// de ce jeu : alors creerPartie). Tatou reprend en haut du puits, les rangées au-dessus de la fenêtre gardée sont
// vides, et le robot a travaillé pendant l'absence.
export function chargerPartie(eq: EquilibrageTatou, ancienne: SauvegardeTatouBrute | undefined, maintenant: number): ChargementTatou | undefined {
  if (ancienne === undefined || !estFini(ancienne.version) || ancienne.version < 1 || ancienne.version > VERSION_TATOU) return undefined;
  const brute = migrerTatou(ancienne, eq);
  const partie = creerPartie(eq, brute.graine ?? 0);
  const pieces = brute.pieces;
  if (estFini(pieces) && pieces >= 0) partie.etat.stock[eq.monnaie] = pieces;
  for (const ressource of eq.ressources) {
    const n = entierPositif(brute.sac?.[ressource.id]);
    if (n !== undefined) partie.sac[ressource.id] = n;
  }
  for (const amelioration of eq.creusage.ameliorations) {
    const n = entierPositif(brute.niveaux?.[amelioration.id]);
    if (n !== undefined) partie.ameliorations[amelioration.id] = minimum(n, amelioration.niveauMax);
  }
  for (const objet of eq.objets) {
    const n = entierPositif(brute.niveaux?.[objet.id]);
    if (n !== undefined) partie.etat.niveaux[objet.id] = minimum(n, objet.niveauMax);
  }
  const couches = listeOuVide(brute.couches);
  for (const zone of eq.zones) {
    if (couches.includes(zone.id) && !partie.etat.zones.includes(zone.id)) partie.etat.zones.push(zone.id);
  }
  const x = entierPositif(brute.x);
  if (x !== undefined && x < eq.creusage.largeurPuits) partie.x = x;
  const y = brute.y;
  if (estFini(y) && y >= -1) partie.y = plancher(y);
  partie.record = maximum(partie.y, entierPositif(brute.record) ?? partie.y);
  // Au plus ce que le jeu peut donner : le maximum des griffes de dynamite, ou les charges d'une pub (3, même si le maximum est 1).
  const chargesPossibles = maximum(chargesMax(partie, eq), eq.creusage.pubs.dynamitesOffertes);
  partie.charges = minimum(entierPositif(brute.charges) ?? partie.charges, chargesPossibles);
  const recharge = brute.recharge;
  if (partie.charges < chargesMax(partie, eq) && estFini(recharge) && recharge >= 0) {
    partie.recharge = minimum(recharge, eq.creusage.dynamite.rechargeSecondes);
  }
  partie.venteDouble = brute.venteDouble === true;
  const attente = brute.attentePubVente;
  if (estFini(attente) && attente >= 0) partie.attentePubVente = minimum(attente, eq.creusage.pubs.attenteVenteSecondes);
  const demi = demiFenetre(eq);
  partie.videJusque = partie.y - demi;
  for (let ligne = partie.y - demi; ligne <= partie.y + demi; ligne++) {
    for (let colonne = 0; colonne < eq.creusage.largeurPuits; colonne++) {
      const degats = brute.trous?.[cleCase(colonne, ligne)];
      if (estFini(degats) && degats > 0) partie.trous[cleCase(colonne, ligne)] = degats;
    }
  }
  const jour = brute.dernierJourCoffre;
  if (estFini(jour)) partie.dernierJourCoffre = plancher(jour);
  partie.serie = entierPositif(brute.serie) ?? 0;
  partie.album = copierAlbum(brute.album, eq);
  const zones = eq.creusage.couches.map((c) => c.zone);
  partie.couchesCompletes = listeOuVide(brute.couchesCompletes).filter((z) => zones.includes(z));
  partie.defis = lireDefis(eq, brute.defis);
  partie.recordPaye = maximum(entierPositif(brute.recordPaye) ?? 0, 0);
  partie.recordVu = partie.record;
  partie.gainCoffre = entierPositif(brute.gainCoffre) ?? 0;
  const vu = brute.jourCoffreDouble;
  if (estFini(vu)) partie.jourCoffreDouble = plancher(vu);
  partie.depuisPubPause = minimum(entierPositif(brute.depuisPubPause) ?? 0, eq.creusage.pubs.pauseIntervalleSecondes);
  partie.renaissance = lireRenaissance(eq.renaissance, brute.renaissance);
  partie.classement = lireClassement(eq.classement, brute.classement, partie.graine);
  // Tatou reprend sur la rangée du haut, libre d'aller au marchand ; « Redescendre » le ramène où il était.
  if (partie.y >= 0) {
    partie.retour = partie.y;
    partie.retourX = partie.x;
    partie.y = -1;
  }
  partie.lieu = "fond";
  let gainHorsLigne = 0;
  const instant = brute.instant;
  if (estFini(instant)) gainHorsLigne = encaisserAbsence(partie, eq, maintenant - instant);
  const classement = estFini(instant) ? avancerClassementTatou(partie, eq, maintenant - instant, false) : [];
  noterRetour(partie, gainHorsLigne);
  return { partie, gainHorsLigne, classement };
}
