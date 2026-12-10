// Copie les bruitages d'un jeu (section « bruitages » de jeux/<jeu>/web/apparence.json) depuis le kit de sons
// libres « SFX Kit by Wyzowl » (CC0 1.0, https://github.com/wyzowl/sfx-kit ; aussi dans le paquet npm
// @fastmotion/sfx, en FLAC) vers jeux/<jeu>/web/public/sons/<id>.ogg et .mp3 (mono, 44,1 kHz).
//   npm pack @fastmotion/sfx --ignore-scripts && tar xzf fastmotion-sfx-*.tgz
//   node outils/sons/bruitages.ts <jeu> <dossier du paquet, par exemple package>
// Des sons enregistrés, pas fabriqués par le code : Playgama l'exige (exigence 3.3.2).
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const depot = fileURLToPath(new URL("../../", import.meta.url));
const [jeu, kit] = process.argv.slice(2);
if (!jeu || !kit) throw new Error("usage : node outils/sons/bruitages.ts <jeu> <dossier du kit>");
const catalogue = JSON.parse(readFileSync(join(kit, "sounds.json"), "utf8")) as { sounds: Array<{ id: string; file: string }> };
const fichiers = new Map(catalogue.sounds.map((s) => [s.id, join(kit, s.file)]));
const bruitages = (JSON.parse(readFileSync(join(depot, "jeux", jeu, "web/apparence.json"), "utf8")) as { bruitages: Record<string, unknown> }).bruitages;

// Tous les identifiants cités (un seul, ou un par couche ou par jardin).
const ids = new Set<string>();
for (const [cle, valeur] of Object.entries(bruitages)) {
  if (cle.startsWith("_")) continue;
  const fichier = (valeur as { fichier: string | string[] }).fichier;
  for (const id of Array.isArray(fichier) ? fichier : [fichier]) ids.add(id);
}
const sortie = join(depot, "jeux", jeu, "web/public/sons");
mkdirSync(sortie, { recursive: true });
for (const id of ids) {
  const source = fichiers.get(id);
  if (!source) throw new Error(`son inconnu du kit : ${id}`);
  execSync(`ffmpeg -y -loglevel error -i "${source}" -ar 44100 -ac 1 -c:a libvorbis -q:a 4 "${join(sortie, id)}.ogg"`);
  execSync(`ffmpeg -y -loglevel error -i "${source}" -ar 44100 -ac 1 -c:a libmp3lame -b:a 96k "${join(sortie, id)}.mp3"`);
}
console.log(`${jeu} : ${ids.size} bruitages dans ${sortie}`);
