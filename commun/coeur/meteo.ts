// La météo commune (copiée de Zou, qui garde la sienne) : toutes les `intervalleSecondes` de l'heure réelle, un temps
// tiré avec le numéro de la tranche comme graine : le même pour tout le monde au même moment. Rien n'est gardé :
// le temps se recalcule à chaque instant. Après certains temps (la pluie), une suite (l'arc-en-ciel) peut venir.
// La première partie peut suivre un scénario donné par le jeu (en secondes de jeu) avant de passer à l'heure réelle.
// Rien ne connaît un jeu : les temps, les durées et les chances arrivent dans le réglage.
import { creerHasard, tirer } from "./hasard.ts";
import { plancher, estFini } from "./nombres.ts";

export interface TempsPossible {
  id: string; // "" : aucun temps (soleil)
  poids: number;
}

export interface SuiteMeteo {
  apres: string; // le temps qui la permet (« pluie »)
  temps: string; // le temps qui suit (« arcEnCiel »)
  chance: number; // entre 0 et 1
  dureeSecondes: number;
}

export interface ReglageMeteo {
  intervalleSecondes: number; // une tranche (240 : toutes les 4 minutes)
  dureeSecondes: number; // un temps dure ça au début de sa tranche
  annonceSecondes: number; // le bandeau prévient ce nombre de secondes avant
  temps: TempsPossible[];
  suites: SuiteMeteo[];
}

// Le scénario de la première partie : chaque temps commence à `versSecondes` de jeu, pour la durée du réglage.
export interface ScriptMeteo {
  tempsJeu: number;
  premieres: Array<{ temps: string; versSecondes: number }>;
}

export interface MeteoInstant {
  temps: string; // "" : aucun
  reste: number; // secondes avant la fin de ce temps
}

export interface AnnonceMeteo {
  temps: string;
  dans: number; // secondes
  annonce: boolean; // vrai dans les `annonceSecondes` d'avant : le bandeau le dit
}

// Garde une heure lisible (une heure abîmée compte comme 0).
export function heureValide(heure: number): number {
  return estFini(heure) ? heure : 0;
}

// Le temps tiré pour la tranche numéro k (tirage pondéré, graine k).
export function tempsDeTranche(reglage: ReglageMeteo, k: number): string {
  let total = 0;
  for (const t of reglage.temps) total += t.poids;
  let r = tirer(creerHasard(k)) * total;
  for (const t of reglage.temps) {
    if (r < t.poids) return t.id;
    r -= t.poids;
  }
  return "";
}

// La suite tirée pour la tranche k (graine différente de celle du temps), ou undefined.
function suiteDeTranche(reglage: ReglageMeteo, k: number, temps: string): SuiteMeteo | undefined {
  const suite = reglage.suites.find((s) => s.apres === temps);
  if (suite === undefined) return undefined;
  return tirer(creerHasard(k * 7 + 3)) < suite.chance ? suite : undefined;
}

function finDuScript(reglage: ReglageMeteo, scenario: ScriptMeteo): number {
  let fin = 0;
  for (const p of scenario.premieres) if (p.versSecondes + reglage.dureeSecondes > fin) fin = p.versSecondes + reglage.dureeSecondes;
  return fin;
}

// Le scenario décide-t-il encore (la première partie, avant la fin de son dernier temps) ?
function scriptActif(reglage: ReglageMeteo, scenario: ScriptMeteo | undefined): scenario is ScriptMeteo {
  return scenario !== undefined && scenario.tempsJeu < finDuScript(reglage, scenario);
}

// Le temps qu'il fait à l'heure `maintenant` (secondes), et combien de secondes il dure encore.
export function meteoA(reglage: ReglageMeteo, maintenant: number, scenario?: ScriptMeteo): MeteoInstant {
  if (scriptActif(reglage, scenario)) {
    for (const p of scenario.premieres) {
      const fin = p.versSecondes + reglage.dureeSecondes;
      if (scenario.tempsJeu >= p.versSecondes && scenario.tempsJeu < fin) return { temps: p.temps, reste: fin - scenario.tempsJeu };
    }
    return { temps: "", reste: 0 };
  }
  const heure = heureValide(maintenant);
  const k = plancher(heure / reglage.intervalleSecondes);
  const position = heure - k * reglage.intervalleSecondes;
  const temps = tempsDeTranche(reglage, k);
  if (temps !== "" && position < reglage.dureeSecondes) return { temps, reste: reglage.dureeSecondes - position };
  const suite = temps === "" ? undefined : suiteDeTranche(reglage, k, temps);
  if (suite !== undefined && position < reglage.dureeSecondes + suite.dureeSecondes) {
    return { temps: suite.temps, reste: reglage.dureeSecondes + suite.dureeSecondes - position };
  }
  return { temps: "", reste: 0 };
}

// Le prochain temps (pas « aucun ») et dans combien de secondes ; annonce : vrai quand le bandeau doit le dire.
export function prochaineMeteo(reglage: ReglageMeteo, maintenant: number, scenario?: ScriptMeteo): AnnonceMeteo {
  if (scriptActif(reglage, scenario)) {
    for (const p of scenario.premieres) {
      if (p.versSecondes > scenario.tempsJeu) {
        const dans = p.versSecondes - scenario.tempsJeu;
        return { temps: p.temps, dans, annonce: dans <= reglage.annonceSecondes };
      }
    }
  }
  const heure = heureValide(maintenant);
  const k = plancher(heure / reglage.intervalleSecondes);
  for (let i = 1; i <= 50; i++) {
    const temps = tempsDeTranche(reglage, k + i);
    if (temps !== "") {
      const dans = (k + i) * reglage.intervalleSecondes - heure;
      return { temps, dans, annonce: dans <= reglage.annonceSecondes };
    }
  }
  return { temps: "", dans: reglage.intervalleSecondes, annonce: false };
}
