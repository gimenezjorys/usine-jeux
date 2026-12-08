// Les bruitages de Brosso : une fonction par moment de la ferme et de la nuit, tout en code (aucun fichier audio, rien
// à créditer). La boîte à sons (couches, bruit filtré, enveloppe, ± 3 %, 8 voix, muet avant le premier toucher et
// pendant une pub) est commun/web/son.ts. Les recettes sont ici : ce sont des timbres, pas des chiffres de jeu.
// Doux et rond le jour, comique la nuit : rien ne fait peur, le Roi Grignote gronde pour rire.
import type Phaser from "phaser";
import { jouer } from "../../../commun/web/son.ts";
import type { Recette } from "../../../commun/web/son.ts";

// Plusieurs fruits d'un geste : la note monte (pentatonique majeure, en demi-tons).
const GAMME_CUEILLIR = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
const PAUSE_GESTE_MS = 700;
const ARPEGE_PIECES = [0, 4, 7, 12, 4, 7, 12, 16];
const PAUSE_PAS_MS = 260;

const R: Record<string, Recette> = {
  // Un fruit cueilli : « pop » rond.
  cueillir: {
    couches: [
      { frequence: 520, fin: 880, duree: 0.09, forme: "sine", volume: 0.09 },
      { bruit: true, frequence: 1.2, duree: 0.05, volume: 0.02, filtre: { type: "bandpass", frequence: 2200, q: 2 } },
    ],
    variation: 0,
  },
  // Un fruit d'or : trois clochettes.
  or: {
    couches: [
      { frequence: 1568, duree: 0.25, forme: "sine", volume: 0.05 },
      { frequence: 1976, duree: 0.25, forme: "sine", volume: 0.05, retard: 0.08 },
      { frequence: 2349, duree: 0.4, forme: "sine", volume: 0.05, retard: 0.16 },
    ],
  },
  // La caisse de l'étal : « ka-ching ».
  vendre: {
    couches: [
      { bruit: true, frequence: 1, duree: 0.08, volume: 0.05, filtre: { type: "highpass", frequence: 3000 } },
      { frequence: 1319, duree: 0.3, forme: "triangle", volume: 0.06, retard: 0.06 },
      { frequence: 1760, duree: 0.35, forme: "triangle", volume: 0.05, retard: 0.12 },
    ],
  },
  piece: { couches: [{ frequence: 1568, duree: 0.08, forme: "triangle", volume: 0.035 }], variation: 0 },
  acheter: {
    couches: [
      { frequence: 660, duree: 0.08, forme: "triangle", volume: 0.06 },
      { frequence: 990, duree: 0.14, forme: "triangle", volume: 0.06, retard: 0.07 },
    ],
  },
  // Un champ s'ouvre : petite fanfare montante.
  champ: {
    couches: [
      { frequence: 523, duree: 0.15, forme: "triangle", volume: 0.07 },
      { frequence: 659, duree: 0.15, forme: "triangle", volume: 0.07, retard: 0.12 },
      { frequence: 784, duree: 0.15, forme: "triangle", volume: 0.07, retard: 0.24 },
      { frequence: 1047, duree: 0.4, forme: "triangle", volume: 0.07, retard: 0.36 },
    ],
  },
  // Le crépuscule : carillon qui descend doucement.
  crepuscule: {
    couches: [
      { frequence: 1175, duree: 0.6, forme: "sine", volume: 0.05 },
      { frequence: 988, duree: 0.6, forme: "sine", volume: 0.05, retard: 0.25 },
      { frequence: 784, duree: 0.9, forme: "sine", volume: 0.05, retard: 0.5 },
    ],
  },
  // Le pas d'une Grignote : un « tip » feutré, comique.
  pas: { couches: [{ frequence: 300, fin: 220, duree: 0.05, forme: "triangle", volume: 0.025, filtre: { type: "lowpass", frequence: 900 } }] },
  // L'éclair au doigt : « fzz ».
  eclair: {
    couches: [
      { bruit: true, frequence: 1.5, duree: 0.12, volume: 0.05, filtre: { type: "highpass", frequence: 2500, fin: 5000 } },
      { frequence: 1800, fin: 2600, duree: 0.08, forme: "sawtooth", volume: 0.015, filtre: { type: "lowpass", frequence: 5000 } },
    ],
  },
  // Une Grignote chassée : elle éclate en luciole qui tinte.
  luciole: {
    couches: [
      { bruit: true, frequence: 1, duree: 0.06, volume: 0.03, filtre: { type: "bandpass", frequence: 1500, q: 1 } },
      { frequence: 2093, duree: 0.25, forme: "sine", volume: 0.05, retard: 0.04 },
      { frequence: 2637, duree: 0.3, forme: "sine", volume: 0.04, retard: 0.1 },
    ],
  },
  // « Miam » au grenier : deux notes qui mâchonnent vers le bas.
  miam: {
    couches: [
      { frequence: 330, fin: 260, duree: 0.12, forme: "square", volume: 0.03, filtre: { type: "lowpass", frequence: 1200 } },
      { frequence: 300, fin: 200, duree: 0.14, forme: "square", volume: 0.03, retard: 0.14, filtre: { type: "lowpass", frequence: 1200 } },
    ],
  },
  // L'aube : un coq en sifflet, pour rire.
  aube: {
    couches: [
      { frequence: 700, fin: 1100, duree: 0.15, forme: "triangle", volume: 0.05 },
      { frequence: 1100, duree: 0.12, forme: "triangle", volume: 0.05, retard: 0.16 },
      { frequence: 1250, fin: 800, duree: 0.45, forme: "triangle", volume: 0.05, retard: 0.3 },
    ],
  },
  // La nuit parfaite : fanfare.
  parfaite: {
    couches: [
      { frequence: 784, duree: 0.12, forme: "square", volume: 0.035, filtre: { type: "lowpass", frequence: 3000 } },
      { frequence: 784, duree: 0.12, forme: "square", volume: 0.035, retard: 0.14, filtre: { type: "lowpass", frequence: 3000 } },
      { frequence: 1047, duree: 0.5, forme: "square", volume: 0.04, retard: 0.28, filtre: { type: "lowpass", frequence: 3000 } },
      { frequence: 523, duree: 0.7, forme: "triangle", volume: 0.05, retard: 0.28 },
    ],
  },
  // Le Roi Grignote : un grondement grave et drôle (« bwooom » qui remonte).
  roi: {
    couches: [
      { frequence: 90, fin: 140, duree: 0.6, forme: "sawtooth", volume: 0.05, filtre: { type: "lowpass", frequence: 500 } },
      { bruit: true, frequence: 0.3, duree: 0.5, volume: 0.04, filtre: { type: "lowpass", frequence: 300 } },
    ],
  },
  coffre: {
    couches: [
      { bruit: true, frequence: 0.6, duree: 0.15, volume: 0.04, filtre: { type: "lowpass", frequence: 800 } },
      { frequence: 1047, duree: 0.3, forme: "triangle", volume: 0.05, retard: 0.12 },
      { frequence: 1319, duree: 0.3, forme: "triangle", volume: 0.05, retard: 0.22 },
      { frequence: 1568, duree: 0.5, forme: "triangle", volume: 0.05, retard: 0.32 },
    ],
  },
  erreur: { couches: [{ frequence: 300, fin: 220, duree: 0.16, forme: "triangle", volume: 0.05 }] },
};

