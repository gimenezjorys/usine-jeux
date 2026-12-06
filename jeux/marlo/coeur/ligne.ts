// La ligne de Marlo : repos → attente (le flotteur) → touche (le « ! ») → combat (l'aiguille) → prise ou fuite.
// Le temps est celui de la partie (partie.tempsJeu) : le web n'envoie que « le joueur a touché », jamais où est
// l'aiguille ; le cœur la calcule avec le temps passé depuis le début du combat.
import { tirer, plancher, minimum, maximum, effetBoost } from "../../../commun/coeur/index.ts";
import type { EquilibrageMarlo, IdRarete } from "./equilibrage.ts";
import { rareteDe, appatDe, poissonDe } from "./equilibrage.ts";
import type { Partie, Prise, Resultat } from "./partie.ts";
import { reussi, refuse } from "./partie.ts";
import { tirerPrise, conditionsDe, legendaireDeLaPremiere } from "./tirage.ts";
import { meteoMarlo } from "./temps.ts";
import { garderAuSeau, capaciteSeau } from "./seau.ts";
import { noterPrise } from "./carnet.ts";
import type { NouveauDansCarnet } from "./carnet.ts";
import { emettre } from "./evenements.ts";
import { compterDefiMarlo } from "./defis.ts";

export type Phase = "repos" | "attente" | "touche" | "combat" | "prise" | "fuite";

export interface Ligne {
  phase: Phase;
  debut: number; // tempsJeu du début de la phase
  mord: number; // tempsJeu du « ! »
  appat: string; // l'appât lancé
  prise?: Prise; // le poisson tiré au « ! »
  rarete: IdRarete;
  reussies: number;
  ratees: number;
  touches: number; // touches réussies demandées
  allerRetour: number;
  zone: number; // le centre de la zone verte (entre 0 et 1)
  largeur: number; // la largeur de la zone verte
  rate: boolean; // fuite parce que le ferrage a été manqué (sinon : échappé pendant le combat)
  carnet?: NouveauDansCarnet; // ce que la prise a apporté au carnet (« Nouveau ! », « Record ! »)
  rattrape: boolean; // la pub « Le rattraper » a déjà servi pour ce poisson
}

export interface EtatLigne {
  phase: Phase;
  aiguille: number; // entre 0 et 1
  zoneDebut: number;
  zoneFin: number;
  rarete: IdRarete;
  reussies: number;
  touches: number;
  ratees: number;
  ratesMax: number;
  prise?: Prise; // pendant le combat (le web n'en montre que la rareté), puis la prise ou le fuyard
  rate: boolean;
  carnet?: NouveauDansCarnet;
}

export function ligneAuRepos(): Ligne {
  return {
    phase: "repos", debut: 0, mord: 0, appat: "ver", prise: undefined, rarete: "commun",
    reussies: 0, ratees: 0, touches: 1, allerRetour: 1.6, zone: 0.5, largeur: 0.22, rate: false, rattrape: false,
  };
}

// La largeur de la zone verte avec la canne.
export function largeurZone(partie: Partie, eq: EquilibrageMarlo): number {
  const r = eq.peche;
  return minimum(r.zoneMax, r.zoneVerte * (1 + r.zoneParNiveauCanne * (partie.niveaux.canne ?? 0)));
}

// L'attente du flotteur : tirée, moins le moulinet, plus courte sous la pluie et avec le boost « vitesse »
// de la renaissance (l'attente ÷ (1 + effet)).
export function dureeAttente(partie: Partie, eq: EquilibrageMarlo): number {
  const r = eq.peche;
  let d = r.attenteMin + (r.attenteMax - r.attenteMin) * tirer(partie.hasard);
  d *= maximum(0.1, 1 - r.moulinetParNiveau * (partie.niveaux.moulinet ?? 0));
  if (meteoMarlo(partie, eq).temps === "pluie") d /= r.pluieDivise;
  return d / (1 + effetBoost(partie.renaissance, eq.renaissance, "vitesse"));
}

// Où est l'aiguille (0 à 1, aller puis retour) à cet instant du combat.
export function aiguilleA(ligne: Ligne, tempsJeu: number): number {
  const t = maximum(0, tempsJeu - ligne.debut) / ligne.allerRetour;
  const part = t - plancher(t);
  return part < 0.5 ? part * 2 : 2 - part * 2;
}

export function placerZone(partie: Partie, ligne: Ligne): void {
  const demi = ligne.largeur / 2;
  ligne.zone = demi + (1 - ligne.largeur) * tirer(partie.hasard);
}

// Marlo lance : l'appât choisi part (sauf le ver), le flotteur attend. Une carte de prise encore là va au seau.
export function lancer(partie: Partie, eq: EquilibrageMarlo): Resultat {
  const l = partie.ligne;
  if (l.phase === "attente" || l.phase === "touche" || l.phase === "combat") return refuse("occupe");
  if (!partie.eaux.includes(partie.eau)) return refuse("eauFermee");
  if (partie.prise !== undefined) {
    const range = garderAuSeau(partie, eq);
    if (!range.ok) return range;
  }
  const appat = appatDe(eq, partie.appat);
  let lance = "ver";
  if (appat !== undefined && appat.lot > 0) {
    const reste = partie.poche[appat.id] ?? 0;
    if (reste > 0) {
      lance = appat.id;
      partie.poche[appat.id] = reste - 1;
      if (reste - 1 <= 0) partie.appat = "ver";
    } else partie.appat = "ver";
  }
  const nouvelle = ligneAuRepos();
  nouvelle.phase = "attente";
  nouvelle.appat = lance;
  nouvelle.debut = partie.tempsJeu;
  nouvelle.mord = partie.tempsJeu + dureeAttente(partie, eq);
  partie.ligne = nouvelle;
  return reussi();
}

