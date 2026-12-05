// Le tutoriel de Tatou : le guide commun (commun/web/guide.ts) avec ses 21 étapes, dans l'ordre où le joueur découvre le jeu.
// Chaque étape a sa phrase (textes « guide.etapes.<id> »), le geste qui la termine (guide.signal, appelé par la scène),
// ce qu'il faut toucher (halo et flèche) et, si besoin, le moment où elle peut se montrer (assez de pièces, sac non vide…).
// Rien n'est bloquant : le guide ne coupe aucun toucher, et « Passer » le ferme.
import type Phaser from "phaser";
import type { Contexte } from "../../../commun/web/lancer.ts";
import { creerGuide, rectDe } from "../../../commun/web/guide.ts";
import type { EtapeGuide, Guide, Rect } from "../../../commun/web/guide.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { coffreDisponible, coutTatou, couchesOuvertes, devantDalle, niveauDe, pieces, remplissageSac } from "../coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";
import type { Boutique } from "./boutique.ts";
import { ZONE_PIECES, ZONE_SAC, aujourdhui } from "./ecran.ts";
import type { Ecran, NomBouton } from "./ecran.ts";
import type { Fenetre, Revenir } from "./revenir.ts";

const CLE_GUIDE = "usine.tatou.guide";
const CLE_ANCIEN = "usine.tatou.tutoriel"; // l'ancien tutoriel à 3 bulles : 3 ou plus = déjà fini
const ANCIEN_FINI = 3;
// Là où le pouce gauche pose le joystick (il apparaît sous le doigt, en bas à gauche).
const ZONE_JOYSTICK: Rect = { x: 50, y: reglages.hauteur - 280, largeur: 250, hauteur: 250 };

export interface LiensTutoriel {
  eq: EquilibrageTatou;
  partie: () => Partie;
  ecran: Ecran;
  boutique: () => Boutique;
  revenir: () => Revenir;
}

// Le rectangle d'un objet fixe de l'écran, seulement s'il est affiché (sinon la flèche ne pointerait sur rien).
function siVisible(objet: { visible: boolean; getBounds(): Phaser.Geom.Rectangle }): Rect | undefined {
  return objet.visible ? rectDe(objet) : undefined;
}

export function creerTutoriel(scene: Phaser.Scene, ctx: Contexte, l: LiensTutoriel): Guide {
  const { t } = ctx.textes;
  const { eq } = l;
  let rejoue = false; // « Revoir » : toutes les étapes se montrent, même si leur moment n'est pas venu
  const p = (): Partie => l.partie();
  const surface = (): boolean => p().lieu === "surface";
  const auFond = (): boolean => p().lieu === "fond" && p().y >= 0;
  const assez = (id: string): boolean => pieces(p(), eq) >= (coutTatou(p(), eq, id) ?? Infinity);
  const niveau = (id: string): number => niveauDe(p(), eq, id);
  const bouton = (nom: NomBouton): Rect | undefined => siVisible(l.ecran.bouton(nom));
  const pastille = (nom: Fenetre): Rect | undefined => siVisible(l.revenir().pastille(nom));
  const enBoutique = (): boolean => l.boutique().ouverte();
  const carte = (id: string): Rect | undefined => {
    const c = l.boutique().carte(id);
    return enBoutique() && c !== undefined ? rectDe(c) : undefined;
  };
  const moment = (condition: () => boolean) => (): boolean => rejoue || condition();
  const texte = (id: string, valeurs?: Record<string, number>): string => t(`guide.etapes.${id}`, valeurs);

  const etapes: EtapeGuide[] = [
    { id: "bienvenue", texte: texte("bienvenue") },
    { id: "creuser", texte: texte("creuser"), evenement: "creuser", cible: () => ZONE_JOYSTICK },
    { id: "cote", texte: texte("cote"), evenement: "creuserCote", cible: () => ZONE_JOYSTICK },
    { id: "sac", texte: texte("sac"), quand: moment(() => remplissageSac(p(), eq) > 0), cible: () => ZONE_SAC },
    { id: "remonter", texte: texte("remonter"), evenement: "remonte", quand: moment(auFond), cible: () => bouton("remonter") },
    { id: "vendre", texte: texte("vendre"), evenement: "vente", quand: moment(surface), cible: () => bouton("vendre") },
    { id: "pieces", texte: texte("pieces", { n: coutTatou(p(), eq, "griffes") ?? 0 }), quand: moment(surface), cible: () => ZONE_PIECES },
    { id: "album", texte: texte("album"), evenement: "album", quand: moment(() => surface() && pastille("album") !== undefined), cible: () => pastille("album") },
    {
      id: "boutique", texte: texte("boutique"), evenement: "boutique", dejaFait: () => niveau("griffes") > 1,
      quand: moment(() => surface() && assez("griffes")), cible: () => bouton("boutique"),
    },
    {
      id: "griffes", texte: texte("griffes"), evenement: "achat.griffes", dejaFait: () => niveau("griffes") > 1,
      quand: moment(() => enBoutique() || surface()), cible: () => (enBoutique() ? carte("griffes") : bouton("boutique")),
    },
    { id: "autres", texte: texte("autres"), evenement: "boutiqueFermee", quand: moment(enBoutique), cible: () => rectDe(l.boutique().fermerBouton()), boite: "haut" },
    { id: "defis", texte: texte("defis"), evenement: "defis", quand: moment(() => surface() && pastille("defis") !== undefined), cible: () => pastille("defis") },
    {
      // Coffre déjà pris aujourd'hui en arrivant ici : l'étape se saute (sinon tout attendrait demain).
      id: "coffre", texte: texte("coffre"), evenement: "coffre", dejaFait: () => !coffreDisponible(p(), aujourdhui()),
      quand: moment(() => surface() && coffreDisponible(p(), aujourdhui())),
      cible: () => bouton("coffre"),
    },
    {
      id: "dynamite", texte: texte("dynamite"), evenement: "dynamite", dejaFait: () => couchesOuvertes(p(), eq) > 1,
      quand: moment(() => auFond() && p().charges > 0), cible: () => bouton("dynamite"),
    },
    {
      id: "dalle", texte: texte("dalle"), evenement: "dalle", dejaFait: () => couchesOuvertes(p(), eq) > 1,
      quand: moment(() => auFond() && devantDalle(p(), eq)), cible: () => bouton("dalle"),
    },
    {
      // Une étape de parole (« Suite ») : le robot coûte cher, le guide ne l'attend pas pour la suite.
      id: "robot", texte: texte("robot"), dejaFait: () => niveau("robot") > 0,
      quand: moment(() => surface() || enBoutique()), cible: () => (enBoutique() ? carte("robot") : bouton("boutique")),
    },
    { id: "coffresEnterres", texte: texte("coffresEnterres") },
    { id: "record", texte: texte("record") },
    { id: "pubs", texte: texte("pubs"), dejaFait: () => !ctx.portail.pubsDisponibles() },
    { id: "revoir", texte: texte("revoir"), cible: () => bouton("tutoriel") },
    { id: "fin", texte: texte("fin") },
  ];

  const guide = creerGuide(scene, ctx.portail, {
    cle: CLE_GUIDE,
    etapes,
    textes: { suite: t("guide.suite"), passer: t("guide.passer"), confirmer: t("guide.confirmer"), compteur: t("guide.compteur") },
    dejaFini: Number(ctx.portail.lire(CLE_ANCIEN) ?? 0) >= ANCIEN_FINI, // une partie d'avant le guide : il ne s'impose pas
    surFin: () => { rejoue = false; },
  });
  return { ...guide, rejouer: () => { rejoue = true; guide.rejouer(); } };
}
