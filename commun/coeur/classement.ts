// Le classement des rivaux (règle de l'usine : chaque jeu en a un, CLAUDE.md). Le joueur court une saison courte
// dans une ligue de 10 : lui et 9 rivaux IA qui jouent à son rythme. Il part dernier, monte vite, et quand il est
// premier un rival finit par sprinter pour lui reprendre la place. Fin de saison : récompense selon la place, le
// haut monte de ligue, le bas descend. Idées (recherche du 9 déc.) : petits groupes de niveau égal, écart visible avec
// la place au-dessus, saisons courtes remises à zéro, alerte de dépassement, récompense du rang.
// Le score du joueur : les pièces qu'il gagne (le jeu donne ses pièces, suivrePieces garde les hausses).
// Les chiffres : section `classement` de jeux/<nom>/equilibrage.json. Pas de .length ni de tri : roblox-ts.
import { tirer } from "./hasard.ts";
import type { Hasard } from "./hasard.ts";
import { estFini, maximum, minimum, plancher } from "./nombres.ts";

export interface ReglageClassement {
  forces: number[]; // un rival par force : sa vitesse face au rythme du joueur (1 = autant que lui)
  noms: number; // la taille de la liste des pseudos (textes `classement.noms`)
  dureeSaisonSecondes: number;
  avanceDepartSecondes: number; // l'avance des rivaux au début d'une saison (en secondes de leur rythme)
  rythmeMin: number; // pièces par seconde au tout début (le jeu le corrige ensuite tout seul)
  fenetreRythmeSecondes: number; // le rythme du joueur est une moyenne sur à peu près ce temps
  fenetreBaisseSecondes: number; // quand le joueur ralentit, les rivaux ralentissent bien plus lentement
  humeurSecondes: number; // chaque rival change d'allure à cet intervalle...
  humeurEcart: number; // ...de plus ou moins cette part (0,25 : de 75 % à 125 %)
  plafondAvance: number; // un rival plus loin que ce facteur devant le joueur ralentit...
  freinAvance: number; // ...à cette part de son allure
  plancherRetard: number; // un rival à moins de ce facteur derrière le joueur accélère...
  elanRetard: number; // ...de ce facteur
  bonusParLigue: number; // les rivaux d'une ligue sont plus forts de cette part par ligue
  ligues: number; // le nombre de ligues (noms : textes `classement.ligues`)
  montee: number; // les premiers montent de ligue
  descente: number; // les derniers descendent
  sprint: { apresPremierSecondes: number; dureeSecondes: number; avance: number; parSaison: number };
  riposte: { facteur: number; dureeSecondes: number; gratuitesParSaison: number }; // gratuites : sans pub (portail sans pub)
  recompenseSecondes: number[]; // par place : la récompense vaut ce temps de gains du joueur
  gemmes: number[]; // par place : gemmes en plus (le haut du classement)
  alerteSecondes: number; // au moins ce temps entre deux alertes « dépassé »
  procheSecondes: number; // au moins ce temps entre deux « Plus que… »
  procheEcart: number; // « Plus que… » quand l'écart avec la place au-dessus est sous cette part du score
  finProcheSecondes: number; // l'alerte « Plus que 1 min ! »
  absenceMaxSecondes: number;
}

export interface RivalClassement {
  nom: number; // l'indice du pseudo dans textes `classement.noms`
  force: number;
  humeur: number;
  score: number;
}

export interface EtatClassement {
  saison: number;
  ligue: number; // 0 : la première
  temps: number; // secondes passées dans la saison
  joueur: number; // le score du joueur
  vues: number; // les dernières pièces vues (-1 : pas encore)
  rythme: number; // pièces par seconde du joueur, en moyenne
  reference: number; // le rythme qui fait avancer les rivaux
  rivaux: RivalClassement[];
  place: number;
  placeAnnoncee: number; // la dernière place dite au joueur (évite le va-et-vient d'alertes avec un voisin)
  meilleurePlace: number; // la meilleure place de la saison
  premierDepuis: number; // secondes passées à la 1re place
  sprints: number; // sprints faits cette saison
  chasseur: number; // l'indice du rival qui sprinte (-1 : aucun)
  sprintReste: number;
  riposte: number; // secondes de riposte qui restent
  ripostesGratuites: number; // ripostes sans pub prises cette saison
  depuisAlerte: number;
  depuisProche: number;
  avantHumeur: number;
  graine: number; // l'état du hasard
}

