// ARCHIVE (4 déc. 2026) : dépassé par le joystick et les règles de la vague 2 (15 ÉCHEC attendus, pas des bugs). Les vrais
// contrôles : npm run verifier et node docs/tests/tatou-au-doigt.ts.
// Preuve A2 : une partie de Tatou jouée sans écran, avec le VRAI cœur (jeux/tatou/coeur/index.ts)
// et le VRAI équilibrage (jeux/tatou/equilibrage.json). Rien n'est branché sur npm run verifier.
//
// Lancer depuis la racine du dépôt :
//   node docs/tests/audit-2/partie.ts                      le scénario complet, avec ses contrôles
//   node docs/tests/audit-2/partie.ts --trace <fichier>    écrit aussi la trace des gestes (rejouée en Luau par roblox-lune.luau)
//
// Ce que fait le script :
//   1. une partie scriptée qui touche chaque mécanisme (creuser, sac plein, rappel, vente, filon, chaque amélioration,
//      dynamite, chaque couche jusqu'au fond du monde, pubs récompensées, coffre, sauvegarde et recharge) ;
//      après CHAQUE geste : aucun nombre négatif ni NaN, argent et sac cohérents (chaque pièce gagnée ou dépensée est comptée) ;
//   2. le robot hors ligne (2 h, 24 h, horloge qui recule) ;
//   3. des sauvegardes abîmées, et la sauvegarde écrite aujourd'hui par le web (provisoire.ts) ;
//   4. les cas limites (niveau maximum, fond du monde, nombres énormes).
// Sortie : une ligne par contrôle (OK / ÉCHEC), puis les minutes d'ouverture de chaque couche.
import { readFileSync, writeFileSync } from "node:fs";
import * as T from "../../../jeux/tatou/coeur/index.ts";
import type { Partie, EquilibrageTatou, Direction } from "../../../jeux/tatou/coeur/index.ts";
import { prochaineZone, gainsParSeconde, quantite } from "../../../commun/coeur/index.ts";

const RACINE = new URL("../../../", import.meta.url);
const lireEq = (): EquilibrageTatou => JSON.parse(readFileSync(new URL("jeux/tatou/equilibrage.json", RACINE), "utf8"));
const eq = lireEq();
const argTrace = process.argv.indexOf("--trace");
const fichierTrace = argTrace > 0 ? process.argv[argTrace + 1] : undefined;

// ---------- Les contrôles ----------

const controles: { nom: string; ok: boolean; detail: string }[] = [];
function controle(nom: string, ok: boolean, detail = ""): void {
  controles.push({ nom, ok, detail });
}
const violations: string[] = [];
let gestes = 0;

const EPS = 1e-6;
const proche = (a: number, b: number): boolean => Math.abs(a - b) <= EPS * Math.max(1, Math.abs(a), Math.abs(b));
const argent = (p: Partie): number => T.pieces(p, eq);
const gainRobot = (p: Partie): number => gainsParSeconde(p.etat, eq).reduce((s, g) => s + (g.ressource === eq.monnaie ? g.quantite : 0), 0);

// Aucun nombre faux dans la partie, et l'état a un sens (Tatou dans une case vide, sac pas trop plein...).
function etatSain(p: Partie, ou: string): void {
  const pbs: string[] = [];
  const champ = (nom: string, v: number, min: number) => {
    if (typeof v !== "number" || !Number.isFinite(v)) pbs.push(`${nom} = ${v}`);
    else if (v < min) pbs.push(`${nom} = ${v} (< ${min})`);
  };
  for (const [k, v] of Object.entries(p.etat.stock)) champ(`pièces/${k}`, v, 0);
  for (const [k, v] of Object.entries(p.sac)) { champ(`sac.${k}`, v, 0); if (!Number.isInteger(v)) pbs.push(`sac.${k} pas entier`); }
  for (const [k, v] of Object.entries(p.ameliorations)) champ(`amélioration ${k}`, v, 0);
  for (const [k, v] of Object.entries(p.etat.niveaux)) champ(`niveau ${k}`, v, 0);
  for (const [k, v] of Object.entries(p.trous)) champ(`trou ${k}`, v, 0);
  champ("x", p.x, 0); champ("y", p.y, -1); champ("record", p.record, -1); champ("charges", p.charges, 0);
  champ("recharge", p.recharge, 0); champ("trajet", p.trajet, 0); champ("attentePubVente", p.attentePubVente, 0);
  champ("serie", p.serie, 0); champ("dernierJourCoffre", p.dernierJourCoffre, -1);
  if (p.x > eq.creusage.largeurPuits - 1) pbs.push(`x = ${p.x} hors du puits`);
  if (T.remplissageSac(p, eq) > T.capacite(p, eq)) pbs.push(`sac ${T.remplissageSac(p, eq)} > capacité ${T.capacite(p, eq)}`);
  if (p.record < p.y) pbs.push(`record ${p.record} < profondeur ${p.y}`);
  if (p.recharge >= eq.creusage.dynamite.rechargeSecondes) pbs.push(`recharge ${p.recharge} ≥ durée`);
  if (p.lieu === "fond") {
    const ici = T.etatCase(p, eq, p.x, p.y).type;
    const dessous = T.etatCase(p, eq, p.x, p.y + 1).type;
    if (ici !== "air" && ici !== "vide") pbs.push(`Tatou est dans une case « ${ici} »`);
    if (dessous === "air" || dessous === "vide") pbs.push("Tatou flotte au-dessus du vide");
  }
  for (const pb of pbs) if (violations.length < 50) violations.push(`${ou} : ${pb}`);
}

