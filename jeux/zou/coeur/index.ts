// Ce que le cœur de Zou offre à l'affichage (web, puis Roblox). Les noms de la mission J2 sont attendus par le web (J5) :
// s'ils changent, une DEMANDE à Romain. Le temps : avancer() du cœur commun, puis avancerTemps(partie, eq, secondes).
// Chaque action rend { ok, raison } : le web affiche le texte de la raison (J3), il ne recalcule jamais une règle.
export type {
  EquilibrageZou, JardinZou, PlanteZou, HybrideZou, AmeliorationZou, MutationZou, TempsZou, MeteoZou, PubsZou, BoutiquePlante, Pousse,
} from "./equilibrage.ts";
export { valeurEffet, plante, pousseDe } from "./equilibrage.ts";
export type { Raison, Resultat, Parcelle, EtatPlante, EtatParcelle } from "./jardin.ts";
export { planter, etatParcelle, jardinDe, vitessePousse, parcelleLibre, ouvrirJardin, prixJardin, jardinsOuverts, pieces } from "./jardin.ts";
export type { Recolte, ResultatRecolte, ResultatVente } from "./panier.ts";
export { recolter, vendrePanier, prixRecolte, capacitePanier, remplissagePanier, panierPlein } from "./panier.ts";
export type { Boutique, ArticleBoutique } from "./boutique.ts";
export { ouvrirBoutique, acheterGraine, reassortir } from "./boutique.ts";
export { ameliorerZou, coutZou, niveauZou } from "./ameliorations.ts";
export type { ResultatCoffre } from "./quotidien.ts";
export { ouvrirCoffre, coffreDisponible, graineDuJour } from "./quotidien.ts";
export type { Partie, AttentesPubs, MeteoPartie, SauvegardeZou, SauvegardeZouBrute, ChargementZou } from "./partie.ts";
export { creerPartie, arroser, avancerTemps, avancerHorsLigne, avancerClassementZou, sauvegarderPartie, chargerPartie, multiplicateurHerisson, VERSION_ZOU } from "./partie.ts";
export { partieBloquee, secourir } from "./secours.ts";
export { peutRenaitre, gemmesSiRenaissance, piecesDeDepart, renaitreZou } from "./renaissance.ts";
// J4 : croisements, météo, mutations, album et défis, pubs. avancerTemps, recolter et vendrePanier rendent des
// événements (EvenementsZou) que l'écran montre.
export type { EvenementsZou, HybrideNe, MutationTiree, ChangementMeteo } from "./evenements.ts";
export { hybrideDe, estHybride, voisines, chanceCroisement } from "./croisements.ts";
export type { MeteoActuelle, ProchaineMeteo } from "./meteo.ts";
export { meteoActuelle, prochaineMeteo, pluieMagique, tempsDeTranche } from "./meteo.ts";
export { tirerMutations, multiplicateurMutations } from "./mutations.ts";
export type { CarteZou, AlbumZou, DefiZou, ResultatDefi, EtatCoffreDore } from "./revenir.ts";
export { albumDe, defisDuJour, reclamerDefi, reclamerCoffreDore, etatCoffreDore } from "./revenir.ts";
export {
  peutPluieMagique, peutReassort, peutDoublerVente, doublerProchaineVente, peutDoublerHerisson, doublerHerisson,
  peutDoublerCoffre, doublerCoffre, momentPubPause, notePubVue, bonusVenteDouble, bonusHerisson, bonusCoffre,
} from "./pubs.ts";
