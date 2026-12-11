// Ce que le cœur de Brosso offre à l'affichage (web, puis Roblox).
export type { EquilibrageBrosso, ChampEq, SorteEq, LanterneEq } from "./equilibrage.ts";
export { champDe, champDuFruit, sorteDe, lanterneDe } from "./equilibrage.ts";
// N1 : les vagues et la journée en temps de jeu (à monter dans commun/coeur pour le jeu n°5).
export { preparerVague, nombreDArrivees } from "./vagues.ts";
export type { ReglageVague, SorteVague, Arrivee } from "./vagues.ts";
export { momentDeJeu } from "./cycle.ts";
export type { ReglageJourDeJeu, MomentDeJeu } from "./cycle.ts";
// N3 : la partie, la ferme, la nuit, les lanternes.
export { VERSION_BROSSO, creerPartie, avancerTemps, sauvegarderPartie, chargerPartie, avancerHorsLigne, avancerClassementBrosso, jourDe } from "./partie.ts";
export type { Partie, Raison, Resultat, SauvegardeBrosso, SauvegardeBrossoBrute, Chargement, Plant, Champ, LigneDePanier, LanternePosee, Phase } from "./partie.ts";
export {
  cueillir, vendrePanier, valeurPanier, prixFruit, capacitePanier, remplissagePanier, panierPlein, gainParSeconde, pousseDe,
  acheterPlant, coutPlant, ameliorerBrosso, coutBrosso, niveauDe, ouvrirChamp, prixChamp, prochainChamp, changerChamp, nombreDeChamps,
} from "./ferme.ts";
export { momentDuCycle, appelerNuit, toucherNuit, grignotesVisibles, lumieresVisibles, bilanNuit, pleineLune, luciolesDe } from "./nuit.ts";
export type { MomentCycle, GrignoteVue, Bilan, Grignote } from "./nuit.ts";
export { poserLanterne, deplacerLanterne, ameliorerLanterne, coutLanterne, prixLanterne, nombreEmplacements, emplacements, lanterneOfferte } from "./lanternes.ts";
// N6 : revenir, collectionner, les pubs et la renaissance.
export { ouvrirCoffre, coffreDisponible, fruitDuJour, carnetDe, defisDuJour, reclamerDefi, etatCoffreDore, reclamerCoffreDore } from "./vie.ts";
export type { PageCarnet, DefiBrosso } from "./vie.ts";
export {
  peutToutRecuperer, toutRecuperer, toutRecupererEnLucioles, prixToutRecuperer, peutLanterneMagique, lanterneMagique,
  lanterneMagiqueEnLucioles, peutPousseDouble, pousseDouble, peutDoublerVente, doublerProchaineVente, peutDoublerFerme,
  doublerFerme, peutDoublerCoffre, doublerCoffre, momentPubPause, notePubVue, oublierPause,
} from "./pubs.ts";
export { peutRenaitre, gemmesSiRenaissance, piecesDeDepart, renaitreBrosso, prixBoost, acheterBoost } from "./renaissance.ts";
export { lireEvenements } from "./evenements.ts";
export type { Evenement } from "./evenements.ts";
