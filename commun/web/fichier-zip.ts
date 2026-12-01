// Fabrique un fichier .zip en Node, sans programme externe (marche aussi sous Windows).
// Format : un en-tête local par fichier, puis le répertoire central, puis la fin de répertoire.
import { crc32, deflateRawSync } from "node:zlib";

export interface EntreeZip {
  nom: string; // chemin dans le zip, avec des « / »
  contenu: Uint8Array;
}

const DATE_FIXE = 0x21; // 1er janvier 1980 : le même jeu donne toujours le même zip

export function fabriquerZip(entrees: EntreeZip[]): Buffer {
  const morceaux: Buffer[] = [];
  const central: Buffer[] = [];
  let position = 0;
  for (const entree of entrees) {
    const nom = Buffer.from(entree.nom, "utf8");
    const brut = Buffer.from(entree.contenu);
    const compresse = deflateRawSync(brut);
    const crc = crc32(brut);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version nécessaire
    local.writeUInt16LE(0x0800, 6); // noms en UTF-8
    local.writeUInt16LE(8, 8); // compression deflate
    local.writeUInt16LE(DATE_FIXE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compresse.length, 18);
    local.writeUInt32LE(brut.length, 22);
    local.writeUInt16LE(nom.length, 26);
    morceaux.push(local, nom, compresse);

    const fiche = Buffer.alloc(46);
    fiche.writeUInt32LE(0x02014b50, 0);
    fiche.writeUInt16LE(20, 4);
    fiche.writeUInt16LE(20, 6);
    fiche.writeUInt16LE(0x0800, 8);
    fiche.writeUInt16LE(8, 10);
    fiche.writeUInt16LE(DATE_FIXE, 14);
    fiche.writeUInt32LE(crc, 16);
    fiche.writeUInt32LE(compresse.length, 20);
    fiche.writeUInt32LE(brut.length, 24);
    fiche.writeUInt16LE(nom.length, 28);
    fiche.writeUInt32LE(position, 42);
    central.push(fiche, nom);

    position += local.length + nom.length + compresse.length;
  }
  const repertoire = Buffer.concat(central);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(entrees.length, 8);
  fin.writeUInt16LE(entrees.length, 10);
  fin.writeUInt32LE(repertoire.length, 12);
  fin.writeUInt32LE(position, 16);
  return Buffer.concat([...morceaux, repertoire, fin]);
}
