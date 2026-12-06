// Ce qui vient d'arriver, pour l'affichage : le cœur les range dans partie.evenements (non sauvés), le web les lit
// avec lireEvenements à chaque image (la liste se vide) et joue l'animation, le son ou le bandeau qui va avec.
import type { IdRarete } from "./equilibrage.ts";
import type { Prise } from "./partie.ts";

export type Evenement =
  | { type: "touche"; rarete: IdRarete } // le « ! »
  | { type: "prise"; prise: Prise; rarete: IdRarete; bandeau: boolean } // bandeau : au-delà de « 1 sur 1 000 »
  | { type: "fuite"; poisson: string; rarete: IdRarete; rate: boolean; rattrapable: boolean }
  | { type: "meteo"; temps: string } // "" : le temps est fini
  | { type: "nuit"; nuit: boolean } // faux : le jour revient
  | { type: "nouveauPoisson"; poisson: string }
  | { type: "record"; poisson: string; taille: number }
  | { type: "pastille"; poisson: string; variante: string }
  | { type: "defiFait"; defi: string }
  | { type: "eauComplete"; eau: string; gain: number };

export function emettre(liste: Evenement[], e: Evenement): void {
  liste.push(e);
}

// Rend les événements arrivés depuis la dernière lecture et vide la liste.
export function lireEvenements(partie: { evenements: Evenement[] }): Evenement[] {
  const lus = partie.evenements;
  partie.evenements = [];
  return lus;
}
