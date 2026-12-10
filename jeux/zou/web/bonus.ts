// Les bonus de tous les jeux (commun/web/bonus.ts), branchés sur Zou : le cadeau et le boost à droite de la colonne
// des boutons (sous l'étal), la barre « Verger : 160 / 300 » sous le classement.
import Phaser from "phaser";
import { ajouter, prochaineZone } from "../../../commun/coeur/index.ts";
import { creerBonusWeb } from "../../../commun/web/bonus.ts";
import type { BonusWeb } from "../../../commun/web/bonus.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { pieces } from "../coeur/index.ts";
import type { EquilibrageZou, Partie } from "../coeur/index.ts";
import { creerBoutonZou } from "./boutons.ts";
import { couleursFenetre, decorer } from "./fenetres.ts";

export interface LiensBonusZou {
  partie: () => Partie;
  bloque: () => boolean;
  sonCadeau: () => void;
  sonBoost: () => void;
  enregistrer: () => void;
  quandChange: (ouverte: boolean) => void;
}

export function creerBonusZou(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageZou, liens: LiensBonusZou): BonusWeb {
  const { t } = ctx.textes;
  const bonus = creerBonusWeb(scene, {
    textes: ctx.textes, portail: ctx.portail, reglage: eq.bonus,
    fenetre: { bouton: creerBoutonZou, couleurs: couleursFenetre() },
    pieces: () => pieces(liens.partie(), eq),
    donner: (n) => ajouter(liens.partie().etat.stock, eq.monnaie, n),
    boutons: { x: reglages.largeur - 140, y: 380, vertical: true },
    objectif: {
      x: 14, y: 172, // sous le bandeau du classement
      lire: () => {
        const zone = prochaineZone(liens.partie().etat, eq);
        return zone === undefined ? undefined : { nom: t(`jardins.${zone.id}.nom`), prix: zone.cout };
      },
    },
    calme: () => !liens.bloque(),
    bloque: liens.bloque,
    enregistrer: liens.enregistrer,
    son: (genre) => (genre === "cadeau" ? liens.sonCadeau() : liens.sonBoost()),
    quandChange: liens.quandChange,
  });
  decorer(scene, bonus.fenetre, false);
  return bonus;
}
