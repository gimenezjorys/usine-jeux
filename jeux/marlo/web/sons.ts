// Les bruitages de Marlo : une fonction par moment de la pêche, tout en code (aucun fichier audio, rien à créditer).
// La boîte à sons (couches, bruit filtré, enveloppe, ± 3 %, 8 voix, compresseur, muet avant le premier toucher et
// pendant une pub) est commun/web/son.ts. Les recettes sont ici : ce sont des timbres, pas des chiffres de jeu.
// De l'eau, du bois, des clochettes : doux, sauf le « ! » qui doit faire sursauter. La musique reste au-dessous.
import type Phaser from "phaser";
import { jouer } from "../../../commun/web/son.ts";
import type { Recette } from "../../../commun/web/son.ts";

// Le tirage réussi monte d'une note à chaque touche (pentatonique majeure, en demi-tons).
const GAMME_TIRAGE = [0, 2, 4, 7, 9, 12, 14, 16];
// La pluie de pièces de la vente : un arpège qui monte, au plus 12 « ting ».
const ARPEGE_PIECES = [0, 4, 7, 12, 4, 7, 12, 16, 7, 12, 16, 19];
const PAUSE_PIECES_MS = 1500;
// Le bruit de la pluie se relance tant qu'il pleut (chaque nappe dure un peu plus que la pause : elles se chevauchent).
const PAUSE_PLUIE_MS = 2200;

