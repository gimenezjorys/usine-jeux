// Preuve A2 : le temps de jeu pour ouvrir chaque couche, avec le vrai cœur, comparé à la fiche.
// Lancer depuis la racine : node docs/tests/audit-2/equilibrage.ts
//
// Le joueur est celui de Paulin (jouer() de jeux/tatou/coeur/tests/dix-minutes.test.ts, recopié le 2 décembre 2026 :
// 3 touchers par seconde, serpentin, il remonte sac plein, économise pour la couche suivante, garde sa dynamite).
// Deux mesures :
//   1. une partie d'affilée de 90 minutes, 6 graines (la mesure de la fiche et de l'audit A1) ;
//   2. une vraie vie de joueur de portail : 2 parties de 10 minutes par jour (midi et soir), le coffre chaque jour,
//      le robot hors ligne entre deux parties (sauvegarde puis chargement, 2 h au plus, à moitié), avec ou sans
//      la pub « Vente × 2 » (prise dès qu'elle est proposée).
import { readFileSync } from "node:fs";
import * as T from "../../../jeux/tatou/coeur/index.ts";
import type { Partie, EquilibrageTatou, Direction } from "../../../jeux/tatou/coeur/index.ts";
import { prochaineZone, quantite } from "../../../commun/coeur/index.ts";
import { butinDeCase } from "../../../jeux/tatou/coeur/monde.ts";

const base = (): EquilibrageTatou => JSON.parse(readFileSync(new URL("../../../jeux/tatou/equilibrage.json", import.meta.url), "utf8"));
const pieces = (p: Partie, eq: EquilibrageTatou): number => quantite(p.etat.stock, eq.monnaie);

interface Reglage { nom: string; modifier: (eq: EquilibrageTatou) => void }
const prix = (cristal: number, magma: number) => (eq: EquilibrageTatou) => {
  eq.zones.find((z) => z.id === "cristal")!.cout = cristal;
  eq.zones.find((z) => z.id === "magma")!.cout = magma;
};
const solidite = (cristal: number, magma: number) => (eq: EquilibrageTatou) => {
  eq.creusage.couches.find((c) => c.zone === "cristal")!.solidite = cristal;
  eq.creusage.couches.find((c) => c.zone === "magma")!.solidite = magma;
};
const REGLAGES: Reglage[] = [
  { nom: "Fichier actuel (Cristal 10 000, Magma 90 000)", modifier: () => {} },
  { nom: "A : la fiche (4 500 / 18 000)", modifier: prix(4500, 18000) },
  { nom: "D : 3 000 / 12 000", modifier: prix(3000, 12000) },
  { nom: "E : A, solidité Cristal 20, Magma 45", modifier: (eq) => { prix(4500, 18000)(eq); solidite(20, 45)(eq); } },
  { nom: "G : 2 500 / 12 000, Roche 900", modifier: (eq) => { prix(2500, 12000)(eq); eq.zones.find((z) => z.id === "roche")!.cout = 900; } },
];
// Pour la vie de joueur seulement : le robot moins généreux (prix × 1,30 par niveau au lieu de × 1,17, ou hors ligne 1 h).
const robot = (facteur: number, horsLigne: number) => (eq: EquilibrageTatou) => {
  eq.objets.find((o) => o.id === "robot")!.cout.facteur = facteur;
  eq.horsLigne.dureeMaxSecondes = horsLigne;
};
const REGLAGES_VIE: Reglage[] = [
  ...REGLAGES,
  { nom: "D, robot × 1,30 par niveau", modifier: (eq) => { prix(3000, 12000)(eq); robot(1.3, 7200)(eq); } },
  { nom: "D, robot × 1,30, hors ligne 1 h", modifier: (eq) => { prix(3000, 12000)(eq); robot(1.3, 3600)(eq); } },
  { nom: "Fichier actuel, robot × 1,30, hors ligne 1 h", modifier: robot(1.3, 3600) },
  { nom: "A, robot × 1,30, hors ligne 1 h", modifier: (eq) => { prix(4500, 18000)(eq); robot(1.3, 3600)(eq); } },
  { nom: "H : 6 000 / 40 000, robot × 1,30, hors ligne 1 h", modifier: (eq) => { prix(6000, 40000)(eq); robot(1.3, 3600)(eq); } },
  { nom: "I : 4 500 / 40 000, robot × 1,30, hors ligne 1 h", modifier: (eq) => { prix(4500, 40000)(eq); robot(1.3, 3600)(eq); } },
];

