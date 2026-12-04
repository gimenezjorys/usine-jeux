// La musique de Zou : une boîte à musique jouée en code (aucun fichier, rien à créditer), une boucle douce par
// jardin. Même mélodie partout, mais gamme, tempo, timbre et écho changent avec le jardin regardé (fondu de 2 s).
// Elle passe par le bus de commun/web/son.ts, donc par le son de Phaser : coupée avec lui (bouton son, pub,
// réglage du portail) et muette tant que le joueur n'a pas touché l'écran. Jamais forte : à peu près la moitié
// des bruitages. Ce sont des timbres, pas des chiffres de jeu : ils restent ici.
import type Phaser from "phaser";
import { busSon, sonPret } from "../../../commun/web/son.ts";

const AVANCE = 0.3; // secondes de notes préparées à l'avance
const VOLUME = 0.45;
const FONDU = 2;

// Degrés de la gamme (0 = silence), 32 croches : une phrase qui se balance, puis une réponse.
const MELODIE = [1, 0, 3, 0, 5, 0, 3, 4, 5, 0, 6, 5, 3, 0, 2, 0, 1, 0, 3, 0, 5, 0, 8, 6, 5, 0, 3, 4, 2, 0, 1, 0];
const BASSES = [1, 0, 0, 0, 5, 0, 0, 0, 4, 0, 0, 0, 5, 0, 0, 0, 1, 0, 0, 0, 5, 0, 0, 0, 4, 0, 0, 0, 2, 0, 0, 0];

interface Ambiance {
  nom: string;
  tempo: number;
  forme: OscillatorType;
  volume: number;
  basse: number; // demi-tons sous la mélodie
  gamme: number[]; // notes MIDI
  echo: { retard: number; retour: number };
}

// Une par jardin, dans l'ordre de la fiche.
const JARDINS: Ambiance[] = [
  // Potager : gai, sautillant (do majeur pentatonique).
  { nom: "potager", tempo: 100, forme: "triangle", volume: 0.065, basse: -12, gamme: [72, 74, 76, 79, 81, 84, 86, 88], echo: { retard: 0, retour: 0 } },
  // Verger : chaud et tranquille (fa majeur).
  { nom: "verger", tempo: 90, forme: "sine", volume: 0.07, basse: -12, gamme: [65, 67, 69, 72, 74, 77, 79, 81], echo: { retard: 0, retour: 0 } },
  // Serre : lumineux, un peu d'écho sous le verre (sol lydien).
  { nom: "serre", tempo: 94, forme: "triangle", volume: 0.06, basse: -12, gamme: [67, 69, 71, 73, 74, 76, 78, 79], echo: { retard: 0.28, retour: 0.2 } },
  // Jardin lunaire : lent, aérien, beaucoup d'écho (mi mineur pentatonique, très aigu).
  { nom: "lunaire", tempo: 72, forme: "sine", volume: 0.05, basse: -24, gamme: [76, 79, 81, 83, 86, 88, 91, 93], echo: { retard: 0.4, retour: 0.35 } },
  // Jardin volcan : plus grave et mystérieux, mais toujours doux (ré dorien).
  { nom: "volcan", tempo: 80, forme: "triangle", volume: 0.05, basse: -12, gamme: [62, 64, 65, 67, 69, 71, 72, 74], echo: { retard: 0, retour: 0 } },
];

const frequence = (note: number): number => 440 * Math.pow(2, (note - 69) / 12);
const noteDe = (gamme: number[], degre: number): number => (degre > 0 ? gamme[(degre - 1) % gamme.length]! : 0);

interface Piste { indice: number; gain: GainNode; ambiance: Ambiance }

// jardin() : le numéro du jardin à l'écran (0 = le Potager) ; coupee() : le joueur a coupé la musique (réglages).
export function lancerMusique(scene: Phaser.Scene, jardin: () => number, coupee: () => boolean = () => false): void {
  let prochain = 0;
  let index = 0;
  let piste: Piste | undefined;

  const nouvellePiste = (son: Phaser.Sound.WebAudioSoundManager, indice: number): Piste => {
    const contexte = son.context;
    const ambiance = JARDINS[Math.max(0, Math.min(indice, JARDINS.length - 1))]!;
    const gain = contexte.createGain();
    const maintenant = contexte.currentTime;
    gain.gain.setValueAtTime(0, maintenant);
    gain.gain.linearRampToValueAtTime(VOLUME, maintenant + FONDU);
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
    ancienne.gain.gain.linearRampToValueAtTime(0, maintenant + FONDU);
    scene.time.delayedCall((FONDU + 3) * 1000, () => ancienne.gain.disconnect());
  };

  // Une note de boîte à musique : attaque nette, longue extinction.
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
        const voulu = jardin();
        if (!piste || piste.indice !== voulu) {
          if (piste) finirPiste(son, piste);
          piste = nouvellePiste(son, voulu);
        }
        const a = piste.ambiance;
        const pas = 60 / a.tempo / 2; // une croche
        const maintenant = son.context.currentTime;
        if (prochain < maintenant) prochain = maintenant + 0.05;
        while (prochain < maintenant + AVANCE) {
          const note = noteDe(a.gamme, MELODIE[index % MELODIE.length]!);
          const basse = noteDe(a.gamme, BASSES[index % BASSES.length]!);
          if (note > 0) jouerNote(son, piste, note, prochain, pas * 2.2, a.volume);
          if (basse > 0) jouerNote(son, piste, basse + a.basse, prochain, pas * 4, a.volume * 0.8);
          prochain += pas;
          index += 1;
        }
      } catch {
        // pas de musique plutôt qu'un jeu arrêté
      }
    },
  });
}
