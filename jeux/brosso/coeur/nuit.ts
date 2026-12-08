// Le cycle et la nuit : jour, crépuscule, nuit (la vague de N1 passe sur le chemin), aube et bilan. Le chemin va de
// 1 (la forêt) à 0 (le grenier) ; y : 0 au sol, 0,6 dans le ciel (Voletteurs). Le cœur calcule où est chaque
// Grignote : le web ne décide jamais qu'une Grignote est chassée.
import { tirer, plancher, maximum, minimum, multiplicateurRenaissance } from "../../../commun/coeur/index.ts";
import type { EquilibrageBrosso, SorteEq, LanterneEq } from "./equilibrage.ts";
import { sorteDe, lanterneDe, taille } from "./equilibrage.ts";
import type { Partie, Resultat, LigneDePanier } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";
import { emettre } from "./evenements.ts";
import { preparerVague } from "./vagues.ts";
import type { Arrivee } from "./vagues.ts";
import { momentDeJeu } from "./cycle.ts";
import { remplissagePanier, niveauDe, nombreDeChamps } from "./ferme.ts";
import { emplacements, force, bonusBocaux } from "./lanternes.ts";
import { noterChassee, compterDefiBrosso, bonusCarnet } from "./vie.ts";

export interface Grignote {
  id: number;
  sorte: string;
  x: number;
  y: number;
  ombre: number;
  ombreMax: number;
  petite: boolean; // une des deux moitiés des Jumelles
  eclairee: boolean; // dans une lumière à ce pas (la Brumette ne se voit que là)
  souffle: boolean; // le Souffleur a déjà soufflé
  ralenti: number;
}

export interface NuitEnCours {
  numero: number;
  t: number;
  debutCrepuscule: number; // le tempsDansJour du début du crépuscule (pour la sauvegarde)
  arrivees: Arrivee[];
  prochaine: number;
  grignotes: Grignote[];
  prochainId: number;
  chassees: number;
  lucioles: number;
  manges: LigneDePanier[];
  magique: boolean; // « Lanterne magique » : un Feu de camp de plus au milieu du chemin
  dernierToucher: number;
  roi: boolean; // le Roi Grignote est venu cette nuit
  auGrenier: number; // Grignotes arrivées au grenier
}

export interface Bilan {
  numero: number;
  parfaite: boolean;
  chassees: number;
  lucioles: number;
  manges: LigneDePanier[];
  recupere: boolean;
  coffre: number;
}

const X_MAGIQUE = 0.5;

export function pleineLune(eq: EquilibrageBrosso, numero: number): boolean {
  return numero % eq.nuit.pleineLuneTous === 0;
}

function jourSecondes(partie: Partie, eq: EquilibrageBrosso): number {
  return partie.premiere.active && partie.numeroNuit === 1 ? eq.cycle.premierJourSecondes : eq.cycle.jourSecondes;
}

export function reglageDuJour(partie: Partie, eq: EquilibrageBrosso): { jourSecondes: number; crepusculeSecondes: number; annonceSecondes: number } {
  return { jourSecondes: jourSecondes(partie, eq), crepusculeSecondes: eq.cycle.crepusculeSecondes, annonceSecondes: eq.cycle.annonceSecondes };
}

export interface MomentCycle {
  phase: "jour" | "crepuscule" | "nuit" | "aube";
  reste: number;
  annonce: boolean;
  nuit: number;
  pleineLune: boolean;
}

export function momentDuCycle(partie: Partie, eq: EquilibrageBrosso): MomentCycle {
  const pl = pleineLune(eq, partie.numeroNuit);
  if (partie.phase === "nuit") return { phase: "nuit", reste: 0, annonce: false, nuit: partie.numeroNuit, pleineLune: pl };
  if (partie.phase === "aube") return { phase: "aube", reste: partie.aube, annonce: false, nuit: partie.numeroNuit, pleineLune: pl };
  const m = momentDeJeu(reglageDuJour(partie, eq), partie.tempsDansJour);
  return { phase: m.phase === "nuit" ? "crepuscule" : m.phase, reste: m.reste, annonce: m.annonce, nuit: partie.numeroNuit, pleineLune: pl };
}

