// Les bulles du tutoriel : une phrase à la fois dans une bulle claire, qui passe quand le geste est fait
// ou d'un toucher sur la bulle. L'étape est gardée par le portail : finie, l'aide ne revient plus.
// Copiée du tutoriel de Tatou (qui garde le sien) pour servir à tous les jeux.
// Mode d'emploi :
//   const bulles = creerBulles(scene, portail, { cle: "usine.zou.tutoriel", phrases: [t("tutoriel.0"), t("tutoriel.1")], y: 150 });
//   bulles.etapeFaite(0);  // le geste de l'étape 0 est fait : la phrase suivante (rien si ce n'était pas l'étape en cours)
//   bulles.cacher(true);   // pendant une fenêtre (elle couvrirait ses boutons), cacher(false) ensuite
//   bulles.effacer();      // la partie est effacée : le tutoriel recommence
import Phaser from "phaser";
import type { Portail } from "../portails/portail.ts";
import reglages from "./reglages.json" with { type: "json" };
import { jalon } from "./suivi.ts";

export interface OptionsBulles {
  cle: string;
  phrases: string[];
  y: number;
  largeur?: number;
  x?: number; // le centre de la bulle (par défaut, le milieu de l'écran)
  profondeur?: number;
}

export interface Bulles {
  etape(): number;
  etapeFaite(n: number): void;
  cacher(oui: boolean): void;
  effacer(): void;
}

export function creerBulles(scene: Phaser.Scene, portail: Portail, options: OptionsBulles): Bulles {
  const largeur = options.largeur ?? 720;
  let etape = Number(portail.lire(options.cle) ?? 0) || 0;
  let cachee = false;
  const fond = scene.add.graphics()
    .fillStyle(0x000000, 0.25).fillRoundedRect(-largeur / 2, -38, largeur, 84, 20)
    .fillStyle(0xfffbe8).fillRoundedRect(-largeur / 2, -42, largeur, 84, 20)
    .lineStyle(4, 0x6b4a2b).strokeRoundedRect(-largeur / 2, -42, largeur, 84, 20);
  const texte = scene.add.text(0, 0, "", {
    fontFamily: reglages.police, fontSize: "27px", color: "#3b2a1a", fontStyle: "bold", align: "center", wordWrap: { width: largeur - 40 },
  }).setOrigin(0.5);
  const bulle = scene.add.container(options.x ?? reglages.largeur / 2, options.y, [fond, texte]).setSize(largeur, 84)
    .setScrollFactor(0, 0, true).setDepth(options.profondeur ?? 35);
  const montrer = (): void => {
    const fini = etape >= options.phrases.length;
    bulle.setVisible(!fini && !cachee);
    if (!fini) texte.setText(options.phrases[etape] ?? "");
  };
  const etapeFaite = (n: number): void => {
    if (etape !== n) return;
    etape += 1;
    portail.ecrire(options.cle, String(etape));
    jalon(`tuto-${etape}`);
    montrer();
  };
  bulle.setInteractive().on("pointerup", () => etapeFaite(etape));
  scene.tweens.add({ targets: bulle, y: options.y - 6, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  montrer();
  return {
    etape: () => etape,
    etapeFaite,
    cacher: (oui) => { cachee = oui; montrer(); },
    effacer: () => { etape = 0; portail.ecrire(options.cle, "0"); montrer(); },
  };
}
