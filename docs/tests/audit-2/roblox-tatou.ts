// Preuve A2 : ce que le contrôle ne vérifie pas côté Roblox, vérifié sans Roblox Studio.
//   1. le cœur de Tatou compile-t-il avec roblox-ts ? (copie hors du dépôt, même méthode que l'audit A1) ;
//   2. la copie est prête pour Rojo : les deux commandes rojo build sont écrites à la fin (rojo 7.7.1,
//      celui de commun/roblox/rokit.toml) ; l'audit les a lancées à la main, résultats dans le rapport.
// Lancer depuis la racine, après npm run roblox (pour commun/roblox/node_modules) :
//   node docs/tests/audit-2/roblox-tatou.ts
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const depot = fileURLToPath(new URL("../../../", import.meta.url));
const tmp = join(tmpdir(), "audit2-roblox");
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

function lancer(cmd: string, args: string[], cwd: string): { code: number; sortie: string } {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8" });
  return { code: r.status ?? -1, sortie: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim() };
}
const fichiers = (dossier: string, fin: string): string[] => existsSync(dossier) ? readdirSync(dossier, { recursive: true }).map(String).filter((f) => f.endsWith(fin)).sort() : [];

// 1. Copie : même arborescence que le dépôt (les imports relatifs restent justes), Tatou ajouté à rootDirs et include.
const roblox = join(tmp, "commun/roblox");
cpSync(join(depot, "commun/coeur"), join(tmp, "commun/coeur"), { recursive: true });
cpSync(join(depot, "jeux/tatou/coeur"), join(tmp, "jeux/tatou/coeur"), { recursive: true });
mkdirSync(roblox, { recursive: true });
for (const f of ["src", "include", "default.project.json", "tsconfig.json", "package.json"]) {
  if (existsSync(join(depot, "commun/roblox", f))) cpSync(join(depot, "commun/roblox", f), join(roblox, f), { recursive: true });
}
symlinkSync(join(depot, "commun/roblox/node_modules"), join(roblox, "node_modules"));
const ts = JSON.parse(readFileSync(join(roblox, "tsconfig.json"), "utf8"));
ts.compilerOptions.rootDirs = ["src", "../coeur", "../../jeux/tatou/coeur"];
ts.include = ["src", "../coeur", "../../jeux/tatou/coeur"];
ts.exclude = ["../coeur/tests", "../../jeux/tatou/coeur/tests"];
writeFileSync(join(roblox, "tsconfig.json"), JSON.stringify(ts, null, 1));
// La racine commune des rootDirs remonte d'un cran : la sortie passe de out/coeur à out/commun/coeur.
const projet = JSON.parse(readFileSync(join(roblox, "default.project.json"), "utf8"));
projet.tree.ServerScriptService.usine.$path = "out/commun/roblox/src/serveur";
projet.tree.ReplicatedStorage.coeur.$path = "out/commun/coeur";
projet.tree.ReplicatedStorage.tatou = { $path: "out/jeux/tatou/coeur" };
delete projet.tree.ReplicatedStorage.partage; // ce dossier n'existe pas (voir l'étape 2)
writeFileSync(join(roblox, "default.project.json"), JSON.stringify(projet, null, 1));

const compil = lancer(join(roblox, "node_modules/.bin/rbxtsc"), [], roblox);
const tatou = fichiers(join(roblox, "out/jeux/tatou/coeur"), ".luau");
console.log(`1. roblox-ts sur le cœur de Tatou : code ${compil.code}, ${tatou.length} fichiers .luau (${tatou.join(", ")})`);
if (compil.sortie) console.log(compil.sortie.split("\n").slice(0, 10).join("\n"));

// 2. Rojo : les deux commandes, à lancer dans un terminal où rojo est installé (rokit install dans commun/roblox).
console.log("2. Rojo, à lancer à la main :");
console.log(`   dans commun/roblox du dépôt : rojo build default.project.json -o ${join(tmp, "depot.rbxl")}`);
console.log(`   dans ${roblox} : rojo build default.project.json -o ${join(tmp, "tatou.rbxl")}`);
