// Démarre un jeu web : portail du zip, horloge du cœur, langue du joueur, puis Phaser
// en paysage mis à l'échelle de l'écran (844 x 390 au minimum), au doigt comme à la souris.
// Vrai plein écran : la hauteur du jeu reste 720, sa largeur suit la forme de l'écran (16:9 au moins,
// rapportMax au plus). Elle est fixée ici, avant que les scènes lisent reglages.largeur : main.ts
// importe lancer.ts en premier.
// Les scènes retrouvent tout avec contexte(this).
import Phaser from "phaser";
import { creerHorloge } from "../coeur/index.ts";
import type { Horloge } from "../coeur/index.ts";
import { creerPortail } from "../portails/portail.ts";
import type { Pilote, Portail } from "../portails/portail.ts";
import { piloteCrazyGames } from "../portails/crazygames.ts";
import { piloteItch } from "../portails/itch.ts";
import { pilotePlaygama } from "../portails/playgama.ts";
import { piloteArkadium } from "../portails/arkadium.ts";
import { piloteLocal } from "../portails/local.ts";
// Import par nom (sans « with ») : Vite ne garde que les réglages utilisés par le portail du zip.
import { adresseSdkCrazyGames, languesParPays, langueSecours, delaiPubMax, dureePubLocale, intervallePubPause, intervallePubPauseCrazyGames } from "../portails/reglages.json";
import reglages from "./reglages.json" with { type: "json" };
import { aplatir, choisirLangue, creerTraducteur } from "./textes.ts";
import type { Textes, Traducteur } from "./textes.ts";
import { brancherSuivi, jalon } from "./suivi.ts";
import type { Debug } from "./debug.ts"; // le type seulement : debug.ts n'entre jamais dans un zip de portail

// La largeur du jeu pour un écran l x h, pris en paysage (un téléphone tenu en hauteur se tournera).
export function largeurPourEcran(l: number, h: number, base: { largeur: number; hauteur: number; rapportMax: number }): number {
  const grand = Math.max(l, h);
  const petit = Math.min(l, h);
  if (!(petit > 0)) return base.largeur;
  const rapport = Math.min(base.rapportMax, grand / petit);
  return Math.max(base.largeur, Math.round(base.hauteur * rapport));
}

// La largeur prévue par les scènes (16:9) ; reglages.largeur est la largeur réelle, souvent plus grande.
export const LARGEUR_BASE = reglages.largeur;

if (typeof window !== "undefined") {
  const zone = document.getElementById(reglages.parent);
  const l = zone?.clientWidth || window.innerWidth;
  const h = zone?.clientHeight || window.innerHeight;
  reglages.largeur = largeurPourEcran(l, h, reglages);
}

export interface Contexte {
  portail: Portail;
  horloge: Horloge; // le temps du cœur : arrêté pendant une pub
  textes: Traducteur;
  son: SonDuJoueur; // le bouton son du jeu : le choix du joueur, gardé par le portail
  tactile: boolean; // commandes au doigt : dit par le portail (CrazyGames : systemInfo), sinon deviné
  pleinEcran: boolean; // faux : le portail a son propre bouton plein écran, le jeu cache le sien
  debug?: Debug; // seulement avec ?debug=1 sur le portail local : le jeu y branche sa partie (relier)
}

export interface SonDuJoueur {
  coupe(): boolean;
  basculer(): void;
}

export interface OptionsLancement {
  scenes: Phaser.Types.Scenes.SceneType[];
  textes: Record<string, Textes>; // { fr: …, en: … } lus dans textes.<langue>.json
  fond: string; // couleur de fond, par exemple "#1b2230"
}

