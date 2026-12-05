// Ce que le cœur de Marlo offre à l'affichage (web, puis Roblox). Un changement de nom = une DEMANDE.
export type { EquilibrageMarlo, PoissonEq, IdRarete } from "./equilibrage.ts";
export { poissonDe, poissonsDeLEau, numeroEau } from "./equilibrage.ts";
export { VERSION_MARLO, creerPartie, avancerTemps, sauvegarderPartie, chargerPartie, avancerHorsLigne, jourDe } from "./partie.ts";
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