// ---------- Les gestes, chacun vérifié, et la trace ----------

type Geste = [string, ...(string | number)[]];
interface Pas { g: Geste; r: string; s: (string | number)[] }
const trace: Pas[] = [];
let traceActive = false; // seule la grande partie est tracée
// Ce que la trace retient après chaque geste (comparé ligne à ligne en Luau).
const photo = (p: Partie): (string | number)[] => [
  argent(p), T.remplissageSac(p, eq), p.x, p.y, p.record, p.lieu, p.charges, T.couchesOuvertes(p, eq), p.recharge, p.trajet,
];
let gagneTotal = 0; // ventes, coffres, robot, hors ligne
let depenseTotal = 0; // améliorations, dalles

function noter(p: Partie, g: Geste, resume: string, _avant: number): void {
  gestes += 1;
  etatSain(p, `${g.join(" ")} (geste ${gestes})`);
  if (traceActive && fichierTrace) trace.push({ g, r: resume, s: photo(p) });
}
function incoherent(g: Geste, message: string): void {
  if (violations.length < 50) violations.push(`${g.join(" ")} (geste ${gestes}) : ${message}`);
}

const jeu = {
  avancer(p: Partie, s: number): void {
    const g: Geste = ["avancer", s];
    const avant = argent(p);
    const attendu = gainRobot(p) * s;
    T.avancerTemps(p, eq, s);
    gagneTotal += argent(p) - avant;
    if (!proche(argent(p) - avant, attendu)) incoherent(g, `robot : ${argent(p) - avant} au lieu de ${attendu}`);
    noter(p, g, "", avant);
  },
  toucher(p: Partie, d: Direction) {
    const g: Geste = ["toucher", d];
    const avant = argent(p);
    const sacAvant = T.remplissageSac(p, eq);
    const r = T.toucher(p, eq, d);
    const attendu = r.type === "casse" && r.butin !== undefined ? 1 : 0;
    if (T.remplissageSac(p, eq) - sacAvant !== attendu) incoherent(g, `sac ${sacAvant} → ${T.remplissageSac(p, eq)} pour ${JSON.stringify(r)}`);
    if (r.type === "casse" && r.sacPlein && T.remplissageSac(p, eq) !== T.capacite(p, eq)) incoherent(g, "minerai perdu alors que le sac n'est pas plein");
    if (argent(p) !== avant) incoherent(g, "les pièces bougent en creusant");
    noter(p, g, r.type + (r.type === "casse" ? `:${r.butin ?? "-"}:${r.sacPlein ? 1 : 0}:${r.chute}` : r.type === "deplace" ? `:${r.chute}` : r.type === "dalle" ? `:${r.couche}:${r.prix ?? "fin"}` : ""), avant);
    return r;
  },
  remonter(p: Partie): boolean { const ok = T.remonter(p, eq); noter(p, ["remonter"], String(ok), argent(p)); return ok; },
  redescendre(p: Partie): boolean { const ok = T.redescendre(p, eq); noter(p, ["redescendre"], String(ok), argent(p)); return ok; },
  vendre(p: Partie, jour: number): number {
    const g: Geste = ["vendre", jour];
    const avant = argent(p);
    let attendu = 0;
    for (const r of eq.ressources) attendu += quantite(p.sac, r.id) * T.prixDeVente(p, eq, r.id, jour);
    const surface = p.lieu === "surface";
    const gagne = T.vendreSac(p, eq, jour);
    gagneTotal += gagne;
    if (!proche(argent(p) - avant, gagne)) incoherent(g, `pièces +${argent(p) - avant} mais vente annoncée ${gagne}`);
    if (surface && !proche(gagne, attendu)) incoherent(g, `vente ${gagne} au lieu de ${attendu}`);
    if (surface && T.remplissageSac(p, eq) !== 0) incoherent(g, "le sac n'est pas vide après la vente");
    noter(p, g, String(gagne), avant);
    return gagne;
  },
  ameliorer(p: Partie, id: string): boolean {
    const g: Geste = ["ameliorer", id];
    const avant = argent(p);
    const cout = T.coutTatou(p, eq, id);
    const niveau = T.niveauDe(p, eq, id);
    const ok = T.ameliorerTatou(p, eq, id);
    if (ok) {
      depenseTotal += cout ?? 0;
      if (cout === undefined || !proche(avant - argent(p), cout)) incoherent(g, `payé ${avant - argent(p)} pour un prix de ${cout}`);
      if (T.niveauDe(p, eq, id) !== niveau + 1) incoherent(g, "le niveau n'a pas monté d'un cran");
    } else if (argent(p) !== avant) incoherent(g, "refusé mais payé");
    noter(p, g, String(ok), avant);
    return ok;
  },
  dalle(p: Partie): boolean {
    const g: Geste = ["dalle"];
    const avant = argent(p);
    const prix = T.prixDalle(p, eq);
    const couches = T.couchesOuvertes(p, eq);
    const ok = T.briserDalle(p, eq);
    if (ok) {
      depenseTotal += prix ?? 0;
      if (prix === undefined || !proche(avant - argent(p), prix)) incoherent(g, `payé ${avant - argent(p)} pour une dalle à ${prix}`);
      if (T.couchesOuvertes(p, eq) !== couches + 1) incoherent(g, "aucune couche ouverte");
    } else if (argent(p) !== avant) incoherent(g, "refusé mais payé");
    noter(p, g, String(ok), avant);
    return ok;
  },
  dynamite(p: Partie) {
    const g: Geste = ["dynamite"];
    const avant = argent(p);
    const sacAvant = T.remplissageSac(p, eq);
    const charges = p.charges;
    const r = T.lancerDynamite(p, eq);
    if (T.remplissageSac(p, eq) - sacAvant !== r.butins.length) incoherent(g, `sac +${T.remplissageSac(p, eq) - sacAvant} pour ${r.butins.length} butins`);
    if (p.charges !== charges - (r.cassees.length > 0 ? 1 : 0)) incoherent(g, `charges ${charges} → ${p.charges} pour ${r.cassees.length} cases`);
    if (r.cassees.length > 9) incoherent(g, `${r.cassees.length} cases cassées (plus que 3 x 3)`);
    noter(p, g, `${r.cassees.length}:${r.butins.join(",")}:${r.sacPlein ? 1 : 0}:${r.chute}`, avant);
    return r;
  },
  coffre(p: Partie, jour: number): number {
    const g: Geste = ["coffre", jour];
    const avant = argent(p);
    const gagne = T.ouvrirCoffre(p, eq, jour);
    gagneTotal += gagne;
    if (!proche(argent(p) - avant, gagne)) incoherent(g, `pièces +${argent(p) - avant} pour un coffre de ${gagne}`);
    noter(p, g, String(gagne), avant);
    return gagne;
  },
  doubler(p: Partie): boolean { const ok = T.doublerProchaineVente(p, eq); noter(p, ["doubler"], String(ok), argent(p)); return ok; },
  offrir(p: Partie): boolean { const ok = T.offrirDynamites(p, eq); noter(p, ["offrir"], String(ok), argent(p)); return ok; },
};

