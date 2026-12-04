// Un album générique : combien de fois chaque chose a été trouvée, et ses marques (« doree », « mouillee »…).
// Forme sauvegardable telle quelle (objets de nombres et de listes). Le jeu donne les ids, les paliers et les familles.

export interface Album {
  trouves: { [id: string]: number };
  marques: { [id: string]: string[] };
  familles: string[]; // les familles déjà récompensées (une seule fois chacune)
}

// Ce qui vient d'arriver, pour l'affichage : première trouvaille, nouvelle marque sur cette carte.
export interface NouveauDansAlbum {
  decouverte: boolean;
  marque: boolean;
}

// Le bonus de prix d'une carte : par étoile (paliers de trouvailles), par marque, plafonné. Tout est facultatif.
export interface ReglageBonusAlbum {
  paliers?: number[]; // [1, 10, 50] : une étoile à 1 trouvaille, une autre à 10, une autre à 50
  bonusParEtoile?: number; // 0.05 : +5 % par étoile
  bonusParMarque?: number; // 0.02 : +2 % par marque
  bonusMax?: number; // 0.1 : le bonus ne dépasse pas +10 % (sans plafond si absent)
}

export function creerAlbum(): Album {
  return { trouves: {}, marques: {}, familles: [] };
}

// Note une trouvaille (et sa marque, s'il y en a une) ; renvoie ce qui est nouveau.
export function noterDansAlbum(album: Album, id: string, marque?: string): NouveauDansAlbum {
  const avant = album.trouves[id] ?? 0;
  album.trouves[id] = avant + 1;
  let nouvelle = false;
  if (marque !== undefined) {
    const liste = album.marques[id];
    if (liste === undefined) {
      album.marques[id] = [marque];
      nouvelle = true;
    } else if (!liste.includes(marque)) {
      liste.push(marque);
      nouvelle = true;
    }
  }
  return { decouverte: avant === 0, marque: nouvelle };
}

// Le nombre de paliers atteints par les trouvailles de cette carte.
export function etoilesDe(album: Album, id: string, paliers: number[]): number {
  const trouves = album.trouves[id] ?? 0;
  let n = 0;
  for (const palier of paliers) if (trouves >= palier) n += 1;
  return n;
}

// Le multiplicateur de prix de cette carte : 1 + bonus des étoiles + bonus des marques, plafonné.
export function bonusAlbum(album: Album, id: string, reglage: ReglageBonusAlbum): number {
  let marques = 0;
  for (const _ of album.marques[id] ?? []) marques += 1;
  const etoiles = reglage.paliers === undefined ? 0 : etoilesDe(album, id, reglage.paliers);
  let bonus = (reglage.bonusParEtoile ?? 0) * etoiles + (reglage.bonusParMarque ?? 0) * marques;
  if (reglage.bonusMax !== undefined && bonus > reglage.bonusMax) bonus = reglage.bonusMax;
  return 1 + bonus;
}

// Vrai une seule fois : quand tous les ids de la famille sont trouvés pour la première fois (le jeu paie alors).
export function familleComplete(album: Album, famille: string, ids: string[]): boolean {
  if (album.familles.includes(famille)) return false;
  let n = 0;
  for (const id of ids) {
    if ((album.trouves[id] ?? 0) <= 0) return false;
    n += 1;
  }
  if (n === 0) return false;
  album.familles.push(famille);
  return true;
}