// Le temps passe pour la ligne : le « ! » (le poisson est tiré à ce moment), puis la fuite si on ne ferre pas.
export function avancerLigne(partie: Partie, eq: EquilibrageMarlo): void {
  const l = partie.ligne;
  if (l.phase === "attente" && partie.tempsJeu >= l.mord) {
    const c = conditionsDe(partie, eq, l.appat);
    const prise = tirerPrise(eq, partie.eau, c, partie.hasard, legendaireDeLaPremiere(partie, eq, partie.eau, c));
    if (prise === undefined) {
      l.phase = "repos";
      return;
    }
    const p = poissonDe(eq, prise.poisson);
    const rarete = rareteDe(eq, p?.rarete ?? "commun");
    l.phase = "touche";
    l.prise = prise;
    l.rarete = rarete?.id ?? "commun";
    l.touches = rarete?.touches ?? 1;
    l.allerRetour = rarete?.allerRetour ?? 1.6;
    l.largeur = largeurZone(partie, eq);
    emettre(partie.evenements, { type: "touche", rarete: l.rarete });
    return;
  }
  if (l.phase === "touche" && partie.tempsJeu > l.mord + eq.peche.fenetreFerrer) {
    l.phase = "fuite";
    l.rate = true;
    l.debut = partie.tempsJeu;
    fuir(partie);
  }
}

// Le joueur touche : lancer, ferrer ou tirer selon la phase. Toucher pendant l'attente : « Patience ! », rien perdu.
export function toucher(partie: Partie, eq: EquilibrageMarlo): Resultat {
  avancerLigne(partie, eq);
  const l = partie.ligne;
  if (l.phase === "attente") return refuse("patience");
  if (l.phase === "touche") {
    l.phase = "combat";
    l.debut = partie.tempsJeu;
    placerZone(partie, l);
    return reussi();
  }
  if (l.phase === "combat") return tirerLigne(partie, eq);
  return lancer(partie, eq);
}

// Le poisson s'échappe : « fuite » (rattrapable par la pub si rare ou légendaire, une fois).
function fuir(partie: Partie): void {
  const l = partie.ligne;
  const rattrapable = !l.rattrape && (l.rarete === "rare" || l.rarete === "legendaire");
  emettre(partie.evenements, { type: "fuite", poisson: l.prise?.poisson ?? "", rarete: l.rarete, rate: l.rate, rattrapable });
}

// La prise : son événement et les défis du jour.
function prendre(partie: Partie, eq: EquilibrageMarlo, prise: Prise, rarete: IdRarete, carnet: NouveauDansCarnet): void {
  emettre(partie.evenements, { type: "prise", prise, rarete, bandeau: prise.unSur > eq.peche.bandeauUnSur });
  if (rarete === "legendaire") partie.premiere.legendaire = true;
  compterDefiMarlo(partie, eq, "pecher", 1);
  if (rarete === "rare" || rarete === "legendaire") compterDefiMarlo(partie, eq, "rare", 1);
  if (prise.variantes.some(() => true)) compterDefiMarlo(partie, eq, "variante", 1);
  if (carnet.record) compterDefiMarlo(partie, eq, "record", 1);
}

function tirerLigne(partie: Partie, eq: EquilibrageMarlo): Resultat {
  const l = partie.ligne;
  const a = aiguilleA(l, partie.tempsJeu);
  if (a >= l.zone - l.largeur / 2 && a <= l.zone + l.largeur / 2) {
    l.reussies += 1;
    if (l.reussies >= l.touches && l.prise !== undefined) {
      l.phase = "prise";
      l.debut = partie.tempsJeu;
      partie.prise = l.prise;
      l.carnet = noterPrise(partie, eq, l.prise);
      prendre(partie, eq, l.prise, l.rarete, l.carnet);
      return reussi(l.carnet.gain);
    }
    placerZone(partie, l);
    return reussi();
  }
  l.ratees += 1;
  if (l.ratees >= eq.peche.ratesMax) {
    l.phase = "fuite";
    l.rate = false;
    l.debut = partie.tempsJeu;
    fuir(partie);
  }
  return refuse("rien");
}

export function etatLigne(partie: Partie, eq: EquilibrageMarlo): EtatLigne {
  const l = partie.ligne;
  return {
    phase: l.phase,
    aiguille: l.phase === "combat" ? aiguilleA(l, partie.tempsJeu) : 0,
    zoneDebut: l.zone - l.largeur / 2,
    zoneFin: l.zone + l.largeur / 2,
    rarete: l.rarete,
    reussies: l.reussies,
    touches: l.touches,
    ratees: l.ratees,
    ratesMax: eq.peche.ratesMax,
    prise: l.prise,
    rate: l.rate,
    carnet: l.carnet,
  };
}

// La place du seau (utile au web pour dire « seau plein » avant de lancer).
export function seauPlein(partie: Partie, eq: EquilibrageMarlo): boolean {
  let n = 0;
  for (const _ of partie.seau) n += 1;
  return n >= capaciteSeau(partie, eq);
}
