// Les bonus de tous les jeux, à l'écran (règles : commun/coeur/bonus.ts ; idées A1 à A3 de docs/idees/ameliorations-dec-2026.md) :
// - le bouton du cadeau : « 🎁 1:20 », puis « 🎁 Ouvre ! » qui saute ; il ouvre une petite fenêtre « Prendre » ou « × 3 ▶ » ;
// - le bouton du boost : « ⚡ × 2 · 5 min ▶ » (pub choisie), seulement au calme et si le portail a des pubs ;
//   pendant le boost : « ⚡ × 2 · 4:12 » ;
// - la barre du prochain objectif : « Roche : 43 / 1 500 », qui passe au vert quand on peut payer.
// Mode d'emploi (exemple : jeux/tatou/web/scene.ts, cherche `bonus`) :
//   const b = creerBonusWeb(scene, { textes, portail, reglage: eq.bonus, pieces: () => …, donner: (n) => …,
//     boutons: { x, y }, objectif: { x, y, lire: () => ({ nom: "Roche", prix: 1500 }) }, calme: () => …, … });
//   chaque image : b.actualiser(secondesDeJeu) ; ajoute b.ouverte() aux panneaux qui couvrent l'écran.
import Phaser from "phaser";
import {
  avancerBonus, boostPossible, cadeauPret, creerBonus, lancerBoost, ouvrirCadeau, recalerBonus, remplissageCadeau, suivreGains, valeurCadeau,
} from "../coeur/index.ts";
import type { ReglageBonus } from "../coeur/index.ts";
import type { Portail } from "../portails/portail.ts";
import { creerBouton } from "./bouton.ts";
import type { Bouton, OptionsBouton } from "./bouton.ts";
import { creerFenetre } from "./fenetre.ts";
import type { Fenetre, OptionsFenetre } from "./fenetre.ts";
import type { Traducteur } from "./textes.ts";
import reglages from "./reglages.json" with { type: "json" };

export interface ObjectifBonus {
  nom: string; // « Roche », « Verger »
  prix: number;
}

export interface OptionsBonus {
  textes: Traducteur; // section `bonus` de textes.<langue>.json
  portail: Portail;
  reglage: ReglageBonus;
  pieces: () => number;
  donner: (n: number) => void; // ajoute des pièces au joueur
  boutons: { x: number; y: number; vertical?: boolean; largeur?: number }; // le centre du premier bouton (coordonnées du jeu) ; le second à droite (ou dessous)
  objectif?: { x: number; y: number; lire: () => ObjectifBonus | undefined }; // le coin haut gauche de la barre
  calme: () => boolean; // un moment calme : le bouton de pub du boost peut s'afficher
  bloque?: () => boolean; // une autre fenêtre ou une pub : on ne touche à rien
  enregistrer?: () => void;
  son?: (genre: "cadeau" | "boost" | "pret") => void;
  quandChange?: (ouverte: boolean) => void;
  fenetre?: Partial<OptionsFenetre>;
  profondeur?: number;
  bouton?: (scene: Phaser.Scene, options: OptionsBouton) => Bouton;
}

export interface BonusWeb {
  actualiser(secondes: number): void; // à chaque image, avec les secondes de jeu écoulées (0 en pause)
  recaler(): void; // les pièces ont changé hors du jeu (chargement, renaissance) : ni gain ni boost
  ouverte(): boolean;
  fermer(): void;
  boostActif(): boolean;
  fenetre: Fenetre;
}

const TAILLE_BOUTON = { l: 190, h: 58, ecart: 14 };
const BARRE = { l: 300, h: 40 };

