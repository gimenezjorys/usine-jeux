// Les parcelles (12 par jardin), planter, l'état d'une plante selon sa pousse, et l'ouverture des jardins.
// La pousse d'une parcelle est en « secondes de pousse » : le temps passé × la vitesse (arrosoir, et la pluie en J4).
import { encaisser, quantite, retirer, zoneOuverte, prochaineZone, debloquer, aAssez, plancher, minimum, estFini, effetBoost } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou } from "./equilibrage.ts";
import { valeurEffet, pousseDe } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";

// Pourquoi une action est refusée : le web affiche le texte de cette raison (J3), il ne recalcule jamais la règle.
export type Raison =
  | ""
  | "inconnu"
  | "jardinFerme"
  | "parcelleOccupee"
  | "pasDeGraine"
  | "pasMure"
  | "panierPlein"
  | "panierVide"
  | "pasAssezDePieces"
  | "graineEpuisee"
  | "niveauMax"
  | "dejaOuvert"
  | "pasLeSuivant"
  | "dejaFait"
  | "attente";

export interface Resultat {
  ok: boolean;
  raison: Raison;
}

export function reussi(): Resultat {
  return { ok: true, raison: "" };
}

export function refuse(raison: Raison): Resultat {
  return { ok: false, raison };
}

// Une parcelle. plante "" : vide. recoltes : celles qui restent (0 : fanée, la parcelle est libre).
// mutations et eclair : tirés en J4 (vides ici), gardés jusqu'à la récolte.
export interface Parcelle {
  plante: string;
  pousse: number;
  recoltes: number;
  mutations: string[];
  eclair: boolean;
}

export type EtatPlante = "vide" | "graine" | "pousse" | "mure" | "fanee";

export function parcelleVide(): Parcelle {
  return { plante: "", pousse: 0, recoltes: 0, mutations: [], eclair: false };
}

// Toutes les parcelles de tous les jardins, jardin après jardin (celles d'un jardin fermé restent vides).
export function creerParcelles(eq: EquilibrageZou): Parcelle[] {
  const parcelles: Parcelle[] = [];
  for (const _ of eq.zones) for (let i = 0; i < eq.jardin.parcellesParJardin; i++) parcelles.push(parcelleVide());
  return parcelles;
}

// Le jardin (id de zone) d'une parcelle, ou undefined si l'index n'existe pas.
export function jardinDe(eq: EquilibrageZou, index: number): string | undefined {
  if (!estFini(index) || index < 0 || index !== plancher(index)) return undefined;
  const zone = eq.zones[plancher(index / eq.jardin.parcellesParJardin)];
  return zone === undefined ? undefined : zone.id;
}

function parcelleDe(partie: Partie, eq: EquilibrageZou, index: number): Parcelle | undefined {
  return jardinDe(eq, index) === undefined ? undefined : partie.parcelles[index];
}

// 1 au début, +8 % par niveau d'arrosoir, × le boost « vitesse » de la renaissance.
export function vitessePousse(partie: Partie, eq: EquilibrageZou): number {
  return valeurEffet(eq, partie.ameliorations, "vitesse") * (1 + effetBoost(partie.renaissance, eq.renaissance, "vitesse"));
}

export function etatDe(eq: EquilibrageZou, parcelle: Parcelle): EtatPlante {
  const pousse = pousseDe(eq, parcelle.plante);
  if (pousse === undefined) return "vide";
  if (parcelle.recoltes <= 0) return "fanee";
  if (parcelle.pousse >= pousse.pousseSecondes) return "mure";
  return parcelle.pousse >= pousse.pousseSecondes / 2 ? "pousse" : "graine";
}

export interface EtatParcelle {
  jardin: string;
  ouvert: boolean;
  plante: string;
  etat: EtatPlante;
  avancement: number; // de 0 à 1 vers la prochaine récolte
  secondesRestantes: number; // à la vitesse actuelle
  recoltes: number;
  mutations: string[];
}