export type GenreAnnonce = "monte" | "premier" | "depasse" | "sprint" | "proche" | "finProche" | "fin" | "absence";

// Une annonce à montrer : tous les champs sont toujours là (0 ou -1 s'ils ne servent pas).
export interface AnnonceClassement {
  genre: GenreAnnonce;
  place: number;
  nom: number; // le rival concerné (-1 : aucun)
  ecart: number; // « monte »/« proche » : le score qui manque pour la place au-dessus ; « absence » : places perdues
  pieces: number; // « fin » : la récompense
  gemmes: number;
  ligue: number; // « fin » : la ligue de la saison suivante
  ancienneLigue: number;
}

export interface LigneClassement {
  nom: number; // -1 : le joueur
  score: number;
  place: number;
}

function annonce(genre: GenreAnnonce, place: number, nom = -1, ecart = 0): AnnonceClassement {
  return { genre, place, nom, ecart, pieces: 0, gemmes: 0, ligue: 0, ancienneLigue: 0 };
}

function hasardDe(etat: EtatClassement): Hasard {
  return { etat: etat.graine >>> 0 };
}

// Une nouvelle humeur pour chaque rival (entre 1 - écart et 1 + écart).
function changerHumeurs(etat: EtatClassement, reglage: ReglageClassement): void {
  const h = hasardDe(etat);
  for (const rival of etat.rivaux) rival.humeur = 1 - reglage.humeurEcart + 2 * reglage.humeurEcart * tirer(h);
  etat.graine = h.etat;
  etat.avantHumeur = reglage.humeurSecondes;
}

// Une saison neuve : 9 pseudos tirés au hasard, des rivaux un peu en avance, le joueur à 0.
function nouvelleSaison(etat: EtatClassement, reglage: ReglageClassement): void {
  const h = hasardDe(etat);
  const pris: number[] = [];
  etat.rivaux = [];
  for (const force of reglage.forces) {
    let nom = plancher(tirer(h) * reglage.noms);
    for (let essai = 0; essai < reglage.noms && pris.includes(nom); essai++) nom = (nom + 1) % maximum(reglage.noms, 1);
    pris.push(nom);
    const allure = force * (1 + reglage.bonusParLigue * etat.ligue);
    etat.rivaux.push({ nom, force, humeur: 1, score: allure * etat.reference * reglage.avanceDepartSecondes * (0.6 + 0.8 * tirer(h)) });
  }
  etat.graine = h.etat;
  etat.saison += 1;
  etat.temps = 0;
  etat.joueur = 0;
  etat.premierDepuis = 0;
  etat.sprints = 0;
  etat.chasseur = -1;
  etat.sprintReste = 0;
  etat.riposte = 0;
  etat.ripostesGratuites = 0;
  changerHumeurs(etat, reglage);
  etat.place = placeJoueur(etat);
  etat.placeAnnoncee = etat.place;
  etat.meilleurePlace = etat.place;
}

export function creerClassement(reglage: ReglageClassement, graine: number): EtatClassement {
  const etat: EtatClassement = {
    saison: 0, ligue: 0, temps: 0, joueur: 0, vues: -1, rythme: reglage.rythmeMin, reference: reglage.rythmeMin, rivaux: [],
    place: 1, placeAnnoncee: 1, meilleurePlace: 1, premierDepuis: 0, sprints: 0, chasseur: -1, sprintReste: 0, riposte: 0, ripostesGratuites: 0,
    depuisAlerte: 0, depuisProche: 0, avantHumeur: 0, graine: estFini(graine) ? graine >>> 0 : 0,
  };
  nouvelleSaison(etat, reglage);
  return etat;
}

