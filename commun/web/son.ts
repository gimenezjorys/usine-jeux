// Petits sons fabriqués en code (aucun fichier audio) : une boîte à sons pour tous les jeux.
// Une recette est faite de couches (une note qui glisse, ou un bruit filtré), chacune avec son enveloppe
// attaque-déclin. Tout passe par un bus général (un compresseur doux) branché sur le son de Phaser :
// coupé avec lui (bouton son, pub, réglage du portail), et muet tant que le joueur n'a pas touché l'écran
// (docs/pieges.md, n° 2). Au plus 8 voix en même temps : les plus anciennes sont coupées.
import type Phaser from "phaser";

// L'ancienne recette d'une seule note (toujours acceptée par jouerSon).
export interface RecetteSon {
  frequence: number; // Hz au début
  fin: number; // Hz à la fin
  duree: number; // secondes
  forme: OscillatorType; // "sine", "square", "triangle" ou "sawtooth"
  volume: number; // 0 à 1
}

export interface Filtre {
  type: BiquadFilterType; // "lowpass", "highpass" ou "bandpass"
  frequence: number; // Hz au début
  fin?: number; // Hz à la fin (sinon fixe)
  q?: number;
}

// Une couche : une note (forme d'onde) ou un bruit blanc, avec son filtre et son enveloppe.
export interface CoucheSon {
  bruit?: boolean; // un bruit blanc au lieu d'une note (la terre qui s'effrite, la roche qui craque)
  frequence?: number; // Hz au début (note) ; pour un bruit : vitesse de lecture (1 = normal)
  fin?: number; // Hz à la fin
  duree: number; // secondes
  forme?: OscillatorType;
  volume: number; // 0 à 1
  attaque?: number; // secondes de montée (0,005 par défaut)
  retard?: number; // secondes avant le début
  filtre?: Filtre;
}

export interface Recette {
  couches: CoucheSon[];
  variation?: number; // écart de hauteur au hasard (0,03 = ± 3 %)
}

export interface Options {
  demiTons?: number; // monte (ou descend) toute la recette
  retard?: number; // secondes avant le début
  volume?: number; // multiplie le volume
}

const VOIX_MAX = 8;
const VARIATION = 0.03;

interface Voix { fin: number; gain: GainNode }
interface Bus { entree: GainNode; destination: AudioNode; bruit: AudioBuffer; voix: Voix[] }
const busDe = new WeakMap<AudioContext, Bus>();

// Le son de Phaser, s'il peut jouer maintenant (sinon undefined).
export function sonPret(jeu: Phaser.Game): Phaser.Sound.WebAudioSoundManager | undefined {
  const son = jeu.sound as Phaser.Sound.WebAudioSoundManager;
  if (!son?.context || son.locked || son.mute || son.context.state !== "running") return undefined;
  return son;
}

// Le bus général (créé une fois par contexte audio) : entrée -> compresseur doux -> son de Phaser.
export function busSon(son: Phaser.Sound.WebAudioSoundManager): GainNode {
  const contexte = son.context;
  let bus = busDe.get(contexte);
  if (!bus || bus.destination !== son.destination) {
    const entree = contexte.createGain();
    const compresseur = contexte.createDynamicsCompressor();
    compresseur.threshold.value = -18;
    compresseur.knee.value = 12;
    compresseur.ratio.value = 3;
    compresseur.attack.value = 0.005;
    compresseur.release.value = 0.2;
    entree.connect(compresseur).connect(son.destination);
    const bruit = contexte.createBuffer(1, contexte.sampleRate, contexte.sampleRate);
    const donnees = bruit.getChannelData(0);
    for (let i = 0; i < donnees.length; i++) donnees[i] = Math.random() * 2 - 1;
    bus = { entree, destination: son.destination, bruit, voix: [] };
    busDe.set(contexte, bus);
  }
  return bus.entree;
}

// Le son repart au premier toucher après une interruption (appel, autre onglet, iPhone).
const reveilles = new WeakSet<Phaser.Game>();
export function reveillerAuToucher(jeu: Phaser.Game): void {
  if (reveilles.has(jeu)) return; // une seule fois par jeu (la scène peut redémarrer)
  reveilles.add(jeu);
  const reveiller = (): void => {
    const son = jeu.sound as Phaser.Sound.WebAudioSoundManager;
    const etat = son?.context?.state as string | undefined;
    if (etat === "suspended" || etat === "interrupted") son.context.resume().catch(() => undefined);
  };
  for (const nom of ["pointerdown", "touchend"]) window.addEventListener(nom, reveiller, { passive: true });
}

