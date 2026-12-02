// Compile le cœur de chaque jeu (jeux/*/coeur) avec roblox-ts, dans une copie temporaire hors du dépôt.
// Même méthode que docs/tests/audit-2/roblox-tatou.ts : la copie garde l'arborescence du dépôt (les imports
// relatifs restent justes), chaque cœur est ajouté à rootDirs et include, et à l'arbre de Rojo.
// Lancé par npm run roblox, après npm ci dans commun/roblox (il faut commun/roblox/node_modules).
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const depot = process.cwd();
const jeux = readdirSync("jeux").filter((jeu) => existsSync(join("jeux", jeu, "coeur"))).sort();
if (jeux.length === 0) {
  console.log("Aucun jeux/*/coeur à compiler pour Roblox.");
  process.exit(0);
}

const tmp = join(tmpdir(), "usine-roblox-jeux");
rmSync(tmp, { recursive: true, force: true });
const roblox = join(tmp, "commun/roblox");
mkdirSync(roblox, { recursive: true });
cpSync(join(depot, "commun/coeur"), join(tmp, "commun/coeur"), { recursive: true });
for (const f of ["src", "include", "default.project.json", "tsconfig.json", "package.json"]) {
  if (existsSync(join(depot, "commun/roblox", f))) cpSync(join(depot, "commun/roblox", f), join(roblox, f), { recursive: true });
}
for (const jeu of jeux) cpSync(join(depot, "jeux", jeu, "coeur"), join(tmp, "jeux", jeu, "coeur"), { recursive: true });
// « junction » : un lien de dossier qui marche aussi sous Windows sans droits d'administrateur.
symlinkSync(join(depot, "commun/roblox/node_modules"), join(roblox, "node_modules"), "junction");

const coeurs = jeux.map((jeu) => `../../jeux/${jeu}/coeur`);
const config = JSON.parse(readFileSync(join(roblox, "tsconfig.json"), "utf8"));
config.compilerOptions.rootDirs = ["src", "../coeur", ...coeurs];
config.include = ["src", "../coeur", ...coeurs];
config.exclude = ["../coeur/tests", ...coeurs.map((c) => `${c}/tests`)];
writeFileSync(join(roblox, "tsconfig.json"), JSON.stringify(config, undefined, 1));
// La racine commune des rootDirs remonte d'un cran : out/coeur devient out/commun/coeur.
const projet = JSON.parse(readFileSync(join(roblox, "default.project.json"), "utf8"));
projet.tree.ServerScriptService.usine.$path = "out/commun/roblox/src/serveur";
projet.tree.ReplicatedStorage.coeur.$path = "out/commun/coeur";
for (const jeu of jeux) projet.tree.ReplicatedStorage[jeu] = { $path: `out/jeux/${jeu}/coeur` };
writeFileSync(join(roblox, "default.project.json"), JSON.stringify(projet, undefined, 1));

const cli = join(roblox, "node_modules/roblox-ts/out/CLI/cli.js");
const compil = spawnSync(process.execPath, [cli], { cwd: roblox, encoding: "utf8" });
const sortie = `${compil.stdout ?? ""}${compil.stderr ?? ""}`.trim();
if (sortie) console.log(sortie);
let fautes = compil.status === 0 ? 0 : 1;
for (const jeu of jeux) {
  const dossier = join(roblox, "out/jeux", jeu, "coeur");
  const luau = existsSync(dossier) ? readdirSync(dossier, { recursive: true }).map(String).filter((f) => f.endsWith(".luau")) : [];
  console.log(`roblox-ts, jeux/${jeu}/coeur : ${luau.length} fichiers .luau`);
  if (luau.length === 0) fautes++;
}
if (fautes > 0) {
  console.error("Le cœur d'un jeu ne compile pas pour Roblox.");
  process.exit(1);
}
