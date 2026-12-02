// Creuser : toucher une case voisine (gauche, droite, dessous), ramasser son butin, tomber dans le vide.
import { debloquer, prochaineZone } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou } from "./equilibrage.ts";
import { valeurEffet } from "./equilibrage.ts";
import { etatCase, cleCase, butinDeCase, placeDe, estPassable } from "./monde.ts";
import { ajouterAuSac } from "./sac.ts";
import type { Partie } from "./partie.ts";

export type Direction = "gauche" | "droite" | "bas";

// Ce que donne un toucher (les formes attendues par le web) :
// rien : pas possible (bord, trajet) ; deplace : Tatou est allé dans une case vide ; fissure : la case a perdu
// de la solidité ; casse : la case (x, y) est cassée, butin = ce qui est entré dans le sac, sacPlein = un minerai
// perdu ; tropDur : il faut de meilleures griffes ; dalle : il faut payer prix pour ouvrir la couche suivante.
// chute : rangées descendues en tombant.
export type ResultatToucher =
  | { type: "rien" }
  | { type: "deplace"; chute: number }
  | { type: "fissure" }
  | { type: "casse"; x: number; y: number; butin: string | undefined; sacPlein: boolean; chute: number }
  | { type: "tropDur" }
  | { type: "dalle"; couche: number; prix: number | undefined };

export interface ResultatCasse {
  butin: string | undefined;
  sacPlein: boolean;
}

export function forceGriffes(partie: Partie, eq: EquilibrageTatou): number {
  return valeurEffet(eq, partie.ameliorations, "force");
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
  const butin = butinDeCase(eq, partie.graine, x, y, place.couche, chancePepite(partie, eq) * multiplicateurPepite);
  if (butin === undefined) return { butin: undefined, sacPlein: false };
  if (ajouterAuSac(partie, eq, butin)) return { butin, sacPlein: false };
  return { butin: undefined, sacPlein: true };
}

// Tatou tombe tant que la case sous lui est vide ; renvoie le nombre de rangées. Met le record à jour.
export function tomber(partie: Partie, eq: EquilibrageTatou): number {
  let chute = 0;
  while (estPassable(etatCase(partie, eq, partie.x, partie.y + 1).type)) {
    partie.y += 1;
    chute += 1;
  }
  if (partie.y > partie.record) partie.record = partie.y;
  return chute;
}

export function toucher(partie: Partie, eq: EquilibrageTatou, direction: Direction): ResultatToucher {
  if (partie.lieu !== "fond") return { type: "rien" };
  const x = direction === "gauche" ? partie.x - 1 : direction === "droite" ? partie.x + 1 : partie.x;
  const y = direction === "bas" ? partie.y + 1 : partie.y;
  const visee = etatCase(partie, eq, x, y);
  if (visee.type === "bord") return { type: "rien" };
  if (visee.type === "dalle" || visee.type === "fermee") return { type: "dalle", couche: visee.couche, prix: prixDalle(partie, eq) };
  if (visee.type !== "terre") {
    partie.x = x;
    partie.y = y;
    return { type: "deplace", chute: tomber(partie, eq) };
  }
  const force = forceGriffes(partie, eq);
  if (force <= 0 || touchersNecessaires(visee.solidite, force) > eq.creusage.touchersMaxParCase) return { type: "tropDur" };
  if (visee.degats + force < visee.solidite) {
    partie.trous[cleCase(x, y)] = visee.degats + force;
    return { type: "fissure" };
  }
  const casse = casserCase(partie, eq, x, y, 1);
  partie.x = x;
  partie.y = y;
  return { type: "casse", x, y, butin: casse.butin, sacPlein: casse.sacPlein, chute: tomber(partie, eq) };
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
  tomber(partie, eq);
  return true;
}
