// npm run zip [-- <jeu>] : construit le jeu pour chaque portail, puis un zip par portail dans dist/.
// Exemple : npm run zip -- exemple  →  dist/exemple-crazygames.zip et dist/exemple-itch.zip
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "vite";
import { fabriquerZip } from "./fichier-zip.ts";
import type { EntreeZip } from "./fichier-zip.ts";
import reglages from "../portails/reglages.json" with { type: "json" };

function lister(dossier: string, prefixe = ""): EntreeZip[] {
  let entrees: EntreeZip[] = [];
  for (const nom of readdirSync(dossier).sort()) {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) entrees = entrees.concat(lister(chemin, `${prefixe}${nom}/`));
    else entrees.push({ nom: `${prefixe}${nom}`, contenu: readFileSync(chemin) });
  }
  return entrees;
}

const jeu = process.argv[2] ?? "exemple";
process.env.JEU = jeu;
let fautes = 0;
for (const portail of reglages.zip.portails) {
  await build({ mode: portail, logLevel: "warn" });
  const entrees = lister(join("dist", jeu, portail));
  for (const interdit of reglages.zip.interdits) {
    const fichier = entrees.find((entree) => Buffer.from(entree.contenu).includes(interdit));
    if (fichier) { console.error(`${jeu}-${portail} : « ${interdit} » trouvé dans ${fichier.nom} (outils de test dans un zip de portail)`); fautes++; }
  }
  const octets = entrees.reduce((total, entree) => total + entree.contenu.length, 0);
  const sortie = join("dist", `${jeu}-${portail}.zip`);
  writeFileSync(sortie, fabriquerZip(entrees));
  const mo = (octets / 1048576).toFixed(2);
  console.log(`${sortie} : ${entrees.length} fichiers, ${mo} Mo`);
  if (octets > reglages.zip.maxOctets || entrees.length > reglages.zip.maxFichiers) {
    console.error(`${sortie} dépasse la limite (${reglages.zip.maxFichiers} fichiers, ${reglages.zip.maxOctets / 1048576} Mo)`);
    fautes++;
  }
}
if (fautes > 0) process.exit(1);
