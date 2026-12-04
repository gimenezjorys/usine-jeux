// Les bruitages de Zou : une fonction par moment du jeu, tout en code (aucun fichier audio, rien à créditer).
// La boîte à sons (couches, bruit filtré, enveloppe, ± 3 %, 8 voix, compresseur, muet avant le premier
// toucher et pendant une pub) est commun/web/son.ts. Les recettes sont ici : ce sont des timbres, pas des
// chiffres de jeu. Doux et ronds : un jardin, pas une mine. Volumes bas, la musique reste au-dessous.
import type Phaser from "phaser";
import { jouer } from "../../../commun/web/son.ts";
import type { Recette } from "../../../commun/web/son.ts";

// La gamme de la récolte rapide (pentatonique majeure, en demi-tons) et le temps qui la garde en cours.
const GAMME_RECOLTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const PAUSE_RECOLTE_MS = 1200;
// La pluie de pièces de la vente : un arpège qui monte, au plus 12 « ting ».
const ARPEGE_PIECES = [0, 4, 7, 12, 4, 7, 12, 16, 7, 12, 16, 19];
const PAUSE_PIECES_MS = 1500;
// Le bourdonnement de Zou ne repart pas plus souvent que ça (il dure un peu moins).
const PAUSE_VOL_MS = 550;

const R: Record<string, Recette> = {
  // Un « pop » doux : une bulle qui monte, un peu de terre.
  planter: {
    couches: [
      { frequence: 260, fin: 520, duree: 0.09, forme: "sine", volume: 0.11 },
      { bruit: true, frequence: 0.6, duree: 0.12, volume: 0.03, filtre: { type: "lowpass", frequence: 900, fin: 300 } },
    ],
  },
  // Une plante mûrit : un petit « ding » de clochette, très discret (il en arrive souvent).
  mur: {
    couches: [
      { frequence: 1319, duree: 0.25, forme: "sine", volume: 0.025, attaque: 0.01 },
      { frequence: 1976, duree: 0.15, forme: "sine", volume: 0.01, retard: 0.03 },
    ],
  },
  // La cueillette : un « plop » rond ; la note monte avec la gamme de la récolte rapide.
  recolter: {
    couches: [
      { frequence: 523, fin: 560, duree: 0.14, forme: "triangle", volume: 0.07 },
      { frequence: 1046, duree: 0.07, forme: "sine", volume: 0.02 },
      { bruit: true, frequence: 0.8, duree: 0.06, volume: 0.025, filtre: { type: "bandpass", frequence: 1800, q: 2 } },
    ],
    variation: 0.005,
  },
  // L'étal : deux notes de caisse claire et gaie.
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
  // Acheter une graine ou une amélioration : un accord majeur court.
  acheter: {
    couches: [
      { frequence: 523, duree: 0.28, forme: "triangle", volume: 0.045 },
      { frequence: 659, duree: 0.28, forme: "triangle", volume: 0.045, retard: 0.03 },
      { frequence: 784, duree: 0.3, forme: "triangle", volume: 0.045, retard: 0.06 },
    ],
  },
  // Un jardin s'ouvre : une petite fanfare de 4 notes et un scintillement.
  jardin: {
    couches: [
      { frequence: 523, duree: 0.16, forme: "triangle", volume: 0.06 },
      { frequence: 659, duree: 0.16, forme: "triangle", volume: 0.06, retard: 0.13 },
      { frequence: 784, duree: 0.16, forme: "triangle", volume: 0.06, retard: 0.26 },
      { frequence: 1047, duree: 0.6, forme: "triangle", volume: 0.07, retard: 0.39, attaque: 0.02 },
      { bruit: true, frequence: 1, duree: 0.7, volume: 0.015, retard: 0.39, filtre: { type: "highpass", frequence: 6000 } },
    ],
    variation: 0,
  },
  // Un nouvel hybride : « ? + ? » se retourne, deux notes qui se rejoignent puis un accord.
  hybride: {
    couches: [
      { frequence: 440, fin: 660, duree: 0.25, forme: "sine", volume: 0.05 },
      { frequence: 880, fin: 660, duree: 0.25, forme: "sine", volume: 0.05 },
      { frequence: 660, duree: 0.5, forme: "triangle", volume: 0.06, retard: 0.24 },
      { frequence: 990, duree: 0.5, forme: "triangle", volume: 0.04, retard: 0.24 },
      { frequence: 1320, duree: 0.45, forme: "sine", volume: 0.025, retard: 0.3 },
    ],
    variation: 0,
  },
  // Les mutations, une par couleur.
  mouillee: {
    couches: [
      { frequence: 1400, fin: 500, duree: 0.12, forme: "sine", volume: 0.05 },
      { frequence: 900, fin: 1500, duree: 0.08, forme: "sine", volume: 0.03, retard: 0.1 },
    ],
  },
  electrique: {
    couches: [
      { bruit: true, frequence: 1.5, duree: 0.25, volume: 0.04, filtre: { type: "highpass", frequence: 3000 } },
      { frequence: 1800, fin: 600, duree: 0.18, forme: "square", volume: 0.015, filtre: { type: "lowpass", frequence: 2500 } },
    ],
  },
  doree: {
    couches: [
      { frequence: 1568, duree: 0.5, forme: "sine", volume: 0.04, attaque: 0.01 },
      { frequence: 1976, duree: 0.45, forme: "sine", volume: 0.03, retard: 0.06 },
      { frequence: 2349, duree: 0.4, forme: "sine", volume: 0.025, retard: 0.12 },
      { bruit: true, frequence: 1, duree: 0.5, volume: 0.012, filtre: { type: "highpass", frequence: 7000 } },
    ],
  },
  arcenciel: {
    couches: [0, 2, 4, 7, 9, 12, 16].map((demi, i) => ({
      frequence: 784 * Math.pow(2, demi / 12),
      duree: 0.22,
      forme: "triangle" as OscillatorType,
      volume: 0.035,
      retard: i * 0.045,
    })),
    variation: 0,
  },
  geante: {
    couches: [
      { frequence: 110, fin: 220, duree: 0.3, forme: "sine", volume: 0.1 },
      { frequence: 220, fin: 330, duree: 0.25, forme: "triangle", volume: 0.03, retard: 0.05 },
    ],
  },
  // L'éclair : un craquement clair puis un grondement lointain, jamais fort.
  eclair: {
    couches: [
      { bruit: true, frequence: 1.2, duree: 0.18, volume: 0.06, filtre: { type: "highpass", frequence: 2000, fin: 800 } },
      { bruit: true, frequence: 0.25, duree: 1.4, volume: 0.07, attaque: 0.08, retard: 0.1, filtre: { type: "lowpass", frequence: 400, fin: 90 } },
    ],
  },
  // La pluie arrive : un souffle de gouttes qui monte et retombe, avec trois gouttes.
  pluie: {
    couches: [
      { bruit: true, frequence: 1, duree: 2.2, volume: 0.035, attaque: 0.9, filtre: { type: "bandpass", frequence: 2500, q: 0.6 } },
      { frequence: 1500, fin: 700, duree: 0.07, forme: "sine", volume: 0.025, retard: 0.3 },
      { frequence: 1250, fin: 600, duree: 0.07, forme: "sine", volume: 0.025, retard: 0.75 },
      { frequence: 1700, fin: 800, duree: 0.07, forme: "sine", volume: 0.025, retard: 1.2 },
    ],
  },
  // Zou vole : un bourdonnement léger (deux scies très filtrées, un peu désaccordées).
  vol: {
    couches: [
      { frequence: 205, fin: 215, duree: 0.6, forme: "sawtooth", volume: 0.018, attaque: 0.08, filtre: { type: "lowpass", frequence: 700 } },
      { frequence: 210, fin: 200, duree: 0.6, forme: "sawtooth", volume: 0.014, attaque: 0.1, filtre: { type: "lowpass", frequence: 600 } },
    ],
  },
  clic: { couches: [{ frequence: 900, fin: 1100, duree: 0.04, forme: "sine", volume: 0.04 }] },
  erreur: { couches: [{ frequence: 300, fin: 220, duree: 0.16, forme: "triangle", volume: 0.05 }] },
  coffre: {
    couches: [
      { frequence: 392, duree: 0.2, forme: "triangle", volume: 0.05 },
      { frequence: 523, duree: 0.2, forme: "triangle", volume: 0.05, retard: 0.1 },
      { frequence: 784, duree: 0.45, forme: "triangle", volume: 0.06, retard: 0.2 },
    ],
  },
};