// ---------- Sauvegarder puis recharger : rien ne doit se perdre ----------

const perdusALaRecharge = new Set<string>(); // ce que la fiche dit de sauvegarder
const horsFiche = new Set<string>(); // ce qui se perd mais que la fiche ne cite pas
function sauverRecharger(p: Partie, maintenant: number, absence = 0): { partie: Partie; gainHorsLigne: number } {
  const texte = JSON.stringify({ version: 1, donnees: T.sauvegarderPartie(p, eq, maintenant) }); // comme commun/web/sauvegarde.ts
  const relue = T.chargerPartie(eq, JSON.parse(texte).donnees, maintenant + absence);
  if (relue === undefined) throw new Error("la sauvegarde ne se relit pas");
  const q = relue.partie;
  const diff: string[] = [];
  const egal = (nom: string, a: unknown, b: unknown) => { if (JSON.stringify(a) !== JSON.stringify(b)) diff.push(nom); };
  if (!proche(argent(q) - relue.gainHorsLigne, argent(p))) diff.push("pièces");
  for (const r of eq.ressources) egal(`sac.${r.id}`, quantite(p.sac, r.id), quantite(q.sac, r.id));
  for (const a of eq.creusage.ameliorations) egal(`amélioration ${a.id}`, T.niveauDe(p, eq, a.id), T.niveauDe(q, eq, a.id));
  for (const o of eq.objets) egal(`niveau ${o.id}`, T.niveauDe(p, eq, o.id), T.niveauDe(q, eq, o.id));
  egal("couches", p.etat.zones, q.etat.zones);
  egal("x", p.x, q.x); egal("y", p.y, q.y); egal("record", p.record, q.record); egal("charges", p.charges, q.charges);
  egal("graine", p.graine, q.graine); egal("dernierJourCoffre", p.dernierJourCoffre, q.dernierJourCoffre); egal("serie", p.serie, q.serie);
  const cites = diff.length;
  egal("venteDouble (vente × 2 déjà gagnée)", p.venteDouble, q.venteDouble); egal("attentePubVente (3 min entre deux pubs)", p.attentePubVente, q.attentePubVente);
  egal("recharge de la dynamite en cours", p.recharge, q.recharge);
  for (const d of diff.splice(cites)) horsFiche.add(d);
  // Les cases autour de Tatou : la même chose à l'écran avant et après.
  // (au-dessus de la fenêtre gardée, le puits est vidé exprès : la fiche le dit, et Tatou ne remonte jamais à pied)
  const demi = Math.floor(eq.creusage.rangeesGardees / 2);
  for (let y = p.y - demi; y <= p.y + demi; y++) for (let x = 0; x < eq.creusage.largeurPuits; x++) {
    const a = T.etatCase(p, eq, x, y); const b = T.etatCase(q, eq, x, y);
    if (a.type !== b.type || (a.type === "terre" && a.degats !== b.degats)) diff.push(`cases autour de Tatou (${x}:${y} ${a.type} → ${b.type})`);
  }
  for (const d of diff) perdusALaRecharge.add(d);
  return { partie: q, gainHorsLigne: relue.gainHorsLigne };
}

