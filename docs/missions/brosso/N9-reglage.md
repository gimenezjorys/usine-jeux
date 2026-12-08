# Brosso N9 : le réglage après le test

Voie : Romain (jeu n°4 fait seul) · Sonnet 5.5, moyen. Vague 4 : après le test à trois.

## But
Les chiffres de `jeux/brosso/equilibrage.json` suivent vos retours : personne ne s'ennuie dans les 10 premières minutes, la nuit n'est ni trop dure ni trop facile (on perd parfois quelques fruits, jamais tout), une Grignote dorée avant la minute 10, le Roi Grignote dans la 2e ou 3e partie, et il reste du contenu pour 7 jours.

## À lire
`docs/tests/brosso-test-a-trois.md` (seulement les lignes « trop lent », « trop rapide », « trop dur », « ennui », « je ne comprends pas ») ; la section « 10 minutes de jeu » de `jeux/brosso/fiche.md` ; les tests « 10 minutes » et « vie de joueur » de `jeux/brosso/coeur/tests/`.

## À faire
1. Chaque retour devient un changement de chiffre dans `equilibrage.json` (un commit par groupe de retours), avec sa raison dans la pull request.
2. Les tests donnent : Citrouilles au 1er jour, Vigne au 2e ou 3e, Colline au 5e ou 6e. Mets à jour la section « 10 minutes de jeu » de la fiche (prêtée).

## Fichiers touchés
`jeux/brosso/equilibrage.json`, `jeux/brosso/coeur/tests/**`, la section « 10 minutes de jeu » de `jeux/brosso/fiche.md`.

## Fini quand
`npm run verifier` vert, une fois.
