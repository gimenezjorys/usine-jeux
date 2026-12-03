// Une petite musique de boîte à musique, jouée en code (aucun fichier, rien à créditer) : une mélodie douce
// et sa basse, en boucle. Gamme, tempo, timbre et volume changent avec la couche où est Tatou (fondu de 2 s).
// Elle passe par le bus de son.ts, donc par le son de Phaser : coupée avec lui (bouton son, pub, réglage
// du portail) et muette tant que le joueur n'a pas touché l'écran. Les réglages : apparence.json, section musique.
import type Phaser from "phaser";
import { busSon, sonPret } from "../../../commun/web/son.ts";
import apparence from "./apparence.json" with { type: "json" };

const AVANCE = 0.3; // secondes de notes préparées à l'avance
const M = apparence.musique;
type Ambiance = (typeof M.couches)[number];

const frequence = (note: number): number => 440 * Math.pow(2, (note - 69) / 12);

// Le degré d'une gamme (1 = première note, 0 = silence) en note MIDI.
const noteDe = (gamme: number[], degre: number): number => (degre > 0 ? gamme[(degre - 1) % gamme.length]! : 0);

interface Piste { indice: number; gain: GainNode; ambiance: Ambiance }

// couche() : la couche à jouer maintenant (0 = la surface et la Prairie).
export function lancerMusique(scene: Phaser.Scene, couche: () => number): void {
  let prochain = 0;
  let index = 0;
  let piste: Piste | undefined;

  // Une piste par couche : un volume (pour le fondu) et, pour certaines, un écho.
  const nouvellePiste = (son: Phaser.Sound.WebAudioSoundManager, indice: number): Piste => {
    const contexte = son.context;
    const ambiance = M.couches[Math.min(indice, M.couches.length - 1)]!;
    const gain = contexte.createGain();
    const maintenant = contexte.currentTime;
    gain.gain.setValueAtTime(0, maintenant);
    gain.gain.linearRampToValueAtTime(M.volume, maintenant + M.fonduSecondes);
    const sortie = busSon(son);
    gain.connect(sortie);
    if (ambiance.echo.retour > 0) {
      const retard = contexte.createDelay(1);
      const retour = contexte.createGain();
      retard.delayTime.value = ambiance.echo.retard;
      retour.gain.value = ambiance.echo.retour;
      gain.connect(retard).connect(retour).connect(retard);
      retour.connect(sortie);
    }
    return { indice, gain, ambiance };
  };

  const finirPiste = (son: Phaser.Sound.WebAudioSoundManager, ancienne: Piste): void => {
    const maintenant = son.context.currentTime;
    ancienne.gain.gain.cancelScheduledValues(maintenant);
    ancienne.gain.gain.setValueAtTime(ancienne.gain.gain.value, maintenant);
    ancienne.gain.gain.linearRampToValueAtTime(0, maintenant + M.fonduSecondes);
    scene.time.delayedCall((M.fonduSecondes + 3) * 1000, () => ancienne.gain.disconnect());
  };

  const jouerNote = (son: Phaser.Sound.WebAudioSoundManager, p: Piste, note: number, debut: number, duree: number, volume: number): void => {
    const contexte = son.context;
    const oscillateur = contexte.createOscillator();
    const gain = contexte.createGain();
    oscillateur.type = p.ambiance.forme as OscillatorType;
    oscillateur.frequency.setValueAtTime(frequence(note), debut);
    gain.gain.setValueAtTime(0.0001, debut);
    gain.gain.exponentialRampToValueAtTime(volume, debut + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
    oscillateur.connect(gain).connect(p.gain);
    oscillateur.start(debut);
    oscillateur.stop(debut + duree + 0.05);
    oscillateur.onended = () => gain.disconnect();
  };

  scene.time.addEvent({
    delay: 100,
    loop: true,
    callback: () => {
      const son = sonPret(scene.game);
      if (!son) return;
      try {
        const voulue = couche();
        if (!piste || piste.indice !== voulue) {
          if (piste) finirPiste(son, piste);
          piste = nouvellePiste(son, voulue);
        }
        const a = piste.ambiance;
        const pas = 60 / a.tempo / 2; // une croche
        const maintenant = son.context.currentTime;
        if (prochain < maintenant) prochain = maintenant + 0.05;
        while (prochain < maintenant + AVANCE) {
          const note = noteDe(a.gamme, M.melodie[index % M.melodie.length]!);
          const basse = noteDe(a.gamme, M.basses[index % M.basses.length]!);
          if (note > 0) jouerNote(son, piste, note, prochain, pas * 1.8, a.volume);
          if (basse > 0) jouerNote(son, piste, basse + a.basse, prochain, pas * 3.6, a.volume * 0.9);
          prochain += pas;
          index += 1;
        }
      } catch {
        // pas de musique plutôt qu'un jeu arrêté
      }
    },
  });
}
