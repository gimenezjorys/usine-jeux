// Le classement des rivaux IA, le même pour tous les jeux (règle de l'usine : CLAUDE.md, « Classement »).
// Trois choses à l'écran : un bandeau toujours visible (ta place, ta ligue, l'écart avec le rival devant, le temps
// qui reste), des alertes en haut (« Kiwi t'a dépassé ! », avec le bouton « Riposte ×2 »), et la fenêtre de la ligue
// (les 10 concurrents, la zone qui monte et celle qui descend). Les règles : commun/coeur/classement.ts.
// Mode d'emploi (marche à suivre complète : docs/classement.md) :
//   const c = creerClassementWeb(scene, { textes, portail, reglage: eq.classement, etat: () => p.classement,
//     x: 14, y: 84, enregistrer: () => sauvegarder(), son: (genre) => …, fenetre: styleFenetre() });
//   chaque image : c.annoncer(avancerClassementDuJeu(p, eq, secondes, true)); c.actualiser();
import Phaser from "phaser";
import { ecartDevant, lancerRiposte, rivalDevant, riposteGratuitePossible, tableauClassement, tempsRestant, tailleLigue } from "../coeur/index.ts";
import type { AnnonceClassement, EtatClassement, GenreAnnonce, ReglageClassement } from "../coeur/index.ts";
import type { Portail } from "../portails/portail.ts";
import { creerBouton } from "./bouton.ts";
import type { Bouton } from "./bouton.ts";
import { creerFenetre } from "./fenetre.ts";
import type { Fenetre, OptionsFenetre } from "./fenetre.ts";
import type { Traducteur } from "./textes.ts";
import reglages from "./reglages.json" with { type: "json" };

export interface OptionsClassement {
  textes: Traducteur; // section `classement` de textes.<langue>.json (mêmes clés partout)
  portail: Portail; // la pub de la riposte
  reglage: ReglageClassement;
  etat: () => EtatClassement;
  x: number; // le coin haut gauche du bandeau (coordonnées du jeu, 1280 x 720)
  y: number;
  enregistrer: () => void;
  son?: (genre: GenreAnnonce | "riposte") => void;
  calme?: () => boolean; // faux en plein jeu : l'alerte s'affiche sans bouton de pub (règle CrazyGames). Vrai par défaut
  quandChange?: (ouverte: boolean) => void;
  fenetre?: Partial<OptionsFenetre>;
  profondeur?: number; // celle du bandeau (les alertes sont au-dessus)
}

export interface ClassementWeb {
  annoncer(annonces: AnnonceClassement[]): void;
  actualiser(): void; // à chaque image : bandeau, minuterie, fenêtre ouverte
  ouvrir(): void;
  fermer(): void;
  ouverte(): boolean;
  fenetre: Fenetre;
  bandeau: Phaser.GameObjects.Container;
}

const L = reglages.largeur;
const BANDEAU = { l: 300, h: 62 };
const LIGNE = 46;
const COULEURS = [0xff6b6b, 0xffa94d, 0xffd43b, 0x69db7c, 0x38d9a9, 0x4dabf7, 0x748ffc, 0xda77f2, 0xf783ac, 0xa9e34b];
const TEINTE: Record<GenreAnnonce, number> = {
  monte: 0x2f9e44, premier: 0xf08c00, depasse: 0xe03131, sprint: 0xe8590c, proche: 0x1c7ed6, finProche: 0xae3ec9, fin: 0xf08c00, absence: 0xe03131,
};
const AVEC_RIPOSTE: GenreAnnonce[] = ["depasse", "sprint", "absence", "finProche"];
const VERT = 0x37b24d;
const ROUGE = 0xe03131;

function style(taille: number, couleur: string, gras = true): Phaser.Types.GameObjects.Text.TextStyle {
  return { fontFamily: reglages.police, fontSize: `${taille}px`, color: couleur, fontStyle: gras ? "bold" : "normal" };
}

