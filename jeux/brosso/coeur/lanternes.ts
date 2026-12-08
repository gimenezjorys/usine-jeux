// Les lanternes posées sur le chemin, payées en lucioles. Emplacements : 3 au départ, +1 par champ ouvert après le
// premier (7 au plus). Elles se posent et s'améliorent le jour, au crépuscule et dans les 5 premières secondes de la
// nuit ; elles ne se déplacent qu'au jour ou au crépuscule. La première Lanterne est offerte.
import { puissance, plancher, minimum } from "../../../commun/coeur/index.ts";
import type { EquilibrageBrosso, LanterneEq } from "./equilibrage.ts";
import { lanterneDe, taille } from "./equilibrage.ts";
import type { Partie, Resultat, LanternePosee } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";

export function nombreEmplacements(partie: Partie, eq: EquilibrageBrosso): number {
  return minimum(eq.nuit.emplacementsMax, eq.nuit.emplacementsDepart + taille(partie.champs) - 1);
}

// La position (0 : le grenier, 1 : la forêt) de chaque emplacement ouvert.
export function emplacements(partie: Partie, eq: EquilibrageBrosso): number[] {
  const n = nombreEmplacements(partie, eq);
  const liste: number[] = [];
  let i = 0;
  for (const x of eq.nuit.emplacements) {
    if (i < n) liste.push(x);
    i += 1;
  }
  return liste;
}

function peutToucherAuxLanternes(partie: Partie): boolean {
  if (partie.phase === "jour" || partie.phase === "crepuscule") return true;
  return partie.phase === "nuit" && partie.nuit !== undefined && partie.nuit.t < 5;
}

function compter(partie: Partie, sorte: string): number {
  let n = 0;
  for (const l of partie.lanternes) if (l.sorte === sorte) n += 1;
  return n;
}

export function lanterneOfferte(partie: Partie): boolean {
  return taille(partie.lanternes) === 0 && partie.premiere.active;
}

export function prixLanterne(partie: Partie, eq: EquilibrageBrosso, sorte: string): number | undefined {
  const l = lanterneDe(eq, sorte);
  if (l === undefined) return undefined;
  if (sorte === "lanterne" && lanterneOfferte(partie)) return 0;
  return l.prix;
}

export function poserLanterne(partie: Partie, eq: EquilibrageBrosso, place: number, sorte: string): Resultat {
  const l = lanterneDe(eq, sorte);
  if (l === undefined) return refuse("inconnu");
  if (!peutToucherAuxLanternes(partie)) return refuse("pasLaNuit");
  if (place < 0 || place >= nombreEmplacements(partie, eq)) return refuse("place");
  if (partie.lanternes.some((x) => x.place === place)) return refuse("place");
  if (l.auPlus !== undefined && compter(partie, sorte) >= l.auPlus) return refuse("auPlus");
  const prix = prixLanterne(partie, eq, sorte) ?? 0;
  if (partie.lucioles < prix) return refuse("lucioles");
  partie.lucioles -= prix;
  partie.lanternes.push({ place, sorte, niveau: 0, eteinte: 0, eclair: 0 });
  return reussi();
}

export function deplacerLanterne(partie: Partie, eq: EquilibrageBrosso, de: number, vers: number): Resultat {
  if (partie.phase !== "jour" && partie.phase !== "crepuscule") return refuse("pasLaNuit");
  const l = partie.lanternes.find((x) => x.place === de);
  if (l === undefined) return refuse("rien");
  if (vers < 0 || vers >= nombreEmplacements(partie, eq) || partie.lanternes.some((x) => x.place === vers)) return refuse("place");
  l.place = vers;
  return reussi();
}

export function coutLanterne(partie: Partie, eq: EquilibrageBrosso, place: number): number | undefined {
  const posee = partie.lanternes.find((x) => x.place === place);
  const l = posee === undefined ? undefined : lanterneDe(eq, posee.sorte);
  if (posee === undefined || l === undefined || posee.niveau >= l.max) return undefined;
  return plancher(l.prix * puissance(l.facteur, posee.niveau + 1));
}

export function ameliorerLanterne(partie: Partie, eq: EquilibrageBrosso, place: number): Resultat {
  if (!peutToucherAuxLanternes(partie)) return refuse("pasLaNuit");
  const posee = partie.lanternes.find((x) => x.place === place);
  if (posee === undefined) return refuse("rien");
  const cout = coutLanterne(partie, eq, place);
  if (cout === undefined) return refuse("max");
  if (partie.lucioles < cout) return refuse("lucioles");
  partie.lucioles -= cout;
  posee.niveau += 1;
  return reussi();
}

// La force d'une lanterne posée : 1 + bonus × niveau.
export function force(l: LanterneEq, posee: LanternePosee): number {
  return 1 + l.bonus * posee.niveau;
}

// Le bonus de lucioles des bocaux (+20 % chacun, +10 % par niveau).
export function bonusBocaux(partie: Partie, eq: EquilibrageBrosso): number {
  let b = 0;
  for (const posee of partie.lanternes) {
    const l = lanterneDe(eq, posee.sorte);
    if (l !== undefined && l.lucioles !== undefined) b += l.lucioles * force(l, posee);
  }
  return b;
}
