// Démarre un jeu web : portail du zip, horloge du cœur, langue du joueur, puis Phaser
// en paysage 16:9 mis à l'échelle de l'écran (844 x 390 au minimum), au doigt comme à la souris.
// Les scènes retrouvent tout avec contexte(this).
import Phaser from "phaser";
import { creerHorloge } from "../coeur/index.ts";
import type { Horloge } from "../coeur/index.ts";
import { creerPortail } from "../portails/portail.ts";
import type { Pilote, Portail } from "../portails/portail.ts";
import { piloteCrazyGames } from "../portails/crazygames.ts";
import { piloteItch } from "../portails/itch.ts";
import { piloteLocal } from "../portails/local.ts";
// Import par nom (sans « with ») : Vite ne garde que les réglages utilisés par le portail du zip.
import { adresseSdkCrazyGames, dureePubLocale, intervallePubPause } from "../portails/reglages.json";
import reglages from "./reglages.json" with { type: "json" };
import { aplatir, choisirLangue, creerTraducteur } from "./textes.ts";
import type { Textes, Traducteur } from "./textes.ts";

export interface Contexte {
  portail: Portail;
  horloge: Horloge; // le temps du cœur : arrêté pendant une pub
  textes: Traducteur;
}

export interface OptionsLancement {
  scenes: Phaser.Types.Scenes.SceneType[];
  textes: Record<string, Textes>; // { fr: …, en: … } lus dans textes.<langue>.json
  fond: string; // couleur de fond, par exemple "#1b2230"
}

// Le mode de Vite (vite build --mode crazygames) est remplacé à la construction :
// le zip d'un portail ne garde que son pilote.
function piloteDuPortail(): Pilote {
  if (import.meta.env.MODE === "crazygames") return piloteCrazyGames(adresseSdkCrazyGames);
  if (import.meta.env.MODE === "itch") return piloteItch();
  return piloteLocal(dureePubLocale);
}

export async function lancerJeu(options: OptionsLancement): Promise<Phaser.Game> {
  const horloge = creerHorloge();
  const sonCoupe = { parPub: false, parPortail: false };
  let jeu: Phaser.Game | undefined;
  const appliquerSon = (): void => {
    if (jeu?.sound) jeu.sound.mute = sonCoupe.parPub || sonCoupe.parPortail;
  };
  const crochets = {
    debutPub: () => { horloge.enPause = true; sonCoupe.parPub = true; appliquerSon(); },
    finPub: () => { horloge.enPause = false; sonCoupe.parPub = false; appliquerSon(); },
  };
  const portail = creerPortail(piloteDuPortail(), crochets, {
    intervallePubPause,
    maintenant: () => performance.now() / 1000,
  });
  await portail.init();
  portail.chargementDebut();
  portail.ecouterSon((coupe) => { sonCoupe.parPortail = coupe; appliquerSon(); });

  // La langue choisie par le joueur (changerLangue) passe avant celle du navigateur.
  const choisie = portail.lire(CLE_LANGUE);
  const navigateur = navigator.languages?.length ? navigator.languages : [navigator.language];
  const preferees = choisie ? [choisie, ...navigateur] : navigateur;
  const langue = choisirLangue(Object.keys(options.textes), preferees, reglages.langueParDefaut);
  document.documentElement.lang = langue;
  const contexte: Contexte = { portail, horloge, textes: creerTraducteur(langue, aplatir(options.textes[langue])) };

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
    disableContextMenu: true,
    banner: false,
    scene: options.scenes,
    callbacks: {
      preBoot: (game) => {
        jeu = game;
        game.registry.set("contexte", contexte);
      },
      postBoot: appliquerSon,
    },
  });
}

const CLE_LANGUE = "usine.langue";

// Garde la langue choisie et relance le jeu dans cette langue (la partie est sauvegardée avant par le jeu).
export function changerLangue(portail: Portail, langue: string): void {
  portail.ecrire(CLE_LANGUE, langue);
  location.reload();
}

export function contexte(scene: Phaser.Scene): Contexte {
  return scene.registry.get("contexte") as Contexte;
}
