// Les bruitages de Tatou : une fonction par moment du jeu. Des sons enregistrés et libres (SFX Kit by Wyzowl, CC0),
// en fichiers : section « bruitages » de apparence.json ; les hauteurs (combo, rareté, arpège des pièces) restent
// dans la section « sons ». Le lecteur commun est commun/web/son-fichier.ts.
// quand(nom) reçoit les rappels quandSon des effets (effets.ts) : le son part au moment où l'effet se voit.
import type Phaser from "phaser";
import { jouerBruitage } from "../../../commun/web/son-fichier.ts";
import type { Bruitage } from "../../../commun/web/son-fichier.ts";
import apparence from "./apparence.json" with { type: "json" };

const S = apparence.sons;
const F = apparence.bruitages as unknown as Record<string, Bruitage>;

export interface Sons {
  coup(couche: number): void;
  casse(couche: number): void;
  minerai(id: string): void;
  pepite(): void;
  combo(n: number): void;
  vente(): void;
  piece(): void;
  achat(): void;
  dalle(): void;
  effondrement(): void;
  dynamite(): void;
  coffre(): void;
  defi(): void;
  record(): void;
  clic(): void;
  erreur(): void;
  corde(): void;
  quand(nom: string, couche: number): void; // le rappel quandSon des effets
}

export function creerSons(jeu: Phaser.Game, maintenantMs: () => number): Sons {
  let combo = 0; // le combo en cours : la casse suivante monte d'autant de demi-tons
  let pieces = 0; // la place dans l'arpège de la pluie de pièces
  let dernierePiece = 0;
  const joue = (nom: string, demiTons = 0, indice = 0): void => jouerBruitage(jeu, F[nom], { demiTons, indice });
  const sons: Sons = {
    coup: (couche) => joue("coup", 0, couche),
    casse: (couche) => {
      joue("casse", Math.min(combo, S.combo.max), couche);
      combo = 0;
    },
    minerai: (id) => joue("minerai", S.minerai.demiTons[(S.minerai.rarete as Record<string, number>)[id] ?? 0]),
    pepite: () => joue("pepite"),
    combo: (n) => {
      combo = Math.max(0, n - 1); // ×2 : un demi-ton, ×3 : deux… jusqu'à + 12, puis la casse seule revient en bas
      joue("combo", Math.min(combo, S.combo.max));
    },
    vente: () => {
      pieces = 0;
      joue("vente");
    },
    piece: () => {
      const t = maintenantMs();
      if (t - dernierePiece > S.piece.pauseMs) pieces = 0;
      dernierePiece = t;
      const arpege = S.piece.arpege;
      if (pieces < arpege.length) joue("piece", arpege[pieces]);
      pieces += 1;
    },
    achat: () => joue("achat"),
    dalle: () => joue("dalle"),
    effondrement: () => joue("effondrement"),
    dynamite: () => joue("dynamite"),
    coffre: () => joue("coffre"),
    defi: () => joue("defi"),
    record: () => joue("record"),
    clic: () => joue("clic"),
    erreur: () => joue("erreur"),
    corde: () => joue("corde"),
    quand: (nom, couche) => {
      const [moment, valeur = ""] = nom.split(":");
      if (moment === "coup") sons.coup(couche);
      else if (moment === "casse") sons.casse(couche);
      else if (moment === "minerai") sons.minerai(valeur);
      else if (moment === "pepite") sons.pepite();
      else if (moment === "combo") sons.combo(Number(valeur));
      else if (moment === "piece") sons.piece();
      else if (moment === "achat") sons.achat();
      else if (moment === "dynamite") sons.dynamite();
      else if (moment === "dalle") sons.effondrement();
    },
  };
  return sons;
}