// « Appeler la nuit » : le jour, panier vendu, le crépuscule commence tout de suite.
export function appelerNuit(partie: Partie, eq: EquilibrageBrosso): Resultat {
  if (partie.phase !== "jour") return refuse("pasLeJour");
  if (remplissagePanier(partie) > 0) return refuse("trop");
  partie.tempsDansJour = maximum(partie.tempsDansJour, jourSecondes(partie, eq));
  return reussi();
}

export function suivreCycle(partie: Partie, eq: EquilibrageBrosso, dt: number): void {
  if (partie.phase === "nuit") {
    avancerNuit(partie, eq, dt);
    return;
  }
  if (partie.phase === "aube") {
    partie.aube -= dt;
    if (partie.aube <= 0) {
      partie.phase = "jour";
      partie.tempsDansJour = 0;
    }
    return;
  }
  const avant = partie.phase;
  partie.tempsDansJour += dt;
  const m = momentDeJeu(reglageDuJour(partie, eq), partie.tempsDansJour);
  if (m.phase === "crepuscule" && avant === "jour") {
    partie.phase = "crepuscule";
    partie.bilan = undefined;
    emettre(partie.evenements, { type: "crepuscule", nuit: partie.numeroNuit, pleineLune: pleineLune(eq, partie.numeroNuit) });
  } else if (m.phase === "nuit") {
    commencerNuit(partie, eq);
  } else if (m.phase === "jour") partie.phase = "jour";
}

function graineDeNuit(partie: Partie): number {
  return plancher(tirer(partie.hasard) * 1000000);
}

export function commencerNuit(partie: Partie, eq: EquilibrageBrosso): void {
  const numero = partie.numeroNuit;
  const arrivees = preparerVague(eq.vague, numero, graineDeNuit(partie));
  if (partie.premiere.active && numero === eq.nuit.doreeGarantieNuit && !arrivees.some((a) => a.sorte === "doree")) {
    let i = 0;
    const milieu = 1;
    for (const a of arrivees) {
      if (i === milieu) a.sorte = "doree";
      i += 1;
    }
  }
  partie.nuit = {
    numero,
    t: 0,
    debutCrepuscule: jourSecondes(partie, eq),
    arrivees,
    prochaine: 0,
    grignotes: [],
    prochainId: 1,
    chassees: 0,
    lucioles: 0,
    manges: [],
    magique: partie.derniereMagique === numero,
    dernierToucher: -10,
    roi: false,
    auGrenier: 0,
  };
  for (const l of partie.lanternes) {
    l.eteinte = 0;
    l.eclair = 0;
  }
  partie.phase = "nuit";
  emettre(partie.evenements, { type: "nuit", nuit: numero, pleineLune: pleineLune(eq, numero) });
}

function vitesseDeBase(eq: EquilibrageBrosso): number {
  return 1 / eq.nuit.traverseeSecondes;
}

function faireApparaitre(partie: Partie, eq: EquilibrageBrosso, sorte: string, solidite: number, x: number, petite: boolean): void {
  const s = sorteDe(eq, sorte);
  const nuit = partie.nuit;
  if (s === undefined || nuit === undefined) return;
  const ombre = s.ombre * solidite * (petite ? 0.5 : 1);
  const g: Grignote = { id: nuit.prochainId, sorte, x, y: s.vole === true ? 0.6 : 0, ombre, ombreMax: ombre, petite, eclairee: false, souffle: false, ralenti: 0 };
  nuit.prochainId += 1;
  nuit.grignotes.push(g);
  emettre(partie.evenements, { type: "apparue", id: g.id, sorte });
  if (sorte === "roiGrignote") nuit.roi = true;
}

interface Lumiere {
  x: number;
  l: LanterneEq;
  f: number; // force
  place: number;
}

function lumieres(partie: Partie, eq: EquilibrageBrosso): Lumiere[] {
  const xs = emplacements(partie, eq);
  const liste: Lumiere[] = [];
  for (const posee of partie.lanternes) {
    const l = lanterneDe(eq, posee.sorte);
    if (l === undefined || posee.eteinte > 0 || l.rayon <= 0) continue;
    let i = 0;
    for (const x of xs) {
      if (i === posee.place) liste.push({ x, l, f: force(l, posee), place: posee.place });
      i += 1;
    }
  }
  const feu = lanterneDe(eq, "feu");
  if (partie.nuit?.magique === true && feu !== undefined) liste.push({ x: X_MAGIQUE, l: feu, f: 1, place: -1 });
  return liste;
}

