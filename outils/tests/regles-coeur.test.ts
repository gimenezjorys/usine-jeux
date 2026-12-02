// Les 9 trous de l'audit (docs/tests/audit-2026-12-02.md, n° 6) : chacun doit être refusé,
// et le vrai cœur doit passer.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { verifierTexte } from "../regles-coeur.ts";

const trous = fileURLToPath(new URL("./trous/", import.meta.url));

test("les 9 trous de l'audit sont tous refusés", () => {
  const noms = readdirSync(trous).filter((n) => n.endsWith(".ts"));
  assert.equal(noms.length, 9);
  for (const nom of noms) {
    const chemin = join(trous, nom);
    assert.ok(verifierTexte(chemin, readFileSync(chemin, "utf8")).length > 0, `${nom} n'est pas refusé`);
  }
});

test("un nom de propriété ou un import relatif ne sont pas des fautes", () => {
  const texte = 'import { a } from "./a.ts";\nexport const p = { Math: 1, date: a };\nexport const d = p.Math;\nexport type T = typeof p;\n';
  assert.deepEqual(verifierTexte("essai.ts", texte), []);
});