// Le mode de Vite (vite build --mode crazygames) est remplacé à la construction :
// le zip d'un portail ne garde que son pilote.
function piloteDuPortail(): Pilote {
  if (import.meta.env.MODE === "crazygames") return piloteCrazyGames(adresseSdkCrazyGames, { languesParPays, langueSecours });
  if (import.meta.env.MODE === "itch") return piloteItch();
  if (import.meta.env.MODE === "playgama") return pilotePlaygama();
  if (import.meta.env.MODE === "arkadium") return piloteArkadium();
  return piloteLocal(dureePubLocale);
}

// CrazyGames (erreur adCooldown) et Playgama (Bridge, playgama-bridge-config.json) espacent déjà leurs pubs :
// pas de délai en plus de leur côté (Playgama l'exige).
const intervalleDuPortail = (): number =>
  (import.meta.env.MODE === "crazygames" || import.meta.env.MODE === "playgama" ? intervallePubPauseCrazyGames : intervallePubPause);

// Le panneau de test et window.__usine : seulement avec ?debug=1 sur le portail local.
// Dans un zip de portail, ce test est faux à la construction : Vite retire le reste, debug.ts compris.
async function brancherDebug(horloge: Horloge, portail: Portail): Promise<Debug | undefined> {
  if (import.meta.env.MODE !== "development" && import.meta.env.MODE !== "production") return undefined;
  if (new URLSearchParams(location.search).get("debug") !== "1") return undefined;
  const { creerDebug, installer, monterPanneau } = await import("./debug.ts");
  const debug = creerDebug(horloge, portail.nom);
  installer(window, debug);
  monterPanneau(debug, document, () => location.reload());
  return debug;
}

// L'écran de chargement vient de index.html (chargement.css) : sa barre avance seule pendant que le
// script se télécharge ; au premier affichage du jeu, elle se remplit et l'écran s'efface.
function finirChargement(): void {
  const ecran = document.getElementById("chargement");
  if (!ecran) return;
  ecran.classList.add("fini");
  setTimeout(() => ecran.remove(), reglages.chargementFonduMs);
}