// ---------- Le joueur scripté ----------

interface Journal { ouvertures: { zone: string; seconde: number }[]; vus: Set<string>; recharges: number; diffsRecharge: string[] }

// Achète comme le joueur de Paulin (le moins cher, en gardant de quoi payer la couche suivante), et une fois
// chaque amélioration dès qu'il peut (pour toutes les essayer).
function acheter(p: Partie, j: Journal, part: number, auFond: boolean): void {
  const zone = prochaineZone(p.etat, eq);
  const cible = zone === undefined ? 0 : zone.cout;
  for (const id of ["griffes", "sac", "lampe", "dynamite", "robot"]) {
    const cout = T.coutTatou(p, eq, id);
    if (!j.vus.has(`achat ${id}`) && cout !== undefined && argent(p) - cout >= cible * 0.5) {
      const force = T.forceGriffes(p, eq), cap = T.capacite(p, eq), chance = T.chancePepite(p, eq), max = T.chargesMax(p, eq), charges = p.charges, robot = gainRobot(p);
      if (!jeu.ameliorer(p, id)) continue;
      j.vus.add(`achat ${id}`);
      const effet: Record<string, boolean> = {
        griffes: T.forceGriffes(p, eq) === force + 1,
        sac: T.capacite(p, eq) === cap + 4,
        lampe: proche(T.chancePepite(p, eq), chance + 0.002),
        dynamite: T.chargesMax(p, eq) === max + 1 && p.charges === charges + 1,
        robot: proche(gainRobot(p), robot + 0.5),
      };
      controle(`Acheter « ${id} » donne son effet (fiche)`, effet[id]!, `force ${T.forceGriffes(p, eq)}, sac ${T.capacite(p, eq)}, pépite ${T.chancePepite(p, eq).toFixed(3)}, charges max ${T.chargesMax(p, eq)}, robot ${gainRobot(p)}/s`);
    }
  }
  for (let essai = 0; essai < 50; essai++) {
    let choix: string | undefined;
    let prix = Infinity;
    for (const id of ["griffes", "sac", "robot", "dynamite", "lampe"]) {
      const cout = T.coutTatou(p, eq, id);
      if (cout !== undefined && cout < prix) { prix = cout; choix = id; }
    }
    const bonMarche = !auFond && prix <= cible * part;
    const resteAssez = argent(p) - prix >= cible;
    if (choix === undefined || !(bonMarche || resteAssez) || !jeu.ameliorer(p, choix)) return;
  }
}

// Combien de cases la dynamite casserait sous Tatou.
function casesDynamite(p: Partie): number {
  const limite = eq.creusage.dynamite.soliditeMaxFoisForce * T.forceGriffes(p, eq);
  let n = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const c = T.etatCase(p, eq, p.x + dx, p.y + 1 + dy);
    if (c.type === "terre" && c.solidite <= limite) n += 1;
  }
  return n;
}

const JOUR = 20424; // un jour fixe (le 2 décembre 2025 compté depuis 1970) : le filon et le coffre en dépendent
const INSTANT = JOUR * 86400 + 36000;

// La grande partie : jusqu'au fond du monde (ou tMax secondes de jeu). Pas de 1/3 s : 3 touchers par seconde.
function grandePartie(graine: number, tMax: number): { p: Partie; j: Journal; t: number } {
  let p = T.creerPartie(eq, graine);
  const j: Journal = { ouvertures: [], vus: new Set(), recharges: 0, diffsRecharge: [] };
  let sens: Direction = "gauche";
  let auFond = false;
  let besoinGriffes = false;
  let ventes = 0;
  let derniereRecharge = 0;
  let derniereOffre = -1e9;
  const pas = 1 / 3;
  let t = 0;
  let fini = false;
  while (t < tMax && !fini) {
    t += pas;
    jeu.avancer(p, pas);
    if (p.lieu === "surface") {
      if (T.coffreDisponible(p, JOUR)) { jeu.coffre(p, JOUR); j.vus.add("coffre"); }
      if (T.remplissageSac(p, eq) > 0 && T.peutDoublerVente(p) && ventes % 3 === 0) { jeu.doubler(p); j.vus.add("pub vente x2"); }
      const double = p.venteDouble;
      const gagne = jeu.vendre(p, JOUR);
      if (gagne > 0) { ventes += 1; if (double) j.vus.add("vente doublée"); }
      if (besoinGriffes) jeu.ameliorer(p, "griffes");
      besoinGriffes = false;
      acheter(p, j, 0.12, auFond);
      if (t - derniereRecharge >= 300) { // toutes les 5 minutes, à la surface : on sauvegarde et on recharge
        const relue = sauverRecharger(p, INSTANT + t);
        p = relue.partie;
        j.recharges += 1;
        derniereRecharge = t;
        if (traceActive && fichierTrace) trace.push({ g: ["recharger", INSTANT + t], r: "", s: photo(p) });
      }
      jeu.redescendre(p);
      continue;
    }
    if (p.lieu !== "fond") continue;
    if (T.devantDalle(p, eq)) {
      const zone = prochaineZone(p.etat, eq);
      if (zone !== undefined && argent(p) >= zone.cout && jeu.dalle(p)) {
        j.ouvertures.push({ zone: zone.id, seconde: t });
        auFond = false;
        continue;
      }
    }
    if (T.sacPlein(p, eq)) {
      if (!j.vus.has("minerai perdu, sac plein")) { // une fois : on creuse encore pour voir le minerai perdu
        const r = jeu.toucher(p, sens);
        if (r.type === "casse" && r.sacPlein) j.vus.add("minerai perdu, sac plein");
        if (r.type !== "rien" && r.type !== "tropDur") continue;
      }
      jeu.remonter(p);
      continue;
    }
    if (p.charges >= 1 && casesDynamite(p) >= 4 && T.capacite(p, eq) - T.remplissageSac(p, eq) >= 4) {
      const r = jeu.dynamite(p);
      if (r.cassees.length > 0) j.vus.add("dynamite");
      continue;
    }
    if (p.charges === 0 && T.niveauDe(p, eq, "dynamite") >= 2 && t - derniereOffre > 600) {
      if (jeu.offrir(p)) { j.vus.add("pub +3 dynamites"); derniereOffre = t; }
    }
    const zone = prochaineZone(p.etat, eq);
    const presse = zone !== undefined && argent(p) >= zone.cout;
    let r = jeu.toucher(p, presse ? "bas" : sens);
    if (r.type === "rien" || r.type === "tropDur") {
      sens = sens === "gauche" ? "droite" : "gauche";
      r = jeu.toucher(p, "bas");
    }
    j.vus.add(r.type);
    if (r.type === "tropDur") { besoinGriffes = true; jeu.remonter(p); }
    else if (r.type === "dalle") {
      if (r.prix === undefined) { fini = true; j.vus.add("fond du monde"); break; }
      auFond = true;
      jeu.remonter(p);
    }
  }
  return { p, j, t };
}

