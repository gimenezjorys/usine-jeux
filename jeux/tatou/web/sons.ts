// Les bruitages de Tatou : une fonction par moment du jeu. Les recettes sont dans apparence.json, section sons ;
// la boîte à sons (couches, bruit, filtre, 8 voix, compresseur) est commun/web/son.ts.
// quand(nom) reçoit les rappels quandSon des effets (effets.ts) : le son part au moment où l'effet se voit.
import type Phaser from "phaser";
import { jouer } from "../../../commun/web/son.ts";
import type { Recette } from "../../../commun/web/son.ts";
import apparence from "./apparence.json" with { type: "json" };

const S = apparence.sons;
const recette = (r: unknown): Recette => r as Recette;
const parCouche = (liste: unknown[], couche: number): Recette => recette(liste[Math.max(0, Math.min(couche, liste.length - 1))]);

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
  const joue = (r: unknown, demiTons = 0): void => jouer(jeu, recette(r), { demiTons });
  const sons: Sons = {
    coup: (couche) => jouer(jeu, parCouche(S.coup, couche)),
    casse: (couche) => {
      jouer(jeu, parCouche(S.casse, couche), { demiTons: Math.min(combo, S.combo.max) });
      combo = 0;
    },
    minerai: (id) => joue(S.minerai.recette, S.minerai.demiTons[(S.minerai.rarete as Record<string, number>)[id] ?? 0]),
    pepite: () => joue(S.pepite),
    combo: (n) => {
      combo = Math.max(0, n - 1); // ×2 : un demi-ton, ×3 : deux… jusqu'à + 12, puis la casse seule revient en bas
      joue(S.combo.recette, Math.min(combo, S.combo.max));
    },
    vente: () => {
      pieces = 0;
      joue(S.vente);
    },
    piece: () => {
      const t = maintenantMs();
      if (t - dernierePiece > S.piece.pauseMs) pieces = 0;
      dernierePiece = t;
      const arpege = S.piece.arpege;
      if (pieces < arpege.length) joue(S.piece.recette, arpege[pieces]);
      pieces += 1;
    },
    achat: () => joue(S.achat),
    dalle: () => joue(S.dalle),
    effondrement: () => joue(S.effondrement),
    dynamite: () => joue(S.dynamite),
    coffre: () => joue(S.coffre),
    defi: () => joue(S.defi),
    record: () => joue(S.record),
    clic: () => joue(S.clic),
    erreur: () => joue(S.erreur),
    corde: () => joue(S.corde),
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