function minutes(secondes: number): string {
  const s = Math.max(0, Math.ceil(secondes));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function creerBonusWeb(scene: Phaser.Scene, options: OptionsBonus): BonusWeb {
  const { t, nombre } = options.textes;
  const reglage = options.reglage;
  const etat = creerBonus();
  const profondeur = options.profondeur ?? 12;
  const fabrique = options.bouton ?? options.fenetre?.bouton ?? creerBouton;
  const vertical = options.boutons.vertical === true;
  const BOUTON = { ...TAILLE_BOUTON, l: options.boutons.largeur ?? TAILLE_BOUTON.l };
  let pubEnCours = false;
  const libre = (): boolean => !pubEnCours && options.bloque?.() !== true;

  // ---- Le cadeau ----
  const boutonCadeau = fabrique(scene, {
    x: options.boutons.x, y: options.boutons.y, largeur: BOUTON.l, hauteur: BOUTON.h, couleur: 0xff8fb1, texte: "", taille: 24,
    rappel: () => { if (libre() && cadeauPret(etat, reglage)) ouvrirFenetre(); },
  });
  boutonCadeau.conteneur.setDepth(profondeur).setScrollFactor(0, 0, true);
  const jauge = scene.add.graphics().setDepth(profondeur + 1).setScrollFactor(0);

  const fenetre = creerFenetre(scene, {
    titre: t("bonus.titre"), fermer: t("bonus.fermer"), ajuster: true, profondeur: 80, ...options.fenetre, // au-dessus des boutons de tous les jeux
    quandChange: (ouverte) => options.quandChange?.(ouverte),
  });
  fenetre.conteneur.setScrollFactor(0, 0, true);
  const prendre = async (avecPub: boolean): Promise<void> => {
    if (!cadeauPret(etat, reglage) || pubEnCours) return;
    if (avecPub) {
      pubEnCours = true;
      const vue = await options.portail.pubRecompensee().catch(() => false);
      pubEnCours = false;
      if (!vue) return; // pas de récompense sans pub vue : le cadeau reste là
    }
    const n = ouvrirCadeau(etat, reglage, avecPub);
    options.donner(n);
    recalerBonus(etat, options.pieces());
    fenetre.fermer();
    options.son?.("cadeau");
    gain(t("bonus.contenu", { n: nombre(n) }));
    options.enregistrer?.();
  };
  function ouvrirFenetre(): void {
    const n = valeurCadeau(etat, reglage);
    const x = reglage.cadeau.multiplicateurPub;
    const lignes = [{ texte: t("bonus.contenu", { n: nombre(n) }), bouton: t("bonus.prendre"), actif: true, rappel: () => void prendre(false) }];
    if (options.portail.pubsDisponibles()) {
      lignes.push({ texte: t("bonus.contenu", { n: nombre(n * x) }), bouton: t("bonus.multiplier", { x }), actif: true, rappel: () => void prendre(true) });
    }
    fenetre.titre(t("bonus.titre"));
    fenetre.sousTitre(t("bonus.sousTitre"));
    fenetre.lignes(lignes);
    fenetre.ouvrir();
  }

  // Un gain qui s'envole du bouton
  const gain = (texte: string): void => {
    const x = options.boutons.x;
    const y = options.boutons.y + BOUTON.h;
    const mot = scene.add.text(x, y, texte, { fontFamily: reglages.police, fontSize: "40px", color: "#ffe066", fontStyle: "bold" })
      .setOrigin(0.5).setStroke("#3b2a1a", 8).setDepth(profondeur + 20).setScrollFactor(0);
    scene.tweens.add({ targets: mot, y: y + 70, alpha: { from: 1, to: 0 }, scale: { from: 0.6, to: 1.3 }, duration: 1600, ease: "Cubic.easeOut", onComplete: () => mot.destroy() });
  };

  // ---- Le boost ----
  const boutonBoost = fabrique(scene, {
    x: options.boutons.x + (vertical ? 0 : BOUTON.l + BOUTON.ecart), y: options.boutons.y + (vertical ? BOUTON.h + BOUTON.ecart : 0),
    largeur: BOUTON.l, hauteur: BOUTON.h, couleur: 0xffc22e, texte: "", taille: 22,
    rappel: () => void booster(),
  });
  boutonBoost.conteneur.setDepth(profondeur).setScrollFactor(0, 0, true).setVisible(false);
  const booster = async (): Promise<void> => {
    if (!libre() || !boostPossible(etat, reglage) || !options.portail.pubsDisponibles()) return;
    pubEnCours = true;
    const vue = await options.portail.pubRecompensee().catch(() => false);
    pubEnCours = false;
    if (!vue) return;
    lancerBoost(etat, reglage);
    recalerBonus(etat, options.pieces());
    options.son?.("boost");
    scene.tweens.add({ targets: boutonBoost.conteneur, scale: 1.2, duration: 160, yoyo: true });
  };

  // ---- La barre du prochain objectif (pas touchable : elle ne gêne ni le joystick ni les touchers) ----
  const barre = scene.add.graphics();
  const texteBarre = scene.add.text(BARRE.l / 2, BARRE.h / 2, "", { fontFamily: reglages.police, fontSize: "21px", color: "#ffffff", fontStyle: "bold" })
    .setOrigin(0.5).setStroke("#1b1530", 5);
  const objectif = scene.add.container(options.objectif?.x ?? 0, options.objectif?.y ?? 0, [barre, texteBarre])
    .setDepth(profondeur).setScrollFactor(0, 0, true).setVisible(false);
  let dernierObjectif = "";
  let etaitPret = false;
  const dessinerObjectif = (): void => {
    const o = options.objectif?.lire();
    if (o === undefined) {
      objectif.setVisible(false);
      return;
    }
    const p = options.pieces();
    const part = Math.max(0, Math.min(1, p / o.prix));
    const pret = p >= o.prix;
    const texte = pret ? t("bonus.objectifPret", { nom: o.nom }) : t("bonus.objectif", { nom: o.nom, n: nombre(Math.floor(p)), prix: nombre(o.prix) });
    const cle = `${texte}|${Math.round(part * 100)}`;
    objectif.setVisible(true);
    if (cle === dernierObjectif) return;
    dernierObjectif = cle;
    barre.clear().fillStyle(0x1b1530, 0.82).fillRoundedRect(0, 0, BARRE.l, BARRE.h, 14);
    if (part > 0) barre.fillStyle(pret ? 0x37b24d : 0xf59f00, 1).fillRoundedRect(4, 4, Math.max(16, (BARRE.l - 8) * part), BARRE.h - 8, 11);
    barre.lineStyle(3, pret ? 0x8ce99a : 0xffd43b, 1).strokeRoundedRect(0, 0, BARRE.l, BARRE.h, 14);
    texteBarre.setText(texte);
    if (pret && !etaitPret) {
      options.son?.("pret");
      scene.tweens.add({ targets: objectif, scale: 1.12, duration: 160, yoyo: true, repeat: 2 });
    }
    etaitPret = pret;
  };

  // ---- Chaque image ----
  let pretVu = false;
  const actualiser = (secondes: number): void => {
    const enPlus = suivreGains(etat, reglage, options.pieces());
    if (enPlus > 0) options.donner(enPlus);
    avancerBonus(etat, reglage, secondes);

    const pret = cadeauPret(etat, reglage);
    boutonCadeau.etiquette.setText(pret ? t("bonus.cadeauPret") : t("bonus.cadeau", { t: minutes(reglage.cadeau.chargeSecondes - etat.charge) }));
    jauge.clear();
    if (!pret) {
      const c = boutonCadeau.conteneur;
      const l = BOUTON.l - 28;
      jauge.fillStyle(0x3b2a1a, 0.45).fillRoundedRect(c.x - l / 2, c.y + BOUTON.h / 2 - 14, l, 8, 4)
        .fillStyle(0xffffff, 0.95).fillRoundedRect(c.x - l / 2, c.y + BOUTON.h / 2 - 14, Math.max(8, l * remplissageCadeau(etat, reglage)), 8, 4);
    }
    if (pret && !pretVu) {
      options.son?.("pret");
      scene.tweens.add({ targets: boutonCadeau.conteneur, angle: { from: -6, to: 6 }, duration: 120, yoyo: true, repeat: -1, repeatDelay: 900 });
    }
    if (!pret && pretVu) {
      scene.tweens.killTweensOf(boutonCadeau.conteneur);
      boutonCadeau.conteneur.setAngle(0);
    }
    pretVu = pret;

    const actif = etat.boost > 0;
    const offert = boostPossible(etat, reglage) && options.portail.pubsDisponibles() && options.calme() && !pubEnCours;
    boutonBoost.conteneur.setVisible(actif || offert);
    boutonBoost.etiquette.setText(actif
      ? t("bonus.boostActif", { x: reglage.boost.facteur, t: minutes(etat.boost) })
      : t("bonus.boost", { x: reglage.boost.facteur, m: Math.round(reglage.boost.dureeSecondes / 60) }));
    boutonBoost.activer(offert || actif);

    dessinerObjectif();
  };
  actualiser(0);

  return {
    actualiser,
    recaler: () => recalerBonus(etat, options.pieces()),
    ouverte: () => fenetre.ouverte(),
    fermer: () => fenetre.fermer(),
    boostActif: () => etat.boost > 0,
    fenetre,
  };
}
