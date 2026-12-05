# Marlo P9 : le réglage après le test

Voie : Paulin · Sonnet 5.5, moyen. Vague 4 : après le test à trois.

## But
Les chiffres de `jeux/marlo/equilibrage.json` suivent vos retours : personne ne s'ennuie dans les 10 premières minutes, le ferrage n'est ni trop dur ni trop facile, un rare arrive avant la minute 3, un légendaire avant la minute 10, garder ou vendre reste une vraie question, et il reste du contenu pour 7 jours.

## À lire
`docs/tests/marlo-test-a-trois.md` (seulement les lignes « trop lent », « trop rapide », « trop dur », « ennui », « je ne comprends pas ») ; la section « 10 minutes de jeu » de `jeux/marlo/fiche.md` ; les tests « 10 minutes » et « vie de joueur » de `jeux/marlo/coeur/tests/`.

## À faire
1. Chaque retour devient un changement de chiffre dans `equilibrage.json` (un commit par groupe de retours), avec sa raison dans la pull request.
2. Les tests donnent : Lac au 1er jour, Récif au 2e, Abysses au 4e ou 5e. Mets à jour la section « 10 minutes de jeu » de la fiche (prêtée).

## Fichiers touchés
`jeux/marlo/equilibrage.json`, `jeux/marlo/coeur/tests/**`, la section « 10 minutes de jeu » de `jeux/marlo/fiche.md`.

## Fini quand
`npm run verifier` vert, une fois.
