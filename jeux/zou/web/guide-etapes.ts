// Les étapes du tutoriel guidé de Zou (commun/web/guide.ts), dans l'ordre où le joueur découvre le jeu.
// Ce fichier ne sait rien de Phaser : la scène lui prête ce qu'il faut (VuesGuide) pour viser les bons objets.
// Les gestes sont signalés par la scène (guide.signal) sous les noms écrits ici.
import type { EtapeGuide, Rect } from "../../../commun/web/guide.ts";

export type NomBouton = "vendre" | "boutique" | "ameliorations" | "jardins" | "album" | "defis" | "coffre" | "reglages";

// Ce que la scène prête au guide.
export interface VuesGuide {
  texte(id: string): string; // la phrase de l'étape, déjà traduite
  rejoue(): boolean; // le tutoriel est rejoué : une étape à « quand » ne doit pas bloquer
  fenetre(): string | undefined; // la fenêtre ouverte
  parcelle(etat: "vide" | "pousse" | "mure"): Rect | undefined; // la première parcelle dans cet état (sinon la première)
  graine(): Rect | undefined; // la première graine de la barre du bas
  joystick(): Rect;
  compteur(id: "pieces" | "panier" | "jour"): Rect;
  bouton(nom: NomBouton): Rect | undefined;
  achat(): Rect | undefined; // le premier bouton « Acheter » possible de la boutique
  bandeauMeteo(): Rect | undefined; // le bandeau de météo, seulement quand il est à l'écran
  aMure(): boolean; // une plante est mûre
  panierPlein(): boolean; // au moins une récolte dans le panier
  assezPourGraine(): boolean; // de quoi acheter la graine la moins chère
  pubs(): boolean; // le portail propose des pubs
}

// L'étape qui se joue dans une fenêtre (la boîte reste alors visible) : la fenêtre attendue.
export const ETAPES_EN_FENETRE: Record<string, string> = { acheter: "boutique" };

// Les 22 étapes. Une étape d'action se termine au geste signalé ; les autres (parole) ont « Suite ».
export function etapesZou(v: VuesGuide): EtapeGuide[] {
  const parole = (id: string, plus: Partial<EtapeGuide> = {}): EtapeGuide => ({ id, texte: v.texte(id), ...plus });
  const action = (id: string, evenement: string, plus: Partial<EtapeGuide> = {}): EtapeGuide => ({ id, texte: v.texte(id), evenement, ...plus });
  const ou = (condition: () => boolean) => (): boolean => v.rejoue() || condition();
  const bouton = (nom: NomBouton) => (): Rect | undefined => v.bouton(nom);
  return [
    parole("bienvenue"),
    action("graine", "choisir", { cible: () => v.graine() }),
    action("planter", "planter", { cible: () => v.parcelle("vide") }),
    action("voler", "voler", { cible: () => v.joystick() }),
    action("pousse", "mure", { cible: () => v.parcelle("pousse") }),
    action("recolter", "recolter", { quand: ou(v.aMure), cible: () => v.parcelle("mure") }),
    parole("panier", { cible: () => v.compteur("panier") }),
    action("vendre", "vendre", { quand: ou(v.panierPlein), cible: bouton("vendre") }),
    action("boutique", "ouvrir.boutique", { quand: ou(v.assezPourGraine), cible: bouton("boutique") }),
    // Dans la boutique : le bouton Acheter ; la fenêtre refermée, on remontre le bouton Boutique.
    action("acheter", "acheter", { cible: () => (v.fenetre() === "boutique" ? v.achat() : v.bouton("boutique")) }),
    // Libre : il faut choisir une autre graine dans la barre du bas, puis la planter.
    action("planter2", "planter2", { libre: true, cible: () => v.parcelle("vide") }),
    parole("croisement"),
    action("ameliorations", "ouvrir.ameliorations", { cible: bouton("ameliorations") }),
    action("jardins", "ouvrir.jardins", { cible: bouton("jardins") }),
    parole("meteo", { cible: () => v.bandeauMeteo() }),
    parole("graineDuJour", { cible: () => v.compteur("jour") }),
    action("album", "ouvrir.album", { cible: bouton("album") }),
    action("defis", "ouvrir.defis", { cible: bouton("defis") }),
    parole("retour", { cible: bouton("coffre") }),
    parole("pubs", { dejaFait: () => !v.pubs() }),
    parole("reglages", { cible: bouton("reglages") }),
    parole("fin"),
  ];
}
