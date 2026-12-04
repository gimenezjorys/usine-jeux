// Les images ChatGPT de Zou (jeux/zou/promo/images-chatgpt.md), découpées en WebP dans public/images/.
// Toutes sont chargées au démarrage. Une image absente ou qui ne charge pas : le dessin en formes simples reste.
import Phaser from "phaser";
import apparence from "./apparence.json" with { type: "json" };
import type { EtatPlante } from "../coeur/index.ts";

const I = apparence.images;
const POUSSE = I.pousseDe as Record<string, string>;
const ORDRE_HALOS = I.ordreHalos;

export function chargerImages(scene: Phaser.Scene): void {
  for (const cle of I.liste) scene.load.image(cle, `${I.dossier}${cle}.webp`);
}

export const aImage = (scene: Phaser.Scene, cle: string): boolean => scene.textures.exists(cle);

// L'image d'une plante selon son état : pousse (stade 0 puis 1), mûre (stade 2) ; un hybride pousse comme sa plante de base.
export function clePlante(scene: Phaser.Scene, etat: EtatPlante, id: string, progres: number): string | undefined {
  if (etat !== "pousse" && etat !== "mure") return undefined;
  const stade = etat === "mure" ? 2 : progres < I.secondStade ? 0 : 1;
  const cle = `plante-${stade === 2 ? id : POUSSE[id] ?? id}-${stade}`;
  return aImage(scene, cle) ? cle : undefined;
}

// Le halo à montrer : la mutation la plus précieuse qui a une image (« géante » n'en a pas, elle se voit à la taille).
export function cleHalo(scene: Phaser.Scene, mutations: string[]): string | undefined {
  const m = [...ORDRE_HALOS].reverse().find((id) => mutations.includes(id));
  return m !== undefined && aImage(scene, `halo-${m}`) ? `halo-${m}` : undefined;
}

// Une image posée à l'écran (fixe quand la caméra défile), à la taille voulue.
export function icone(scene: Phaser.Scene, cle: string, x: number, y: number, taille: number, profondeur: number): Phaser.GameObjects.Image {
  const image = scene.add.image(x, y, cle).setScrollFactor(0).setDepth(profondeur);
  return image.setScale(taille / Math.max(image.width, image.height));
}