// ---------- Le joueur de Paulin, qui peut s'arrêter et reprendre ----------

interface Joueur { sens: Direction; besoinGriffes: boolean; auFond: boolean; pubs: boolean }

function acheter(p: Partie, eq: EquilibrageTatou, j: Joueur, part: number): void {
  const zone = prochaineZone(p.etat, eq);
  const cible = zone === undefined ? 0 : zone.cout;
  if (j.besoinGriffes) T.ameliorerTatou(p, eq, "griffes");
  j.besoinGriffes = false;
  for (let essai = 0; essai < 50; essai++) {
    let choix: string | undefined;
    let cout = Infinity;
    for (const id of ["griffes", "sac", "robot", "dynamite", "lampe"]) {
      const c = T.coutTatou(p, eq, id);
      if (c !== undefined && c < cout) { cout = c; choix = id; }
    }
    const bonMarche = !j.auFond && cout <= cible * part;
    const resteAssez = pieces(p, eq) - cout >= cible;
    if (choix === undefined || !(bonMarche || resteAssez) || !T.ameliorerTatou(p, eq, choix)) return;
  }
}

// Joue `secondes` de jeu ; rappelle quand chaque couche s'ouvre (t compté depuis le début de la vie du joueur).
function jouer(p: Partie, eq: EquilibrageTatou, j: Joueur, secondes: number, jour: number, t0: number, ouvrir: (zone: string, t: number) => void): void {
  const pas = 1 / 3;
  for (let t = pas; t <= secondes + 1e-9; t += pas) {
    T.avancerTemps(p, eq, pas);
    if (p.lieu === "surface") {
      if (j.pubs && T.remplissageSac(p, eq) > 0 && T.peutDoublerVente(p)) T.doublerProchaineVente(p, eq);
      ventesTotales += T.vendreSac(p, eq, jour);
      acheter(p, eq, j, 0.12);
      T.redescendre(p, eq);
      continue;
    }
    if (p.lieu !== "fond") continue;
    if (T.devantDalle(p, eq)) {
      const zone = prochaineZone(p.etat, eq);
      if (zone !== undefined && T.briserDalle(p, eq)) { ouvrir(zone.id, t0 + t); j.auFond = false; continue; }
    }
    if (T.sacPlein(p, eq)) { T.remonter(p, eq); continue; }
    const zone = prochaineZone(p.etat, eq);
    const presse = zone !== undefined && pieces(p, eq) >= zone.cout;
    let r = T.toucher(p, eq, presse ? "bas" : j.sens);
    if (r.type === "rien" || r.type === "tropDur") {
      j.sens = j.sens === "gauche" ? "droite" : "gauche";
      r = T.toucher(p, eq, "bas");
    }
    if (r.type === "tropDur") { j.besoinGriffes = true; T.remonter(p, eq); }
    else if (r.type === "dalle") {
      if (r.prix === undefined) ouvrir("fond", t0 + t); // le fond du monde : plus rien à creuser
      j.auFond = true;
      T.remonter(p, eq);
    }
  }
}

let ventesTotales = 0;
// Tout ce qui a été dépensé depuis le début de la partie (améliorations, robot, couches), recalculé par les formules.
function depenses(p: Partie, eq: EquilibrageTatou): number {
  let total = 0;
  for (const a of eq.creusage.ameliorations) for (let n = a.niveauDepart; n < T.niveauDe(p, eq, a.id); n++) total += Math.floor(a.cout.base * a.cout.facteur ** n + a.cout.ajout * n);
  for (const o of eq.objets) for (let n = o.niveauDepart; n < T.niveauDe(p, eq, o.id); n++) total += Math.floor(o.cout.base * o.cout.facteur ** n + o.cout.ajout * n);
  for (const z of eq.zones) if (p.etat.zones.includes(z.id)) total += z.cout;
  return total;
}
const mediane = (xs: number[]): number => { const s = [...xs].sort((a, b) => a - b); const m = s.length / 2; return s.length % 2 ? s[Math.floor(m)]! : (s[m - 1]! + s[m]!) / 2; };
const COUCHES = ["argile", "roche", "cristal", "magma"];
const GRAINES = [1, 2, 3, 4, 5, 6];

