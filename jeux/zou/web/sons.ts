// Les bruitages de Zou : une fonction par moment du jeu. Des sons enregistrés et libres (SFX Kit by Wyzowl, CC0),
// en fichiers : section « bruitages » de apparence.json (fichier et volume, doux : un jardin, pas une mine).
// Le lecteur commun est commun/web/son-fichier.ts (muet avant le premier toucher et pendant une pub).
import type Phaser from "phaser";
import { jouerBruitage } from "../../../commun/web/son-fichier.ts";
import type { Bruitage } from "../../../commun/web/son-fichier.ts";
import apparence from "./apparence.json" with { type: "json" };

// La gamme de la récolte rapide (pentatonique majeure, en demi-tons) et le temps qui la garde en cours.
const GAMME_RECOLTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const PAUSE_RECOLTE_MS = 1200;
// La pluie de pièces de la vente : un arpège qui monte, au plus 12 « ting ».
const ARPEGE_PIECES = [0, 4, 7, 12, 4, 7, 12, 16, 7, 12, 16, 19];
const PAUSE_PIECES_MS = 1500;
// Le bourdonnement de Zou ne repart pas plus souvent que ça (il dure un peu moins).
const PAUSE_VOL_MS = 550;

const R = apparence.bruitages as unknown as Record<string, Bruitage>;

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
  const joue = (nom: string, demiTons = 0): void => jouerBruitage(jeu, R[nom], { demiTons });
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