function atteint(lum: Lumiere, g: Grignote, s: SorteEq): boolean {
  if (s.vole === true && lum.l.ciel !== true && lum.l.id !== "feu") return false;
  const d = g.x - lum.x;
  return d <= lum.l.rayon && d >= -lum.l.rayon;
}

export function avancerNuit(partie: Partie, eq: EquilibrageBrosso, dt: number): void {
  const nuit = partie.nuit;
  if (nuit === undefined) return;
  nuit.t += dt;
  let i = 0;
  for (const a of nuit.arrivees) {
    if (i >= nuit.prochaine && a.temps <= nuit.t) {
      faireApparaitre(partie, eq, a.sorte, a.solidite, 1, false);
      nuit.prochaine = i + 1;
    }
    i += 1;
  }
  for (const posee of partie.lanternes) {
    posee.eteinte = maximum(0, posee.eteinte - dt);
    posee.eclair -= dt;
  }
  const lum = lumieres(partie, eq);
  for (const g of nuit.grignotes) {
    const s = sorteDe(eq, g.sorte);
    if (s === undefined) continue;
    g.eclairee = false;
    g.ralenti = 0;
    for (const L of lum) {
      if (!atteint(L, g, s)) continue;
      g.eclairee = true;
      g.ombre -= (L.l.ombreParSeconde ?? 0) * L.f * dt;
      g.ralenti = maximum(g.ralenti, L.l.ralenti ?? 0);
    }
    if (s.souffle !== undefined && !g.souffle) souffler(partie, eq, g, s.souffle);
  }
  eclairsDesChampignons(partie, eq);
  for (const g of nuit.grignotes) {
    const s = sorteDe(eq, g.sorte);
    if (s === undefined) continue;
    let v = vitesseDeBase(eq) * s.vitesse * (1 - g.ralenti);
    if (s.bonds === true) v = plancher(nuit.t * 1.5) % 2 === 0 ? v * 2 : 0;
    g.x -= v * dt;
  }
  ramasser(partie, eq);
  if (nuit.prochaine >= taille(nuit.arrivees) && taille(nuit.grignotes) === 0) finirNuit(partie, eq);
}

function souffler(partie: Partie, eq: EquilibrageBrosso, g: Grignote, secondes: number): void {
  const xs = emplacements(partie, eq);
  for (const posee of partie.lanternes) {
    let i = 0;
    for (const x of xs) {
      if (i === posee.place && posee.eteinte <= 0 && g.x - x < 0.1 && g.x - x > 0) {
        posee.eteinte = secondes;
        g.souffle = true;
        emettre(partie.evenements, { type: "lanterneEteinte", place: posee.place });
        return;
      }
      i += 1;
    }
  }
}

function eclairsDesChampignons(partie: Partie, eq: EquilibrageBrosso): void {
  const nuit = partie.nuit;
  if (nuit === undefined) return;
  for (const L of lumieres(partie, eq)) {
    if (L.l.eclair === undefined) continue;
    const posee = partie.lanternes.find((p) => p.place === L.place);
    if (posee === undefined || posee.eclair > 0) continue;
    posee.eclair = L.l.toutesLes ?? 3;
    let touche = false;
    for (const g of nuit.grignotes) {
      const s = sorteDe(eq, g.sorte);
      if (s !== undefined && atteint(L, g, s)) {
        g.ombre -= L.l.eclair * L.f;
        touche = true;
      }
    }
    if (touche) emettre(partie.evenements, { type: "eclair", x: L.x, y: 0, touchee: true });
  }
}

// Les lucioles d'une Grignote chassée : bocaux, carnet, boost « production ».
export function luciolesDe(partie: Partie, eq: EquilibrageBrosso, sorte: string): number {
  const s = sorteDe(eq, sorte);
  if (s === undefined) return 0;
  return s.lucioles * (1 + bonusBocaux(partie, eq)) * (1 + bonusCarnet(partie, eq, sorte)) * multiplicateurRenaissance(partie.renaissance, eq.renaissance, "production");
}