// La place du joueur : 1 + les rivaux devant lui (à égalité, le joueur passe devant).
export function placeJoueur(etat: EtatClassement): number {
  let place = 1;
  for (const rival of etat.rivaux) if (rival.score > etat.joueur) place += 1;
  return place;
}

// Le nombre de concurrents, joueur compris.
export function tailleLigue(etat: EtatClassement): number {
  let n = 1;
  for (const _rival of etat.rivaux) n += 1;
  return n;
}

// Le rival juste devant le joueur (-1 s'il est premier).
export function rivalDevant(etat: EtatClassement): number {
  let choisi = -1;
  let i = 0;
  for (const rival of etat.rivaux) {
    if (rival.score > etat.joueur && (choisi < 0 || rival.score < (etat.rivaux[choisi]?.score ?? 0))) choisi = i;
    i += 1;
  }
  return choisi;
}

// Le score qui manque pour passer devant le rival juste au-dessus (0 si le joueur est premier).
export function ecartDevant(etat: EtatClassement): number {
  const i = rivalDevant(etat);
  const rival = etat.rivaux[i];
  return rival === undefined ? 0 : rival.score - etat.joueur + 1;
}

// Le rival juste derrière le joueur (-1 s'il est dernier).
export function rivalDerriere(etat: EtatClassement): number {
  let choisi = -1;
  let i = 0;
  for (const rival of etat.rivaux) {
    if (rival.score <= etat.joueur && (choisi < 0 || rival.score > (etat.rivaux[choisi]?.score ?? 0))) choisi = i;
    i += 1;
  }
  return choisi;
}

export function tempsRestant(etat: EtatClassement, reglage: ReglageClassement): number {
  return maximum(0, reglage.dureeSaisonSecondes - etat.temps);
}

// Le tableau du plus fort au plus faible (tri par sélection, sans .sort ni .splice : roblox-ts).
export function tableauClassement(etat: EtatClassement): LigneClassement[] {
  const lignes: LigneClassement[] = [{ nom: -1, score: etat.joueur, place: 0 }];
  for (const rival of etat.rivaux) lignes.push({ nom: rival.nom, score: rival.score, place: 0 });
  const tries: LigneClassement[] = [];
  for (const _tour of lignes) {
    let meilleure: LigneClassement | undefined;
    for (const ligne of lignes) {
      if (ligne.place > 0) continue;
      if (meilleure === undefined || ligne.score > meilleure.score || (ligne.score === meilleure.score && ligne.nom === -1)) meilleure = ligne;
    }
    if (meilleure === undefined) break;
    tries.push(meilleure);
    meilleure.place = placeSuivante(tries);
  }
  return tries;
}

function placeSuivante(tries: LigneClassement[]): number {
  let n = 0;
  for (const _ligne of tries) n += 1;
  return n;
}

// Les pièces du joueur : chaque hausse compte dans son score (doublée pendant une riposte) et dans son rythme.
// Une baisse (un achat, une renaissance) ne retire rien.
export function suivrePieces(etat: EtatClassement, reglage: ReglageClassement, pieces: number): number {
  if (!estFini(pieces)) return 0;
  const gain = etat.vues < 0 ? 0 : maximum(0, pieces - etat.vues);
  etat.vues = pieces;
  if (gain <= 0) return 0;
  etat.joueur += gain * (etat.riposte > 0 ? reglage.riposte.facteur : 1);
  etat.rythme += gain / maximum(reglage.fenetreRythmeSecondes, 1);
  return gain;
}

// Des pièces données par le classement lui-même (récompense de saison) : elles ne comptent pas dans le score.
export function oublierPieces(etat: EtatClassement, pieces: number): void {
  if (estFini(pieces)) etat.vues = pieces;
}