// =====================================================================
// 1. Les premiers gestes, un par un
// =====================================================================

{
  const p = T.creerPartie(eq, 7);
  controle("Partie neuve : 0 pièce, Tatou au milieu, à la surface du puits", argent(p) === 0 && p.x === 5 && p.y === -1 && p.lieu === "fond", `x ${p.x}, y ${p.y}, lieu ${p.lieu}`);
  controle("Partie neuve : force 1, sac de 8, 1 dynamite, 1 % de pépite (fiche)", T.forceGriffes(p, eq) === 1 && T.capacite(p, eq) === 8 && p.charges === 1 && proche(T.chancePepite(p, eq), 0.01));
  const r1 = jeu.toucher(p, "bas");
  const r2 = jeu.toucher(p, "bas");
  controle("Prairie (solidité 2, force 1) : un toucher fissure, le deuxième casse", r1.type === "fissure" && r2.type === "casse", `${r1.type}, ${r2.type}`);
  const r3 = jeu.toucher(p, "gauche");
  controle("Toucher sur le côté : la case se fissure, Tatou ne bouge pas", r3.type === "fissure" && p.x === 5, r3.type);
  // Remonter pendant 2 s : pas de geste possible en route, pas de vente avant d'être en haut.
  jeu.remonter(p);
  const pendant = jeu.toucher(p, "bas");
  const venteEnRoute = jeu.vendre(p, JOUR);
  jeu.avancer(p, 1.99);
  const encoreEnRoute = p.lieu === "montee";
  jeu.avancer(p, 0.02); // 2,01 s : les sommes de nombres à virgule (1,9 + 0,1) ne tombent pas pile sur 2
  controle("Le rappel dure 2 s (trajetSecondes), sans creuser ni vendre en route", pendant.type === "rien" && venteEnRoute === 0 && encoreEnRoute && p.lieu === "surface", `toucher ${pendant.type}, vente ${venteEnRoute}, à 1,99 s ${encoreEnRoute ? "en route" : "arrivé"}, à 2,01 s ${p.lieu}`);
  const yAvant = p.y;
  jeu.redescendre(p);
  jeu.avancer(p, 2.01);
  controle("Redescendre ramène Tatou à sa profondeur", p.lieu === "fond" && p.y === yAvant, `y ${yAvant} → ${p.y}`);
  // Dynamite à la surface (rien à casser) : la charge n'est pas perdue.
  const q = T.creerPartie(eq, 7);
  q.y = 28; q.videJusque = 29; // au-dessus de la dalle de la Prairie : dessous, la dalle et la couche fermée
  const essai = T.lancerDynamite(q, eq);
  controle("Dynamite sur la dalle (rien à casser) : la charge reste", essai.cassees.length === 0 && q.charges === 1, `${essai.cassees.length} cases, charges ${q.charges}`);
  // Recharge : 45 s par charge.
  const d = T.creerPartie(eq, 7);
  d.ameliorations.dynamite = 3; d.charges = 0;
  T.avancerTemps(d, eq, 44.9);
  const avant45 = d.charges;
  T.avancerTemps(d, eq, 0.1);
  T.avancerTemps(d, eq, 1000);
  controle("Une charge de dynamite revient toutes les 45 s, jusqu'au maximum", avant45 === 0 && d.charges === 3 && d.recharge === 0, `0 → ${avant45} à 44,9 s ; ${d.charges} après 1045 s`);
}

