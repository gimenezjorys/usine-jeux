# Zou J4 : croisements, mutations, météo

Voie : Paulin · Opus 5.5, moyen. Vague 3 : après J2.

## But
Ce qui fait le sel de Zou tourne et est testé : Zou butine et fait naître des hybrides, la météo (pluie, orage, arc-en-ciel) arrive toutes les 4 minutes, les récoltes mutent, l'album et les 3 défis du jour comptent, et le cœur offre ce dont les 5 pubs de la fiche ont besoin. Sauvegarde version 2 avec migration.

## À lire
Dans `jeux/zou/fiche.md` : « Les croisements », « Les mutations et la météo », « Revenir le lendemain », « Les pubs sur les portails » ; `jeux/zou/coeur/index.ts` ; `commun/coeur/index.ts` (les noms de J1).

## À faire
Chaque étape : un fichier dans `jeux/zou/coeur/`, ses tests, un commit.
1. `croisements.ts` : toutes les 10 s, pour chaque paire de plantes mûres voisines formant une recette, un tirage (chance de la ruche) ; graine hybride en poche ; une récolte d'hybride rend sa graine une fois sur deux.
2. `meteo.ts` : le temps de chaque tranche de 4 minutes, tiré avec le numéro de la tranche comme graine ; l'annonce 10 s avant ; la pluie accélère la pousse ; l'orage choisit une plante mûre toutes les 5 s ; `pluieMagique` (pour la pub).
3. `mutations.ts` : le tirage quand une plante mûrit (une couleur au plus, la meilleure, plus géante), le prix multiplié.
4. `revenir.ts` : album (plantes, hybrides, pastilles de mutation, jardin complet) et défis du jour, avec les noms de J1.
5. `pubs.ts` : `peutPluieMagique`, `peutReassort`, `peutDoublerVente`, `doublerProchaineVente`, `doublerHerisson`, `doublerCoffre` (attentes de la fiche, sauvées).
6. Sauvegarde version 2 et sa migration (une partie de J2 s'ouvre sans rien perdre) ; les résultats de `recolter`, `avancerTemps` et `vendrePanier` portent des événements (`hybride`, `mutation`, `eclair`, `meteo`, `nouvellePlante`, `pastille`, `defiFait`), comme ceux de Tatou.

## Noms partagés
En plus de J2 : `meteoActuelle`, `prochaineMeteo`, `pluieMagique`, `albumDe`, `defisDuJour`, `reclamerDefi`, `reclamerCoffreDore`, `etatCoffreDore`, et les fonctions de `pubs.ts`. Écris-les dans `journal/demandes.md`, section Romain (NOTE), pour J7.

## Fichiers touchés
`jeux/zou/coeur/**`, `jeux/zou/equilibrage.json`.

## Fini quand
`npm run verifier` vert, une fois. Le test « 10 minutes » de J2 passe toujours.