function ramasser(partie: Partie, eq: EquilibrageBrosso): void {
  const nuit = partie.nuit;
  if (nuit === undefined) return;
  const restent: Grignote[] = [];
  const nouvelles: Grignote[] = [];
  for (const g of nuit.grignotes) {
    if (g.ombre <= 0) {
      const lucioles = luciolesDe(partie, eq, g.sorte) * (g.petite ? 0.5 : 1);
      partie.lucioles += lucioles;
      nuit.lucioles += lucioles;
      nuit.chassees += 1;
      emettre(partie.evenements, { type: "chassee", id: g.id, sorte: g.sorte, x: g.x, y: g.y, lucioles });
      noterChassee(partie, eq, g.sorte);
      compterDefiBrosso(partie, eq, "chasser", 1);
      if (g.sorte === "doree") compterDefiBrosso(partie, eq, "doree", 1);
      if (g.sorte === "roiGrignote" && partie.champs.some((c) => c.id === "colline")) roiChasse(partie);
      const s = sorteDe(eq, g.sorte);
      if (s?.jumelles === true && !g.petite) {
        for (let k = 0; k < 2; k++) {
          nouvelles.push({ ...g, id: nuit.prochainId, x: g.x + 0.02 * k, ombre: g.ombreMax / 2, ombreMax: g.ombreMax / 2, petite: true });
          nuit.prochainId += 1;
        }
      }
    } else if (g.x <= 0) {
      grignoter(partie, eq, g);
    } else restent.push(g);
  }
  for (const n of nouvelles) restent.push(n);
  nuit.grignotes = restent;
}

function roiChasse(partie: Partie): void {
  if (partie.roiChasseApresColline) return;
  partie.roiChasseApresColline = true;
  emettre(partie.evenements, { type: "finDuJeu" });
}

// Une Grignote au grenier : elle mange une part des fruits du panier (jamais autre chose), puis repart.
function grignoter(partie: Partie, eq: EquilibrageBrosso, g: Grignote): void {
  const nuit = partie.nuit;
  if (nuit === undefined) return;
  nuit.auGrenier += 1;
  const total = remplissagePanier(partie);
  const taux = maximum(eq.nuit.mangeMin, eq.nuit.mangeTaux - 0.002 * niveauDe(partie, "grenier"));
  let n = total > 0 ? maximum(1, plancher(total * taux)) : 0;
  const manges = n + mangerSurLesPlants(partie, eq, nuit);
  while (n > 0) {
    let plus: LigneDePanier | undefined;
    for (const l of partie.panier) if (l.n > 0 && (plus === undefined || l.n > plus.n)) plus = l;
    if (plus === undefined) break;
    plus.n -= 1;
    const dore = plus.ors > plus.n;
    if (dore) plus.ors -= 1;
    const fruit = plus.fruit;
    let m = nuit.manges.find((x) => x.fruit === fruit);
    if (m === undefined) {
      m = { fruit, n: 0, ors: 0 };
      nuit.manges.push(m);
    }
    m.n += 1;
    if (dore) m.ors += 1;
    n -= 1;
  }
  partie.panier = partie.panier.filter((l) => l.n > 0);
  emettre(partie.evenements, { type: "grignote", id: g.id, fruits: manges });
}

// Puis elle mange un fruit mûr sur les plants (le plus cher), s'il y en a.
function mangerSurLesPlants(partie: Partie, eq: EquilibrageBrosso, nuit: NuitEnCours): number {
  for (let k = taille(partie.champs) - 1; k >= 0; k--) {
    let i = 0;
    for (const champ of partie.champs) {
      if (i === k) {
        const fruit = eq.zones.find((z) => z.id === champ.id)?.fruit ?? "";
        for (const p of champ.plants) {
          if (p.murs <= 0) continue;
          p.murs -= 1;
          const dore = p.ors > p.murs;
          if (dore) p.ors -= 1;
          let m = nuit.manges.find((x) => x.fruit === fruit);
          if (m === undefined) {
            m = { fruit, n: 0, ors: 0 };
            nuit.manges.push(m);
          }
          m.n += 1;
          if (dore) m.ors += 1;
          return 1;
        }
      }
      i += 1;
    }
  }
  return 0;
}

