// Les bonus de tous les jeux (commun/web/bonus.ts), branchés sur Marlo : sous le classement, la barre
// « Rivière : 29 / 150 » ; le cadeau et le boost côte à côte en bas, entre les appâts et l'eau suivante (le haut de
// l'écran sert à la barre du combat et aux annonces).
import Phaser from "phaser";
import { creerBonusWeb } from "../../../commun/web/bonus.ts";
import type { BonusWeb } from "../../../commun/web/bonus.ts";
import type { CouleursFenetre } from "../../../commun/web/fenetre.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import { prixEau, prochaineEau } from "../coeur/index.ts";
import type { EquilibrageMarlo, Partie } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };

export interface LiensBonusMarlo {
  partie: () => Partie;
  calme: () => boolean;
  bloque: () => boolean;
  son: (genre: string) => void;
  enregistrer: () => void;
  quandChange: () => void;
}

export function creerBonusMarlo(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageMarlo, liens: LiensBonusMarlo, couleurs: Partial<CouleursFenetre>): BonusWeb {
  const { t } = ctx.textes;
  const B = apparence.bonus;
  return creerBonusWeb(scene, {
    textes: ctx.textes, portail: ctx.portail, reglage: eq.bonus, fenetre: { profondeur: 80, couleurs },
    pieces: () => liens.partie().pieces,
    donner: (n) => { liens.partie().pieces += n; },
    boutons: { x: B.x, y: B.y, largeur: B.largeur }, // en bas, entre les appâts et l'eau suivante (le haut sert au combat)
    objectif: {
      x: apparence.classement.x, y: apparence.classement.y + 72, // sous le bandeau du classement
      lire: () => {
        const id = prochaineEau(liens.partie(), eq);
        const prix = id === undefined ? undefined : prixEau(eq, id);
        return id === undefined || prix === undefined ? undefined : { nom: t(`eaux.${id}`), prix };
      },
    },
    calme: liens.calme,
    bloque: liens.bloque,
    enregistrer: liens.enregistrer,
    son: (genre) => liens.son(genre),
    quandChange: () => liens.quandChange(),
  });
}
