# Zou J9 : le réglage après le test

Voie : Paulin · Sonnet 5.5, moyen. Vague 4 : après le test à trois.

## But
Les chiffres de `jeux/zou/equilibrage.json` suivent vos retours du test : personne ne s'ennuie dans les 10 premières minutes, une mutation rare arrive avant la minute 8, un hybride avant la minute 4, et il reste du contenu pour 7 jours.

## À lire
Vos retours (`docs/tests/zou-test-a-trois.md`, préparé par J6, rempli par vous) : seulement les lignes « trop lent », « trop rapide », « ennui », « je ne comprends pas » ; la section « 10 minutes de jeu » de `jeux/zou/fiche.md` ; les tests « 10 minutes » de `jeux/zou/coeur/tests/`.

## À faire
1. Chaque retour de rythme devient un changement de chiffre dans `equilibrage.json` (un commit par groupe de retours), avec sa raison dans la pull request.
2. Le test « 10 minutes » et un test « vie de joueur » (2 parties de 10 minutes par jour, hors ligne et coffre compris) donnent : Serre au 1er jour, Jardin lunaire au 2e, Jardin volcan au 4e ou 5e. Mets à jour la section « 10 minutes de jeu » de la fiche (prêtée par cette mission).

## Fichiers touchés
`jeux/zou/equilibrage.json`, `jeux/zou/coeur/tests/**`, la section « 10 minutes de jeu » de `jeux/zou/fiche.md`.

## Fini quand
`npm run verifier` vert, une fois.