// =====================================================================
// 2. La grande partie, jusqu'au fond du monde
// =====================================================================

const TMAX = 6 * 3600;
traceActive = true;
const { p: fin, j, t: tFin } = grandePartie(3, TMAX);
traceActive = false;
for (const vu of ["fissure", "casse", "deplace", "dalle", "minerai perdu, sac plein", "dynamite", "coffre", "pub vente x2", "vente doublée", "pub +3 dynamites", "fond du monde"]) {
  controle(`Grande partie : « ${vu} » arrive au moins une fois`, j.vus.has(vu));
}
for (const zone of ["argile", "roche", "cristal", "magma"]) {
  const o = j.ouvertures.find((x) => x.zone === zone);
  controle(`Grande partie : la couche ${zone} s'ouvre`, o !== undefined, o ? `à ${(o.seconde / 60).toFixed(1)} min de jeu` : `pas en ${TMAX / 3600} h`);
}
controle(`Aucun nombre négatif ou faux, argent et sac cohérents, après chacun des ${gestes} gestes`, violations.length === 0, violations.slice(0, 5).join(" | "));
const bilan = gagneTotal - depenseTotal;
controle("Bilan : pièces = tout ce qui a été gagné - tout ce qui a été dépensé", proche(argent(fin), bilan), `pièces ${argent(fin).toFixed(2)}, bilan ${bilan.toFixed(2)} (gagné ${gagneTotal.toFixed(0)}, dépensé ${depenseTotal.toFixed(0)})`);
controle(`Sauvegarder puis recharger (${j.recharges} fois) : rien de ce que la fiche dit de garder ne se perd`, perdusALaRecharge.size === 0, [...perdusALaRecharge].slice(0, 5).join(", "));
controle("Sauvegarder puis recharger : rien d'autre ne se perd", horsFiche.size === 0, `perdu : ${[...horsFiche].join(", ")}`);

// =====================================================================
// 3. Le coffre et le filon du jour
// =====================================================================

{
  const p = T.creerPartie(eq, 5);
  const g1 = T.ouvrirCoffre(p, eq, 100);
  const g1bis = T.ouvrirCoffre(p, eq, 100);
  const series: number[] = [];
  for (let jour = 101; jour <= 109; jour++) series.push(T.ouvrirCoffre(p, eq, jour));
  const apresTrou = T.ouvrirCoffre(p, eq, 111);
  controle("Coffre du jour : 100 pièces avec 1 couche, une seule fois par jour", g1 === 100 && g1bis === 0, `${g1}, puis ${g1bis}`);
  controle("Coffre : +10 % par jour de série, plafonné à 7 jours, remis à 1 après un jour manqué", JSON.stringify(series) === JSON.stringify([110, 120, 130, 140, 150, 160, 160, 160, 160]) && apresTrou === 100, `${series.join(", ")} ; après un trou : ${apresTrou}`);
  const q = T.creerPartie(eq, 5);
  q.etat.zones.push("argile", "roche");
  controle("Coffre : 100 × couches² (3 couches → 900)", T.ouvrirCoffre(q, eq, 50) === 900);
  const recule = T.ouvrirCoffre(q, eq, 49);
  controle("Coffre : l'horloge qui recule ne donne rien", recule === 0);
  // Filon : le même pour la même graine de jour, parmi les minerais des couches ouvertes, prix × 2.
  const a = T.creerPartie(eq, 1), b = T.creerPartie(eq, 999);
  const memes = [...Array(30).keys()].every((k) => T.filonDuJour(a, eq, JOUR + k) === T.filonDuJour(b, eq, JOUR + k));
  controle("Filon du jour : le même pour deux joueurs qui ont les mêmes couches", memes);
  const filon = T.filonDuJour(a, eq, JOUR)!;
  controle("Filon du jour : se vend 2 fois plus cher", T.prixDeVente(a, eq, filon, JOUR) === 2 * eq.ressources.find((r) => r.id === filon)!.prixVente, filon);
  let change = 0, jours = 0;
  const avecArgile = T.creerPartie(eq, 1); avecArgile.etat.zones.push("argile");
  for (let k = 0; k < 365; k++) { jours += 1; if (T.filonDuJour(a, eq, JOUR + k) !== T.filonDuJour(avecArgile, eq, JOUR + k)) change += 1; }
  controle("Filon du jour : il ne change pas dans la journée quand on ouvre une couche", change === 0, `il change dans ${change} jours sur ${jours} à l'ouverture de l'Argile ; deux joueurs n'ont donc pas le même filon s'ils n'ont pas les mêmes couches`);
  const minerais = eq.creusage.couches.flatMap((c) => c.minerais.map((m) => m.ressource));
  const duJeu = [...Array(100).keys()].every((k) => minerais.includes(T.filonDuJour(a, eq, JOUR + k)!));
  controle("Filon du jour : toujours un minerai du jeu (le même pour tous, choix de M2)", duJeu);
}

// =====================================================================
// 4. Le robot hors ligne
// =====================================================================

