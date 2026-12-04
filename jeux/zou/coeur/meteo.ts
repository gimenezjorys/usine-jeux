// La météo : toutes les 4 minutes de l'heure réelle, un temps tiré avec le numéro de la tranche comme graine
// (le même pour tout le monde au même moment). La première partie suit le script de la fiche (pluie, puis orage).
// L'heure réelle arrive en paramètre (partie.heure, en secondes) ; rien ne passe pendant le hors ligne.
import { creerHasard, tirer, entre, plancher, maximum, estFini } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";
import type { Resultat } from "./jardin.ts";
import { etatDe, reussi, refuse } from "./jardin.ts";
import type { EvenementsZou } from "./evenements.ts";
import { ajouterMeteo, ajouterEclair } from "./evenements.ts";
import { ajouterCouleur } from "./mutations.ts";

// Les noms de temps que le cœur reconnaît (en plus de ceux de equilibrage.json).
const PLUIE = "pluie";
const ORAGE = "orage";
const ARC_EN_CIEL = "arcEnCiel";
const ELECTRIQUE = "electrique";

export interface MeteoActuelle {
  temps: string; // "" : aucun
  reste: number; // secondes
  vitessePousse: number; // 1,5 sous la pluie
}

export interface ProchaineMeteo {
  temps: string;
  dans: number; // secondes
}

// Le temps de la tranche numéro k de l'heure réelle (tirage pondéré).
export function tempsDeTranche(eq: EquilibrageZou, k: number): string {
  const liste = eq.jardin.meteo.temps;
  let total = 0;
  for (const t of liste) total += t.poids;
  let r = tirer(creerHasard(k)) * total;
  for (const t of liste) {
    if (r < t.poids) return t.id;
    r -= t.poids;
  }
  return liste[0]?.id ?? "";
}

export function meteoActuelle(partie: Partie, eq: EquilibrageZou): MeteoActuelle {
  const m = partie.meteo;
  const temps = eq.jardin.meteo.temps.find((t) => t.id === m.temps);
  return { temps: m.temps, reste: m.reste, vitessePousse: temps === undefined ? 1 : temps.vitessePousse };
}

// Le prochain temps et dans combien de secondes, sans filtre (pour l'annonce).
export function prochainTemps(partie: Partie, eq: EquilibrageZou): ProchaineMeteo {
  const r = eq.jardin.meteo;
  const script = r.premieres[partie.meteo.vues];
  if (script !== undefined) return { temps: script.temps, dans: maximum(0, script.versSecondes - partie.tempsJeu) };
  const k = plancher(partie.heure / r.intervalleSecondes);
  return { temps: tempsDeTranche(eq, k + 1), dans: (k + 1) * r.intervalleSecondes - partie.heure };
}

// Ce que le bandeau annonce : le prochain temps, seulement dans les 10 dernières secondes.
export function prochaineMeteo(partie: Partie, eq: EquilibrageZou): ProchaineMeteo | undefined {
  const p = prochainTemps(partie, eq);
  return p.dans <= eq.jardin.meteo.annonceSecondes ? p : undefined;
}

function demarrer(partie: Partie, temps: string, duree: number, ev: EvenementsZou): void {
  partie.meteo.temps = temps;
  partie.meteo.reste = duree;
  ajouterMeteo(ev, temps, "debut");
}

// Le temps qui doit commencer maintenant, s'il y en a un (le script, puis la tranche en cours de l'heure réelle).
function aCommencer(partie: Partie, eq: EquilibrageZou): ProchaineMeteo | undefined {
  const r = eq.jardin.meteo;
  const script = r.premieres[partie.meteo.vues];
  if (script !== undefined) return partie.tempsJeu >= script.versSecondes ? { temps: script.temps, dans: r.dureeSecondes } : undefined;
  const k = plancher(partie.heure / r.intervalleSecondes);
  const position = partie.heure - k * r.intervalleSecondes;
  return position < r.dureeSecondes ? { temps: tempsDeTranche(eq, k), dans: r.dureeSecondes - position } : undefined;
}

// Un éclair frappe une plante mûre pas encore frappée : elle devient électrique (la meilleure couleur reste).
function eclair(partie: Partie, eq: EquilibrageZou, ev: EvenementsZou): void {
  const cibles: number[] = [];
  let n = 0;
  partie.parcelles.forEach((p, i) => {
    if (p.eclair || etatDe(eq, p) !== "mure") return;
    cibles.push(i);
    n += 1;
  });
  if (n === 0) return;
  const i = cibles[entre(partie.hasard, 0, n - 1)] ?? 0;
  const p = partie.parcelles[i];
  if (p === undefined) return;
  p.eclair = true;
  p.mutations = ajouterCouleur(eq, p.mutations, ELECTRIQUE);
  ajouterEclair(ev, i);
}

// Le temps en cours s'écoule (éclairs de l'orage, arc-en-ciel après la pluie), puis l'annonce et le temps suivant.
// avant : prochainTemps() d'avant le pas ; tempsJeu et heure sont déjà avancés de `pas`.
export function avancerMeteo(partie: Partie, eq: EquilibrageZou, pas: number, avant: ProchaineMeteo, ev: EvenementsZou): void {
  const r = eq.jardin.meteo;
  const m = partie.meteo;
  if (m.temps !== "") {
    const reste = maximum(0, m.reste - pas);
    if (m.temps === ORAGE && plancher(m.reste / r.eclairSecondes) > plancher(reste / r.eclairSecondes)) eclair(partie, eq, ev);
    m.reste = reste;
    if (reste <= 0) {
      const fini = m.temps;
      m.temps = "";
      ajouterMeteo(ev, fini, "fin");
      if (fini === PLUIE && tirer(partie.hasard) < r.arcEnCiel.chance) demarrer(partie, ARC_EN_CIEL, r.arcEnCiel.dureeSecondes, ev);
    }
  }
  const apres = prochainTemps(partie, eq);
  if (avant.dans > r.annonceSecondes && apres.dans <= r.annonceSecondes) ajouterMeteo(ev, apres.temps, "annonce");
  if (m.temps !== "") return;
  const nouveau = aCommencer(partie, eq);
  if (nouveau === undefined) return;
  m.vues += 1;
  demarrer(partie, nouveau.temps, nouveau.dans, ev);
}

// La pub « Pluie magique » : la pluie tout de suite, au plus une fois par attente, jamais sur un autre temps.
export function pluieMagique(partie: Partie, eq: EquilibrageZou): Resultat {
  if (partie.attentes.pluie > 0 || partie.meteo.temps !== "") return refuse("attente");
  const pub = eq.jardin.pubs.pluieMagique;
  partie.meteo.temps = PLUIE;
  partie.meteo.reste = pub.dureeSecondes;
  partie.attentes.pluie = pub.attenteSecondes;
  return reussi();
}

// Garde une heure lisible (une heure abîmée compte comme 0).
export function heureValide(heure: number): number {
  return estFini(heure) ? heure : 0;
}