// ---------- 1. Une partie d'affilée de 90 minutes ----------

console.log("## 1. Une partie d'affilée de 90 minutes (médiane de 6 graines, minutes de jeu ; entre parenthèses : parties qui y arrivent)\n");
console.log("| Réglage | Argile | Roche | Cristal | Magma | Le plus long sans nouvelle couche |");
console.log("|---|---|---|---|---|---|");
for (const reglage of [...REGLAGES, ...REGLAGES_VIE.slice(REGLAGES.length)]) {
  const eq = base(); reglage.modifier(eq);
  const temps: Record<string, number[]> = {};
  const murs: number[] = [];
  for (const graine of GRAINES) {
    const p = T.creerPartie(eq, graine);
    const ouvertures: number[] = [0];
    jouer(p, eq, { sens: "gauche", besoinGriffes: false, auFond: false, pubs: false }, 5400, 0, 0, (zone, t) => { (temps[zone] ??= []).push(t / 60); ouvertures.push(t / 60); });
    ouvertures.push(90);
    let mur = 0;
    for (let k = 1; k < ouvertures.length; k++) mur = Math.max(mur, ouvertures[k]! - ouvertures[k - 1]!);
    murs.push(mur);
  }
  const cases = COUCHES.map((z) => { const xs = temps[z] ?? []; return xs.length === 0 ? "jamais (0/6)" : xs.length < 6 ? `${xs.length < 4 ? "jamais" : mediane(xs).toFixed(1)} (${xs.length}/6)` : mediane(xs).toFixed(1); });
  console.log(`| ${reglage.nom} | ${cases.join(" | ")} | ${mediane(murs).toFixed(1)} min |`);
}

// ---------- 2. La vie d'un joueur de portail ----------