// Le rythme du joueur suit ses gains ; celui des rivaux monte aussitôt mais ne baisse que lentement.
function suivreRythme(etat: EtatClassement, reglage: ReglageClassement, secondes: number): void {
  const fenetre = maximum(reglage.fenetreRythmeSecondes, 1);
  etat.rythme = maximum(0, etat.rythme - (etat.rythme * minimum(secondes, fenetre)) / fenetre);
  const voulu = maximum(etat.rythme, reglage.rythmeMin);
  if (voulu > etat.reference) etat.reference = voulu;
  else etat.reference += ((voulu - etat.reference) * minimum(secondes, reglage.fenetreBaisseSecondes)) / maximum(reglage.fenetreBaisseSecondes, 1);
}

// Fait courir les rivaux pendant `pas` secondes (élastique : ni trop loin devant, ni trop loin derrière).
function courir(etat: EtatClassement, reglage: ReglageClassement, pas: number): void {
  const bonus = 1 + reglage.bonusParLigue * etat.ligue;
  const joueur = maximum(etat.joueur, etat.reference * 10);
  let i = 0;
  for (const rival of etat.rivaux) {
    let allure = rival.force * rival.humeur * bonus;
    if (rival.score > joueur * reglage.plafondAvance) allure *= reglage.freinAvance;
    else if (rival.score < etat.joueur * reglage.plancherRetard) allure *= reglage.elanRetard;
    rival.score += allure * etat.reference * pas;
    if (i === etat.chasseur && etat.sprintReste > 0) {
      const cible = etat.joueur * (1 + reglage.sprint.avance) + etat.reference * reglage.sprint.dureeSecondes;
      rival.score += (maximum(0, cible - rival.score) * pas) / maximum(etat.sprintReste, pas);
    }
    i += 1;
  }
  if (etat.sprintReste > 0) {
    etat.sprintReste = maximum(0, etat.sprintReste - pas);
    if (etat.sprintReste <= 0) etat.chasseur = -1;
  }
}

// Le rival le plus fort après le joueur part en sprint s'il est premier depuis assez longtemps.
function lancerSprint(etat: EtatClassement, reglage: ReglageClassement): AnnonceClassement | undefined {
  const s = reglage.sprint;
  if (etat.place !== 1 || etat.chasseur >= 0 || etat.sprints >= s.parSaison || etat.premierDepuis < s.apresPremierSecondes) return undefined;
  const chasseur = rivalDerriere(etat);
  const rival = etat.rivaux[chasseur];
  if (rival === undefined) return undefined;
  etat.chasseur = chasseur;
  etat.sprintReste = s.dureeSecondes;
  etat.sprints += 1;
  etat.premierDepuis = 0;
  etat.depuisAlerte = reglage.alerteSecondes; // le dépassement du sprint s'annonce aussitôt
  return annonce("sprint", 1, rival.nom);
}

// La fin de la saison : récompense, montée ou descente de ligue, puis une saison neuve.
function finirSaison(etat: EtatClassement, reglage: ReglageClassement): AnnonceClassement {
  const place = placeJoueur(etat);
  const taille = tailleLigue(etat);
  const fin = annonce("fin", place);
  fin.pieces = plancher(etat.reference * (reglage.recompenseSecondes[place - 1] ?? 0));
  fin.gemmes = reglage.gemmes[place - 1] ?? 0;
  fin.ancienneLigue = etat.ligue;
  if (place <= reglage.montee) etat.ligue = minimum(etat.ligue + 1, reglage.ligues - 1);
  else if (place > taille - reglage.descente) etat.ligue = maximum(etat.ligue - 1, 0);
  fin.ligue = etat.ligue;
  nouvelleSaison(etat, reglage);
  return fin;
}

