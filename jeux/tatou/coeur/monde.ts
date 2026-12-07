// Le monde : un puits de largeurPuits cases, rangée 0 juste sous la surface, rangée -1 = la surface.
// Tout vient de la graine et de l'équilibrage ; on ne garde que les dégâts des cases touchées (partie.trous).
import { creerHasard, tirer, zoneOuverte } from "../../../commun/coeur/index.ts";
import type { Hasard } from "../../../commun/coeur/index.ts";
import type { EquilibrageTatou, CoucheTatou, MineraiTatou } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";

// air : la surface ; bord : hors du puits ; vide : creusé ; terre : à creuser ;
// dalle : le fond d'une couche, qui se brise en payant ; fermee : une couche pas encore ouverte.
export type TypeCase = "air" | "bord" | "vide" | "terre" | "dalle" | "fermee";

export interface EtatCase {
  type: TypeCase;
  couche: number; // numéro de la couche de la rangée (0 = la première, et 0 au-dessus du sol)
  solidite: number;
  degats: number;
  minerai: string | undefined; // ce qui brille dans la case (la pépite reste une surprise)
  coffre?: boolean; // vrai : un coffre enterré (l'écran le fait briller un peu)
}

export interface PlaceCouche {
  index: number;
  couche: CoucheTatou;
  estDalle: boolean;
}

// La couche d'une rangée (y à partir de 0), et si cette rangée est sa dalle. Sous la dernière couche : une dalle.
export function placeDe(eq: EquilibrageTatou, y: number): PlaceCouche | undefined {
  let debut = 0;
  let index = 0;
  let derniere: CoucheTatou | undefined;
  for (const couche of eq.creusage.couches) {
    const fin = debut + couche.rangees;
    if (y < fin) return { index, couche, estDalle: y === fin - 1 };
    debut = fin;
    index += 1;
    derniere = couche;
  }
  return derniere === undefined ? undefined : { index: index - 1, couche: derniere, estDalle: true };
}

// Pour l'affichage : le numéro de la couche d'une rangée et si c'est sa dalle (au-dessus du sol : la couche 0).
export function coucheDe(eq: EquilibrageTatou, y: number): { couche: number; dalle: boolean } {
  const place = placeDe(eq, y < 0 ? 0 : y);
  return { couche: place === undefined ? 0 : place.index, dalle: place !== undefined && y >= 0 && place.estDalle };
}

export function cleCase(x: number, y: number): string {
  return `${x}:${y}`;
}

// Le hasard propre à une case : toujours le même pour la même graine et la même case.
function hasardCase(graine: number, x: number, y: number): Hasard {
  return creerHasard((graine + x * 7919 + y * 104729) >>> 0);
}

// Le hasard du coffre d'une case : une autre suite que celle des minerais, mais tirée de la même graine.
export function hasardCoffre(graine: number, x: number, y: number): Hasard {
  return hasardCase((graine + 1013904223) >>> 0, x, y);
}

// Vrai si la case cache un coffre : à partir de rangeeMin, jamais sur une dalle, placé avec la graine du monde.
export function coffreEnterre(eq: EquilibrageTatou, graine: number, x: number, y: number): boolean {
  const reglage = eq.creusage.revenir.coffres;
  if (y < reglage.rangeeMin || x < 0 || x >= eq.creusage.largeurPuits) return false;
  const place = placeDe(eq, y);
  if (place === undefined || place.estDalle) return false;
  return tirer(hasardCoffre(graine, x, y)) < reglage.chance;
}

function choisirPondere(minerais: MineraiTatou[], tirage: number): string | undefined {
  let total = 0;
  for (const minerai of minerais) if (minerai.poids > 0) total += minerai.poids;
  let reste = tirage * total;
  let dernier: string | undefined;
  for (const minerai of minerais) {
    if (minerai.poids <= 0) continue;
    if (reste < minerai.poids) return minerai.ressource;
    reste -= minerai.poids;
    dernier = minerai.ressource;
  }
  return dernier;
}

// Le butin d'une case : rien (1 - chanceMinerai), un minerai de la couche, ou la pépite (chancePepite des minerais).
export function butinDeCase(eq: EquilibrageTatou, graine: number, x: number, y: number, couche: CoucheTatou, chancePepite: number): string | undefined {
  const hasard = hasardCase(graine, x, y);
  if (tirer(hasard) >= (couche.chanceMinerai ?? eq.creusage.chanceMinerai)) return undefined;
  const minerai = choisirPondere(couche.minerais, tirer(hasard));
  if (tirer(hasard) < chancePepite) return eq.creusage.pepite.ressource;
  return minerai;
}

// Ce qu'il y a en (x, y) : de quoi dessiner la case et savoir si on peut la creuser.
export function etatCase(partie: Partie, eq: EquilibrageTatou, x: number, y: number): EtatCase {
  const rien: EtatCase = { type: "air", couche: 0, solidite: 0, degats: 0, minerai: undefined };
  if (y < 0) return x < 0 || x >= eq.creusage.largeurPuits ? { ...rien, type: "bord" } : rien;
  const place = placeDe(eq, y);
  if (place === undefined) return { ...rien, type: "bord" };
  const base: EtatCase = { ...rien, couche: place.index, solidite: place.couche.solidite };
  if (x < 0 || x >= eq.creusage.largeurPuits) return { ...base, type: "bord" };
  if (!zoneOuverte(partie.etat, place.couche.zone)) return { ...base, type: "fermee" };
  if (place.estDalle) {
    const suivante = eq.creusage.couches[place.index + 1];
    const brisee = suivante !== undefined && zoneOuverte(partie.etat, suivante.zone);
    return { ...base, type: brisee ? "vide" : "dalle" };
  }
  // Au-dessus de la fenêtre gardée par la sauvegarde, la terre s'est tassée : de la terre neuve, à recreuser
  // (ses trous ne sont pas rechargés). Les coups donnés depuis comptent : sinon une case trop solide pour un seul
  // coup se fissurait sans fin, et Tatou ne pouvait plus creuser le haut du puits après une recharge.
  const degats = partie.trous[cleCase(x, y)] ?? 0;
  if (degats >= place.couche.solidite) return { ...base, type: "vide", degats };
  const terre: EtatCase = { ...base, type: "terre", degats, minerai: butinDeCase(eq, partie.graine, x, y, place.couche, 0) };
  if (coffreEnterre(eq, partie.graine, x, y)) terre.coffre = true;
  return terre;
}

export function estPassable(genre: TypeCase): boolean {
  return genre === "air" || genre === "vide";
}
