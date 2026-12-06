// Les 6 pubs récompensées de Marlo et les moments de pub de pause. Le cœur dit quand une pub peut être proposée et
// donne la récompense ; l'affichage l'ouvre par le SDK du portail (commun/portails/) et n'appelle la récompense que
// si la pub a été vue jusqu'au bout. Les attentes sont celles du cœur commun (partie.attentes, sauvées), comptées
// en secondes de jeu. Aucune pub pendant l'attente, le ferrage ou le combat.
import { peutPub, notePub, plancher } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo } from "./equilibrage.ts";
import type { Partie, Resultat } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";
import { placerZone } from "./ligne.ts";
import { meteoMarlo } from "./temps.ts";

function ligneCalme(partie: Partie): boolean {
  const phase = partie.ligne.phase;
  return phase !== "attente" && phase !== "touche" && phase !== "combat";
}

function libre(partie: Partie, id: string, attenteSecondes: number): boolean {
  return ligneCalme(partie) && peutPub(partie.attentes, id, partie.tempsJeu, { attenteSecondes });
}

// « Le rattraper » : un rare ou un légendaire vient de s'échapper ; une fois par poisson.
export function peutRattraper(partie: Partie): boolean {
  const l = partie.ligne;
  return l.phase === "fuite" && !l.rattrape && l.prise !== undefined && (l.rarete === "rare" || l.rarete === "legendaire");
}

// Le combat reprend là où il était, les ratés remis à zéro.
export function rattraper(partie: Partie): Resultat {
  if (!peutRattraper(partie)) return refuse("attente");
  const l = partie.ligne;
  l.phase = "combat";
  l.debut = partie.tempsJeu;
  l.ratees = 0;
  l.rate = false;
  l.rattrape = true;
  placerZone(partie, l);
  return reussi();
}

// « Coup de chance » : 3 minutes de rares et légendaires × 2 ; au plus toutes les 5 minutes.
export function peutCoupDeChance(partie: Partie, eq: EquilibrageMarlo): boolean {
  return partie.chance <= 0 && libre(partie, "coupDeChance", eq.pubs.coupDeChance.attenteSecondes);
}

export function coupDeChance(partie: Partie, eq: EquilibrageMarlo): Resultat {
  if (!peutCoupDeChance(partie, eq)) return refuse("attente");
  partie.chance = eq.pubs.coupDeChance.dureeSecondes;
  notePub(partie.attentes, "coupDeChance", partie.tempsJeu);
  return reussi();
}

// « Pluie magique » : la pluie tout de suite ; au plus toutes les 4 minutes, seulement sans temps en cours.
export function peutPluieMagique(partie: Partie, eq: EquilibrageMarlo): boolean {
  return meteoMarlo(partie, eq).temps === "" && libre(partie, "pluieMagique", eq.pubs.pluieMagique.attenteSecondes);
}

export function pluieMagique(partie: Partie, eq: EquilibrageMarlo): Resultat {
  if (!peutPluieMagique(partie, eq)) return refuse("attente");
  partie.pluieMagique = eq.pubs.pluieMagique.dureeSecondes;
  notePub(partie.attentes, "pluieMagique", partie.tempsJeu);
  return reussi();
}

// « Vente × 2 » : la prochaine vente du seau compte double ; au plus toutes les 3 minutes.
export function peutDoublerVente(partie: Partie, eq: EquilibrageMarlo): boolean {
  return !partie.venteDouble && libre(partie, "venteDouble", eq.pubs.venteDouble.attenteSecondes);
}

export function doublerProchaineVente(partie: Partie, eq: EquilibrageMarlo): Resultat {
  if (!peutDoublerVente(partie, eq)) return refuse("attente");
  partie.venteDouble = true;
  notePub(partie.attentes, "venteDouble", partie.tempsJeu);
  return reussi();
}

// « Aquarium × 2 » : dans la fenêtre du retour, une fois par retour, si l'aquarium a rapporté au moins le minimum.
export function peutDoublerAquarium(partie: Partie, eq: EquilibrageMarlo): boolean {
  return partie.retour >= eq.pubs.aquariumDouble.minimum;
}

export function doublerAquarium(partie: Partie, eq: EquilibrageMarlo): Resultat {
  if (!peutDoublerAquarium(partie, eq)) return refuse("attente");
  const gain = plancher(partie.retour * (eq.pubs.aquariumDouble.multiplicateur - 1));
  partie.retour = 0;
  partie.pieces += gain;
  return reussi(gain);
}

// « Coffre × 2 » : dans la fenêtre du coffre du jour, une fois par jour.
export function peutDoublerCoffre(partie: Partie): boolean {
  return partie.gainCoffre > 0 && partie.coffre.dernierJour === partie.jour;
}

export function doublerCoffre(partie: Partie, eq: EquilibrageMarlo): Resultat {
  if (!peutDoublerCoffre(partie)) return refuse("attente");
  const gain = plancher(partie.gainCoffre * (eq.pubs.coffreDouble.multiplicateur - 1));
  partie.gainCoffre = 0;
  partie.pieces += gain;
  return reussi(gain);
}

// La pub de pause : quand une eau s'ouvre ; après une vente, au plus toutes les 5 minutes et jamais dans les
// 3 premières minutes. Jamais deux en moins de 3 minutes (la règle du portail).
export function momentPubPause(partie: Partie, eq: EquilibrageMarlo, apres: "eau" | "vente"): boolean {
  const r = eq.pubs.pause;
  if (!libre(partie, "pause", r.portailSecondes)) return false;
  if (apres === "eau") return true;
  return peutPub(partie.attentes, "pause", partie.tempsJeu, { attenteSecondes: r.intervalleSecondes, debutSecondes: r.debutSecondes });
}

// Une pub de pause vient d'être montrée : son attente repart.
export function notePubVue(partie: Partie): void {
  notePub(partie.attentes, "pause", partie.tempsJeu);
}
