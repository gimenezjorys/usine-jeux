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

// La plus précieuse des variantes qui a un halo (le géant, le fantôme, le doré, l'arc-en-ciel).
export function cleHalo(scene: Phaser.Scene, variantes: string[]): string | undefined {
  const v = [...I.halo.ordre].reverse().find((id) => variantes.includes(id));
  return v !== undefined && aImage(scene, `halo-${v}`) ? `halo-${v}` : undefined;
}

// Une image à la taille voulue (son plus grand côté).
export function imageTaillee(scene: Phaser.Scene, cle: string, x: number, y: number, taille: number): Phaser.GameObjects.Image {
  const image = scene.add.image(x, y, cle);
  return image.setScale(taille / Math.max(image.width, image.height));
}
