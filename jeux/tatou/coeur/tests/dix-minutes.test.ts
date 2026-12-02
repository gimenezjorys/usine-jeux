// Un joueur simulé : 3 touchers par seconde, il creuse chaque rangée en serpentin, remonte quand le sac est plein,
// n'achète que des améliorations bon marché (il économise pour la couche suivante) et brise la dalle dès qu'il peut.
// Il garde sa dynamite : en tombant de trois rangées d'un coup, il perdrait les cases qu'il saute.
import { test } from "node:test";
import assert from "node:assert/strict";
import { prochaineZone, quantite } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, avancerTemps, toucher, remonter, redescendre, vendreSac, sacPlein, devantDalle, briserDalle,
  ameliorerTatou, coutTatou,
} from "../index.ts";
import type { Partie, EquilibrageTatou, Direction } from "../index.ts";
import { equilibrage } from "./outils.ts";


function pieces(p: Partie, eq: EquilibrageTatou): number {
  return quantite(p.etat.stock, eq.monnaie);
}

// Il achète le moins cher tant que c'est bon marché (moins de part × la couche suivante) et que la couche
// n'est pas vidée, ou tant qu'il lui reste de quoi payer la couche suivante.
function acheter(p: Partie, eq: EquilibrageTatou, besoinGriffes: boolean, part: number, auFond: boolean): void {
  const zone = prochaineZone(p.etat, eq);
  const cible = zone === undefined ? 0 : zone.cout;
  if (besoinGriffes) ameliorerTatou(p, eq, "griffes");
  for (let essai = 0; essai < 50; essai++) {
    let choix: string | undefined;
    let prix = Infinity;
    for (const id of ["griffes", "sac", "robot", "dynamite", "lampe"]) {
      const cout = coutTatou(p, eq, id);
      if (cout !== undefined && cout < prix) { prix = cout; choix = id; }
    }
    const bonMarche = !auFond && prix <= cible * part;
    const resteAssez = pieces(p, eq) - prix >= cible;
    if (choix === undefined || !(bonMarche || resteAssez) || !ameliorerTatou(p, eq, choix)) return;
  }
}

export interface Journal {
  ouvertures: { zone: string; seconde: number }[];
  partie: Partie;
}

// part : il n'achète que ce qui coûte moins de cette part de la couche suivante (il économise).
export function jouer(secondes: number, graine: number, eq: EquilibrageTatou = equilibrage(), part = 0.12): Journal {
  const p = creerPartie(eq, graine);
  const journal: Journal = { ouvertures: [], partie: p };
  let sens: Direction = "gauche";
  let besoinGriffes = false;
  let auFond = false; // il a atteint la dalle de sa couche
  const pas = 1 / 3;
  for (let t = pas; t <= secondes + 1e-9; t += pas) {
    avancerTemps(p, eq, pas);
    if (p.lieu === "surface") {
      vendreSac(p, eq, 0);
      acheter(p, eq, besoinGriffes, part, auFond);
      besoinGriffes = false;
      redescendre(p, eq);
      continue;
    }
    if (p.lieu !== "fond") continue;
    if (devantDalle(p, eq)) {
      const zone = prochaineZone(p.etat, eq);
      if (zone !== undefined && briserDalle(p, eq)) {
        journal.ouvertures.push({ zone: zone.id, seconde: t });
        auFond = false;
        continue;
      }
    }
    if (sacPlein(p, eq)) { remonter(p, eq); continue; }
    const zone = prochaineZone(p.etat, eq);
    const presse = zone !== undefined && pieces(p, eq) >= zone.cout; // il a l'argent : il fonce vers la dalle
    let r = toucher(p, eq, presse ? "bas" : sens);
    if (r.type === "rien" || r.type === "tropDur") {
      sens = sens === "gauche" ? "droite" : "gauche";
      r = toucher(p, eq, "bas");
    }
    if (r.type === "tropDur") { besoinGriffes = true; remonter(p, eq); }
    else if (r.type === "dalle") {
      auFond = true;
      remonter(p, eq); // il va vendre et revient payer la dalle
    }
  }
  return journal;
}

// Le hasard des pépites (300 pièces) avance ou retarde beaucoup une partie : on regarde six graines,
// chacune ouvre la Roche en moins de 10 minutes, et la partie du milieu (la médiane) entre 4 et 8 minutes.
test("10 minutes : la Roche s'ouvre entre 4 et 8 minutes", () => {
  const secondes: number[] = [];
  for (const graine of [1, 2, 3, 4, 5, 6]) {
    const { ouvertures, partie } = jouer(600, graine);
    const roche = ouvertures.find((o) => o.zone === "roche");
    console.log(`graine ${graine} :`, ouvertures.map((o) => `${o.zone} ${Math.round(o.seconde)} s`).join(", "), `| profondeur ${partie.record}`);
    assert.ok(roche !== undefined, `graine ${graine} : la Roche n'est pas ouverte en 10 minutes`);
    secondes.push(roche.seconde);
  }
  secondes.sort((a, b) => a - b);
  const mediane = (secondes[2]! + secondes[3]!) / 2;
  assert.ok(mediane >= 240 && mediane <= 480, `Roche ouverte à ${Math.round(mediane)} s (médiane)`);
});