// Ce qui a changé pour le joueur : il monte, il est dépassé, il touche presque la place au-dessus.
function verifierPlace(etat: EtatClassement, reglage: ReglageClassement, annonces: AnnonceClassement[]): void {
  const place = placeJoueur(etat);
  etat.place = place;
  if (place < etat.meilleurePlace) etat.meilleurePlace = place;
  const dite = etat.placeAnnoncee;
  if (place < dite) {
    etat.placeAnnoncee = place;
    etat.depuisAlerte = 0; // une place gagnée n'est pas reprise aussitôt dans une alerte
    annonces.push(annonce(place === 1 ? "premier" : "monte", place, etat.rivaux[rivalDerriere(etat)]?.nom ?? -1, ecartDevant(etat)));
  } else if (place > dite && etat.depuisAlerte >= reglage.alerteSecondes) {
    etat.depuisAlerte = 0;
    etat.placeAnnoncee = place;
    annonces.push(annonce("depasse", place, etat.rivaux[rivalDevant(etat)]?.nom ?? -1, ecartDevant(etat)));
  } else if (place > 1 && place <= dite && etat.depuisProche >= reglage.procheSecondes && ecartDevant(etat) < etat.joueur * reglage.procheEcart) {
    etat.depuisProche = 0;
    annonces.push(annonce("proche", place - 1, etat.rivaux[rivalDevant(etat)]?.nom ?? -1, ecartDevant(etat)));
  }
}

// Le temps passe : en jeu (enLigne, à chaque image) ou pendant une absence (bornée, une fin de saison au plus).
// Rend les annonces à montrer, dans l'ordre. Le jeu paie lui-même les annonces « fin » (pieces, gemmes).
export function avancerClassement(etat: EtatClassement, reglage: ReglageClassement, secondes: number, enLigne: boolean): AnnonceClassement[] {
  const annonces: AnnonceClassement[] = [];
  if (!estFini(secondes) || secondes <= 0) return annonces;
  let reste = enLigne ? secondes : minimum(secondes, reglage.absenceMaxSecondes);
  const placeAvant = etat.place;
  if (enLigne) suivreRythme(etat, reglage, reste);
  while (reste > 0) {
    const pas = minimum(reste, minimum(maximum(etat.avantHumeur, 0.01), maximum(tempsRestant(etat, reglage), 0.01)));
    const restantAvant = tempsRestant(etat, reglage);
    courir(etat, reglage, pas);
    reste -= pas;
    etat.temps += pas;
    etat.avantHumeur -= pas;
    etat.depuisAlerte += pas;
    etat.depuisProche += pas;
    etat.riposte = maximum(0, etat.riposte - pas);
    if (etat.place === 1) etat.premierDepuis += pas;
    if (etat.avantHumeur <= 0) changerHumeurs(etat, reglage);
    if (enLigne && restantAvant > reglage.finProcheSecondes && tempsRestant(etat, reglage) <= reglage.finProcheSecondes) {
      annonces.push(annonce("finProche", placeJoueur(etat), etat.rivaux[rivalDevant(etat)]?.nom ?? -1, ecartDevant(etat)));
    }
    if (tempsRestant(etat, reglage) <= 0) {
      if (!enLigne) {
        etat.place = placeJoueur(etat);
        annonces.push(finirSaison(etat, reglage));
        return annonces;
      }
      annonces.push(finirSaison(etat, reglage));
    }
    if (enLigne) {
      const sprint = lancerSprint(etat, reglage);
      if (sprint !== undefined) annonces.push(sprint);
      verifierPlace(etat, reglage, annonces);
    }
  }
  if (!enLigne) {
    etat.place = placeJoueur(etat);
    const perdues = etat.place - placeAvant;
    if (perdues > 0) annonces.push(annonce("absence", etat.place, etat.rivaux[rivalDevant(etat)]?.nom ?? -1, perdues));
  }
  return annonces;
}

// La riposte : les gains comptent double (facteur) au classement pendant un moment. gratuite : sans pub.
export function lancerRiposte(etat: EtatClassement, reglage: ReglageClassement, gratuite: boolean): void {
  etat.riposte = reglage.riposte.dureeSecondes;
  if (gratuite) etat.ripostesGratuites += 1;
}

