// La musique de Marlo : une boucle douce par eau (Étang, Rivière, Lac, Récif, Abysses), et la même la nuit, plus
// lente et plus douce (fondu de 2 s à chaque changement). Fichiers rendus depuis les partitions de apparence.json
// (section musique) par outils/sons/musique.ts, avec de vrais instruments. Le lecteur est commun/web/son-fichier.ts.
import type Phaser from "phaser";
import { lancerMusiqueFichiers } from "../../../commun/web/son-fichier.ts";
import apparence from "./apparence.json" with { type: "json" };

const EAUX = apparence.musique.couches.length / 2; // les ambiances de jour, puis celles de nuit

// eau() : le numéro de l'eau à l'écran (0 = l'Étang) ; nuit() : il fait nuit ; coupee() : la musique est coupée.
export function lancerMusique(scene: Phaser.Scene, eau: () => number, nuit: () => boolean, coupee: () => boolean = () => false): void {
  lancerMusiqueFichiers(scene, apparence.musique, () => Math.max(0, Math.min(eau(), EAUX - 1)) + (nuit() ? EAUX : 0), coupee);
}
