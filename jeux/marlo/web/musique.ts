// La musique de Marlo : une boîte à musique jouée en code (aucun fichier, rien à créditer), une boucle douce par
// eau. Même phrase partout (un clapotis qui se balance), mais gamme, tempo, timbre et écho changent avec l'eau
// regardée ; la nuit, tout ralentit, baisse et s'assourdit (fondu de 2 s à chaque changement).
// Elle passe par le bus de commun/web/son.ts, donc par le son de Phaser : coupée avec lui (bouton son, pub,
// réglage du portail) et muette tant que le joueur n'a pas touché l'écran. Jamais forte : à peu près la moitié
// des bruitages. Ce sont des timbres, pas des chiffres de jeu : ils restent ici.
import type Phaser from "phaser";
import { busSon, sonPret } from "../../../commun/web/son.ts";

const AVANCE = 0.3; // secondes de notes préparées à l'avance
const VOLUME = 0.4;
const FONDU = 2;
// La nuit : plus lent, plus bas, plus sourd.
const NUIT = { tempo: 0.8, volume: 0.6, filtre: 1200 };
const FILTRE_JOUR = 8000;

// Degrés de la gamme (0 = silence), 32 croches : une vague qui monte, une vague qui redescend.
const MELODIE = [1, 0, 0, 3, 5, 0, 4, 0, 3, 0, 0, 2, 1, 0, 0, 0, 3, 0, 0, 5, 6, 0, 5, 0, 4, 0, 0, 3, 2, 0, 0, 0];
const BASSES = [1, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0];

interface Ambiance {
  nom: string;
  tempo: number;
  forme: OscillatorType;
  volume: number;
  basse: number; // demi-tons sous la mélodie
  gamme: number[]; // notes MIDI
  echo: { retard: number; retour: number };
}

// Une par eau, dans l'ordre de la fiche.
const EAUX: Ambiance[] = [
  // Étang : tranquille, chaud (fa majeur pentatonique).
  { nom: "etang", tempo: 84, forme: "triangle", volume: 0.06, basse: -12, gamme: [65, 67, 69, 72, 74, 77, 79, 81], echo: { retard: 0, retour: 0 } },
  // Rivière : un peu plus allant, comme le courant (sol majeur).
  { nom: "riviere", tempo: 98, forme: "triangle", volume: 0.06, basse: -12, gamme: [67, 69, 71, 74, 76, 79, 81, 83], echo: { retard: 0, retour: 0 } },
  // Lac : large, un peu d'écho (ré majeur, doux).
  { nom: "lac", tempo: 78, forme: "sine", volume: 0.07, basse: -12, gamme: [62, 64, 66, 69, 71, 74, 76, 78], echo: { retard: 0.32, retour: 0.25 } },
  // Récif : lumineux, ensoleillé (la lydien).
  { nom: "recif", tempo: 92, forme: "triangle", volume: 0.055, basse: -12, gamme: [69, 71, 73, 75, 76, 78, 80, 81], echo: { retard: 0.24, retour: 0.2 } },
  // Abysses : lent, profond, beaucoup d'écho, mais jamais inquiétant (mi mineur pentatonique).
  { nom: "abysses", tempo: 64, forme: "sine", volume: 0.05, basse: -24, gamme: [64, 67, 69, 71, 74, 76, 79, 81], echo: { retard: 0.45, retour: 0.38 } },
];

const frequence = (note: number): number => 440 * Math.pow(2, (note - 69) / 12);
const noteDe = (gamme: number[], degre: number): number => (degre > 0 ? gamme[(degre - 1) % gamme.length]! : 0);

interface Piste { cle: string; gain: GainNode; ambiance: Ambiance; nuit: boolean }

// eau() : le numéro de l'eau à l'écran (0 = l'Étang) ; nuit() : il fait nuit ; coupee() : la musique est coupée.
export function lancerMusique(scene: Phaser.Scene, eau: () => number, nuit: () => boolean, coupee: () => boolean = () => false): void {
  let prochain = 0;
  let index = 0;
  let piste: Piste | undefined;

  const nouvellePiste = (son: Phaser.Sound.WebAudioSoundManager, indice: number, deNuit: boolean): Piste => {
    const contexte = son.context;
    const ambiance = EAUX[Math.max(0, Math.min(indice, EAUX.length - 1))]!;
    const gain = contexte.createGain();
    const filtre = contexte.createBiquadFilter();
    filtre.type = "lowpass";
    filtre.frequency.value = deNuit ? NUIT.filtre : FILTRE_JOUR;
    const maintenant = contexte.currentTime;
    gain.gain.setValueAtTime(0, maintenant);
    gain.gain.linearRampToValueAtTime(VOLUME * (deNuit ? NUIT.volume : 1), maintenant + FONDU);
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
    return { cle: `${indice}|${deNuit}`, gain, ambiance, nuit: deNuit };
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
        const voulu = eau();
        const deNuit = nuit();
        if (!piste || piste.cle !== `${voulu}|${deNuit}`) {
          if (piste) finirPiste(son, piste);
          piste = nouvellePiste(son, voulu, deNuit);
        }
        const a = piste.ambiance;
        const pas = 60 / (a.tempo * (piste.nuit ? NUIT.tempo : 1)) / 2; // une croche
        const maintenant = son.context.currentTime;
        if (prochain < maintenant) prochain = maintenant + 0.05;
        while (prochain < maintenant + AVANCE) {
          const note = noteDe(a.gamme, MELODIE[index % MELODIE.length]!);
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
