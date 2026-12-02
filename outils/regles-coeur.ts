// Vérifie que le cœur respecte docs/regles-coeur.md, en lisant le code avec l'API de TypeScript
// (et non plus le texte ligne par ligne : `const M = Math` ou `/ab+c/` ne passent plus).
// Lancer : node outils/regles-coeur.ts            (tout commun/coeur et chaque jeux/*/coeur)
//          node outils/regles-coeur.ts <fichier…> (seulement ces fichiers)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

// Noms globaux absents de roblox-ts ou qui rendent le cœur impur (temps, hasard, affichage).
const nomsInterdits = new Set([
  "Math", "Date", "console", "JSON", "globalThis", "window", "document", "localStorage", "sessionStorage",
  "performance", "setTimeout", "setInterval", "clearTimeout", "clearInterval", "requestAnimationFrame",
  "RegExp", "require", "process", "eval", "Function", "fetch", "navigator", "self", "global",
]);

// Un identifiant qui n'est que le nom d'une propriété (`p.date`, `{ Math: 1 }`) n'est pas le global.
function estNomDePropriete(n: ts.Identifier): boolean {
  const parent = n.parent;
  if (ts.isPropertyAccessExpression(parent) && parent.name === n) return true;
  if ((ts.isPropertyAssignment(parent) || ts.isPropertySignature(parent) || ts.isPropertyDeclaration(parent)
    || ts.isMethodDeclaration(parent) || ts.isMethodSignature(parent)) && parent.name === n) return true;
  if (ts.isQualifiedName(parent) && parent.right === n) return true;
  return false;
}

function estRelatif(specifieur: ts.Expression | undefined): boolean {
  return specifieur !== undefined && ts.isStringLiteral(specifieur) && specifieur.text.startsWith(".");
}

function faute(n: ts.Node): string | undefined {
  if (ts.isIdentifier(n) && nomsInterdits.has(n.text) && !estNomDePropriete(n)) return n.text;
  switch (n.kind) {
    case ts.SyntaxKind.NullKeyword: return "null";
    case ts.SyntaxKind.RegularExpressionLiteral: return "expression régulière";
    case ts.SyntaxKind.TypeOfExpression: return "typeof (absent de roblox-ts)";
    case ts.SyntaxKind.ForInStatement: return "for…in (absent de roblox-ts)";
    case ts.SyntaxKind.DeleteExpression: return "delete (absent de roblox-ts)";
    case ts.SyntaxKind.GetAccessor: return "accesseur get (absent de roblox-ts)";
    case ts.SyntaxKind.SetAccessor: return "accesseur set (absent de roblox-ts)";
  }
  if (ts.isHeritageClause(n) && n.token === ts.SyntaxKind.ExtendsKeyword && ts.isClassLike(n.parent)) return "class … extends";
  if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && !estRelatif(n.moduleSpecifier)) return "import non relatif";
  if (ts.isImportEqualsDeclaration(n)) return "import … = require";
  if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) return "import() dynamique";
  return undefined;
}

// Rend la liste des fautes d'un fichier, sous la forme « chemin:ligne : quoi interdit dans le cœur ».
export function verifierTexte(chemin: string, texte: string): string[] {
  const source = ts.createSourceFile(chemin, texte, ts.ScriptTarget.ESNext, true, ts.ScriptKind.TS);
  const fautes: string[] = [];
  const visiter = (n: ts.Node): void => {
    const quoi = faute(n);
    if (quoi !== undefined) {
      const ligne = source.getLineAndCharacterOfPosition(n.getStart(source)).line + 1;
      fautes.push(`${chemin}:${ligne} : ${quoi} interdit dans le cœur`);
    }
    ts.forEachChild(n, visiter);
  };
  visiter(source);
  return fautes;
}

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

function dossiersDuCoeur(): string[] {
  const dossiers = ["commun/coeur"];
  for (const jeu of readdirSync("jeux")) {
    const coeur = join("jeux", jeu, "coeur");
    try { if (statSync(coeur).isDirectory()) dossiers.push(coeur); } catch { /* pas de cœur */ }
  }
  return dossiers;
}

if (import.meta.main) {
  const demandes = process.argv.slice(2);
  const liste = demandes.length > 0 ? demandes : dossiersDuCoeur().flatMap(fichiers);
  const fautes = liste.flatMap((chemin) => verifierTexte(chemin, readFileSync(chemin, "utf8")));
  for (const f of fautes) console.error(f);
  if (fautes.length > 0) process.exit(1);
  console.log(`Règles du cœur respectées (${liste.length} fichiers).`);
}
