// Le sac (capacité, plein), le trajet vers la surface et retour, et la vente au marchand.
import { quantite, ajouter, maximum, minimum, plancher, multiplicateurRenaissance } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou } from "./equilibrage.ts";
import { valeurEffet } from "./equilibrage.ts";
import { filonDuJour } from "./quotidien.ts";
import { bonusAlbum, compterVente } from "./revenir.ts";
import type { Partie } from "./partie.ts";

export function capacite(partie: Partie, eq: EquilibrageTatou): number {
  return valeurEffet(eq, partie.ameliorations, "capacite");
}

// Le nombre de minerais dans le sac.
export function remplissageSac(partie: Partie, eq: EquilibrageTatou): number {
  let n = 0;
  for (const ressource of eq.ressources) n += quantite(partie.sac, ressource.id);
  return n;
}

export function sacPlein(partie: Partie, eq: EquilibrageTatou): boolean {
  return remplissageSac(partie, eq) >= capacite(partie, eq);
}

// Met un minerai dans le sac s'il reste une place ; dit si c'est fait.
export function ajouterAuSac(partie: Partie, eq: EquilibrageTatou, ressource: string): boolean {
  if (sacPlein(partie, eq)) return false;
  ajouter(partie.sac, ressource, 1);
  return true;
}

// La durée d'un trajet depuis la rangée y : la remontée va à la vitesse de la corde (jamais plus que trajetSecondes),
// la descente prend trajetSecondes.
export function dureeTrajet(eq: EquilibrageTatou, lieu: "montee" | "descente", y: number): number {
  if (y < 0) return 0; // déjà en haut : pas de trajet
  if (lieu === "descente") return eq.creusage.trajetSecondes;
  return minimum(eq.creusage.trajetSecondes, dureeCorde(eq, y + 1));
}

// Le temps de la corde pour monter de n rangées.
export function dureeCorde(eq: EquilibrageTatou, rangees: number): number {
  return eq.creusage.corde.baseSecondes + eq.creusage.corde.rangeeSecondes * rangees;
}

function partir(partie: Partie, eq: EquilibrageTatou, lieu: "montee" | "descente"): void {
  partie.trajet = dureeTrajet(eq, lieu, partie.y);
  partie.lieu = lieu;
  if (partie.trajet <= 0) arriver(partie);
}

// En haut, Tatou arrive sur la rangée du haut, libre de marcher jusqu'au marchand ; il retient d'où il vient.
function arriver(partie: Partie): void {
  if (partie.lieu === "montee" && partie.y >= 0) {
    partie.retour = partie.y;
    partie.retourX = partie.x;
    partie.y = -1;
  }
  partie.lieu = "fond";
  partie.trajet = 0;
}

// Tatou remonte en rappel, à la vitesse de la corde. Il garde sa profondeur pour redescendre.
export function remonter(partie: Partie, eq: EquilibrageTatou): boolean {
  if (partie.lieu !== "fond") return false;
  partir(partie, eq, "montee");
  return true;
}

// Sur la rangée du haut, Tatou entre chez le marchand (l'affichage sait où est l'échoppe).
export function allerAuMarchand(partie: Partie): boolean {
  if (partie.lieu !== "fond" || partie.y !== -1) return false;
  partie.lieu = "surface";
  return true;
}

// Devant le marchand, Tatou repart à pied sur la rangée du haut (il garde sa profondeur pour « Redescendre »).
export function partirAPied(partie: Partie): boolean {
  if (partie.lieu !== "surface") return false;
  partie.lieu = "fond";
  partie.recordVu = partie.record;
  return true;
}

// Chez le marchand, d'un toucher, Tatou redescend où il était remonté.
export function peutRedescendre(partie: Partie): boolean {
  return partie.lieu === "surface" && partie.retour >= 0;
}

export function redescendre(partie: Partie, eq: EquilibrageTatou): boolean {
  if (!peutRedescendre(partie)) return false;
  partie.recordVu = partie.record;
  partie.x = partie.retourX;
  partie.y = partie.retour;
  partie.retour = -1;
  partir(partie, eq, "descente");
  return true;
}

// Le temps du trajet passe (appelé par avancerTemps).
export function avancerTrajet(partie: Partie, secondes: number): void {
  if (partie.lieu !== "montee" && partie.lieu !== "descente") return;
  partie.trajet = maximum(0, partie.trajet - secondes);
  if (partie.trajet <= 0) arriver(partie);
}

// Le prix d'une unité aujourd'hui : prix × filon du jour × vente double de la pub × étoiles de l'album
// × renaissance (bonus des renaissances et boost « fortune »).
export function prixDeVente(partie: Partie, eq: EquilibrageTatou, ressource: string, jour: number): number {
  const fiche = eq.ressources.find((r) => r.id === ressource);
  if (fiche === undefined) return 0;
  let prix = fiche.prixVente;
  if (filonDuJour(partie, eq, jour) === ressource) prix *= eq.creusage.quotidien.multiplicateurFilon;
  if (partie.venteDouble) prix *= eq.creusage.pubs.multiplicateurVente;
  return prix * bonusAlbum(partie, eq, ressource) * multiplicateurRenaissance(partie.renaissance, eq.renaissance, "fortune");
}

// Ce que le sac rapporterait s'il était vendu maintenant (pour annoncer le gain d'une pub « Vente × 2 »).
export function valeurSac(partie: Partie, eq: EquilibrageTatou, jour: number): number {
  let valeur = 0;
  for (const ressource of eq.ressources) valeur += quantite(partie.sac, ressource.id) * prixDeVente(partie, eq, ressource.id, jour);
  return plancher(valeur);
}

// La pub « Vente × 2 » ne vaut le coup qu'avec un sac assez rempli (au moins venteRemplissageMin de la capacité).
export function sacAssezPleinPourPub(partie: Partie, eq: EquilibrageTatou): boolean {
  return remplissageSac(partie, eq) >= capacite(partie, eq) * eq.creusage.pubs.venteRemplissageMin;
}

// Au marchand (à la surface) : vend tout le sac ; renvoie les pièces gagnées. Consomme la vente double.
export function vendreSac(partie: Partie, eq: EquilibrageTatou, jour: number): number {
  if (partie.lieu !== "surface") return 0;
  let gagne = 0;
  for (const ressource of eq.ressources) {
    const n = quantite(partie.sac, ressource.id);
    if (n > 0) gagne += n * prixDeVente(partie, eq, ressource.id, jour);
    partie.sac[ressource.id] = 0;
  }
  gagne = plancher(gagne); // les étoiles donnent des centimes : on arrondit la vente
  if (gagne <= 0) return 0;
  compterVente(partie, eq, jour, gagne);
  ajouter(partie.etat.stock, eq.monnaie, gagne);
  partie.venteDouble = false;
  return gagne;
}

// La pub récompensée « Vente × 2 » : proposée au plus toutes les attenteVenteSecondes.
export function peutDoublerVente(partie: Partie): boolean {
  return !partie.venteDouble && partie.attentePubVente <= 0;
}

// À appeler quand le portail confirme que la pub a été vue jusqu'au bout.
export function doublerProchaineVente(partie: Partie, eq: EquilibrageTatou): boolean {
  if (!peutDoublerVente(partie)) return false;
  partie.venteDouble = true;
  partie.attentePubVente = eq.creusage.pubs.attenteVenteSecondes;
  return true;
}
