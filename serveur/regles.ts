// Les règles du petit serveur, sans Cloudflare (testées par node --test) : lire un paquet envoyé par un jeu,
// ranger une durée dans son seau, et bâtir le tableau « où partent les joueurs » à partir des compteurs.
import R from "./reglages.json" with { type: "json" };

export interface Jalon {
  jalon: string;
  secondes: number;
}

export interface Paquet {
  jeu: string;
  portail: string;
  partie: string;
  jalons: Jalon[];
}

const NOM = /^[a-z0-9-]{1,40}$/;
const PARTIE = /^[0-9a-f]{16}$/;

// Le paquet d'un jeu (texte JSON), ou undefined s'il n'a pas la forme attendue. Un jalon mal formé est laissé
// de côté sans refuser les autres.
export function lirePaquet(texte: string): Paquet | undefined {
  if (texte.length > R.corpsMax) return undefined;
  let brut: unknown;
  try {
    brut = JSON.parse(texte);
  } catch {
    return undefined;
  }
  if (typeof brut !== "object" || brut === null) return undefined;
  const { jeu, portail, partie, jalons } = brut as Record<string, unknown>;
  if (typeof jeu !== "string" || !R.jeux.includes(jeu)) return undefined;
  if (typeof portail !== "string" || !R.portails.includes(portail)) return undefined;
  if (typeof partie !== "string" || !PARTIE.test(partie)) return undefined;
  if (!Array.isArray(jalons) || jalons.length === 0 || jalons.length > R.jalonsParPaquet) return undefined;
  const bons = jalons.filter((j): j is Jalon => typeof j === "object" && j !== null
    && typeof j.jalon === "string" && NOM.test(j.jalon)
    && Number.isInteger(j.secondes) && j.secondes >= 0 && j.secondes <= R.secondesMax);
  return { jeu, portail, partie, jalons: bons.map((j) => ({ jalon: j.jalon, secondes: j.secondes })) };
}

// Le rang du premier seau qui contient cette durée.
export function seauDe(secondes: number): number {
  const rang = R.seaux.findIndex((borne) => secondes <= borne);
  return rang === -1 ? R.seaux.length - 1 : rang;
}

// Le jour (AAAA-MM-JJ, en temps universel) d'un instant en millisecondes.
export function jourDe(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export interface LigneCompte {
  jalon: string;
  seau: number;
  n: number;
}

export interface Etape {
  jalon: string;
  joueurs: number;
  part: number; // part des joueurs qui ont ouvert le jeu (0 à 1)
  perte: number; // part perdue depuis l'étape d'avant (0 à 1)
  medianeSecondes: number | null; // temps de jeu médian pour l'atteindre (borne haute de son seau)
}

// Les étapes, de la plus atteinte à la moins atteinte (l'ordre d'un entonnoir), à égalité par temps médian.
export function tableau(lignes: LigneCompte[]): Etape[] {
  const parJalon = new Map<string, LigneCompte[]>();
  for (const l of lignes) {
    if (!parJalon.has(l.jalon)) parJalon.set(l.jalon, []);
    parJalon.get(l.jalon)?.push(l);
  }
  const etapes = [...parJalon.entries()].map(([jalon, seaux]) => {
    seaux.sort((a, b) => a.seau - b.seau);
    const joueurs = seaux.reduce((s, l) => s + l.n, 0);
    let cumul = 0;
    const median = seaux.find((l) => { cumul += l.n; return cumul * 2 >= joueurs; });
    return { jalon, joueurs, medianeSecondes: median ? R.seaux[median.seau] ?? null : null };
  });
  // « ouvert » (le jeu démarre) reste toujours en tête : c'est le départ de l'entonnoir.
  const tete = (e: { jalon: string }): number => (e.jalon === "ouvert" ? 0 : 1);
  etapes.sort((a, b) => tete(a) - tete(b) || b.joueurs - a.joueurs || (a.medianeSecondes ?? 0) - (b.medianeSecondes ?? 0));
  const depart = parJalon.has("ouvert") ? etapes.find((e) => e.jalon === "ouvert")?.joueurs ?? 0 : etapes[0]?.joueurs ?? 0;
  return etapes.map((e, i) => {
    const avant = i === 0 ? e.joueurs : etapes[i - 1]?.joueurs ?? e.joueurs;
    return { ...e, part: depart > 0 ? e.joueurs / depart : 0, perte: avant > 0 ? 1 - e.joueurs / avant : 0 };
  });
}

// Un seau de jetons par adresse : rafale d'un coup, puis parMinute. Vrai si la demande passe.
export function creerFrein(maintenant: () => number): (adresse: string) => boolean {
  const seaux = new Map<string, { jetons: number; t: number }>();
  return (adresse) => {
    const t = maintenant();
    const s = seaux.get(adresse) ?? { jetons: R.rafale, t };
    s.jetons = Math.min(R.rafale, s.jetons + ((t - s.t) / 60000) * R.parMinute);
    s.t = t;
    if (seaux.size > R.vusMax) seaux.clear();
    seaux.set(adresse, s);
    if (s.jetons < 1) return false;
    s.jetons -= 1;
    return true;
  };
}
