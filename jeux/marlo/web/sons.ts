// Les bruitages de Marlo : une fonction par moment de la pêche. Des sons enregistrés et libres (SFX Kit by Wyzowl,
// CC0), en fichiers : section « bruitages » de apparence.json (fichier et volume ; de l'eau, du bois, des clochettes,
// sauf le « ! » qui doit faire sursauter). Le lecteur commun est commun/web/son-fichier.ts (muet avant le premier
// toucher et pendant une pub). Playgama refuse le son fabriqué par le code (exigence 3.3.2).
import type Phaser from "phaser";
import { jouerBruitage } from "../../../commun/web/son-fichier.ts";
import type { Bruitage } from "../../../commun/web/son-fichier.ts";
import apparence from "./apparence.json" with { type: "json" };

// Le tirage réussi monte d'une note à chaque touche (pentatonique majeure, en demi-tons).
const GAMME_TIRAGE = [0, 2, 4, 7, 9, 12, 14, 16];
// La pluie de pièces de la vente : un arpège qui monte, au plus 12 « ting ».
const ARPEGE_PIECES = [0, 4, 7, 12, 4, 7, 12, 16, 7, 12, 16, 19];
const PAUSE_PIECES_MS = 1500;
// Les gouttes de pluie se relancent tant qu'il pleut, pas plus souvent que ça.
const PAUSE_PLUIE_MS = 2200;
// Le « ploc » du flotteur suit le lancer.
const RETARD_PLOC_MS = 380;

const R = apparence.bruitages as unknown as Record<string, Bruitage>;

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
  const joue = (nom: string, demiTons = 0): void => jouerBruitage(jeu, R[nom], { demiTons });
  return {
    lancer: () => {
      joue("lancer");
      setTimeout(() => joue("ploc"), RETARD_PLOC_MS);
    },
    touche: () => joue("touche"),
    ferrage: () => joue("ferrage"),
    tirage: (reussies) => joue("tirage", GAMME_TIRAGE[Math.min(Math.max(0, reussies - 1), GAMME_TIRAGE.length - 1)]),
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
      if (pieces < ARPEGE_PIECES.length) joue("piece", ARPEGE_PIECES[pieces]);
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
