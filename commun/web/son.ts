// Petits sons fabriqués en code (aucun fichier audio) : une note qui glisse d'une fréquence à une autre.
// Ils passent par le son de Phaser : coupés avec lui (pub, réglage du portail), et muets
// tant que le joueur n'a pas touché l'écran (docs/pieges.md, n° 2).
import type Phaser from "phaser";

export interface RecetteSon {
  frequence: number; // Hz au début
  fin: number; // Hz à la fin
  duree: number; // secondes
  forme: OscillatorType; // "sine", "square", "triangle" ou "sawtooth"
  volume: number; // 0 à 1
}

export function jouerSon(jeu: Phaser.Game, recette: RecetteSon): void {
  const son = jeu.sound as Phaser.Sound.WebAudioSoundManager;
  if (!son.context || son.locked || son.mute) return;
  try {
    const debut = son.context.currentTime;
    const oscillateur = son.context.createOscillator();
    const volume = son.context.createGain();
    oscillateur.type = recette.forme;
    oscillateur.frequency.setValueAtTime(recette.frequence, debut);
    oscillateur.frequency.exponentialRampToValueAtTime(Math.max(1, recette.fin), debut + recette.duree);
    volume.gain.setValueAtTime(recette.volume, debut);
    volume.gain.exponentialRampToValueAtTime(0.001, debut + recette.duree);
    oscillateur.connect(volume).connect(son.destination);
    oscillateur.start(debut);
    oscillateur.stop(debut + recette.duree);
  } catch {
    // pas de son plutôt qu'un jeu arrêté
  }
}
