// Un joueur simulé pour les tests « 10 minutes » et « vie de joueur ». Le jour, il cueille tout ce qui est mûr
// toutes les 2 s, vend panier plein, achète ce qui rapporte (champ suivant d'abord) ; la nuit, il touche une
// Grignote sur deux toutes les 0,4 s et pose ses lanternes au milieu du chemin.
import {
  avancerTemps, cueillir, vendrePanier, panierPlein, remplissagePanier, acheterPlant, coutPlant, ameliorerBrosso, coutBrosso,
  ouvrirChamp, prochainChamp, poserLanterne, ameliorerLanterne, coutLanterne, prixLanterne, nombreEmplacements,
  toucherNuit, grignotesVisibles, ouvrirCoffre, coffreDisponible, defisDuJour, reclamerDefi, reclamerCoffreDore,
  appelerNuit, lireEvenements,
} from "../index.ts";
import type { Partie, EquilibrageBrosso } from "../index.ts";
import { HEURE } from "./outils.ts";

export interface Jalons {
  champs: Record<string, number>; // secondes de jeu à l'ouverture
  nuits: number;
  parfaites: number;
  doree: number; // seconde de la première Grignote dorée chassée (-1 : jamais)
  roi: number;
  manges: number;
}

export function jalonsVides(): Jalons {
  return { champs: {}, nuits: 0, parfaites: 0, doree: -1, roi: -1, manges: 0 };
}

function lePlusCher<T>(liste: { id: T; cout: number }[]): { id: T; cout: number } | undefined {
  let m: { id: T; cout: number } | undefined;
  for (const x of liste) if (m === undefined || x.cout < m.cout) m = x;
  return m;
}

function acheter(p: Partie, eq: EquilibrageBrosso, j: Jalons): void {
  for (let essai = 0; essai < 30; essai++) {
    const suivant = prochainChamp(p, eq);
    if (suivant !== undefined && p.pieces >= suivant.prix) {
      ouvrirChamp(p, eq, suivant.id);
      j.champs[suivant.id] = p.tempsJeu;
      continue;
    }
    // Garde l'argent pour le champ suivant s'il est à portée (moins de 3 fois ce qu'on a).
    const reserve = suivant !== undefined && suivant.prix < p.pieces * 3 ? suivant.prix * 0.5 : 0;
    const options: { id: string; cout: number }[] = [];
    for (const c of p.champs) {
      const k = coutPlant(p, eq, c.id);
      if (k !== undefined) options.push({ id: "plant:" + c.id, cout: k });
    }
    for (const a of ["panier", "arrosoir", "lanterneBrosso", "epouvantail", "grenier"]) {
      const k = coutBrosso(p, eq, a);
      if (k !== undefined) options.push({ id: a, cout: k * (a === "grenier" ? 3 : 1.5) });
    }
    const choix = lePlusCher(options);
    if (choix === undefined || p.pieces - reserve < choix.cout) return;
    if (choix.id.startsWith("plant:")) acheterPlant(p, eq, choix.id.slice(6));
    else ameliorerBrosso(p, eq, choix.id);
  }
}

function lanternes(p: Partie, eq: EquilibrageBrosso): void {
  const n = nombreEmplacements(p, eq);
  for (let place = 0; place < n; place++) {
    if (p.lanternes.some((l) => l.place === place)) continue;
    const sortes = ["feu", "champignon", "tournesol", "lanterne"];
    for (const s of sortes) {
      const prix = prixLanterne(p, eq, s) ?? 0;
      if (p.lucioles >= prix * 1.2 || prix === 0) {
        if (poserLanterne(p, eq, place, s).ok) break;
      }
    }
  }
  for (let essai = 0; essai < 10; essai++) {
    let meilleur: { place: number; cout: number } | undefined;
    for (const l of p.lanternes) {
      const k = coutLanterne(p, eq, l.place);
      if (k !== undefined && (meilleur === undefined || k < meilleur.cout)) meilleur = { place: l.place, cout: k };
    }
    if (meilleur === undefined || p.lucioles < meilleur.cout) return;
    ameliorerLanterne(p, eq, meilleur.place);
  }
}

// Joue `secondes` de jeu, pas de 0,1 s. heure0 : l'heure réelle au début.
export function jouer(p: Partie, eq: EquilibrageBrosso, secondes: number, j: Jalons, heure0 = HEURE): void {
  const fin = p.tempsJeu + secondes;
  let prochainGeste = 0;
  let tic = 0;
  while (p.tempsJeu < fin) {
    avancerTemps(p, eq, 0.1, heure0 + p.tempsJeu);
    for (const e of lireEvenements(p)) {
      if (e.type === "aube") {
        j.nuits += 1;
        if (e.parfaite) j.parfaites += 1;
        j.manges += e.manges;
      }
      if (e.type === "chassee" && e.sorte === "doree" && j.doree < 0) j.doree = p.tempsJeu;
      if (e.type === "chassee" && e.sorte === "roiGrignote" && j.roi < 0) j.roi = p.tempsJeu;
    }
    if (p.phase === "nuit") {
      tic += 1;
      if (tic % 4 === 0) {
        const g = grignotesVisibles(p, eq).filter((x) => x.visible).sort((a, b) => a.x - b.x)[0];
        if (g !== undefined && tic % 8 === 0) toucherNuit(p, eq, g.x, g.y);
      }
      continue;
    }
    if (p.tempsJeu < prochainGeste) continue;
    prochainGeste = p.tempsJeu + 2;
    if (coffreDisponible(p)) ouvrirCoffre(p, eq);
    for (const d of defisDuJour(p, eq)) if (d.fait && !d.paye) reclamerDefi(p, eq, d.id);
    reclamerCoffreDore(p, eq);
    if (p.phase === "jour" || p.phase === "crepuscule") {
      for (const c of p.champs) {
        let place = 0;
        for (const pl of c.plants) {
          for (let k = 0; k < pl.murs + 1; k++) if (!panierPlein(p, eq)) cueillir(p, eq, c.id, place);
          place += 1;
        }
      }
      if (panierPlein(p, eq) || remplissagePanier(p) > 0) vendrePanier(p, eq);
      acheter(p, eq, j);
      lanternes(p, eq);
      if (p.phase === "jour" && p.premiere.active === false && remplissagePanier(p) === 0 && false) appelerNuit(p, eq);
    }
  }
}
