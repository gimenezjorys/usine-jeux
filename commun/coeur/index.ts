// Ce que le cœur partagé offre aux jeux. Toute ligne ajoutée ici est décrite dans docs/regles-coeur.md.
export { creerHorloge, avancer } from "./horloge.ts";
export type { Horloge } from "./horloge.ts";
export { creerHasard, tirer, entre } from "./hasard.ts";
export type { Hasard } from "./hasard.ts";
export { plancher, puissance, estFini, minimum, maximum } from "./nombres.ts";
export { creerStock, quantite, ajouter, aAssez, retirer, encaisser } from "./ressources.ts";
export type { Stock, Gain } from "./ressources.ts";
export type { Equilibrage, FormuleCout, RessourceEquilibrage, ObjetEquilibrage, ZoneEquilibrage } from "./equilibrage.ts";
export {
  creerEtat, niveau, zoneOuverte, gainsParSeconde, collecter, geste, vendre, vendreTout,
  coutAmelioration, ameliorer, prochaineZone, peutDebloquer, debloquer,
} from "./boucle.ts";
export type { Etat, Niveaux } from "./boucle.ts";
export { calculerHorsLigne } from "./horsLigne.ts";
export { VERSION_SAUVEGARDE, sauvegarder, migrer, charger } from "./sauvegarde.ts";
export type { Sauvegarde, SauvegardeBrute } from "./sauvegarde.ts";
export { creerCoffre, coffreDuJour, tirageDuJour } from "./quotidien.ts";
export type { EtatCoffre, ReglageCoffre } from "./quotidien.ts";
export { creerAlbum, noterDansAlbum, etoilesDe, bonusAlbum, familleComplete } from "./album.ts";
export type { Album, NouveauDansAlbum, ReglageBonusAlbum } from "./album.ts";
export { creerDefis, tirerDefis, compterDefi, reclamerDefi, coffreDore, ouvrirCoffreDore } from "./defis.ts";
export type { ModeleDefi, DefiDuJour, EtatDefis } from "./defis.ts";
export { tempsDeTranche, meteoA, prochaineMeteo, heureValide } from "./meteo.ts";
export type { ReglageMeteo, TempsPossible, SuiteMeteo, ScriptMeteo, MeteoInstant, AnnonceMeteo } from "./meteo.ts";
export { momentA, placeDansCycle, decalagePourNuit } from "./journee.ts";
export type { ReglageJournee, MomentJournee } from "./journee.ts";
export { creerAttentesPubs, peutPub, notePub, attentePub, derniereFois } from "./pubs.ts";
export type { AttentesPubs, PubVue, ReglagePub } from "./pubs.ts";
export {
  creerRenaissance, gemmesARecevoir, renaitre, niveauBoost, coutBoost, peutAcheterBoost, acheterBoost, effetBoost,
  multiplicateurRenaissance, lireRenaissance, copierRenaissance,
} from "./renaissance.ts";
export type { BoostRenaissance, ReglageRenaissance, EtatRenaissance } from "./renaissance.ts";
export {
  creerClassement, placeJoueur, tailleLigue, rivalDevant, rivalDerriere, ecartDevant, tempsRestant, tableauClassement,
  suivrePieces, oublierPieces, avancerClassement, lancerRiposte, riposteActive, riposteGratuitePossible, lireClassement, copierClassement,
} from "./classement.ts";
export type { ReglageClassement, RivalClassement, EtatClassement, GenreAnnonce, AnnonceClassement, LigneClassement } from "./classement.ts";
export {
  creerBonus, suivreGains, recalerBonus, avancerBonus, rythmeDeGains, cadeauPret, remplissageCadeau, valeurCadeau, ouvrirCadeau,
  boostPossible, lancerBoost,
} from "./bonus.ts";
export type { ReglageBonus, EtatBonus } from "./bonus.ts";
