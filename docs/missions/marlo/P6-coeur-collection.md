# Marlo P6 : légendaires, variantes, carnet, défis et pubs

Voie : Paulin · Opus 5.5, élevé. Vague 3 : après P3.


> **Déjà là depuis la base (#103)** : une partie de ce but est faite. Avant chaque étape, cherche le nom (Grep) dans `jeux/marlo/coeur/` et `jeux/marlo/web/` : ce qui marche et est testé ne se refait pas ; complète seulement.

## But
Ce qui fait collectionner et revenir tourne et est testé : les conditions des légendaires (nuit, pluie, orage, arc-en-ciel, appât), les 4 variantes, la météo et la nuit (du commun, P1) avec la première partie scriptée, le carnet (indices, records de taille, pastilles, bonus, eau complète), les 3 défis du jour et le coffre doré, et les 6 pubs récompensées et les moments de pub de pause de la fiche, sans changer la version de la sauvegarde.

## À lire
Dans `jeux/marlo/fiche.md` : « Les eaux, les poissons et les appâts » (colonne Condition), « Les variantes », « Le temps », « Revenir le lendemain », « Les pubs sur les portails », « Sauvegarde » ; `jeux/marlo/coeur/index.ts` ; les noms de P1 et de J1 dans `commun/coeur/index.ts`.

## À faire
Chaque étape : un fichier, ses tests, un commit.
1. `temps.ts` : météo et nuit du moment (P1), script de la première partie (pluie vers la minute 3, nuit vers la minute 6), annonces ; la pluie divise l'attente.
2. `conditions.ts` : un légendaire ne sort que si sa condition est vraie au moment du « ! » ; la rareté « 1 sur X » en tient compte.
3. `variantes.ts` : géant, fantôme, doré, arc-en-ciel au moment de la prise (une couleur au plus, plus géant) ; prix multipliés.
4. `carnet.ts` (avec l'album du commun) : silhouette, indice, record de taille, pastilles, bonus (8 % au plus), eau complète payée une fois.
5. `defis.ts` (avec les défis du commun) et `pubs.ts` (avec `peutPub` / `notePub` de P1) : « Le rattraper » (le combat reprend, ratés remis à zéro, une fois par poisson), « Coup de chance », « Pluie magique », « Vente × 2 », « Aquarium × 2 », « Coffre × 2 », moments de pause.
6. `avancerTemps` et les actions rendent des événements pour le web (`touche`, `prise` avec rareté et variantes, `fuite`, `meteo`, `nuit`, `nouveauPoisson`, `record`, `pastille`, `defiFait`, `eauComplete`).
7. Un test « vie de joueur » (2 parties de 10 minutes par jour, hors ligne et coffre compris) : le Récif au 2e jour, les Abysses au 4e ou 5e ; un légendaire avant la minute 10 dans la première partie.

## Noms partagés
`meteoActuelle`, `prochaineAnnonce`, `carnetDe`, `defisDuJour`, `reclamerDefi`, `reclamerCoffreDore`, et dans `pubs.ts` : `peutRattraper`, `rattraper`, `peutCoupDeChance`, `coupDeChance`, `peutPluieMagique`, `pluieMagique`, `peutDoublerVente`, `doublerProchaineVente`, `peutDoublerAquarium`, `doublerAquarium`, `peutDoublerCoffre`, `doublerCoffre`, `momentPubPause`, `notePubVue`. Une NOTE pour Romain (P7) dans `journal/demandes.md`.

## Fichiers touchés
`jeux/marlo/coeur/**`, `jeux/marlo/equilibrage.json`.

## Fini quand
`npm run verifier` vert, une fois.
