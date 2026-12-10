// Rend les musiques de fond d'un jeu en fichiers (ogg et mp3), à partir de ses partitions écrites à la main
// (section « musique » de jeux/<jeu>/web/apparence.json : mélodie et basses en degrés, une ambiance par lieu).
//   node outils/sons/musique.ts <jeu>
// Les notes sont jouées par de vrais instruments enregistrés (banque FluidR3_GM, licence MIT, paquet Ubuntu
// fluid-soundfont-gm) avec fluidsynth, puis ffmpeg : c'est ce que demande Playgama (exigence 3.3.2 : pas de son
// fabriqué par le code dans le jeu). Une boucle = 2 tours de la phrase, coupée au milieu d'un rendu de 4 tours :
// la queue du tour d'avant est dedans, la boucle se raccorde sans clic.
// Prérequis (une fois) : sudo apt-get install -y fluidsynth fluid-soundfont-gm ; ffmpeg.
import { execSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

interface Ambiance { nom: string; tempo: number; instrument: number; basseInstrument: number; volume: number; basse: number; gamme: number[]; reverb: boolean }
interface Musique { melodie: number[]; basses: number[]; couches: Ambiance[] }

const BANQUE = "/usr/share/sounds/sf2/FluidR3_GM.sf2";
const TOURS_RENDUS = 4;
const TOURS_GARDES = 2;
const NOIRE = 480; // tics par noire

const depot = fileURLToPath(new URL("../../", import.meta.url));
const jeu = process.argv[2];
if (!jeu) throw new Error("usage : node outils/sons/musique.ts <jeu>");
const M = (JSON.parse(readFileSync(join(depot, "jeux", jeu, "web/apparence.json"), "utf8")) as { musique: Musique }).musique;
const sortie = join(depot, "jeux", jeu, "web/public/sons");
mkdirSync(sortie, { recursive: true });

const vlq = (n: number): number[] => {
  const octets = [n & 0x7f];
  while ((n >>= 7) > 0) octets.unshift((n & 0x7f) | 0x80);
  return octets;
};
const noteDe = (gamme: number[], degre: number): number => (degre > 0 ? gamme[(degre - 1) % gamme.length]! : 0);

// Un fichier MIDI à une piste : mélodie (canal 0) et basse (canal 1), TOURS_RENDUS tours de la phrase.
function midi(a: Ambiance): Buffer {
  const croche = NOIRE / 2;
  const evenements: Array<[number, number[]]> = [];
  const note = (canal: number, hauteur: number, debut: number, duree: number, force: number): void => {
    evenements.push([debut, [0x90 | canal, hauteur, force]], [debut + duree, [0x80 | canal, hauteur, 0]]);
  };
  const pas = M.melodie.length;
  for (let i = 0; i < pas * TOURS_RENDUS; i++) {
    const t = i * croche;
    const n = noteDe(a.gamme, M.melodie[i % pas]!);
    const b = noteDe(a.gamme, M.basses[i % M.basses.length]!);
    if (n > 0) note(0, n, t, Math.round(croche * 1.8), 85);
    if (b > 0) note(1, b + a.basse, t, Math.round(croche * 3.6), 70);
  }
  evenements.sort((x, y) => x[0] - y[0] || (x[1][0]! & 0xf0) - (y[1][0]! & 0xf0));
  const tempo = Math.round(60_000_000 / a.tempo);
  const piste: number[] = [0, 0xff, 0x51, 3, (tempo >> 16) & 0xff, (tempo >> 8) & 0xff, tempo & 0xff, 0, 0xc0, a.instrument, 0, 0xc1, a.basseInstrument];
  let avant = 0;
  for (const [t, e] of evenements) { piste.push(...vlq(t - avant), ...e); avant = t; }
  piste.push(...vlq(NOIRE * 4), 0xff, 0x2f, 0); // une mesure de silence : la queue des dernières notes
  const entete = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, (NOIRE >> 8) & 0xff, NOIRE & 0xff];
  const taille = piste.length;
  return Buffer.from([...entete, 0x4d, 0x54, 0x72, 0x6b, (taille >> 24) & 0xff, (taille >> 16) & 0xff, (taille >> 8) & 0xff, taille & 0xff, ...piste]);
}

const travail = mkdtempSync(join(tmpdir(), "musique-"));
for (const a of M.couches) {
  const fichierMidi = join(travail, `${a.nom}.mid`);
  const wav = join(travail, `${a.nom}.wav`);
  writeFileSync(fichierMidi, midi(a));
  execSync(`fluidsynth -ni -q -R ${a.reverb ? 1 : 0} -C 0 -g 0.5 -r 44100 -F "${wav}" "${BANQUE}" "${fichierMidi}"`, { stdio: "ignore" });
  const tour = (M.melodie.length * 30) / a.tempo; // secondes : une croche = 30 / tempo
  const coupe = `-ss ${tour} -t ${tour * TOURS_GARDES}`;
  const nom = join(sortie, `musique-${a.nom}`);
  execSync(`ffmpeg -y -loglevel error -i "${wav}" ${coupe} -af loudnorm=I=-22:LRA=7:TP=-4 -ar 44100 -ac 1 -c:a libvorbis -q:a 3 "${nom}.ogg"`);
  execSync(`ffmpeg -y -loglevel error -i "${wav}" ${coupe} -af loudnorm=I=-22:LRA=7:TP=-4 -ar 44100 -ac 1 -c:a libmp3lame -b:a 80k "${nom}.mp3"`);
  console.log(`${jeu} : musique-${a.nom} (${(tour * TOURS_GARDES).toFixed(1)} s)`);
}
rmSync(travail, { recursive: true, force: true });
