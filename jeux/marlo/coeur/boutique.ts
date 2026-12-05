// La boutique : améliorations de Marlo, appâts (acheter, choisir, retour au ver tout seul) et eaux à ouvrir.
import { plancher, puissance } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo } from "./equilibrage.ts";
import { appatDe } from "./equilibrage.ts";
import type { Partie, Resultat } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";
import { prixAppat } from "./tirage.ts";

function eauxOuvertes(partie: Partie): number {
  let n = 0;
  for (const _ of partie.eaux) n += 1;
  return n;
}

// Le prix du niveau suivant ; undefined au maximum (ou amélioration inconnue).
export function coutMarlo(partie: Partie, eq: EquilibrageMarlo, id: string): number | undefined {
  const a = eq.ameliorations.find((x) => x.id === id);
  if (a === undefined) return undefined;
  const niveau = partie.niveaux[id] ?? 0;
  if (niveau >= a.max) return undefined;
  return plancher(a.base * puissance(a.facteur, niveau));
}

export function ameliorerMarlo(partie: Partie, eq: EquilibrageMarlo, id: string): Resultat {
  const cout = coutMarlo(partie, eq, id);
  if (cout === undefined) return refuse("max");
  if (partie.pieces < cout) return refuse("pieces");
  partie.pieces -= cout;
  partie.niveaux[id] = (partie.niveaux[id] ?? 0) + 1;
  return reussi();
}

// Le prix d'un lot d'appâts ; 0 pour le ver.
export function prixLotAppat(partie: Partie, eq: EquilibrageMarlo, id: string): number {
  const a = appatDe(eq, id);
  return a === undefined ? 0 : prixAppat(eq, a.prixBase, eauxOuvertes(partie));
}

export function acheterAppat(partie: Partie, eq: EquilibrageMarlo, id: string): Resultat {
  const a = appatDe(eq, id);
  if (a === undefined || a.lot <= 0) return refuse("inconnu");
  const prix = prixLotAppat(partie, eq, id);
  if (partie.pieces < prix) return refuse("pieces");
  partie.pieces -= prix;
  partie.poche[id] = (partie.poche[id] ?? 0) + a.lot;
  return reussi();
}

export function choisirAppat(partie: Partie, eq: EquilibrageMarlo, id: string): Resultat {
  const a = appatDe(eq, id);
  if (a === undefined) return refuse("inconnu");
  if (a.lot > 0 && (partie.poche[id] ?? 0) <= 0) return refuse("appat");
  partie.appat = id;
  return reussi();
}

// La prochaine eau à ouvrir (dans l'ordre de la fiche), ou undefined si tout est ouvert.
export function prochaineEau(partie: Partie, eq: EquilibrageMarlo): string | undefined {
  return eq.zones.find((z) => !partie.eaux.includes(z.id))?.id;
}

export function prixEau(eq: EquilibrageMarlo, id: string): number | undefined {
  return eq.zones.find((z) => z.id === id)?.prix;
}

export function ouvrirEau(partie: Partie, eq: EquilibrageMarlo, id: string): Resultat {
  if (partie.eaux.includes(id)) return refuse("dejaOuverte");
  const prix = prixEau(eq, id);
  if (prix === undefined || prochaineEau(partie, eq) !== id) return refuse("eauFermee");
  if (partie.pieces < prix) return refuse("pieces");
  partie.pieces -= prix;
  partie.eaux.push(id);
  partie.eau = id;
  return reussi();
}

// Regarder une autre eau (glisser) : seulement une eau ouverte, et pas pendant qu'un poisson mord.
export function changerEau(partie: Partie, id: string): Resultat {
  if (!partie.eaux.includes(id)) return refuse("eauFermee");
  const phase = partie.ligne.phase;
  if (phase === "attente" || phase === "touche" || phase === "combat") return refuse("occupe");
  partie.eau = id;
  return reussi();
}