// L'ancienne façon : une note qui glisse.
export function jouerSon(jeu: Phaser.Game, recette: RecetteSon): void {
  jouer(jeu, { couches: [recette], variation: 0 });
}

// Joue une recette (toutes ses couches ensemble, comme une seule voix).
export function jouer(jeu: Phaser.Game, recette: Recette, options: Options = {}): void {
  const son = sonPret(jeu);
  if (!son) return;
  try {
    const contexte = son.context;
    const entree = busSon(son);
    const bus = busDe.get(contexte)!;
    const debut = contexte.currentTime + (options.retard ?? 0);
    const variation = recette.variation ?? VARIATION;
    const hauteur = Math.pow(2, (options.demiTons ?? 0) / 12) * (1 + (Math.random() * 2 - 1) * variation);
    const voix = contexte.createGain();
    voix.gain.value = options.volume ?? 1;
    voix.connect(entree);
    let fin = debut;
    for (const couche of recette.couches) fin = Math.max(fin, jouerCouche(contexte, bus.bruit, voix, couche, debut, hauteur));
    garderVoix(bus, { fin, gain: voix }, contexte.currentTime);
  } catch {
    // pas de son plutôt qu'un jeu arrêté
  }
}

// Au plus VOIX_MAX voix : les plus anciennes s'éteignent vite.
function garderVoix(bus: Bus, nouvelle: Voix, maintenant: number): void {
  for (const v of bus.voix) if (v.fin + 0.1 < maintenant) v.gain.disconnect();
  bus.voix = bus.voix.filter((v) => v.fin + 0.1 >= maintenant);
  while (bus.voix.length >= VOIX_MAX) {
    const vieille = bus.voix.shift()!;
    vieille.gain.gain.cancelScheduledValues(maintenant);
    vieille.gain.gain.setValueAtTime(vieille.gain.gain.value, maintenant);
    vieille.gain.gain.linearRampToValueAtTime(0, maintenant + 0.03);
    setTimeout(() => vieille.gain.disconnect(), 100);
  }
  bus.voix.push(nouvelle);
}

// Une couche : source (note ou bruit) -> filtre -> enveloppe -> voix. Renvoie l'heure de fin.
function jouerCouche(contexte: AudioContext, bruit: AudioBuffer, sortie: AudioNode, c: CoucheSon, depart: number, hauteur: number): number {
  const debut = depart + (c.retard ?? 0);
  const fin = debut + c.duree;
  let source: AudioScheduledSourceNode;
  if (c.bruit) {
    const lecteur = contexte.createBufferSource();
    lecteur.buffer = bruit;
    lecteur.loop = true;
    lecteur.playbackRate.value = (c.frequence ?? 1) * hauteur;
    source = lecteur;
  } else {
    const note = contexte.createOscillator();
    note.type = c.forme ?? "sine";
    note.frequency.setValueAtTime((c.frequence ?? 440) * hauteur, debut);
    note.frequency.exponentialRampToValueAtTime(Math.max(1, (c.fin ?? c.frequence ?? 440) * hauteur), fin);
    source = note;
  }
  let dernier: AudioNode = source;
  if (c.filtre) {
    const filtre = contexte.createBiquadFilter();
    filtre.type = c.filtre.type;
    filtre.Q.value = c.filtre.q ?? 1;
    filtre.frequency.setValueAtTime(c.filtre.frequence, debut);
    if (c.filtre.fin) filtre.frequency.exponentialRampToValueAtTime(Math.max(1, c.filtre.fin), fin);
    dernier = dernier.connect(filtre);
  }
  const enveloppe = contexte.createGain();
  const attaque = Math.min(c.attaque ?? 0.005, c.duree / 2);
  enveloppe.gain.setValueAtTime(0.0001, debut);
  enveloppe.gain.exponentialRampToValueAtTime(Math.max(0.0001, c.volume), debut + attaque);
  enveloppe.gain.exponentialRampToValueAtTime(0.0001, fin);
  dernier.connect(enveloppe).connect(sortie);
  source.start(debut);
  source.stop(fin + 0.02);
  source.onended = () => enveloppe.disconnect();
  return fin;
}