export type Mutation = "mouillee" | "electrique" | "doree" | "arcenciel" | "geante";

export interface Sons {
  planter(): void;
  mur(): void;
  recolter(): void; // la récolte rapide monte la gamme ; une pause la fait redescendre
  vendre(): void; // remet la pluie de pièces au début
  piece(): void; // un « ting » par pièce qui vole
  acheter(): void;
  jardinOuvert(): void;
  hybride(): void;
  mutation(type: Mutation | string): void;
  eclair(): void;
  pluie(): void;
  vol(): void; // à appeler quand Zou vole (souvent : il se limite tout seul)
  coffre(): void;
  clic(): void;
  erreur(): void;
}

// maintenantMs() : l'heure du jeu en millisecondes (scene.time.now).
export function creerSons(jeu: Phaser.Game, maintenantMs: () => number): Sons {
  let recolte = 0;
  let derniereRecolte = -Infinity;
  let pieces = 0;
  let dernierePiece = -Infinity;
  let dernierVol = -Infinity;
  const joue = (nom: string, demiTons = 0): void => {
    const r = R[nom];
    if (r) jouer(jeu, r, { demiTons });
  };
  return {
    planter: () => joue("planter"),
    mur: () => joue("mur"),
    recolter: () => {
      const t = maintenantMs();
      recolte = t - derniereRecolte > PAUSE_RECOLTE_MS ? 0 : Math.min(recolte + 1, GAMME_RECOLTE.length - 1);
      derniereRecolte = t;
      joue("recolter", GAMME_RECOLTE[recolte]);
    },
    vendre: () => {
      pieces = 0;
      joue("vendre");
    },
    piece: () => {
      const t = maintenantMs();
      if (t - dernierePiece > PAUSE_PIECES_MS) pieces = 0;
      dernierePiece = t;
      if (pieces < ARPEGE_PIECES.length) joue("piece", ARPEGE_PIECES[pieces]);
      pieces += 1;
    },
    acheter: () => joue("acheter"),
    jardinOuvert: () => joue("jardin"),
    hybride: () => joue("hybride"),
    mutation: (type) => joue(type),
    eclair: () => joue("eclair"),
    pluie: () => joue("pluie"),
    vol: () => {
      const t = maintenantMs();
      if (t - dernierVol < PAUSE_VOL_MS) return;
      dernierVol = t;
      joue("vol");
    },
    coffre: () => joue("coffre"),
    clic: () => joue("clic"),
    erreur: () => joue("erreur"),
  };
}