const R: Record<string, Recette> = {
  // Le lancer : un « fouit » d'air qui siffle, la canne qui fouette.
  lancer: {
    couches: [
      { bruit: true, frequence: 1, duree: 0.32, volume: 0.07, attaque: 0.1, filtre: { type: "bandpass", frequence: 900, fin: 3500, q: 3 } },
      { frequence: 300, fin: 700, duree: 0.25, forme: "sine", volume: 0.02, attaque: 0.08 },
    ],
  },
  // Le flotteur touche l'eau : « ploc » (une goutte qui descend et un peu d'éclaboussure).
  ploc: {
    couches: [
      { frequence: 900, fin: 260, duree: 0.12, forme: "sine", volume: 0.1 },
      { bruit: true, frequence: 0.9, duree: 0.18, volume: 0.03, retard: 0.02, filtre: { type: "lowpass", frequence: 2200, fin: 500 } },
    ],
  },
  // « ! » : ça mord. Deux notes vives et un plouf : il faut sursauter.
  touche: {
    couches: [
      { frequence: 1175, duree: 0.08, forme: "square", volume: 0.05, filtre: { type: "lowpass", frequence: 4000 } },
      { frequence: 1568, duree: 0.16, forme: "square", volume: 0.05, retard: 0.07, filtre: { type: "lowpass", frequence: 4000 } },
      { bruit: true, frequence: 0.8, duree: 0.2, volume: 0.06, filtre: { type: "lowpass", frequence: 1600, fin: 300 } },
    ],
    variation: 0,
  },
  // Le ferrage : un coup sec de canne, la ligne se tend.
  ferrage: {
    couches: [
      { bruit: true, frequence: 1.4, duree: 0.1, volume: 0.07, filtre: { type: "highpass", frequence: 1800 } },
      { frequence: 220, fin: 440, duree: 0.14, forme: "triangle", volume: 0.07 },
    ],
  },
  // Un tirage réussi : une note claire, qui monte avec la gamme du tirage.
  tirage: {
    couches: [
      { frequence: 659, duree: 0.16, forme: "triangle", volume: 0.07 },
      { frequence: 1319, duree: 0.08, forme: "sine", volume: 0.02 },
      { bruit: true, frequence: 1, duree: 0.08, volume: 0.02, filtre: { type: "bandpass", frequence: 2500, q: 2 } },
    ],
    variation: 0,
  },
  // Un tirage raté : la ligne siffle et se détend (une note qui tombe).
  rate: {
    couches: [
      { frequence: 420, fin: 260, duree: 0.2, forme: "triangle", volume: 0.06 },
      { bruit: true, frequence: 0.7, duree: 0.15, volume: 0.025, filtre: { type: "lowpass", frequence: 900 } },
    ],
  },
  // Le poisson s'en va : un plouf de queue et trois notes qui descendent.
  fuite: {
    couches: [
      { bruit: true, frequence: 0.7, duree: 0.35, volume: 0.06, filtre: { type: "lowpass", frequence: 1400, fin: 250 } },
      { frequence: 523, duree: 0.14, forme: "triangle", volume: 0.05, retard: 0.1 },
      { frequence: 440, duree: 0.14, forme: "triangle", volume: 0.05, retard: 0.22 },
      { frequence: 349, duree: 0.3, forme: "triangle", volume: 0.05, retard: 0.34 },
    ],
    variation: 0,
  },
  // Les prises, une par rareté : du simple « tadam » à la fanfare.
  commun: {
    couches: [
      { bruit: true, frequence: 0.9, duree: 0.25, volume: 0.04, filtre: { type: "lowpass", frequence: 1800, fin: 400 } },
      { frequence: 784, duree: 0.12, forme: "triangle", volume: 0.06, retard: 0.08 },
      { frequence: 1047, duree: 0.3, forme: "triangle", volume: 0.06, retard: 0.18 },
    ],
    variation: 0,
  },
  peuCommun: {
    couches: [
      { bruit: true, frequence: 0.9, duree: 0.25, volume: 0.04, filtre: { type: "lowpass", frequence: 1800, fin: 400 } },
      { frequence: 659, duree: 0.12, forme: "triangle", volume: 0.06, retard: 0.08 },
      { frequence: 784, duree: 0.12, forme: "triangle", volume: 0.06, retard: 0.18 },
      { frequence: 1047, duree: 0.4, forme: "triangle", volume: 0.065, retard: 0.28 },
      { frequence: 1319, duree: 0.35, forme: "sine", volume: 0.025, retard: 0.3 },
    ],
    variation: 0,
  },
  rare: {
    couches: [
      { frequence: 523, duree: 0.14, forme: "triangle", volume: 0.06 },
      { frequence: 659, duree: 0.14, forme: "triangle", volume: 0.06, retard: 0.12 },
      { frequence: 784, duree: 0.14, forme: "triangle", volume: 0.06, retard: 0.24 },
      { frequence: 1047, duree: 0.6, forme: "triangle", volume: 0.07, retard: 0.36, attaque: 0.02 },
      { frequence: 1319, duree: 0.55, forme: "sine", volume: 0.03, retard: 0.36 },
      { bruit: true, frequence: 1, duree: 0.7, volume: 0.015, retard: 0.36, filtre: { type: "highpass", frequence: 6000 } },
    ],
    variation: 0,
  },
  // La fanfare : une montée, un accord tenu, des clochettes.
  legendaire: {
    couches: [
      ...[0, 4, 7, 12, 16].map((demi, i) => ({
        frequence: 392 * Math.pow(2, demi / 12), duree: 0.15, forme: "square" as OscillatorType, volume: 0.03, retard: i * 0.09,
        filtre: { type: "lowpass" as BiquadFilterType, frequence: 2500 },
      })),
      { frequence: 523, duree: 1.2, forme: "triangle", volume: 0.06, retard: 0.48, attaque: 0.03 },
      { frequence: 659, duree: 1.2, forme: "triangle", volume: 0.05, retard: 0.48, attaque: 0.03 },
      { frequence: 784, duree: 1.2, forme: "triangle", volume: 0.05, retard: 0.48, attaque: 0.03 },
      { frequence: 2093, duree: 0.6, forme: "sine", volume: 0.025, retard: 0.6 },
      { frequence: 2637, duree: 0.6, forme: "sine", volume: 0.02, retard: 0.75 },
      { bruit: true, frequence: 1, duree: 1.2, volume: 0.015, retard: 0.48, filtre: { type: "highpass", frequence: 7000 } },
    ],
    variation: 0,
  },
  // L'étal : deux notes de caisse.
  vendre: {
    couches: [
      { frequence: 1047, duree: 0.08, forme: "triangle", volume: 0.06 },
      { frequence: 1319, duree: 0.14, forme: "triangle", volume: 0.06, retard: 0.07 },
    ],
  },
  piece: {
    couches: [
      { frequence: 784, duree: 0.15, forme: "sine", volume: 0.045 },
      { frequence: 1568, duree: 0.08, forme: "triangle", volume: 0.012 },
    ],
    variation: 0,
  },
  // Un achat (appât, canne, seau, aquarium) : un accord majeur court.
  acheter: {
    couches: [
      { frequence: 523, duree: 0.28, forme: "triangle", volume: 0.045 },
      { frequence: 659, duree: 0.28, forme: "triangle", volume: 0.045, retard: 0.03 },
      { frequence: 784, duree: 0.3, forme: "triangle", volume: 0.045, retard: 0.06 },
    ],
  },
  // Une eau s'ouvre : une vague qui monte et une petite fanfare de 4 notes.
  eau: {
    couches: [
      { bruit: true, frequence: 0.6, duree: 1, volume: 0.05, attaque: 0.4, filtre: { type: "lowpass", frequence: 400, fin: 1500 } },
      { frequence: 523, duree: 0.16, forme: "triangle", volume: 0.06, retard: 0.2 },
      { frequence: 659, duree: 0.16, forme: "triangle", volume: 0.06, retard: 0.33 },
      { frequence: 784, duree: 0.16, forme: "triangle", volume: 0.06, retard: 0.46 },
      { frequence: 1047, duree: 0.6, forme: "triangle", volume: 0.07, retard: 0.59, attaque: 0.02 },
    ],
    variation: 0,
  },
  coffre: {
    couches: [
      { frequence: 392, duree: 0.2, forme: "triangle", volume: 0.05 },
      { frequence: 523, duree: 0.2, forme: "triangle", volume: 0.05, retard: 0.1 },
      { frequence: 784, duree: 0.45, forme: "triangle", volume: 0.06, retard: 0.2 },
    ],
  },
  // Une nappe de pluie : un souffle de gouttes, avec quelques gouttes sur l'eau.
  pluie: {
    couches: [
      { bruit: true, frequence: 1, duree: 2.8, volume: 0.03, attaque: 1, filtre: { type: "bandpass", frequence: 2500, q: 0.6 } },
      { frequence: 1500, fin: 700, duree: 0.07, forme: "sine", volume: 0.02, retard: 0.4 },
      { frequence: 1250, fin: 600, duree: 0.07, forme: "sine", volume: 0.02, retard: 1.1 },
      { frequence: 1700, fin: 800, duree: 0.07, forme: "sine", volume: 0.02, retard: 1.9 },
    ],
  },
  // L'éclair : un craquement clair puis un grondement lointain, jamais fort.
  eclair: {
    couches: [
      { bruit: true, frequence: 1.2, duree: 0.18, volume: 0.06, filtre: { type: "highpass", frequence: 2000, fin: 800 } },
      { bruit: true, frequence: 0.25, duree: 1.6, volume: 0.08, attaque: 0.08, retard: 0.1, filtre: { type: "lowpass", frequence: 400, fin: 80 } },
    ],
  },
  erreur: { couches: [{ frequence: 300, fin: 220, duree: 0.16, forme: "triangle", volume: 0.05 }] },
};

