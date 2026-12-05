# Marlo P5 : les sons de la pêche, et le test préparé

Voie : Jorys B (compte Pro) · Sonnet 5.5, moyen (la méthode existe déjà avec B6 et J6). Vague 2 : après P4. Prêtés par cette mission : `jeux/marlo/web/sons.ts` et `musique.ts` (neufs) et des lignes d'appel dans `jeux/marlo/web/`.

## But
Marlo s'écoute avec plaisir 15 minutes : le « fouit » du lancer, le « ploc » du flotteur, le « ! » qui fait sursauter, un tirage qui monte à chaque touche réussie, la fanfare d'une prise rare, des pièces à la vente, la pluie et l'orage, une musique douce par eau (plus calme la nuit). Tout en code (aucun fichier audio). Et le test à trois est prêt.

## À lire
`docs/pieges.md` (n° 2) ; `commun/web/son.ts` ; `jeux/zou/web/sons.ts` et `musique.ts` (la forme) ; `docs/tests/zou-test-a-trois.md` (la forme).

## À faire
1. `sons.ts` : lancer, ploc, touche, ferrage, tirage réussi (gamme qui monte), tirage raté, fuite, prise selon la rareté, vente et pièces, achat, eau ouverte, coffre, erreur ; branche-les aux endroits du jeu.
2. `musique.ts` : une boucle douce par eau, plus calme la nuit, jamais forte.
3. `docs/tests/marlo-test-a-trois.md` : sur le modèle de Zou, avec les questions propres à Marlo (le ferrage est-il juste ? as-tu mis un poisson à l'aquarium, pourquoi ? un indice du carnet t'a-t-il donné envie de revenir ? as-tu eu envie de « Le rattraper » ?).

## Fichiers touchés
`jeux/marlo/web/sons.ts`, `jeux/marlo/web/musique.ts`, lignes d'appel dans `jeux/marlo/web/`, `docs/tests/marlo-test-a-trois.md`.

## Fini quand
`npm run verifier` vert, et le jeu lancé une fois sans erreur dans la console. Une personne écoute 2 minutes avant la sortie : écris-le dans `journal/demandes.md`, section « Pour Jorys B ».
