// Un joueur simulé : 3 touchers par seconde, il creuse chaque rangée en serpentin, remonte quand le sac est plein,
// n'achète que des améliorations bon marché (il économise pour la couche suivante) et brise la dalle dès qu'il peut.
// Il garde sa dynamite : en tombant de trois rangées d'un coup, il perdrait les cases qu'il saute.
import { test } from "node:test";
import assert from "node:assert/strict";
import { prochaineZone, quantite, plancher } from "../../../../commun/coeur/index.ts";
import {
  fondDuMonde,
  creerPartie, avancerTemps, toucher, remonter, redescendre, allerAuMarchand, vendreSac, sacPlein, devantDalle, briserDalle,
  ameliorerTatou, coutTatou, remplissageSac, peutDoublerVente, doublerProchaineVente, ouvrirCoffre,
  sauvegarderPartie, chargerPartie, defisDuJour, reclamerDefi, reclamerCoffreDore,
} from "../index.ts";
import type { SauvegardeTatouBrute } from "../index.ts";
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
export function jouer(secondes: number, graine: number, eq: EquilibrageTatou = equilibrage(), part = 0.12): Journal {
  const p = creerPartie(eq, graine);
  const journal: Journal = { ouvertures: [], partie: p };
  jouerSur(p, eq, nouveauJoueur(), secondes, part, 0, false, (zone, seconde) => journal.ouvertures.push({ zone, seconde }));
  return journal;
}

// Le hasard des pépites (300 pièces) avance ou retarde beaucoup une partie : on regarde six graines,
// chacune ouvre la Roche en moins de 10 minutes, et la partie du milieu (la médiane) entre 5 et 7 minutes (T5).
test("10 minutes : la Roche s'ouvre entre 5 et 7 minutes", () => {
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
  assert.ok(mediane >= 300 && mediane <= 420, `Roche ouverte à ${Math.round(mediane)} s (médiane)`);
});

function mediane(valeurs: number[]): number {
  const t = [...valeurs].sort((a, b) => a - b);
  const m = t.length / 2;
  return t.length % 2 === 1 ? t[(t.length - 1) / 2]! : (t[m - 1]! + t[m]!) / 2;
}

// Une partie d'affilée de 50 minutes (la mesure de la fiche) : le Cristal ne s'ouvre ni trop tôt ni jamais.
test("une partie d'affilée : le Cristal s'ouvre vers 30 minutes (entre 20 et 40)", () => {
  const minutes: number[] = [];
  for (const graine of [1, 2, 3, 4, 5, 6]) {
    const cristal = jouer(3000, graine).ouvertures.find((o) => o.zone === "cristal");
    assert.ok(cristal !== undefined, `graine ${graine} : le Cristal n'est pas ouvert en 50 minutes`);
    minutes.push(cristal.seconde / 60);
  }
  const m = mediane(minutes);
  console.log("Cristal, minutes de jeu :", minutes.map((x) => x.toFixed(1)).join(", "), `| médiane ${m.toFixed(1)}`);
  assert.ok(m >= 20 && m <= 40, `Cristal ouvert à ${m.toFixed(1)} min (médiane)`);
});

// Une vie de joueur de portail : deux parties de 10 minutes par jour (midi et soir), le coffre du jour à la première ;
// entre deux parties la sauvegarde est écrite puis relue 7 h (midi → soir) ou 17 h plus tard : le robot travaille hors ligne.
// Renvoie, pour chaque couche, le numéro de la partie où elle s'ouvre, et « fond » celle du fond du monde
// (le jour = (partie + 1) / 2 arrondi vers le bas).
function vieDeJoueur(graine: number, parties: number, pubs: boolean): { [zone: string]: number } {
  const eq = equilibrage();
  let p = creerPartie(eq, graine);
  const joueur = nouveauJoueur();
  const ouvertes: { [zone: string]: number } = {};
  let instant = 0;
  for (let n = 1; n <= parties; n++) {
    if (n % 2 === 1) ouvrirCoffre(p, eq, 1000 + (n + 1) / 2);
    jouerSur(p, eq, joueur, 600, 0.12, 1000 + plancher((n + 1) / 2), pubs, (zone) => { if (ouvertes[zone] === undefined) ouvertes[zone] = n; });
    if (ouvertes["fond"] === undefined && fondDuMonde(p, eq)) ouvertes["fond"] = n;
    instant += 600;
    const brute = JSON.parse(JSON.stringify(sauvegarderPartie(p, eq, instant))) as SauvegardeTatouBrute;
    instant += n % 2 === 1 ? 7 * 3600 : 17 * 3600;
    p = chargerPartie(eq, brute, instant)!.partie;
    joueur.auFond = false;
  }
  return ouvertes;
}

// Le réglage choisi : le Cristal dès le 1er ou le 2e jour (2e ou 3e partie), le Magma au 4e ou 5e jour, pas avant
// (au 3e jour au plus tôt pour qui prend la pub à chaque vente, depuis les récompenses de B2)
// (le test des portails dure 7 jours), et pas après le 8e : la pub « Vente × 2 » prise à chaque fois va plus vite.
test("vie de joueur : le Cristal dès les premiers jours, le Magma pas avant le 4e jour (3e avec la pub à chaque vente)", () => {
  for (const pubs of [false, true]) {
    const parties: { cristal: number[]; magma: number[]; fond: (number | string)[] } = { cristal: [], magma: [], fond: [] };
    for (const graine of [1, 2, 3, 4, 5, 6]) {
      const ouvertes = vieDeJoueur(graine, 16, pubs);
      const cristal = ouvertes["cristal"];
      const magma = ouvertes["magma"];
      assert.ok(cristal !== undefined && cristal <= 3, `graine ${graine}, pubs ${pubs} : Cristal à la partie ${cristal} (attendu : 2 ou 3)`);
      assert.ok(magma !== undefined, `graine ${graine}, pubs ${pubs} : pas de Magma en 8 jours`);
      const jourMin = pubs ? 3 : 4; // B2 : les récompenses de revenir et la pub prise à chaque vente avancent d'un jour au plus
      assert.ok(plancher((magma + 1) / 2) >= jourMin, `graine ${graine}, pubs ${pubs} : Magma dès le jour ${plancher((magma + 1) / 2)} (partie ${magma})`);
      parties.cristal.push(cristal);
      parties.magma.push(magma);
      parties.fond.push(ouvertes["fond"] ?? "pas en 8 jours");
    }
    console.log(`pubs ${pubs} : parties du Cristal ${parties.cristal.join(", ")} | du Magma ${parties.magma.join(", ")} | du fond du monde ${parties.fond.join(", ")}`);
  }
});
