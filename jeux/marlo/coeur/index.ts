// Ce que le cœur de Marlo offre à l'affichage (web, puis Roblox). Un changement de nom = une DEMANDE.
export type { EquilibrageMarlo, PoissonEq, IdRarete } from "./equilibrage.ts";
export { poissonDe, poissonsDeLEau, numeroEau } from "./equilibrage.ts";
export { VERSION_MARLO, creerPartie, avancerTemps, sauvegarderPartie, chargerPartie, avancerHorsLigne, avancerClassementMarlo, jourDe } from "./partie.ts";
export type { Partie, Prise, Raison, Resultat, SauvegardeMarlo, SauvegardeMarloBrute, Chargement, FichePoisson } from "./partie.ts";
export { lancer, toucher, etatLigne, largeurZone, aiguilleA, seauPlein } from "./ligne.ts";
export type { EtatLigne, Phase } from "./ligne.ts";
export { arrondiJoli, prixDeBase, conditionRemplie } from "./tirage.ts";
export { garderAuSeau, mettreEnAquarium, vendreSeau, gainAquarium, capaciteSeau, capaciteAquarium, prixVente, remplissageSeau } from "./seau.ts";
export { acheterAppat, choisirAppat, prixLotAppat, ameliorerMarlo, coutMarlo, ouvrirEau, prixEau, prochaineEau, changerEau } from "./boutique.ts";
export { ouvrirCoffre, coffreDisponible, poissonDuJour } from "./quotidien.ts";
export { bonusCarnet, progresCarnet } from "./carnet.ts";
export type { NouveauDansCarnet } from "./carnet.ts";
export { meteoMarlo, prochaineMeteoMarlo, momentMarlo } from "./temps.ts";
// P6 : le temps annoncé, le carnet, les défis du jour, les pubs et les événements pour l'affichage.
export { meteoActuelle, prochaineAnnonce } from "./temps.ts";
export type { Annonce } from "./temps.ts";
export { carnetDe } from "./carnet.ts";
export type { PageCarnet } from "./carnet.ts";
export { defisDuJour, reclamerDefi, etatCoffreDore, reclamerCoffreDore } from "./defis.ts";
export type { DefiMarlo } from "./defis.ts";
export {
  peutRattraper, rattraper, peutCoupDeChance, coupDeChance, peutPluieMagique, pluieMagique, peutDoublerVente,
  doublerProchaineVente, peutDoublerAquarium, doublerAquarium, peutDoublerCoffre, doublerCoffre, momentPubPause, notePubVue,
} from "./pubs.ts";
export { lireEvenements } from "./evenements.ts";
export { peutRenaitre, gemmesSiRenaissance, piecesDeDepart, renaitreMarlo } from "./renaissance.ts";
export type { Evenement } from "./evenements.ts";
