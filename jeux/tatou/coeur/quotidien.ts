// Revenir chaque jour : le coffre du jour (avec la série) et le filon du jour. Le jour est un paramètre
// (par exemple le nombre de jours depuis 1970, calculé par l'affichage) : le cœur ne lit pas la date.
import { creerHasard, entre, zoneOuverte, ajouter, plancher, minimum, estFini } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";

// Le nombre de couches ouvertes (1 au début).
export function couchesOuvertes(partie: Partie, eq: EquilibrageTatou): number {
  let n = 0;
  for (const couche of eq.creusage.couches) if (zoneOuverte(partie.etat, couche.zone)) n += 1;
  return n;
}

export function coffreDisponible(partie: Partie, jour: number): boolean {
  return estFini(jour) && jour > partie.dernierJourCoffre;
}

// coffreBase × (couches ouvertes)², +bonusSerieParJour par jour de série (serieMax au plus) ; renvoie les pièces.
export function ouvrirCoffre(partie: Partie, eq: EquilibrageTatou, jour: number): number {
  if (!coffreDisponible(partie, jour)) return 0;
  const reglage = eq.creusage.quotidien;
  partie.serie = jour === partie.dernierJourCoffre + 1 ? minimum(partie.serie + 1, reglage.serieMax) : 1;
  partie.dernierJourCoffre = jour;
  const n = couchesOuvertes(partie, eq);
  const gain = plancher(reglage.coffreBase * n * n * (1 + reglage.bonusSerieParJour * (partie.serie - 1)));
  ajouter(partie.etat.stock, eq.monnaie, gain);
  partie.gainCoffre = gain; // pour « Coffre × 2 » (pubs.ts)
  return gain;
}

// Le minerai qui se vend plus cher aujourd'hui : tiré parmi tous les minerais du jeu, avec le jour pour graine.
// Le même toute la journée pour tout le monde ; si sa couche est encore fermée, c'est un appât : le joueur sait quoi
// viser. Sauf pour un débutant (seule la Prairie ouverte) : tiré parmi les minerais de la Prairie, pour qu'il puisse
// le trouver tout de suite.
export function filonDuJour(partie: Partie, eq: EquilibrageTatou, jour: number): string | undefined {
  const debutant = couchesOuvertes(partie, eq) <= 1;
  const liste: string[] = [];
  for (const couche of eq.creusage.couches) {
    if (debutant && !zoneOuverte(partie.etat, couche.zone)) continue;
    for (const minerai of couche.minerais) if (!liste.includes(minerai.ressource)) liste.push(minerai.ressource);
  }
  let n = 0;
  for (const _ of liste) n += 1;
  if (n === 0 || !estFini(jour)) return undefined;
  return liste[entre(creerHasard(jour), 0, n - 1)];
}
