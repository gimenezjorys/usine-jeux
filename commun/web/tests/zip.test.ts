import { test } from "node:test";
import assert from "node:assert/strict";
import { inflateRawSync } from "node:zlib";
import { fabriquerZip } from "../fichier-zip.ts";

test("le zip contient chaque fichier, relisible", () => {
  const contenu = Buffer.from("<html>bonjour</html>".repeat(50));
  const zip = fabriquerZip([
    { nom: "index.html", contenu },
    { nom: "assets/jeu.js", contenu: Buffer.from("console.log(1)") },
  ]);
  const fin = zip.length - 22;
  assert.equal(zip.readUInt32LE(fin), 0x06054b50);
  assert.equal(zip.readUInt16LE(fin + 10), 2);
  const tailleCompressee = zip.readUInt32LE(18);
  const longueurNom = zip.readUInt16LE(26);
  assert.equal(zip.toString("utf8", 30, 30 + longueurNom), "index.html");
  const donnees = zip.subarray(30 + longueurNom, 30 + longueurNom + tailleCompressee);
  assert.deepEqual(inflateRawSync(donnees), contenu);
});
