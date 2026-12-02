// Le bouton son : un haut-parleur dessiné (avec des ondes quand le son est là, une croix quand il est coupé).
// Même taille et même style que le bouton plein écran de commun/web.
import Phaser from "phaser";
import { creerBouton } from "../../../commun/web/bouton.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";

export function creerBoutonSon(scene: Phaser.Scene, x: number, y: number, actifAuDepart: boolean, change: (actif: boolean) => void): Bouton {
  let actif = actifAuDepart;
  const icone = scene.add.graphics();
  const dessiner = (): void => {
    icone.clear().fillStyle(0xffffff, 1);
    icone.fillRect(-26, -9, 10, 18);
    icone.fillPoints([{ x: -16, y: -9 }, { x: -2, y: -23 }, { x: -2, y: 23 }, { x: -16, y: 9 }], true);
    if (actif) {
      icone.lineStyle(5, 0xffffff, 1);
      for (const rayon of [12, 22]) icone.beginPath().arc(-2, 0, rayon, -0.85, 0.85).strokePath();
    } else {
      icone.lineStyle(6, 0xff6b6b, 1);
      icone.lineBetween(10, -12, 30, 12).lineBetween(30, -12, 10, 12);
    }
  };
  const bouton = creerBouton(scene, {
    x, y, largeur: 84, hauteur: 84, couleur: 0x39424e, texte: "", taille: 1,
    rappel: () => { actif = !actif; dessiner(); change(actif); },
  });
  bouton.conteneur.add(icone);
  dessiner();
  return bouton;
}
