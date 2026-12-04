# Zou J4 : croisements, mutations, météo

Voie : Paulin · Opus 5.5, élevé (la mission la plus riche du jeu). Vague 3 : après J2.

## But
Ce qui fait le sel de Zou tourne et est testé : Zou butine et fait naître des hybrides, la météo (pluie, orage, arc-en-ciel) arrive toutes les 4 minutes, les récoltes mutent, l'album et les 3 défis du jour comptent, et le cœur offre ce dont les 5 pubs de la fiche ont besoin. Sauvegarde : la version 1 de J2, remplie (pas de nouvelle version : rien n'est publié entre J2 et J4).

## À lire
Dans `jeux/zou/fiche.md` : « Les croisements », « Les mutations et la météo », « Revenir le lendemain », « Les pubs sur les portails » ; `jeux/zou/coeur/index.ts` ; `commun/coeur/index.ts` (les noms de J1).

## À faire
Chaque étape : un fichier dans `jeux/zou/coeur/`, ses tests, un commit.
1. `croisements.ts` : toutes les 10 s, pour chaque paire de plantes mûres voisines formant une recette, un tirage (chance de la ruche) ; graine hybride en poche ; une récolte d'hybride rend sa graine une fois sur deux.
2. `meteo.ts` : le temps de chaque tranche de 4 minutes de l'heure réelle (passée en paramètre), tiré avec le numéro de la tranche comme graine ; la première partie suit le script de la fiche (pluie vers la minute 3, orage vers la minute 7) ; aucune météo pendant le hors ligne ; l'annonce 10 s avant ; la pluie accélère la pousse ; l'orage choisit une plante mûre toutes les 5 s ; `pluieMagique` (pour la pub).
3. `mutations.ts` : le tirage quand une plante mûrit (une couleur au plus, la meilleure, plus géante), le prix multiplié.
4. `revenir.ts` : album (plantes, hybrides, pastilles de mutation, jardin complet) et défis du jour, avec les noms de J1.
5. `pubs.ts` : `peutPluieMagique`, `peutReassort`, `peutDoublerVente`, `doublerProchaineVente`, `doublerHerisson`, `doublerCoffre` (attentes de la fiche, sauvées).
6. Les champs vides de la sauvegarde version 1 remplis (une partie de J2 s'ouvre toujours) ; les résultats de `recolter`, `avancerTemps` et `vendrePanier` portent des événements (`hybride`, `mutation`, `eclair`, `meteo`, `nouvellePlante`, `pastille`, `defiFait`), comme ceux de Tatou.

7. Deux tests de bout en bout avec le joueur simulé de J2 et une graine fixe : en 10 minutes, au moins 1 hybride, une pluie vers 3 min, un orage vers 7 min, au moins 1 mutation rare (électrique ou mieux) ; et une « semaine de joueur » (2 parties de 10 minutes par jour, hors ligne et coffre compris) : les 8 hybrides restent atteignables, l'album n'est pas complet avant le 7e jour, aucun prix ne dépasse ce que le nombre JavaScript tient sans arrondi.

## Noms partagés
En plus de J2 : `meteoActuelle`, `prochaineMeteo`, `pluieMagique`, `albumDe`, `defisDuJour`, `reclamerDefi`, `reclamerCoffreDore`, `etatCoffreDore`, et les fonctions de `pubs.ts`. Écris-les dans `journal/demandes.md`, section Romain (NOTE), pour J7.

## Fichiers touchés
`jeux/zou/coeur/**`, `jeux/zou/equilibrage.json`.

## Fini quand
`npm run verifier` vert, une fois. Le test « 10 minutes » de J2 passe toujours.