export interface Sons {
  cueillir(): void; // la note monte quand on cueille plusieurs fruits d'un geste
  or(): void;
  vendre(): void;
  piece(): void;
  acheter(): void;
  champ(): void;
  crepuscule(): void;
  pas(): void; // à appeler tant que des Grignotes marchent (il se limite tout seul)
  eclair(): void;
  luciole(): void;
  miam(): void;
  aube(parfaite: boolean): void;
  roi(): void;
  coffre(): void;
  erreur(): void;
}

// maintenantMs() : l'heure du jeu en millisecondes (scene.time.now).
export function creerSons(jeu: Phaser.Game, maintenantMs: () => number): Sons {
  let geste = 0;
  let dernierFruit = -1e9;
  let pieces = 0;
  let dernierPas = -1e9;
  const joue = (nom: string, options: { demiTons?: number; retard?: number } = {}): void => {
    const r = R[nom];
    if (r) jouer(jeu, r, options);
  };
  return {
    cueillir: () => {
      const t = maintenantMs();
      geste = t - dernierFruit > PAUSE_GESTE_MS ? 0 : geste + 1;
      dernierFruit = t;
      joue("cueillir", { demiTons: GAMME_CUEILLIR[Math.min(geste, GAMME_CUEILLIR.length - 1)] });
    },
    or: () => joue("or"),
    vendre: () => {
      pieces = 0;
      joue("vendre");
    },
    piece: () => {
      if (pieces < ARPEGE_PIECES.length) joue("piece", { demiTons: ARPEGE_PIECES[pieces], retard: pieces * 0.05 });
      pieces += 1;
    },
    acheter: () => joue("acheter"),
    champ: () => joue("champ"),
    crepuscule: () => joue("crepuscule"),
    pas: () => {
      const t = maintenantMs();
      if (t - dernierPas < PAUSE_PAS_MS) return;
      dernierPas = t;
      joue("pas");
    },
    eclair: () => joue("eclair"),
    luciole: () => joue("luciole"),
    miam: () => joue("miam"),
    aube: (parfaite) => joue(parfaite ? "parfaite" : "aube"),
    roi: () => joue("roi"),
    coffre: () => joue("coffre"),
    erreur: () => joue("erreur"),
  };
}
