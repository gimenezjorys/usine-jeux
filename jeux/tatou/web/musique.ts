// Une petite musique de boîte à musique, jouée en code (aucun fichier, rien à créditer) : une mélodie douce
// en gamme pentatonique et sa basse, en boucle. Elle passe par le son de Phaser : coupée avec lui
// (bouton son, pub, réglage du portail) et muette tant que le joueur n'a pas touché l'écran.
import type Phaser from "phaser";
import apparence from "./apparence.json" with { type: "json" };

const AVANCE = 0.3; // secondes de notes préparées à l'avance

const frequence = (note: number): number => 440 * Math.pow(2, (note - 69) / 12);

export function lancerMusique(scene: Phaser.Scene): void {
  const reglage = apparence.musique;
  const pas = 60 / reglage.tempo / 2; // une croche
  let prochain = 0;
  let index = 0;
  const jouerNote = (son: Phaser.Sound.WebAudioSoundManager, note: number, debut: number, duree: number, volume: number): void => {
    const contexte = son.context;
    const oscillateur = contexte.createOscillator();
    const gain = contexte.createGain();
    oscillateur.type = reglage.forme as OscillatorType;
    oscillateur.frequency.setValueAtTime(frequence(note), debut);
    gain.gain.setValueAtTime(0.0001, debut);
    gain.gain.exponentialRampToValueAtTime(volume, debut + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
    oscillateur.connect(gain).connect(son.destination);
    oscillateur.start(debut);
    oscillateur.stop(debut + duree + 0.05);
  };
  scene.time.addEvent({
    delay: 100,
    loop: true,
    callback: () => {
      const son = scene.sound as Phaser.Sound.WebAudioSoundManager;
      if (!son.context || son.locked || son.context.state !== "running") return;
      try {
        const maintenant = son.context.currentTime;
        if (prochain < maintenant) prochain = maintenant + 0.05;
        while (prochain < maintenant + AVANCE) {
          const n = reglage.notes.length;
          const note = reglage.notes[index % n]!;
          const basse = reglage.basses[index % reglage.basses.length]!;
          if (note > 0) jouerNote(son, note, prochain, pas * 1.8, reglage.volume);
          if (basse > 0) jouerNote(son, basse, prochain, pas * 3.6, reglage.volume * 0.9);
          prochain += pas;
          index += 1;
        }
      } catch {
        // pas de musique plutôt qu'un jeu arrêté
      }
    },
  });
}
