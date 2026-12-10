// La musique de Zou : une boucle douce par jardin (Potager, Verger, Serre, Jardin lunaire, Jardin volcan), en
// fichiers rendus depuis les partitions de apparence.json (section musique) par outils/sons/musique.ts, avec de
// vrais instruments. Fondu de 2 s quand on regarde un autre jardin. Le lecteur est commun/web/son-fichier.ts.
import type Phaser from "phaser";
import { lancerMusiqueFichiers } from "../../../commun/web/son-fichier.ts";
import apparence from "./apparence.json" with { type: "json" };

// jardin() : le numéro du jardin à l'écran (0 = le Potager) ; coupee() : le joueur a coupé la musique (réglages).
export function lancerMusique(scene: Phaser.Scene, jardin: () => number, coupee: () => boolean = () => false): void {
  lancerMusiqueFichiers(scene, apparence.musique, jardin, coupee);
}