console.log("\n## 2. Deux parties de 10 minutes par jour, coffre chaque jour, robot hors ligne entre les parties\n");
console.log("Pour chaque couche : la partie (n° de partie de 10 min) où elle s'ouvre, médiane de 6 graines ; jour = (partie + 1) / 2.\n");
console.log("| Réglage | Pub « Vente × 2 » | Argile | Roche | Cristal | Magma | Fond du monde | Pièces du robot hors ligne et du coffre, 7 premiers jours |");
console.log("|---|---|---|---|---|---|---|---|");
const detail: string[] = [];
for (const reglage of REGLAGES_VIE) {
  for (const pubs of [false, true]) {
    const eq = base(); reglage.modifier(eq);
    const parties: Record<string, number[]> = {};
    const bonus: number[] = [];
    // D'où viennent les pièces, jour par jour (graine 1, sans pub) : ventes, robot pendant le jeu, robot hors ligne, coffre.
    const origine: { ventes: number; robot: number; horsLigne: number; coffre: number; niveauRobot: number }[] = [];
    for (const graine of GRAINES) {
      let p = T.creerPartie(eq, graine);
      const suivre = graine === 1 && !pubs;
      const premiere: Record<string, number> = {}; // la première partie où chaque couche s'ouvre (et le fond du monde)
      const j: Joueur = { sens: "gauche", besoinGriffes: false, auFond: false, pubs };
      let instant = 0;
      let horsLigneEtCoffre = 0;
      for (let n = 1; n <= 60; n++) { // 60 parties = 30 jours
        const jour = 1000 + Math.ceil(n / 2);
        const o = (origine[Math.ceil(n / 2) - 1] ??= { ventes: 0, robot: 0, horsLigne: 0, coffre: 0, niveauRobot: 0 });
        if (n % 2 === 1) { // la partie de midi : le coffre du jour
          const avant = pieces(p, eq);
          T.ouvrirCoffre(p, eq, jour);
          if (n <= 14) horsLigneEtCoffre += pieces(p, eq) - avant;
          if (suivre) o.coffre += pieces(p, eq) - avant;
        }
        const ventesAvant = ventesTotales;
        const debut = pieces(p, eq) + depenses(p, eq);
        jouer(p, eq, j, 600, jour, 0, (zone) => { if (premiere[zone] === undefined) premiere[zone] = n; });
        if (suivre) {
          const gagne = pieces(p, eq) + depenses(p, eq) - debut;
          o.ventes += ventesTotales - ventesAvant;
          o.robot += gagne - (ventesTotales - ventesAvant);
          o.niveauRobot = T.niveauDe(p, eq, "robot");
        }
        // La partie s'arrête : sauvegarde. La suivante commence 7 h (midi → soir) ou 17 h (soir → midi) plus tard.
        instant += 600;
        const sauvegarde = JSON.parse(JSON.stringify(T.sauvegarderPartie(p, eq, instant)));
        instant += n % 2 === 1 ? 7 * 3600 : 17 * 3600;
        const relue = T.chargerPartie(eq, sauvegarde, instant)!;
        p = relue.partie;
        if (n <= 14) horsLigneEtCoffre += relue.gainHorsLigne;
        if (suivre) o.horsLigne += relue.gainHorsLigne;
        j.auFond = false;
      }
      bonus.push(horsLigneEtCoffre);
      for (const [zone, n] of Object.entries(premiere)) (parties[zone] ??= []).push(n);
    }
    if (reglage === REGLAGES_VIE[0] || reglage.nom.startsWith("D :") || reglage.nom.startsWith("D, robot × 1,30, hors")) {
      if (!pubs) {
        detail.push(`\n${reglage.nom}, graine 1, sans pub : d'où viennent les pièces\n`);
        detail.push("| Jour | Ventes | Robot en jeu | Robot hors ligne | Coffre | Niveau du robot le soir |");
        detail.push("|---|---|---|---|---|---|");
        origine.slice(0, 5).forEach((o, k) => detail.push(`| ${k + 1} | ${Math.round(o.ventes)} | ${Math.round(o.robot)} | ${Math.round(o.horsLigne)} | ${Math.round(o.coffre)} | ${o.niveauRobot} |`));
      }
    }
    const cases = [...COUCHES, "fond"].map((z) => {
      const xs = parties[z] ?? [];
      if (xs.length < 4) return `après 60 (${xs.length}/6)`;
      const m = mediane(xs);
      return `${m} (jour ${Math.ceil(m / 2)})`;
    });
    console.log(`| ${reglage.nom} | ${pubs ? "oui" : "non"} | ${cases.join(" | ")} | ${Math.round(mediane(bonus))} |`);
  }
}
console.log(detail.join("\n"));

// ---------- 3. Le monde est fini : ce que rapporte une couche creusée en entier ----------

console.log("\n## 3. Ce que rapporte chaque couche creusée en entier (moyenne de 6 graines, lampe au niveau 0, sans filon ni pub)\n");
console.log("| Couche | Cases | Minerais | Pépites | Pièces si tout est vendu | Prix de la couche suivante (fichier) | Rapport |");
console.log("|---|---|---|---|---|---|---|");
{
  const eq = base();
  const prixDe = new Map(eq.ressources.map((r) => [r.id, r.prixVente]));
  let debut = 0;
  let cumul = 0;
  eq.creusage.couches.forEach((couche, k) => {
    let cases = 0, minerais = 0, pepites = 0, valeur = 0;
    for (const graine of GRAINES) {
      for (let y = debut; y < debut + couche.rangees - 1; y++) for (let x = 0; x < eq.creusage.largeurPuits; x++) {
        if (graine === GRAINES[0]) cases += 1;
        const butin = butinDeCase(eq, graine, x, y, couche, eq.creusage.pepite.chance);
        if (butin === undefined) continue;
        minerais += 1;
        if (butin === eq.creusage.pepite.ressource) pepites += 1;
        valeur += prixDe.get(butin)!;
      }
    }
    const n = GRAINES.length;
    cumul += valeur / n;
    const suivante = eq.zones[k + 1];
    console.log(`| ${couche.zone} | ${cases} | ${Math.round(minerais / n)} | ${(pepites / n).toFixed(1)} | ${Math.round(valeur / n)} (cumul ${Math.round(cumul)}) | ${suivante ? suivante.cout : "—"} | ${suivante ? (valeur / n / suivante.cout).toFixed(2) : "—"} |`);
    debut += couche.rangees;
  });
}

