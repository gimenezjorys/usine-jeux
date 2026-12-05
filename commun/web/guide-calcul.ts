// Le calcul du tutoriel guidé (guide.ts), sans Phaser : l'état gardé par le portail, l'étape à montrer,
// et où placer la boîte et la flèche. Testé dans tests/guide.test.ts.

export interface Rect {
  x: number;
  y: number;
  largeur: number;
  hauteur: number;
}

// Ce que le portail garde : l'étape en cours, les gestes déjà faits (une étape faite en avance se saute),
// le tutoriel fini (ou passé), et s'il est rejoué (alors chaque étape a « Suite » et rien ne se saute).
export interface EtatGuide {
  etape: number;
  vus: string[];
  fini: boolean;
  rejoue: boolean;
}

export function etatNeuf(fini: boolean): EtatGuide {
  return { etape: 0, vus: [], fini, rejoue: false };
}

// Lit l'état écrit par ecrireEtat ; rien ou illisible : un état neuf (fini si la partie est ancienne).
export function lireEtat(texte: string | undefined, dejaFini: boolean): EtatGuide {
  if (texte === undefined || texte === "") return etatNeuf(dejaFini);
  try {
    const brut = JSON.parse(texte) as Partial<EtatGuide>;
    return {
      etape: Math.max(0, Math.floor(Number(brut.etape) || 0)),
      vus: Array.isArray(brut.vus) ? brut.vus.filter((v) => typeof v === "string") : [],
      fini: brut.fini === true,
      rejoue: brut.rejoue === true,
    };
  } catch {
    return etatNeuf(dejaFini);
  }
}

export function ecrireEtat(etat: EtatGuide): string {
  return JSON.stringify(etat);
}

// Ce qu'il faut savoir d'une étape pour choisir laquelle montrer.
export interface EtapeAChoisir {
  evenement?: string;
  dejaFait?: () => boolean;
}

// La première étape à montrer à partir de etat.etape : celles dont le geste est déjà fait se sautent
// (sauf quand le tutoriel est rejoué). Renvoie le nombre d'étapes s'il n'en reste aucune.
export function etapeAMontrer(etat: EtatGuide, etapes: EtapeAChoisir[]): number {
  let i = etat.etape;
  while (i < etapes.length && !etat.rejoue && dejaFaite(etat, etapes[i])) i += 1;
  return i;
}

function dejaFaite(etat: EtatGuide, etape: EtapeAChoisir | undefined): boolean {
  if (etape === undefined) return false;
  if (etape.evenement !== undefined && etat.vus.includes(etape.evenement)) return true;
  return etape.dejaFait?.() === true;
}

// Un geste du joueur : retenu (pour sauter l'étape plus tard), et vrai s'il valide l'étape en cours.
export function signaler(etat: EtatGuide, evenement: string, etapes: EtapeAChoisir[]): boolean {
  if (!etat.vus.includes(evenement)) etat.vus.push(evenement);
  return !etat.fini && etapes[etat.etape]?.evenement === evenement;
}

// La boîte va du côté opposé à la cible (en haut si la cible est en bas), sauf choix de l'étape.
export function coteBoite(cible: Rect | undefined, hauteurEcran: number, choix?: "haut" | "bas"): "haut" | "bas" {
  if (choix !== undefined) return choix;
  if (cible === undefined) return "bas";
  return cible.y + cible.hauteur / 2 > hauteurEcran / 2 ? "haut" : "bas";
}

// La flèche : au-dessus de la cible pointée vers le bas, ou dessous pointée vers le haut si la cible touche le haut.
export function placerFleche(cible: Rect, marge: number): { x: number; y: number; versLeBas: boolean } {
  const x = cible.x + cible.largeur / 2;
  if (cible.y > marge * 2) return { x, y: cible.y - marge, versLeBas: true };
  return { x, y: cible.y + cible.hauteur + marge, versLeBas: false };
}

// « Étape {n}/{total} » rempli.
export function remplir(modele: string, valeurs: Record<string, string | number>): string {
  let texte = modele;
  for (const [nom, valeur] of Object.entries(valeurs)) texte = texte.split(`{${nom}}`).join(String(valeur));
  return texte;
}
