// Sons en fichiers : bruitages et musiques de fond enregistrés (public/sons/<id>.ogg, .mp3 en secours pour
// les navigateurs sans ogg). Pour les jeux qui sortent sur Playgama, qui refuse le son fabriqué par le code
// (exigence 3.3.2 ; commun/web/son.ts reste pour les autres jeux). Tout passe par le son de Phaser : coupé avec
// lui (bouton son, pub, onglet caché, réglage ou pause du portail) et muet tant que le navigateur le bloque
// (avant le premier toucher). Les fichiers se refont avec outils/sons/ (bruitages.ts, musique.ts).
import type Phaser from "phaser";

const DOSSIER = "sons/";
const PERIODE_MS = 250; // la musique regarde ce délai si le lieu a changé

// Un bruitage de apparence.json : un fichier (ou un par couche, par jardin…) et son volume (0 à 1).
export interface Bruitage {
  fichier: string | string[];
  volume: number;
}

export interface ReglageMusique {
  volume: number;
  fonduSecondes: number;
  couches: Array<{ nom: string }>;
}

// Les identifiants de fichiers d'une section « bruitages » (les clés en _ sont des notes) et des musiques.
export function idsDesSons(bruitages: Record<string, unknown>, musique?: ReglageMusique): string[] {
  const ids = new Set<string>();
  for (const [cle, valeur] of Object.entries(bruitages)) {
    if (cle.startsWith("_")) continue;
    const { fichier } = valeur as Bruitage;
    for (const id of Array.isArray(fichier) ? fichier : [fichier]) ids.add(id);
  }
  for (const c of musique?.couches ?? []) ids.add(`musique-${c.nom}`);
  return [...ids];
}

// À appeler dans preload().
export function chargerSons(scene: Phaser.Scene, ids: string[]): void {
  for (const id of ids) {
    if (!scene.cache.audio.exists(id)) scene.load.audio(id, [`${DOSSIER}${id}.ogg`, `${DOSSIER}${id}.mp3`]);
  }
}

// Joue un bruitage. indice : lequel dans une liste (couche, jardin) ; demiTons : plus aigu ou plus grave.
export function jouerBruitage(jeu: Phaser.Game, b: Bruitage | undefined, options: { indice?: number; demiTons?: number } = {}): void {
  if (!b) return;
  const liste = Array.isArray(b.fichier) ? b.fichier : [b.fichier];
  const id = liste[Math.max(0, Math.min(options.indice ?? 0, liste.length - 1))]!;
  if (jeu.sound.locked || !jeu.cache.audio.exists(id)) return;
  try {
    jeu.sound.play(id, { volume: b.volume, detune: (options.demiTons ?? 0) * 100 });
  } catch {
    // pas de son plutôt qu'un jeu arrêté
  }
}

// La musique de fond : une boucle par lieu (musique-<nom>), fondu enchaîné quand lieu() change.
// coupee() : le joueur a coupé la musique dans les réglages du jeu (la boucle descend à zéro).
export function lancerMusiqueFichiers(scene: Phaser.Scene, M: ReglageMusique, lieu: () => number, coupee: () => boolean = () => false): void {
  let courant: { indice: number; son: Phaser.Sound.BaseSound } | undefined;
  let etaitCoupee = false;
  const fondu = M.fonduSecondes * 1000;
  const vers = (son: Phaser.Sound.BaseSound, volume: number, fin?: () => void): void => {
    scene.tweens.add({ targets: son, volume, duration: fondu, onComplete: fin });
  };
  scene.time.addEvent({
    delay: PERIODE_MS,
    loop: true,
    callback: () => {
      if (scene.sound.locked) return;
      try {
        const indice = Math.max(0, Math.min(lieu(), M.couches.length - 1));
        const coupe = coupee();
        if (courant && courant.indice === indice) {
          if (coupe !== etaitCoupee) vers(courant.son, coupe ? 0 : M.volume);
          etaitCoupee = coupe;
          return;
        }
        const id = `musique-${M.couches[indice]!.nom}`;
        if (!scene.cache.audio.exists(id)) return;
        if (courant) {
          const ancien = courant.son;
          scene.tweens.killTweensOf(ancien);
          vers(ancien, 0, () => ancien.destroy());
        }
        const son = scene.sound.add(id, { loop: true, volume: 0 });
        son.play();
        courant = { indice, son };
        etaitCoupee = coupe;
        if (!coupe) vers(son, M.volume);
      } catch {
        // pas de musique plutôt qu'un jeu arrêté
      }
    },
  });
}
