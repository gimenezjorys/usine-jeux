// Une vie de joueur : 2 parties de 10 minutes par jour (8 h et 20 h), le jeu fermé entre les deux (l'aquarium
// rapporte hors ligne), le coffre du jour et les défis réclamés. Rend le jour (1 = le premier) de chaque eau ouverte.
import { creerHasard } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, sauvegarderPartie, chargerPartie, ouvrirCoffre, defisDuJour, reclamerDefi, reclamerCoffreDore,
} from "../index.ts";
import type { EquilibrageMarlo } from "../index.ts";
import { jouerSeance } from "./joueur.ts";
import type { Bilan } from "./joueur.ts";
import { HEURE } from "./outils.ts";

const JOUR = 86400;
const SEANCES = [8 * 3600, 20 * 3600];

function reclamer(bilan: Bilan, eq: EquilibrageMarlo): void {
  const p = bilan.partie;
  for (const d of defisDuJour(p, eq)) if (d.fait && !d.paye) reclamerDefi(p, eq, d.id);
  reclamerCoffreDore(p, eq);
}

export function vivre(eq: EquilibrageMarlo, jours: number, graine: number): Record<string, number> {
  const debut = HEURE - (HEURE % JOUR);
  const bilan: Bilan = { partie: creerPartie(eq, graine, debut + SEANCES[0]!), ouvertures: {}, prises: 0, legendaires: [] };
  const de = creerHasard(graine + 7);
  const jourDeLEau: Record<string, number> = {};
  let fin = debut + SEANCES[0]!;
  for (let j = 0; j < jours; j++) {
    for (const s of SEANCES) {
      const heure = debut + j * JOUR + s;
      const charge = chargerPartie(eq, sauvegarderPartie(bilan.partie, fin), heure);
      if (charge === undefined) return jourDeLEau;
      bilan.partie = charge.partie;
      ouvrirCoffre(bilan.partie, eq);
      jouerSeance(eq, bilan, 600, heure, de, j * 10000 + s);
      reclamer(bilan, eq);
      fin = heure + 600;
      for (const eau of Object.keys(bilan.ouvertures)) if (jourDeLEau[eau] === undefined) jourDeLEau[eau] = j + 1;
    }
  }
  return jourDeLEau;
}