export function riposteActive(etat: EtatClassement): boolean {
  return etat.riposte > 0;
}

function nombreOu(n: number | undefined, defaut: number): number {
  return estFini(n) ? n : defaut;
}

// Relit l'état d'une sauvegarde (absent ou abîmé : un classement neuf). Ne sauvegarde jamais une forme inconnue.
export function lireClassement(reglage: ReglageClassement, brute: EtatClassement | undefined, graine: number): EtatClassement {
  const etat = creerClassement(reglage, graine);
  if (brute === undefined || !estFini(brute.saison) || brute.rivaux === undefined) return etat;
  const rivaux: RivalClassement[] = [];
  let i = 0;
  for (const force of reglage.forces) {
    const r = brute.rivaux[i];
    const nom = plancher(nombreOu(r?.nom, i));
    rivaux.push({
      nom: nom >= 0 && nom < reglage.noms ? nom : i % maximum(reglage.noms, 1), force,
      humeur: minimum(maximum(nombreOu(r?.humeur, 1), 0), 2), score: maximum(nombreOu(r?.score, 0), 0),
    });
    i += 1;
  }
  etat.rivaux = rivaux;
  etat.saison = plancher(maximum(brute.saison, 1));
  etat.ligue = plancher(minimum(maximum(nombreOu(brute.ligue, 0), 0), reglage.ligues - 1));
  etat.temps = minimum(maximum(nombreOu(brute.temps, 0), 0), reglage.dureeSaisonSecondes);
  etat.joueur = maximum(nombreOu(brute.joueur, 0), 0);
  etat.vues = nombreOu(brute.vues, -1);
  etat.rythme = maximum(nombreOu(brute.rythme, reglage.rythmeMin), 0);
  etat.reference = maximum(nombreOu(brute.reference, reglage.rythmeMin), reglage.rythmeMin);
  etat.premierDepuis = maximum(nombreOu(brute.premierDepuis, 0), 0);
  etat.sprints = plancher(maximum(nombreOu(brute.sprints, 0), 0));
  const chasseur = plancher(nombreOu(brute.chasseur, -1));
  etat.chasseur = etat.rivaux[chasseur] === undefined ? -1 : chasseur;
  etat.sprintReste = etat.chasseur < 0 ? 0 : minimum(maximum(nombreOu(brute.sprintReste, 0), 0), reglage.sprint.dureeSecondes);
  etat.riposte = minimum(maximum(nombreOu(brute.riposte, 0), 0), reglage.riposte.dureeSecondes);
  etat.ripostesGratuites = plancher(maximum(nombreOu(brute.ripostesGratuites, 0), 0));
  etat.depuisAlerte = maximum(nombreOu(brute.depuisAlerte, 0), 0);
  etat.depuisProche = maximum(nombreOu(brute.depuisProche, 0), 0);
  etat.avantHumeur = minimum(maximum(nombreOu(brute.avantHumeur, 0), 0), reglage.humeurSecondes);
  etat.graine = plancher(maximum(nombreOu(brute.graine, etat.graine), 0)) >>> 0;
  etat.place = placeJoueur(etat);
  etat.placeAnnoncee = minimum(maximum(plancher(nombreOu(brute.placeAnnoncee, etat.place)), 1), tailleLigue(etat));
  etat.meilleurePlace = minimum(plancher(maximum(nombreOu(brute.meilleurePlace, etat.place), 1)), etat.place);
  return etat;
}

// Une copie prête à sauvegarder.
export function copierClassement(etat: EtatClassement): EtatClassement {
  return { ...etat, rivaux: etat.rivaux.map((r) => ({ nom: r.nom, force: r.force, humeur: r.humeur, score: r.score })) };
}

// Une riposte sans pub est encore possible cette saison (pour un portail sans pub, ou une pub qui manque).
export function riposteGratuitePossible(etat: EtatClassement, reglage: ReglageClassement): boolean {
  return etat.ripostesGratuites < reglage.riposte.gratuitesParSaison;
}