// Tout ce que l'affichage montre d'une parcelle (undefined si l'index n'existe pas).
export function etatParcelle(partie: Partie, eq: EquilibrageZou, index: number): EtatParcelle | undefined {
  const parcelle = parcelleDe(partie, eq, index);
  const jardin = jardinDe(eq, index);
  if (parcelle === undefined || jardin === undefined) return undefined;
  const etat = etatDe(eq, parcelle);
  const pousse = pousseDe(eq, parcelle.plante);
  const duree = pousse === undefined ? 0 : pousse.pousseSecondes;
  const pret = etat === "graine" || etat === "pousse";
  return {
    jardin, ouvert: zoneOuverte(partie.etat, jardin), plante: etat === "vide" ? "" : parcelle.plante, etat,
    avancement: etat === "mure" ? 1 : pret && duree > 0 ? minimum(parcelle.pousse / duree, 1) : 0,
    secondesRestantes: pret ? (duree - parcelle.pousse) / vitessePousse(partie, eq) : 0,
    recoltes: parcelle.recoltes, mutations: parcelle.mutations.filter(() => true),
  };
}

export function parcelleLibre(eq: EquilibrageZou, parcelle: Parcelle): boolean {
  const etat = etatDe(eq, parcelle);
  return etat === "vide" || etat === "fanee";
}

// Plante une graine de la poche sur une parcelle libre (vide ou fanée) d'un jardin ouvert.
export function planter(partie: Partie, eq: EquilibrageZou, index: number, idPlante: string): Resultat {
  const parcelle = parcelleDe(partie, eq, index);
  const jardin = jardinDe(eq, index);
  const pousse = pousseDe(eq, idPlante);
  if (parcelle === undefined || jardin === undefined || pousse === undefined) return refuse("inconnu");
  if (!zoneOuverte(partie.etat, jardin)) return refuse("jardinFerme");
  if (!parcelleLibre(eq, parcelle)) return refuse("parcelleOccupee");
  if (!retirer(partie.poche, idPlante, 1)) return refuse("pasDeGraine");
  partie.parcelles[index] = { plante: idPlante, pousse: 0, recoltes: pousse.recoltes, mutations: [], eclair: false };
  return reussi();
}

// Le temps passe : chaque plante pousse de secondes × vitesse (× multiplicateur, la pluie en J4), jusqu'à mûrir.
export function fairePousser(partie: Partie, eq: EquilibrageZou, secondes: number, multiplicateur = 1): void {
  if (!estFini(secondes) || secondes <= 0) return;
  const gain = secondes * vitessePousse(partie, eq) * multiplicateur;
  for (const parcelle of partie.parcelles) {
    const pousse = pousseDe(eq, parcelle.plante);
    if (pousse === undefined || parcelle.recoltes <= 0) continue;
    parcelle.pousse = minimum(parcelle.pousse + gain, pousse.pousseSecondes);
  }
}

// Après une récolte : la plante repart à mi-pousse, ou fane après sa dernière récolte.
export function apresRecolte(eq: EquilibrageZou, parcelle: Parcelle): void {
  const pousse = pousseDe(eq, parcelle.plante);
  parcelle.recoltes -= 1;
  parcelle.pousse = pousse === undefined ? 0 : pousse.pousseSecondes / 2;
  parcelle.mutations = [];
  parcelle.eclair = false;
}

// Le prix du jardin (undefined s'il n'existe pas ou est déjà ouvert).
export function prixJardin(partie: Partie, eq: EquilibrageZou, idJardin: string): number | undefined {
  const zone = eq.zones.find((z) => z.id === idJardin);
  if (zone === undefined || zoneOuverte(partie.etat, idJardin)) return undefined;
  return zone.cout;
}

// Les jardins s'ouvrent dans l'ordre, contre des pièces.
export function ouvrirJardin(partie: Partie, eq: EquilibrageZou, idJardin: string): Resultat {
  const prix = prixJardin(partie, eq, idJardin);
  if (prix === undefined) return refuse(zoneOuverte(partie.etat, idJardin) ? "dejaOuvert" : "inconnu");
  const suivante = prochaineZone(partie.etat, eq);
  if (suivante === undefined || suivante.id !== idJardin) return refuse("pasLeSuivant");
  if (!aAssez(partie.etat.stock, eq.monnaie, prix)) return refuse("pasAssezDePieces");
  if (!debloquer(partie.etat, eq, idJardin)) return refuse("pasAssezDePieces");
  const cadeau = eq.jardin.cadeauJardin[idJardin];
  if (cadeau !== undefined) encaisser(partie.poche, cadeau); // C2 : le jardin arrive avec ses graines
  return reussi();
}

export function jardinsOuverts(partie: Partie, eq: EquilibrageZou): number {
  let n = 0;
  for (const zone of eq.zones) if (zoneOuverte(partie.etat, zone.id)) n += 1;
  return n;
}

export function pieces(partie: Partie, eq: EquilibrageZou): number {
  return quantite(partie.etat.stock, eq.monnaie);
}
