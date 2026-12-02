// Construit et zippe chaque jeu web (jeux/*/web) pour chaque portail, avec les limites de taille :
// npm run zip -- <jeu> pour chacun. Les zips restent dans dist/, hors du dépôt.
import { existsSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const jeux = readdirSync("jeux").filter((jeu) => existsSync(join("jeux", jeu, "web", "index.html"))).sort();
let fautes = 0;
for (const jeu of jeux) {
  console.log(`Construction et zips de ${jeu}…`);
  const r = spawnSync(process.execPath, ["commun/web/zip.ts", jeu], { stdio: "inherit" });
  if (r.status !== 0) { console.error(`${jeu} : construction ou zip en échec`); fautes++; }
}
if (fautes > 0) process.exit(1);
console.log(`${jeux.length} jeux construits et zippés.`);
