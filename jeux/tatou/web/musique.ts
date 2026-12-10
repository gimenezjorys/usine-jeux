// La musique de Tatou : une boucle par couche (la surface et la Prairie, l'Argile, la Roche, le Cristal, le Magma),
// en fichiers rendus depuis les partitions de apparence.json (section musique) par outils/sons/musique.ts, avec de
// vrais instruments. Fondu de 2 s quand Tatou change de couche. Le lecteur est commun/web/son-fichier.ts.
import type Phaser from "phaser";
import { lancerMusiqueFichiers } from "../../../commun/web/son-fichier.ts";
import apparence from "./apparence.json" with { type: "json" };

// couche() : la couche à jouer maintenant (0 = la surface et la Prairie).
export function lancerMusique(scene: Phaser.Scene, couche: () => number): void {
  lancerMusiqueFichiers(scene, apparence.musique, couche);
}
