// Le joueur simulé de Tatou (sorti de dix-minutes.test.ts pour servir aussi à renaissance.test.ts) :
// 3 touchers par seconde, il creuse chaque rangée en serpentin, remonte quand le sac est plein,
// n'achète que des améliorations bon marché (il économise pour la couche suivante) et brise la dalle dès qu'il peut.
// Il garde sa dynamite : en tombant de trois rangées d'un coup, il perdrait les cases qu'il saute.
import { prochaineZone, quantite } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, avancerTemps, toucher, remonter, redescendre, allerAuMarchand, vendreSac, sacPlein, devantDalle, briserDalle,
  ameliorerTatou, coutTatou, remplissageSac, peutDoublerVente, doublerProchaineVente,
  defisDuJour, reclamerDefi, reclamerCoffreDore,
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

// Ce que le joueur a en tête : il le garde d'une partie à l'autre (sauf qu'à chaque retour il n'est plus devant une dalle).
export interface Joueur {
  sens: Direction;
  besoinGriffes: boolean;
  auFond: boolean; // il a atteint la dalle de sa couche
}

export function nouveauJoueur(): Joueur {
  return { sens: "gauche", besoinGriffes: false, auFond: false };
}

// Joue `secondes` de plus sur une partie en cours. jour : le jour du filon et des défis (il réclame ce qui est rempli) ; pubs : il prend « Vente × 2 » dès qu'elle
// est proposée ; ouvrir : appelé quand une couche s'ouvre (seconde comptée depuis le début de cette séance).
export function jouerSur(
  p: Partie, eq: EquilibrageTatou, joueur: Joueur, secondes: number, part: number, jour: number, pubs: boolean,
  ouvrir: (zone: string, seconde: number) => void,
): void {
  const pas = 1 / 3;
  for (let t = pas; t <= secondes + 1e-9; t += pas) {
    avancerTemps(p, eq, pas);
    if (p.lieu === "fond" && p.y < 0 && p.retour >= 0) allerAuMarchand(p); // en haut : il marche au marchand
    if (p.lieu === "surface") {
      if (pubs && remplissageSac(p, eq) > 0 && peutDoublerVente(p)) doublerProchaineVente(p, eq);
      vendreSac(p, eq, jour);
      for (const defi of defisDuJour(p, eq, jour)) reclamerDefi(p, eq, jour, defi.id);
      reclamerCoffreDore(p, eq, jour);
      acheter(p, eq, joueur.besoinGriffes, part, joueur.auFond);
      joueur.besoinGriffes = false;
      redescendre(p, eq);
      continue;
    }
    if (p.lieu !== "fond") continue;
    if (devantDalle(p, eq)) {
      const zone = prochaineZone(p.etat, eq);
      if (zone !== undefined && briserDalle(p, eq)) {
        ouvrir(zone.id, t);
        joueur.auFond = false;
        continue;
      }
    }
    if (sacPlein(p, eq)) { remonter(p, eq); continue; }
    const zone = prochaineZone(p.etat, eq);
    const presse = zone !== undefined && pieces(p, eq) >= zone.cout; // il a l'argent : il fonce vers la dalle
    let r = toucher(p, eq, presse ? "bas" : joueur.sens, jour);
    if (r.type === "rien" || r.type === "tropDur") {
      joueur.sens = joueur.sens === "gauche" ? "droite" : "gauche";
      r = toucher(p, eq, "bas", jour);
    }
    if (r.type === "tropDur") { joueur.besoinGriffes = true; remonter(p, eq); }
    else if (r.type === "dalle") {
      joueur.auFond = true;
      remonter(p, eq); // il va vendre et revient payer la dalle
    }
  }
}

// part : il n'achète que ce qui coûte moins de cette part de la couche suivante (il économise).
// Chaque graine joue un jour différent (le filon du jour change le rythme) : on mesure plusieurs vrais jours.
export function jouer(secondes: number, graine: number, eq: EquilibrageTatou = equilibrage(), part = 0.12): Journal {
  const p = creerPartie(eq, graine);
  const journal: Journal = { ouvertures: [], partie: p };
  jouerSur(p, eq, nouveauJoueur(), secondes, part, 20000 + graine, false, (zone, seconde) => journal.ouvertures.push({ zone, seconde }));
  return journal;
}

