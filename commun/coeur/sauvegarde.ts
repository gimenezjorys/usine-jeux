// La sauvegarde : l'état en objet simple (sans classe), avec un numéro de version.
// L'affichage le transforme en texte (JSON sur le web, DataStore sur Roblox) et le relit.
// Si la forme change : monte VERSION_SAUVEGARDE et ajoute une étape dans migrer(). Une ancienne partie s'ouvre toujours.
import type { Equilibrage } from "./equilibrage.ts";
import { creerEtat, niveau } from "./boucle.ts";
import type { Etat, Niveaux } from "./boucle.ts";
import { quantite } from "./ressources.ts";
import type { Stock } from "./ressources.ts";
import { estFini, minimum, plancher } from "./nombres.ts";

export const VERSION_SAUVEGARDE = 1;

export interface Sauvegarde {
  version: number;
  stock: Stock;
  niveaux: Niveaux;
  zones: string[];
  instant: number; // en secondes, donné par l'affichage : sert à mesurer l'absence au retour
}

// Ce qu'on relit : n'importe quelle ancienne version, peut-être abîmée.
export interface SauvegardeBrute {
  version?: number;
  stock?: Stock;
  niveaux?: Niveaux;
  zones?: string[];
  instant?: number;
}

// Les ids qu'on garde dans le stock : la monnaie et les ressources.
function idsDuStock(eq: Equilibrage): string[] {
  const ids = [eq.monnaie];
  for (const ressource of eq.ressources) ids.push(ressource.id);
  return ids;
}

// Une copie de l'état, prête à être écrite. `instant` : l'heure de l'affichage, en secondes.
export function sauvegarder(etat: Etat, eq: Equilibrage, instant: number): Sauvegarde {
  const stock: Stock = {};
  for (const id of idsDuStock(eq)) stock[id] = quantite(etat.stock, id);
  const niveaux: Niveaux = {};
  for (const objet of eq.objets) niveaux[objet.id] = niveau(etat, objet.id);
  const zones = etat.zones.filter(() => true);
  return { version: VERSION_SAUVEGARDE, stock, niveaux, zones, instant: estFini(instant) ? instant : 0 };
}

// Amène une sauvegarde de n'importe quelle version à la version actuelle.
// Renvoie undefined si ce n'est pas une sauvegarde (alors : partie neuve).
export function migrer(ancien: SauvegardeBrute | undefined): Sauvegarde | undefined {
  if (ancien === undefined || !estFini(ancien.version) || ancien.version < 1) return undefined;
  // Les migrations s'ajoutent ici, dans l'ordre : if (version === 1) { ...vers la forme 2... ; version = 2; }
  return {
    version: VERSION_SAUVEGARDE,
    stock: ancien.stock ?? {},
    niveaux: ancien.niveaux ?? {},
    zones: ancien.zones ?? [],
    instant: estFini(ancien.instant) ? ancien.instant : 0,
  };
}

// Reconstruit l'état. Ce qui manque ou est faux reprend la valeur d'une partie neuve.
export function charger(sauvegarde: Sauvegarde, eq: Equilibrage): Etat {
  const etat = creerEtat(eq);
  for (const id of idsDuStock(eq)) {
    const n = sauvegarde.stock[id];
    if (estFini(n) && n >= 0) etat.stock[id] = n;
  }
  for (const objet of eq.objets) {
    const n = sauvegarde.niveaux[objet.id];
    if (estFini(n) && n >= 0) etat.niveaux[objet.id] = minimum(plancher(n), objet.niveauMax);
  }
  for (const zone of eq.zones) {
    if (sauvegarde.zones.includes(zone.id) && !etat.zones.includes(zone.id)) etat.zones.push(zone.id);
  }
  return etat;
}