// « 12:05 »
function minutes(secondes: number): string {
  const s = Math.max(0, Math.ceil(secondes));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function creerClassementWeb(scene: Phaser.Scene, options: OptionsClassement): ClassementWeb {
  const { t, nombre } = options.textes;
  const reglage = options.reglage;
  const place = (n: number): string => t(`classement.places.${n - 1}`);
  const ligue = (n: number): string => t(`classement.ligues.${n}`);
  const nom = (n: number): string => (n < 0 ? t("classement.toi") : t(`classement.noms.${n}`));
  const profondeur = options.profondeur ?? 12;
  const encre = options.fenetre?.couleurs?.texte ?? "#3b2a1a"; // le texte des lignes, à la couleur de la fenêtre du jeu
  const douce = options.fenetre?.couleurs?.doux ?? "#7a6450";
  const fabrique = options.fenetre?.bouton ?? creerBouton;

  // ---- Le bandeau : toujours là, il s'ouvre d'un toucher ----
  const fond = scene.add.graphics();
  const dessinerFond = (teinte: number): void => {
    fond.clear().fillStyle(0x1b1530, 0.82).fillRoundedRect(0, 0, BANDEAU.l, BANDEAU.h, 18)
      .lineStyle(3, teinte, 1).strokeRoundedRect(0, 0, BANDEAU.l, BANDEAU.h, 18);
  };
  dessinerFond(0xffd43b);
  const coupe = scene.add.text(30, BANDEAU.h / 2, "🏆", style(30, "#ffd43b")).setOrigin(0.5);
  const haut = scene.add.text(56, 17, "", style(22, "#ffffff")).setOrigin(0, 0.5);
  const bas = scene.add.text(56, 44, "", style(18, "#cfc6ff", false)).setOrigin(0, 0.5);
  const minuterie = scene.add.text(BANDEAU.l - 12, 17, "", style(17, "#cfc6ff", false)).setOrigin(1, 0.5);
  const zone = scene.add.rectangle(BANDEAU.l / 2, BANDEAU.h / 2, BANDEAU.l, BANDEAU.h, 0x000000, 0.001).setInteractive({ useHandCursor: true });
  zone.on("pointerup", () => ouvrir());
  const bandeau = scene.add.container(options.x, options.y, [fond, coupe, haut, bas, minuterie, zone])
    .setDepth(profondeur).setScrollFactor(0, 0, true);

  const pulser = (): void => {
    scene.tweens.add({ targets: bandeau, scale: 1.12, duration: 140, yoyo: true, ease: "Quad.easeOut" });
  };

  // ---- La riposte : une pub (ou une fois par saison sans pub), puis les gains comptent double ----
  let pubEnCours = false;
  const peutRiposter = (): boolean => {
    const etat = options.etat();
    if (etat.riposte > 0 || pubEnCours) return false;
    return options.portail.pubsDisponibles() || riposteGratuitePossible(etat, reglage);
  };
  const riposter = async (): Promise<void> => {
    if (!peutRiposter()) return;
    const etat = options.etat();
    let gratuite = !options.portail.pubsDisponibles();
    if (!gratuite) {
      pubEnCours = true;
      const vue = await options.portail.pubRecompensee().catch(() => false);
      pubEnCours = false;
      if (!vue) {
        if (!riposteGratuitePossible(etat, reglage)) return;
        gratuite = true; // la pub manque : la riposte offerte de la saison
      }
    }
    lancerRiposte(options.etat(), reglage, gratuite);
    options.son?.("riposte");
    options.enregistrer();
    cacherAlerte();
    pulser();
    rafraichirFenetre();
  };

  // ---- Les alertes : une à la fois en haut, la plus récente gagne ----
  const alerteFond = scene.add.graphics();
  const alerteTexte = scene.add.text(0, 0, "", { ...style(28, "#ffffff"), align: "center" }).setOrigin(0.5).setStroke("#00000055", 4);
  const boutonAlerte: Bouton = creerBouton(scene, {
    x: 0, y: 0, largeur: 210, hauteur: 64, couleur: 0xffc22e, texte: t("classement.riposte"), taille: 24, rappel: () => void riposter(),
  });
  const alerte = scene.add.container(L / 2, 150, [alerteFond, alerteTexte, boutonAlerte.conteneur])
    .setDepth(profondeur + 18).setScrollFactor(0, 0, true).setAlpha(0).setVisible(false);
  let finAlerte: Phaser.Time.TimerEvent | undefined;
  function cacherAlerte(): void {
    finAlerte?.remove();
    scene.tweens.add({ targets: alerte, alpha: 0, y: 120, duration: 250, onComplete: () => alerte.setVisible(false) });
  }
  const montrerAlerte = (texte: string, teinte: number, riposte: boolean, dureeMs: number): void => {
    alerteTexte.setText(texte);
    const l = Math.min(L - 80, Math.max(420, alerteTexte.width + (riposte ? 270 : 60)));
    const h = 84;
    alerteFond.clear().fillStyle(teinte, 0.95).fillRoundedRect(-l / 2, -h / 2, l, h, 24).lineStyle(4, 0xffffff, 0.9).strokeRoundedRect(-l / 2, -h / 2, l, h, 24);
    alerteTexte.setX(riposte ? -115 : 0);
    boutonAlerte.conteneur.setVisible(riposte).setPosition(l / 2 - 120, 0);
    scene.tweens.killTweensOf(alerte);
    alerte.setVisible(true).setAlpha(0).setY(110).setScale(0.9);
    scene.tweens.add({ targets: alerte, alpha: 1, y: 150, scale: 1, duration: 260, ease: "Back.easeOut" });
    if (teinte === TEINTE.depasse) scene.tweens.add({ targets: alerte, x: { from: L / 2 - 10, to: L / 2 }, duration: 60, repeat: 4, yoyo: true, delay: 260 });
    finAlerte?.remove();
    finAlerte = scene.time.delayedCall(dureeMs, cacherAlerte);
  };

  const texteAnnonce = (a: AnnonceClassement): string => {
    const valeurs = { place: place(a.place), nom: nom(a.nom), n: nombre(a.ecart), pieces: nombre(a.pieces), gemmes: a.gemmes, ligue: ligue(a.ligue) };
    if (a.genre === "absence") return t("classement.annonces.absence", { ...valeurs, n: a.ecart });
    if (a.genre !== "fin") return t(`classement.annonces.${a.genre}`, valeurs);
    const fin = t(a.gemmes > 0 ? "classement.annonces.finGemmes" : "classement.annonces.fin", valeurs);
    if (a.ligue > a.ancienneLigue) return `${fin}\n${t("classement.annonces.monteLigue", valeurs)}`;
    if (a.ligue < a.ancienneLigue) return `${fin}\n${t("classement.annonces.descendLigue", valeurs)}`;
    return fin;
  };

  const annoncer = (annonces: AnnonceClassement[]): void => {
    const a = annonces[annonces.length - 1]; // la dernière dit l'état présent
    if (a === undefined) return;
    const riposte = AVEC_RIPOSTE.includes(a.genre) && peutRiposter() && options.calme?.() !== false;
    montrerAlerte(texteAnnonce(a), TEINTE[a.genre], riposte, a.genre === "fin" ? 6500 : riposte ? 6000 : 3200);
    options.son?.(a.genre);
    if (a.genre !== "proche") pulser();
    if (a.genre === "fin") options.enregistrer();
  };

  // ---- La fenêtre de la ligue ----
  const fenetre = creerFenetre(scene, {
    titre: "", fermer: t("classement.fermer"), ...options.fenetre,
    quandChange: (ouverte) => options.quandChange?.(ouverte),
  });
  const hauteurFenetre = options.fenetre?.hauteur ?? 690;
  const hautFenetre = (reglages.hauteur - hauteurFenetre) / 2;
  const lignes = scene.add.container(0, 0);
  fenetre.conteneur.add(lignes);
  const boutonFenetre = fabrique(scene, {
    x: L / 2 + 340, y: hautFenetre + hauteurFenetre - 56, largeur: 260, hauteur: 84, couleur: 0xffc22e, texte: t("classement.riposte"), taille: 28,
    rappel: () => void riposter(),
  });
  fenetre.conteneur.add(boutonFenetre.conteneur);
  const detailRiposte = scene.add.text(L / 2 - 470, hautFenetre + hauteurFenetre - 56, "", style(20, douce, false)).setOrigin(0, 0.5).setWordWrapWidth(300);
  fenetre.conteneur.add(detailRiposte);
  fenetre.conteneur.setScrollFactor(0, 0, true);

  type VueLigne = { fond: Phaser.GameObjects.Graphics; rond: Phaser.GameObjects.Arc; initiale: Phaser.GameObjects.Text; rang: Phaser.GameObjects.Text; nom: Phaser.GameObjects.Text; score: Phaser.GameObjects.Text };
  const vues: VueLigne[] = [];
  const gauche = L / 2 - 420;
  const droite = L / 2 + 420;
  const creerLigne = (i: number): VueLigne => {
    const y = hautFenetre + 138 + i * LIGNE;
    const vue: VueLigne = {
      fond: scene.add.graphics(),
      rang: scene.add.text(gauche + 40, y, "", style(24, encre)).setOrigin(0.5),
      rond: scene.add.circle(gauche + 100, y, 17, 0xffffff),
      initiale: scene.add.text(gauche + 100, y, "", style(20, "#ffffff")).setOrigin(0.5),
      nom: scene.add.text(gauche + 130, y, "", style(25, encre)).setOrigin(0, 0.5),
      score: scene.add.text(droite - 20, y, "", style(24, encre)).setOrigin(1, 0.5),
    };
    lignes.add([vue.fond, vue.rang, vue.rond, vue.initiale, vue.nom, vue.score]);
    return vue;
  };

  function rafraichirFenetre(): void {
    if (!fenetre.ouverte()) return;
    const etat = options.etat();
    const taille = tailleLigue(etat);
    fenetre.titre(t("classement.titre", { ligue: ligue(etat.ligue), saison: etat.saison }));
    fenetre.sousTitre(t("classement.sousTitre", { temps: minutes(tempsRestant(etat, reglage)), montee: reglage.montee }));
    tableauClassement(etat).forEach((l, i) => {
      const vue = vues[i] ?? (vues[i] = creerLigne(i));
      const y = hautFenetre + 138 + i * LIGNE;
      const moi = l.nom < 0;
      const zone = l.place <= reglage.montee && etat.ligue < reglage.ligues - 1 ? VERT : l.place > taille - reglage.descente && etat.ligue > 0 ? ROUGE : 0;
      vue.fond.clear();
      if (moi) vue.fond.fillStyle(0xffd43b, 0.55).fillRoundedRect(gauche, y - LIGNE / 2 + 2, droite - gauche, LIGNE - 4, 14);
      if (zone !== 0) vue.fond.fillStyle(zone, 1).fillRoundedRect(gauche + 4, y - 14, 8, 28, 4);
      vue.rang.setText(String(l.place));
      vue.rond.setFillStyle(moi ? 0xf08c00 : (COULEURS[l.nom % COULEURS.length] ?? 0x868e96));
      vue.initiale.setText(nom(l.nom).charAt(0).toUpperCase());
      vue.nom.setText(moi ? `${nom(l.nom)}  ◀` : nom(l.nom));
      vue.score.setText(nombre(Math.floor(l.score)));
    });
    const actif = etat.riposte > 0;
    boutonFenetre.etiquette.setText(actif ? t("classement.riposteActive", { n: Math.ceil(etat.riposte) }) : t("classement.riposte"));
    boutonFenetre.activer(peutRiposter());
    detailRiposte.setText(t("classement.riposteDetail", { n: reglage.riposte.dureeSecondes, x: reglage.riposte.facteur }));
  }

  const ouvrir = (): void => {
    fenetre.ouvrir();
    rafraichirFenetre();
  };

  // ---- Chaque image ----
  let dernierTexte = "";
  const actualiser = (): void => {
    const etat = options.etat();
    const textes = [
      t(etat.place === 1 ? "classement.bandeauPremier" : "classement.bandeau", { place: place(etat.place), ligue: ligue(etat.ligue) }),
      etat.riposte > 0
        ? t("classement.riposteActive", { n: Math.ceil(etat.riposte) })
        : rivalDevant(etat) < 0
          ? t("classement.tete")
          : t("classement.devant", { nom: nom(etat.rivaux[rivalDevant(etat)]?.nom ?? -1), n: nombre(Math.ceil(ecartDevant(etat))) }),
      minutes(tempsRestant(etat, reglage)),
    ];
    const cle = textes.join("|") + (etat.riposte > 0 ? "r" : "");
    if (cle !== dernierTexte) {
      dernierTexte = cle;
      haut.setText(textes[0] ?? "");
      bas.setText(textes[1] ?? "").setColor(etat.riposte > 0 ? "#ffd43b" : "#cfc6ff");
      minuterie.setText(textes[2] ?? "");
      dessinerFond(etat.riposte > 0 ? 0xffc22e : etat.place === 1 ? 0xffd43b : 0x9775fa);
    }
    rafraichirFenetre();
  };
  actualiser();

  return {
    annoncer, actualiser, ouvrir, fermer: () => fenetre.fermer(), ouverte: () => fenetre.ouverte(), fenetre, bandeau,
  };
}