function finirNuit(partie: Partie, eq: EquilibrageBrosso): void {
  const nuit = partie.nuit;
  if (nuit === undefined) return;
  let manges = 0;
  for (const m of nuit.manges) manges += m.n;
  const parfaite = nuit.auGrenier === 0;
  const k = nombreDeChamps(partie);
  const coffre = parfaite ? eq.nuit.nuitParfaite * k * k : 0;
  partie.pieces += coffre;
  partie.bilan = { numero: nuit.numero, parfaite, chassees: nuit.chassees, lucioles: nuit.lucioles, manges: nuit.manges, recupere: false, coffre };
  emettre(partie.evenements, { type: "aube", nuit: nuit.numero, parfaite, chassees: nuit.chassees, lucioles: nuit.lucioles, manges, coffre });
  if (parfaite) compterDefiBrosso(partie, eq, "nuitParfaite", 1);
  if (partie.premiere.active && nuit.numero >= eq.nuit.doreeGarantieNuit) partie.premiere.active = false;
  partie.nuit = undefined;
  partie.numeroNuit += 1;
  partie.phase = "aube";
  partie.aube = eq.cycle.aubeSecondes;
  if (nuit.numero >= eq.pubs.pause.nuitMin) partie.pause = true;
}

// L'éclair au doigt : x de 0 (grenier) à 1 (forêt), y de 0 (sol) à 1 (ciel). Touche la Grignote la plus proche.
export function toucherNuit(partie: Partie, eq: EquilibrageBrosso, x: number, y: number): Resultat {
  const nuit = partie.nuit;
  if (partie.phase !== "nuit" || nuit === undefined) return refuse("pasLaNuit");
  if (nuit.t - nuit.dernierToucher < eq.nuit.doigt.attente) return refuse("attente");
  nuit.dernierToucher = nuit.t;
  const niveau = niveauDe(partie, "lanterneBrosso");
  const rayon = eq.nuit.doigt.rayon + eq.nuit.doigt.rayonParNiveau * niveau;
  let cible: Grignote | undefined;
  let meilleure = 99;
  for (const g of nuit.grignotes) {
    const s = sorteDe(eq, g.sorte);
    if (s === undefined || (s.brume === true && !g.eclairee)) continue;
    const dx = g.x - x;
    const dy = g.y - y;
    const d = dx * dx + dy * dy * 0.25;
    if (dx <= rayon && dx >= -rayon && dy <= 0.3 && dy >= -0.3 && d < meilleure) {
      meilleure = d;
      cible = g;
    }
  }
  const touchee = cible !== undefined;
  if (cible !== undefined) cible.ombre -= eq.nuit.doigt.ombre * (1 + 0.15 * niveau);
  emettre(partie.evenements, { type: "eclair", x, y, touchee });
  ramasser(partie, eq);
  return touchee ? reussi() : refuse("rien");
}

// Ce que le web dessine la nuit : les Grignotes visibles (la Brumette seulement dans la lumière).
export interface GrignoteVue {
  id: number;
  sorte: string;
  x: number;
  y: number;
  ombre: number; // de 0 à 1 (1 : intacte)
  petite: boolean;
  visible: boolean;
}

export function grignotesVisibles(partie: Partie, eq: EquilibrageBrosso): GrignoteVue[] {
  const nuit = partie.nuit;
  if (nuit === undefined) return [];
  return nuit.grignotes.map((g) => ({
    id: g.id,
    sorte: g.sorte,
    x: g.x,
    y: g.y,
    ombre: g.ombreMax > 0 ? minimum(1, maximum(0, g.ombre / g.ombreMax)) : 0,
    petite: g.petite,
    visible: sorteDe(eq, g.sorte)?.brume !== true || g.eclairee,
  }));
}

// Les lumières à dessiner : position, rayon, éteinte ou non.
export function lumieresVisibles(partie: Partie, eq: EquilibrageBrosso): { x: number; rayon: number; sorte: string; place: number; eteinte: boolean; niveau: number }[] {
  const xs = emplacements(partie, eq);
  const liste: { x: number; rayon: number; sorte: string; place: number; eteinte: boolean; niveau: number }[] = [];
  for (const posee of partie.lanternes) {
    let i = 0;
    for (const x of xs) {
      if (i === posee.place) liste.push({ x, rayon: lanterneDe(eq, posee.sorte)?.rayon ?? 0, sorte: posee.sorte, place: posee.place, eteinte: posee.eteinte > 0, niveau: posee.niveau });
      i += 1;
    }
  }
  if (partie.nuit?.magique === true) liste.push({ x: X_MAGIQUE, rayon: lanterneDe(eq, "feu")?.rayon ?? 0, sorte: "feu", place: -1, eteinte: false, niveau: 0 });
  return liste;
}

export function bilanNuit(partie: Partie): Bilan | undefined {
  return partie.bilan;
}