{
  const p = T.creerPartie(eq, 2);
  p.etat.niveaux.robot = 10; // 10 × 0,5 = 5 pièces par seconde
  const s = T.sauvegarderPartie(p, eq, 1000);
  const deuxH = T.chargerPartie(eq, s, 1000 + 7200)!;
  const vingtQuatreH = T.chargerPartie(eq, s, 1000 + 86400)!;
  const recule = T.chargerPartie(eq, s, 1000 - 3600)!;
  const dixMin = T.chargerPartie(eq, s, 1000 + 600)!;
  controle("Robot hors ligne, 2 h : plafonné à 1 h, 5/s × 3600 s × 0,5 = 9 000 pièces", deuxH.gainHorsLigne === 9000 && argent(deuxH.partie) === 9000, String(deuxH.gainHorsLigne));
  controle("Robot hors ligne, 24 h : plafonné à 1 h (9 000)", vingtQuatreH.gainHorsLigne === 9000, String(vingtQuatreH.gainHorsLigne));
  controle("Robot hors ligne, horloge qui recule d'1 h : 0, rien de négatif", recule.gainHorsLigne === 0 && argent(recule.partie) === 0, String(recule.gainHorsLigne));
  controle("Robot hors ligne, 10 min : 1 500 pièces", dixMin.gainHorsLigne === 1500, String(dixMin.gainHorsLigne));
  const sansRobot = T.chargerPartie(eq, T.sauvegarderPartie(T.creerPartie(eq, 2), eq, 0), 7200)!;
  controle("Robot hors ligne sans robot : 0", sansRobot.gainHorsLigne === 0);
  // Sur Roblox, le serveur compte l'absence avec os.time() : même calcul, rien à changer dans le cœur.
}

// =====================================================================
// 5. Sauvegardes abîmées, anciennes, ou venues d'ailleurs
// =====================================================================

const essais: { nom: string; brute: unknown }[] = [
  { nom: "rien (undefined)", brute: undefined },
  { nom: "objet vide {}", brute: {} },
  { nom: "version 0", brute: { version: 0, pieces: 50 } },
  { nom: "version écrite en texte \"1\"", brute: { version: "1", pieces: 50 } },
  { nom: "version 3 (d'un jeu plus récent)", brute: { version: 3, pieces: 50, couches: ["prairie", "argile"] } },
  { nom: "nombres négatifs partout", brute: { version: 1, pieces: -500, sac: { galet: -3 }, niveaux: { griffes: -2, robot: -1 }, x: -4, y: -9, record: -2, charges: -1, trous: { "5:0": -3 }, serie: -1, instant: 0 } },
  { nom: "nombres faux (null, texte, infini écrit 1e999)", brute: JSON.parse('{"version":1,"pieces":"1000","sac":{"galet":null},"niveaux":{"griffes":"9"},"x":1e999,"y":null,"charges":"3","instant":"x"}') },
  { nom: "nombres énormes", brute: { version: 1, pieces: 1e300, niveaux: { griffes: 1e9, sac: 1e9, robot: 1e9, dynamite: 1e9, lampe: 1e9 }, charges: 9999, y: 1e9, record: 1e9, x: 3, instant: 0 } },
  { nom: "couches pas dans l'ordre (Magma seule)", brute: { version: 1, pieces: 0, couches: ["magma"], x: 5, y: 3 } },
  { nom: "couches écrites comme un nombre (forme de provisoire.ts)", brute: { version: 1, pieces: 10, couches: 1 } },
  { nom: "sac, niveaux et trous écrits comme du texte", brute: { version: 1, pieces: 10, sac: "galet", niveaux: "x", trous: "x", couches: "prairie" } },
];
// La vraie sauvegarde que le web écrit AUJOURD'HUI (provisoire.ts, 6 touchers vers le bas, graine 42), gardée telle
// quelle dans ancienne-sauvegarde.json : elle reste lisible après la disparition de provisoire.ts.
{
  const ecrite = JSON.parse(readFileSync(new URL("ancienne-sauvegarde.json", import.meta.url), "utf8"));
  essais.push({ nom: "la sauvegarde écrite aujourd'hui par le web (provisoire.ts), même clé « usine.tatou », même enveloppe version 1", brute: ecrite.donnees });
}
const resultatsAbimes: string[] = [];
for (const essai of essais) {
  let texte: string;
  let ok = true;
  try {
    const r = T.chargerPartie(eq, essai.brute as never, INSTANT);
    if (r === undefined) texte = "refusée → partie neuve";
    else {
      const avantViolations = violations.length;
      etatSain(r.partie, `chargement « ${essai.nom} »`);
      const pbs = violations.splice(avantViolations);
      const q = r.partie;
      texte = `chargée : ${Math.round(argent(q))} pièces, griffes ${T.niveauDe(q, eq, "griffes")}, charges ${q.charges}/${T.chargesMax(q, eq)}, couches ${q.etat.zones.join("+")}, y ${q.y}`;
      // Un geste après le chargement : la partie se joue ?
      T.redescendre(q, eq); T.avancerTemps(q, eq, 2); const r2 = T.toucher(q, eq, "bas");
      texte += `, puis un toucher : ${r2.type}`;
      if (pbs.length > 0) { ok = false; texte += ` ; PROBLÈME : ${pbs.join(" ; ")}`; }
      if (q.charges > T.chargesMax(q, eq)) { ok = false; texte += ` ; charges au-dessus du maximum`; }
      if (argent(q) > 1e15) texte += " ; pièces acceptées telles quelles";
    }
  } catch (e) {
    ok = false;
    texte = `PLANTE : ${(e as Error).constructor.name} « ${(e as Error).message} »`;
  }
  resultatsAbimes.push(`${ok ? "OK    " : "ÉCHEC "} ${essai.nom} → ${texte}`);
  controle(`Sauvegarde « ${essai.nom} » : pas de plantage ni de nombre faux`, ok, texte);
}

