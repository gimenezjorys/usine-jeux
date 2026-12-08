// La musique de Brosso : une boîte à musique jouée en code (aucun fichier, rien à créditer). Le jour, une boucle douce
// et sautillante ; la nuit, une boucle plus lente, mystérieuse mais jamais effrayante, qui monte un peu à la pleine
// lune (fondu de 2 s à chaque changement). Elle passe par le bus de commun/web/son.ts, donc par le son de Phaser :
// coupée avec lui (bouton son, pub, réglage du portail), muette avant le premier toucher, et coupée par le réglage
// « Musique ». Jamais forte : à peu près la moitié des bruitages. Ce sont des timbres, pas des chiffres de jeu.
import type Phaser from "phaser";
import { busSon, sonPret } from "../../../commun/web/son.ts";

const AVANCE = 0.3;
const VOLUME = 0.4;
const FONDU = 2;

// Degrés de la gamme (0 = silence), 32 croches.
const MELODIE_JOUR = [1, 0, 3, 0, 5, 0, 3, 0, 4, 0, 6, 0, 5, 0, 0, 0, 3, 0, 5, 0, 6, 0, 8, 0, 7, 0, 5, 0, 3, 0, 0, 0];
const MELODIE_NUIT = [1, 0, 0, 0, 3, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 0, 5, 0, 0, 0, 4, 0, 0, 3, 0, 0, 2, 0, 0, 0, 0, 0];
const BASSES = [1, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0];

interface Ambiance {
  tempo: number;
  forme: OscillatorType;
  volume: number;
  basse: number;
  gamme: number[]; // notes MIDI
  melodie: number[];
  filtre: number;
  echo: { retard: number; retour: number };
}

const AMBIANCES: Record<"jour" | "nuit" | "lune", Ambiance> = {
  // Le jour : do majeur pentatonique, allant, comme une ferme qui chantonne.
  jour: { tempo: 100, forme: "triangle", volume: 0.055, basse: -12, gamme: [60, 62, 64, 67, 69, 72, 74, 76], melodie: MELODIE_JOUR, filtre: 8000, echo: { retard: 0, retour: 0 } },
  // La nuit : la mineur pentatonique, lent, un peu d'écho, des notes douces.
  nuit: { tempo: 72, forme: "sine", volume: 0.06, basse: -12, gamme: [57, 60, 62, 64, 67, 69, 72, 74], melodie: MELODIE_NUIT, filtre: 2500, echo: { retard: 0.36, retour: 0.28 } },
  // La pleine lune : la même nuit, un peu plus vite et un ton plus haut.
  lune: { tempo: 84, forme: "sine", volume: 0.065, basse: -12, gamme: [59, 62, 64, 66, 69, 71, 74, 76], melodie: MELODIE_NUIT, filtre: 3200, echo: { retard: 0.3, retour: 0.3 } },
};

const frequence = (note: number): number => 440 * Math.pow(2, (note - 69) / 12);
const noteDe = (gamme: number[], degre: number): number => (degre > 0 ? gamme[(degre - 1) % gamme.length]! : 0);

interface Piste { cle: string; gain: GainNode; ambiance: Ambiance }

// moment() : "jour", "nuit" ou "lune" ; coupee() : le joueur a coupé la musique.
export function lancerMusique(scene: Phaser.Scene, moment: () => "jour" | "nuit" | "lune", coupee: () => boolean): void {
  let prochain = 0;
  let index = 0;
  let piste: Piste | undefined;

  const nouvellePiste = (son: Phaser.Sound.WebAudioSoundManager, cle: "jour" | "nuit" | "lune"): Piste => {
    const contexte = son.context;
    const ambiance = AMBIANCES[cle];
    const gain = contexte.createGain();
    const filtre = contexte.createBiquadFilter();
    filtre.type = "lowpass";
    filtre.frequency.value = ambiance.filtre;
    const maintenant = contexte.currentTime;
    gain.gain.setValueAtTime(0, maintenant);
    gain.gain.linearRampToValueAtTime(VOLUME, maintenant + FONDU);
    const sortie = busSon(son);
    gain.connect(filtre).connect(sortie);
    if (ambiance.echo.retour > 0) {
      const retard = contexte.createDelay(1);
      const retour = contexte.createGain();
      retard.delayTime.value = ambiance.echo.retard;
      retour.gain.value = ambiance.echo.retour;
      filtre.connect(retard).connect(retour).connect(retard);
      retour.connect(sortie);
    }
    return { cle, gain, ambiance };
  };

  const finirPiste = (son: Phaser.Sound.WebAudioSoundManager, ancienne: Piste): void => {
    const maintenant = son.context.currentTime;
    ancienne.gain.gain.cancelScheduledValues(maintenant);
    ancienne.gain.gain.setValueAtTime(ancienne.gain.gain.value, maintenant);
    ancienne.gain.gain.linearRampToValueAtTime(0, maintenant + FONDU);
    scene.time.delayedCall((FONDU + 3) * 1000, () => ancienne.gain.disconnect());
  };

  const jouerNote = (son: Phaser.Sound.WebAudioSoundManager, p: Piste, note: number, debut: number, duree: number, volume: number): void => {
    const contexte = son.context;
    const oscillateur = contexte.createOscillator();
    const gain = contexte.createGain();
    oscillateur.type = p.ambiance.forme;
    oscillateur.frequency.setValueAtTime(frequence(note), debut);
    gain.gain.setValueAtTime(0.0001, debut);
    gain.gain.exponentialRampToValueAtTime(volume, debut + 0.015);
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
        if (coupee()) {
          if (piste) finirPiste(son, piste);
          piste = undefined;
          return;
        }
        const voulu = moment();
        if (!piste || piste.cle !== voulu) {
          if (piste) finirPiste(son, piste);
          piste = nouvellePiste(son, voulu);
        }
        const a = piste.ambiance;
        const pas = 60 / a.tempo / 2;
        const maintenant = son.context.currentTime;
        if (prochain < maintenant) prochain = maintenant + 0.05;
        while (prochain < maintenant + AVANCE) {
          const note = noteDe(a.gamme, a.melodie[index % a.melodie.length]!);
          const basse = noteDe(a.gamme, BASSES[index % BASSES.length]!);
          if (note > 0) jouerNote(son, piste, note, prochain, pas * 2.5, a.volume);
          if (basse > 0) jouerNote(son, piste, basse + a.basse, prochain, pas * 6, a.volume * 0.8);
          prochain += pas;
          index += 1;
        }
      } catch {
        // pas de musique plutôt qu'un jeu arrêté
      }
    },
  });
}