export async function lancerJeu(options: OptionsLancement): Promise<Phaser.Game> {
  const horloge = creerHorloge();
  const sonCoupe = { parPub: false, parPortail: false, parJoueur: false, parOnglet: document.hidden, parPause: false };
  let jeu: Phaser.Game | undefined;
  // Pendant une pub ou onglet caché : son coupé et horloge du cœur arrêtée.
  const appliquerSon = (): void => {
    horloge.enPause = sonCoupe.parPub || sonCoupe.parOnglet || sonCoupe.parPause;
    if (jeu?.sound) jeu.sound.mute = sonCoupe.parPub || sonCoupe.parPortail || sonCoupe.parJoueur || sonCoupe.parOnglet || sonCoupe.parPause;
  };
  const crochets = {
    // Pendant la pub, le jeu n'écoute plus les touchers : un doigt posé sur la pub ne touche jamais un bouton dessous
    // (sur les portails dont la pub s'affiche dans la page même du jeu).
    debutPub: () => { sonCoupe.parPub = true; appliquerSon(); if (jeu) jeu.input.enabled = false; },
    finPub: () => { sonCoupe.parPub = false; appliquerSon(); if (jeu) jeu.input.enabled = true; },
  };
  document.addEventListener("visibilitychange", () => { sonCoupe.parOnglet = document.hidden; appliquerSon(); });
  bloquerGestesDuNavigateur();
  const portail = creerPortail(piloteDuPortail(), crochets, {
    intervallePubPause: intervalleDuPortail(),
    maintenant: () => performance.now() / 1000,
    delaiPubMax,
  });
  await portail.init();
  portail.chargementDebut();
  // Où partent les joueurs : le nom du jeu vient de la construction (vite.config.ts, JEU).
  brancherSuivi(import.meta.env.JEU ?? "exemple", portail, horloge);
  // « partie » : le joueur est vraiment entré en jeu (après l'écran titre, s'il y en a un).
  const partieDebut = portail.partieDebut;
  portail.partieDebut = () => { jalon("partie"); partieDebut(); };
  portail.ecouterSon((coupe) => { sonCoupe.parPortail = coupe; appliquerSon(); });
  portail.ecouterPause((pause) => { sonCoupe.parPause = pause; appliquerSon(); });
  sonCoupe.parJoueur = portail.lire(CLE_SON) === "coupe";
  const son: SonDuJoueur = {
    coupe: () => sonCoupe.parJoueur,
    basculer: () => {
      sonCoupe.parJoueur = !sonCoupe.parJoueur;
      portail.ecrire(CLE_SON, sonCoupe.parJoueur ? "coupe" : "ouvert");
      appliquerSon();
    },
  };

  // La langue choisie par le joueur (changerLangue) passe avant celle du portail, puis du navigateur.
  const appareil = portail.appareil();
  const choisie = portail.lire(CLE_LANGUE);
  const navigateur = appareil.langue ? [appareil.langue] : navigator.languages?.length ? navigator.languages : [navigator.language];
  const preferees = choisie ? [choisie, ...navigateur] : [...navigateur];
  const langue = choisirLangue(Object.keys(options.textes), preferees, reglages.langueParDefaut);
  document.documentElement.lang = langue;
  const debug = await brancherDebug(horloge, portail);
  const tactile = appareil.tactile ?? devinerTactile();
  const contexte: Contexte = {
    portail, horloge, textes: creerTraducteur(langue, aplatir(options.textes[langue])), son, debug, tactile, pleinEcran: appareil.pleinEcran,
  };

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: reglages.parent,
    backgroundColor: options.fond,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: reglages.largeur,
      height: reglages.hauteur,
    },
    input: { activePointers: 3 },
    // Sans les 120 premières images freinées (panicMax) : sur un téléphone lent, le début ne traîne plus.
    fps: { panicMax: 0 },
    disableContextMenu: true,
    banner: false,
    scene: options.scenes,
    callbacks: {
      preBoot: (game) => {
        jeu = game;
        game.registry.set("contexte", contexte);
        game.events.once(Phaser.Core.Events.POST_RENDER, finirChargement);
        game.events.once(Phaser.Core.Events.POST_RENDER, () => jalon("affiche"));
        // Phaser plafonne le delta à 1/60 s quand la fenêtre perd le focus : dans le cadre d'un portail, sur un
        // téléphone lent, tout le jeu tournait alors jusqu'à 5 fois moins vite. Le jeu garde le vrai rythme ;
        // un onglet caché reste géré à part (horloge du cœur arrêtée, delta remis à zéro au retour).
        // (branché après le premier rendu : l'écoute de Phaser doit passer avant la nôtre)
        game.events.once(Phaser.Core.Events.POST_RENDER, () => {
          game.events.on(Phaser.Core.Events.BLUR, () => game.loop.focus());
        });
      },
      postBoot: appliquerSon,
    },
  });
}

// Sur téléphone : ni menu au toucher long, ni zoom à deux doigts (iOS ignore user-scalable=no).
// Le défilement et le double toucher sont déjà bloqués par touch-action: none dans index.html.
function bloquerGestesDuNavigateur(): void {
  const empecher = (e: Event): void => e.preventDefault();
  document.addEventListener("contextmenu", empecher);
  document.addEventListener("gesturestart", empecher);
  document.addEventListener("touchmove", (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
}

// Hors CrazyGames (local, itch.io) : l'écran dit lui-même s'il se touche.
function devinerTactile(): boolean {
  return matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
}

const CLE_LANGUE = "usine.langue";
const CLE_SON = "usine.son";

// Garde la langue choisie et relance le jeu dans cette langue (la partie est sauvegardée avant par le jeu).
export function changerLangue(portail: Portail, langue: string): void {
  portail.ecrire(CLE_LANGUE, langue);
  location.reload();
}

export function contexte(scene: Phaser.Scene): Contexte {
  return scene.registry.get("contexte") as Contexte;
}