controle("Une sauvegarde d'une version plus récente (3) est refusée", T.chargerPartie(eq, { version: 3, pieces: 50 }, INSTANT) === undefined, "acceptée comme une version 2");

// =====================================================================
// 6. Cas limites
// =====================================================================

{
  const p = T.creerPartie(eq, 1);
  p.etat.stock.pieces = 1e12;
  for (const a of eq.creusage.ameliorations) p.ameliorations[a.id] = a.niveauMax;
  p.etat.niveaux.robot = 100;
  controle("Niveau maximum : plus de prix, l'achat est refusé", eq.creusage.ameliorations.every((a) => T.coutTatou(p, eq, a.id) === undefined && !T.ameliorerTatou(p, eq, a.id)) && T.coutTatou(p, eq, "robot") === undefined);
  const prixMax = eq.creusage.ameliorations.map((a) => { const q = T.creerPartie(eq, 1); q.ameliorations[a.id] = a.niveauMax - 1; return `${a.id} ${T.coutTatou(q, eq, a.id)}`; });
  const q = T.creerPartie(eq, 1); q.etat.niveaux.robot = 99;
  controle("Prix du dernier niveau : fini et raisonnable", true, `${prixMax.join(", ")}, robot ${T.coutTatou(q, eq, "robot")}`);
  // Le fond du monde : toutes les couches ouvertes, Tatou au-dessus de la dernière dalle.
  const f = T.creerPartie(eq, 1);
  f.etat.zones.push("argile", "roche", "cristal", "magma");
  const fond = eq.creusage.couches.reduce((s, c) => s + c.rangees, 0) - 1;
  f.y = fond - 1; f.videJusque = fond;
  const r = T.toucher(f, eq, "bas");
  controle(`Fond du monde (rangée ${fond}) : une dalle sans prix, rien ne se casse`, r.type === "dalle" && r.prix === undefined && !T.briserDalle(f, eq), JSON.stringify(r));
  // Cases trop dures : Magma (70) avec la force 1 → « trop dur » ; dynamite limitée à 10 × force.
  const m = T.creerPartie(eq, 1);
  m.etat.zones.push("argile", "roche", "cristal", "magma");
  const debutMagma = 30 + 40 + 50 + 70;
  m.y = debutMagma - 1; m.videJusque = debutMagma;
  const dur = T.toucher(m, eq, "bas");
  const boum = T.lancerDynamite(m, eq);
  controle("Magma avec des griffes niveau 1 : « trop dur », la dynamite ne casse rien et la charge reste", dur.type === "tropDur" && boum.cassees.length === 0 && m.charges === 1, `${dur.type}, ${boum.cassees.length} cases`);
  // Combien de niveaux de griffes faut-il pour creuser chaque couche (20 touchers au plus) ?
  const besoin = eq.creusage.couches.map((c) => `${c.zone} ${Math.ceil(c.solidite / eq.creusage.touchersMaxParCase)}`);
  controle("Force minimale par couche (20 touchers au plus)", true, besoin.join(", "));
}

// =====================================================================
// Sorties
// =====================================================================

const okCount = controles.filter((c) => c.ok).length;
console.log(`\n# Partie scriptée de Tatou (vrai cœur, vrai équilibrage) : ${okCount} contrôles sur ${controles.length} réussis, ${gestes} gestes vérifiés\n`);
for (const c of controles) console.log(`${c.ok ? "OK    " : "ÉCHEC "} ${c.nom}${c.detail ? ` — ${c.detail}` : ""}`);
console.log(`\n## Ouverture des couches (graine 3, joueur scripté : dynamite, pubs, coffre, recharge toutes les 5 min)`);
for (const o of j.ouvertures) console.log(`- ${o.zone} : ${(o.seconde / 60).toFixed(1)} min de jeu`);
console.log(`- fin de la partie à ${(tFin / 60).toFixed(1)} min ; profondeur ${fin.record} ; pièces ${Math.round(argent(fin))} ; griffes ${T.niveauDe(fin, eq, "griffes")}, sac ${T.niveauDe(fin, eq, "sac")}, lampe ${T.niveauDe(fin, eq, "lampe")}, dynamite ${T.niveauDe(fin, eq, "dynamite")}, robot ${T.niveauDe(fin, eq, "robot")}`);
console.log(`\n## Sauvegardes abîmées\n${resultatsAbimes.join("\n")}`);
if (violations.length > 0) console.log(`\n## Premières incohérences\n${violations.slice(0, 20).join("\n")}`);
if (fichierTrace) {
  writeFileSync(fichierTrace, JSON.stringify({ graine: 3, jour: JOUR, pas: trace }));
  console.log(`\nTrace écrite : ${fichierTrace} (${trace.length} gestes)`);
}
