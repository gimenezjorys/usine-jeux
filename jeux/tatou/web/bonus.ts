// Les bonus de tous les jeux (commun/web/bonus.ts), branchés sur Tatou : le cadeau et le boost dans la colonne de droite
// (au-dessus des boutons d'action, hors de la zone du joystick), la barre « Roche : 43 / 1 500 » sous le classement.
import Phaser from "phaser";
import { ajouter, prochaineZone } from "../../../commun/coeur/index.ts";
import { creerBonusWeb } from "../../../commun/web/bonus.ts";
import type { BonusWeb } from "../../../commun/web/bonus.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { pieces } from "../coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";
import { styleFenetre } from "./bois.ts";

export interface LiensBonusTatou {
  partie: () => Partie;
  bloque: () => boolean;
  son: (nom: string) => void;
  enregistrer: () => void;
  quandChange: (ouverte: boolean) => void;
}

// Un moment calme : chez le marchand, ou à pied en haut du puits (jamais en creusant). Ni le boost ni la riposte
// (des pubs) ne s'offrent en plein jeu : règle CrazyGames.
export function calmeTatou(p: Partie): boolean {
  return p.lieu === "surface" || (p.lieu === "fond" && p.y < 0);
}

export function creerBonusTatou(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageTatou, liens: LiensBonusTatou): BonusWeb {
  const { t } = ctx.textes;
  return creerBonusWeb(scene, {
    textes: ctx.textes, portail: ctx.portail, reglage: eq.bonus, fenetre: styleFenetre(),
    pieces: () => pieces(liens.partie(), eq),
    donner: (n) => ajouter(liens.partie().etat.stock, eq.monnaie, n),
    boutons: { x: reglages.largeur - 130, y: 150, vertical: true },
    objectif: {
      x: 14, y: 280, // sous le bandeau du classement
      lire: () => {
        const zone = prochaineZone(liens.partie().etat, eq);
        return zone === undefined ? undefined : { nom: t(`couches.${zone.id}`), prix: zone.cout };
      },
    },
    calme: () => calmeTatou(liens.partie()),
    bloque: liens.bloque,
    enregistrer: liens.enregistrer,
    son: (genre) => liens.son(genre === "cadeau" ? "vente" : genre === "boost" ? "record" : "defi"),
    quandChange: liens.quandChange,
  });
}
