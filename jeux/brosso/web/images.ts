// Les images de Brosso (planches de jeux/brosso/promo/images/recues/, découpées en WebP dans public/images/).
// Toutes sont chargées au démarrage. Une image absente : le dessin en formes simples de dessin.ts reste.
import Phaser from "phaser";
import apparence from "./apparence.json" with { type: "json" };

const I = apparence.images;

export function chargerImages(scene: Phaser.Scene): void {
  for (const cle of I.liste) scene.load.image(cle, `${I.dossier}${cle}.webp`);
}

export const aImage = (scene: Phaser.Scene, cle: string): boolean => scene.textures.exists(cle);

// Une image posée par ses pieds (origine en bas au centre), à la hauteur voulue.
export function imageDebout(scene: Phaser.Scene, cle: string, hauteur: number): Phaser.GameObjects.Image {
  const image = scene.add.image(0, 0, cle).setOrigin(0.5, 1);
  return image.setScale(hauteur / image.height);
}

// Les fonds : le champ du jour (fondu quand on change de champ), et la nuit par-dessus (opacité donnée chaque image).
export class Fonds {
  readonly actif: boolean;
  private champ = "";
  private base: Phaser.GameObjects.Image;
  private entrant: Phaser.GameObjects.Image;
  private nuit: Phaser.GameObjects.Image;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, l: number, h: number) {
    this.scene = scene;
    this.actif = aImage(scene, "fond-verger");
    const fond = (cle: string, profondeur: number): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, aImage(scene, cle) ? cle : "fond-verger").setOrigin(0, 0).setDisplaySize(l, h).setDepth(profondeur).setVisible(this.actif);
    this.base = fond("fond-verger", 0.5);
    this.entrant = fond("fond-verger", 0.55).setAlpha(0);
    this.nuit = fond("fond-nuit", 0.6).setAlpha(0);
  }

  maj(champ: string, nuit: number): void {
    if (!this.actif) return;
    if (champ !== this.champ) {
      const cle = aImage(this.scene, `fond-${champ}`) ? `fond-${champ}` : "fond-verger";
      if (this.champ === "") this.base.setTexture(cle);
      else {
        this.entrant.setTexture(cle).setAlpha(0);
        this.scene.tweens.add({ targets: this.entrant, alpha: 1, duration: I.fonduMs, onComplete: () => this.base.setTexture(cle) });
      }
      this.champ = champ;
    }
    this.nuit.setAlpha(Math.max(0, Math.min(1, nuit)));
  }
}

// Brosso : une pose de fond selon le moment, et des poses qui durent un instant (cueillir, vendre).
export class PosesBrosso {
  private image: Phaser.GameObjects.Image;
  private jusqua = 0;
  private fond = "repos";
  readonly actif: boolean;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, conteneur: Phaser.GameObjects.Container) {
    this.scene = scene;
    this.actif = aImage(scene, "brosso-repos");
    this.image = scene.add.image(0, I.brosso.pied, "brosso-repos").setOrigin(0.5, 1).setVisible(this.actif);
    this.image.setScale(I.brosso.hauteur / this.image.height);
    conteneur.add(this.image);
  }

  // La pose de fond (repos le jour, lanterne la nuit, bâillement à l'aube).
  poser(pose: string): void {
    this.fond = pose;
    this.afficher(this.scene.time.now < this.jusqua ? undefined : pose);
  }

  // Une pose passagère.
  jouer(pose: string, ms = I.brosso.passageMs): void {
    this.jusqua = this.scene.time.now + ms;
    this.afficher(pose);
    this.scene.time.delayedCall(ms, () => this.afficher(this.fond));
  }

  private afficher(pose: string | undefined): void {
    if (pose === undefined || !this.actif) return;
    const cle = `brosso-${pose}`;
    if (aImage(this.scene, cle) && this.image.texture.key !== cle) {
      this.image.setTexture(cle);
      this.image.setScale(I.brosso.hauteur / this.image.height);
    }
  }
}

// L'image d'une Grignote (hauteur selon sa taille), à poser dans son conteneur ; undefined s'il n'y en a pas.
export function imageGrignote(scene: Phaser.Scene, sorte: string, rayon: number): Phaser.GameObjects.Image | undefined {
  const cle = `grignote-${sorte}`;
  if (!aImage(scene, cle)) return undefined;
  const image = scene.add.image(0, 8, cle);
  return image.setScale((rayon * I.grignoteEchelle) / image.height);
}

// L'image d'une lanterne posée (pieds en bas) ; undefined s'il n'y en a pas.
export function imageLanterne(scene: Phaser.Scene, sorte: string): Phaser.GameObjects.Image | undefined {
  const cle = `objet-${sorte}`;
  if (!aImage(scene, cle)) return undefined;
  return imageDebout(scene, cle, (I.lanterne as Record<string, number>)[sorte] ?? I.lanterne.defaut).setDepth(7);
}
