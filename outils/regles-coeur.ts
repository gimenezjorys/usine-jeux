// Vérifie que le cœur respecte docs/regles-coeur.md (ce qui se voit dans le texte du code).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const interdits: Array<[string, string]> = [
  ["Date.", "Date"], ["new Date", "Date"], ["Math.", "Math (absent de roblox-ts)"], ["typeof", "typeof (absent de roblox-ts)"], ["performance.", "performance"],
  ["setTimeout", "setTimeout"], ["setInterval", "setInterval"], ["console.", "console"],
  ["null", "null"], ["JSON.", "JSON"], ["window.", "window"], ["document.", "document"],
  ["localStorage", "localStorage"], ["RegExp", "expression régulière"], ["game:GetService", "service Roblox"],
];

function fichiers(dossier: string): string[] {
  let liste: string[] = [];
  for (const nom of readdirSync(dossier)) {
    const chemin = join(dossier, nom);
    if (nom === "tests" || nom === "node_modules") continue;
    if (statSync(chemin).isDirectory()) liste = liste.concat(fichiers(chemin));
    else if (nom.endsWith(".ts")) liste.push(chemin);
  }
  return liste;
}

const dossiers = ["commun/coeur"];
try {
  for (const jeu of readdirSync("jeux")) {
    const coeur = join("jeux", jeu, "coeur");
    try { if (statSync(coeur).isDirectory()) dossiers.push(coeur); } catch { /* pas de cœur */ }
  }
} catch { /* pas de jeux */ }

let fautes = 0;
for (const dossier of dossiers) {
  for (const chemin of fichiers(dossier)) {
    readFileSync(chemin, "utf8").split("\n").forEach((ligne, i) => {
      const code = ligne.replace(/\/\/.*$/, "");
      for (const [motif, nom] of interdits) {
        if (code.includes(motif)) { console.error(`${chemin}:${i + 1} : ${nom} interdit dans le cœur`); fautes++; }
      }
    });
  }
}
if (fautes > 0) process.exit(1);
console.log("Règles du cœur respectées.");
