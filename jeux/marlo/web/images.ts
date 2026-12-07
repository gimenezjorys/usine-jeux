// Les images ChatGPT de Marlo (jeux/marlo/promo/images-chatgpt.md), découpées en WebP dans public/images/.
// Toutes sont chargées au démarrage. Une image absente ou qui ne charge pas : le dessin en formes simples reste.
import Phaser from "phaser";
import apparence from "./apparence.json" with { type: "json" };

const I = apparence.images;

export function chargerImages(scene: Phaser.Scene): void {
  for (const cle of I.liste) scene.load.image(cle, `${I.dossier}${cle}.webp`);
}

export const aImage = (scene: Phaser.Scene, cle: string): boolean => scene.textures.exists(cle);

// L'image du fond d'une eau, s'il y en a une.
export function cleFond(scene: Phaser.Scene, eau: string): string | undefined {
  return aImage(scene, `fond-${eau}`) ? `fond-${eau}` : undefined;
}

// L'image d'un poisson (de profil, tête à droite), s'il y en a une.
export function clePoisson(scene: Phaser.Scene, id: string): string | undefined {
  return aImage(scene, `poisson-${id}`) ? `poisson-${id}` : undefined;
}
