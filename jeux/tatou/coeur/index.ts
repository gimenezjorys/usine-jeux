// Ce que le cœur de Tatou offre à l'affichage (web, puis Roblox). Les noms de la mission sont attendus par le web :
// s'ils changent, une DEMANDE à Romain. Le temps : avancer() du cœur commun, puis avancerTemps(partie, eq, secondes).
export type { EquilibrageTatou, CoucheTatou, MineraiTatou, AmeliorationTatou, CreusageTatou } from "./equilibrage.ts";
export { valeurEffet } from "./equilibrage.ts";
export type { TypeCase, EtatCase } from "./monde.ts";
export { etatCase, coucheDe, coffreEnterre } from "./monde.ts";
export type { Direction, ResultatToucher, ResultatToucherCase, Case } from "./creuser.ts";
export { toucher, toucherCase, briserDalle, devantDalle, prixDalle, fondDuMonde, forceGriffes, chancePepite, surPonton } from "./creuser.ts";
export { capacite, remplissageSac, sacPlein, remonter, redescendre, peutRedescendre, allerAuMarchand, partirAPied, vendreSac, valeurSac, sacAssezPleinPourPub, prixDeVente, peutDoublerVente, doublerProchaineVente, dureeTrajet, dureeCorde } from "./sac.ts";
export { ameliorerTatou, coutTatou, niveauDe, niveauMax } from "./ameliorations.ts";
export type { ResultatDynamite } from "./dynamite.ts";
export { lancerDynamite, chargesMax } from "./dynamite.ts";
export {
  noterRetour, peutDoublerRobot, doublerRobot, peutDoublerCoffre, doublerCoffre, peutOffrirDynamites, offrirDynamites,
  prixCharge, peutAcheterCharge, acheterCharge, assezPourCharge, momentPubPause, notePubVue,
} from "./pubs.ts";
export { ouvrirCoffre, coffreDisponible, filonDuJour, couchesOuvertes } from "./quotidien.ts";
export type { Partie, Lieu, SauvegardeTatou, SauvegardeTatouBrute, ChargementTatou } from "./partie.ts";
export {
  creerPartie, pieces, avancerTemps, sauvegarderPartie, chargerPartie, encaisserAbsence, multiplicateurRobot, avancerClassementTatou, VERSION_TATOU,
} from "./partie.ts";
export { peutRenaitre, gemmesSiRenaissance, piecesDeDepart, renaitreTatou } from "./renaissance.ts";
export type { CarteAlbum, Defi, RecompenseCoffre, Evenements, EtatDefis } from "./revenir.ts";
export type { GenreCoffre, RevenirTatou } from "./equilibrage.ts";
export { albumDe, bonusAlbum, defisDuJour, reclamerDefi, reclamerCoffreDore, etatCoffreDore } from "./revenir.ts";