export interface Sons {
  lancer(): void; // le « fouit », puis le « ploc » du flotteur
  touche(): void;
  ferrage(): void;
  tirage(reussies: number): void; // la note monte avec le nombre de touches réussies
  rate(): void;
  fuite(): void;
  prise(rarete: string): void;
  vendre(): void; // remet la pluie de pièces au début
  piece(): void; // un « ting » par pièce qui vole
  acheter(): void;
  eauOuverte(): void;
  coffre(): void;
  pluie(): void; // à appeler tant qu'il pleut (il se limite tout seul)
  eclair(): void;
  erreur(): void;
}

// maintenantMs() : l'heure du jeu en millisecondes (scene.time.now).
export function creerSons(jeu: Phaser.Game, maintenantMs: () => number): Sons {
  let pieces = 0;
  let dernierePiece = -Infinity;
  let dernierePluie = -Infinity;
  const joue = (nom: string, options: { demiTons?: number; retard?: number } = {}): void => {
    const r = R[nom];
    if (r) jouer(jeu, r, options);
  };
  return {
    lancer: () => {
      joue("lancer");
      joue("ploc", { retard: 0.38 });
    },
    touche: () => joue("touche"),
    ferrage: () => joue("ferrage"),
    tirage: (reussies) => joue("tirage", { demiTons: GAMME_TIRAGE[Math.min(Math.max(0, reussies - 1), GAMME_TIRAGE.length - 1)] }),
    rate: () => joue("rate"),
    fuite: () => joue("fuite"),
    prise: (rarete) => joue(R[rarete] ? rarete : "commun"),
    vendre: () => {
      pieces = 0;
      joue("vendre");
    },
    piece: () => {
      const t = maintenantMs();
      if (t - dernierePiece > PAUSE_PIECES_MS) pieces = 0;
      dernierePiece = t;
      if (pieces < ARPEGE_PIECES.length) joue("piece", { demiTons: ARPEGE_PIECES[pieces] });
      pieces += 1;
    },
    acheter: () => joue("acheter"),
    eauOuverte: () => joue("eau"),
    coffre: () => joue("coffre"),
    pluie: () => {
      const t = maintenantMs();
      if (t - dernierePluie < PAUSE_PLUIE_MS) return;
      dernierePluie = t;
      joue("pluie");
    },
    eclair: () => joue("eclair"),
    erreur: () => joue("erreur"),
  };
}
