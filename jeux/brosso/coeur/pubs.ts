// Les 6 pubs récompensées de Brosso et les moments de pub de pause. Le cœur dit quand une pub peut être proposée et
// donne la récompense ; l'affichage l'ouvre par le SDK du portail et n'appelle la récompense que si la pub a été vue
// jusqu'au bout. Aucune pub pendant la nuit (écran de jeu actif). Attentes du cœur commun, en secondes de jeu.
// « Tout récupérer » et « Lanterne magique » ont aussi leur prix en lucioles (une autre façon, sans pub).
import { peutPub, notePub, plancher } from "../../../commun/coeur/index.ts";
import type { EquilibrageBrosso } from "./equilibrage.ts";
import type { Partie, Resultat } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";
import { capacitePanier, remplissagePanier } from "./ferme.ts";

function calme(partie: Partie): boolean {
  return partie.phase !== "nuit";
}

function libre(partie: Partie, id: string, attenteSecondes: number): boolean {
  return calme(partie) && peutPub(partie.attentes, id, partie.tempsJeu, { attenteSecondes });
}

function fruitsManges(partie: Partie): number {
  let n = 0;
  for (const m of partie.bilan?.manges ?? []) n += m.n;
  return n;
}

// --- « Tout récupérer » : à l'aube (et le jour qui suit), les fruits grignotés reviennent au panier ---

export function peutToutRecuperer(partie: Partie): boolean {
  return calme(partie) && partie.bilan !== undefined && !partie.bilan.recupere && fruitsManges(partie) > 0;
}

export function prixToutRecuperer(partie: Partie, eq: EquilibrageBrosso): number {
  return fruitsManges(partie) * eq.pubs.toutRecuperer.luciolesParFruit;
}

function rendreLesFruits(partie: Partie, eq: EquilibrageBrosso): void {
  const bilan = partie.bilan;
  if (bilan === undefined) return;
  let place = capacitePanier(partie, eq) + fruitsManges(partie) - remplissagePanier(partie);
  for (const m of bilan.manges) {
    let ligne = partie.panier.find((l) => l.fruit === m.fruit);
    if (ligne === undefined) {
      ligne = { fruit: m.fruit, n: 0, ors: 0 };
      partie.panier.push(ligne);
    }
    const n = place < m.n ? place : m.n;
    ligne.n += n;
    ligne.ors += m.ors < n ? m.ors : n;
    place -= n;
  }
  bilan.recupere = true;
}

export function toutRecuperer(partie: Partie, eq: EquilibrageBrosso): Resultat {
  if (!peutToutRecuperer(partie)) return refuse("attente");
  rendreLesFruits(partie, eq);
  return reussi();
}

export function toutRecupererEnLucioles(partie: Partie, eq: EquilibrageBrosso): Resultat {
  if (!peutToutRecuperer(partie)) return refuse("attente");
  const prix = prixToutRecuperer(partie, eq);
  if (partie.lucioles < prix) return refuse("lucioles");
  partie.lucioles -= prix;
  rendreLesFruits(partie, eq);
  return reussi();
}

// --- « Lanterne magique » : au crépuscule, un Feu de camp de plus pour la nuit qui vient (une nuit sur deux) ---

export function peutLanterneMagique(partie: Partie, eq: EquilibrageBrosso): boolean {
  const nuits = eq.pubs.lanterneMagique.nuitsEntre;
  return partie.phase === "crepuscule" && (partie.derniereMagique === 0 || partie.numeroNuit - partie.derniereMagique >= nuits);
}

export function lanterneMagique(partie: Partie, eq: EquilibrageBrosso): Resultat {
  if (!peutLanterneMagique(partie, eq)) return refuse("attente");
  partie.derniereMagique = partie.numeroNuit;
  return reussi();
}

export function lanterneMagiqueEnLucioles(partie: Partie, eq: EquilibrageBrosso): Resultat {
  if (!peutLanterneMagique(partie, eq)) return refuse("attente");
  const prix = eq.pubs.lanterneMagique.lucioles;
  if (partie.lucioles < prix) return refuse("lucioles");
  partie.lucioles -= prix;
  partie.derniereMagique = partie.numeroNuit;
  return reussi();
}

// --- « Pousse × 2 » : 3 minutes de pousse deux fois plus rapide (au plus toutes les 5 minutes) ---

export function peutPousseDouble(partie: Partie, eq: EquilibrageBrosso): boolean {
  return partie.pousseDouble <= 0 && libre(partie, "pousseDouble", eq.pubs.pousseDouble.attenteSecondes);
}

export function pousseDouble(partie: Partie, eq: EquilibrageBrosso): Resultat {
  if (!peutPousseDouble(partie, eq)) return refuse("attente");
  partie.pousseDouble = eq.pubs.pousseDouble.dureeSecondes;
  notePub(partie.attentes, "pousseDouble", partie.tempsJeu);
  return reussi();
}

// --- « Vente × 2 » : la prochaine vente du panier compte double ---

export function peutDoublerVente(partie: Partie, eq: EquilibrageBrosso): boolean {
  return !partie.venteDouble && remplissagePanier(partie) > 0 && libre(partie, "venteDouble", eq.pubs.venteDouble.attenteSecondes);
}

export function doublerProchaineVente(partie: Partie, eq: EquilibrageBrosso): Resultat {
  if (!peutDoublerVente(partie, eq)) return refuse("attente");
  partie.venteDouble = true;
  notePub(partie.attentes, "venteDouble", partie.tempsJeu);
  return reussi();
}

// --- « Ferme × 2 » : double le gain hors ligne du retour (une fois par retour) ---

export function peutDoublerFerme(partie: Partie, eq: EquilibrageBrosso): boolean {
  return calme(partie) && partie.retour >= eq.pubs.fermeDouble.minimum;
}

export function doublerFerme(partie: Partie, eq: EquilibrageBrosso): Resultat {
  if (!peutDoublerFerme(partie, eq)) return refuse("attente");
  const gain = plancher(partie.retour);
  partie.pieces += gain;
  partie.retour = 0;
  return reussi(gain);
}

// --- « Coffre × 2 » : dans la fenêtre du coffre du jour (une fois par jour) ---

export function peutDoublerCoffre(partie: Partie): boolean {
  return calme(partie) && partie.gainCoffre > 0;
}

export function doublerCoffre(partie: Partie): Resultat {
  if (!peutDoublerCoffre(partie)) return refuse("attente");
  const gain = partie.gainCoffre;
  partie.pieces += gain;
  partie.gainCoffre = 0;
  return reussi(gain);
}

// --- Les pubs de pause : à l'aube après la nuit 2, et quand un champ s'ouvre ; au plus toutes les 5 minutes ---

export function momentPubPause(partie: Partie, eq: EquilibrageBrosso): boolean {
  return partie.pause && calme(partie) && peutPub(partie.attentes, "pause", partie.tempsJeu, { attenteSecondes: eq.pubs.pause.attenteSecondes });
}

// L'affichage a montré (ou essayé) la pub de pause : le moment est passé.
export function notePubVue(partie: Partie): void {
  partie.pause = false;
  notePub(partie.attentes, "pause", partie.tempsJeu);
}

// Le moment calme est passé sans pub (attente pas finie) : on l'oublie.
export function oublierPause(partie: Partie): void {
  partie.pause = false;
}
