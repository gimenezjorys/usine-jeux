# Zou J6 : les sons du jardin, et le test préparé

**Reste (4 déc.) :** `sons.ts`, `musique.ts` et `docs/tests/zou-test-a-trois.md` sont faits ; J5 n'étant pas encore dans main, il reste à **brancher** les sons et la musique dans `jeux/zou/web/` (`creerSons(scene.game, () => scene.time.now)`, `lancerMusique(scene, () => jardinRegarde)`), puis lancer le jeu une fois. Reprendre cette mission après J5 : seulement ces deux points.

Voie : Jorys B (compte Pro) · Opus 5.5, moyen (comme B6 : le son demande du goût). Vague 2 : après J5. Prêtés par cette mission : `jeux/zou/web/sons.ts` et `musique.ts` (neufs) et des lignes d'appel dans `jeux/zou/web/`.

## But
Zou s'écoute avec plaisir 15 minutes : un « pop » doux quand on plante, une petite gamme quand on récolte vite, des pièces à la vente, un bourdonnement léger quand Zou vole, et une musique de boîte à musique par jardin. Tout en code comme Tatou (aucun fichier audio). Et le test à trois est prêt à jouer.

## À lire
`docs/pieges.md` (n° 2) ; `commun/web/son.ts` ; `jeux/tatou/web/musique.ts` ; la mission B6 de Tatou (`docs/missions/tatou/B6-sons.md`), partie « À faire », pour la méthode ; `docs/tests/tatou-test-a-trois.md` (la forme).

## À faire
1. `sons.ts` : les recettes (planter, pousser mûr, récolter avec la gamme qui monte, vendre, acheter, jardin ouvert, hybride, mutation, éclair, pluie) ; branche-les aux endroits du jeu.
2. `musique.ts` : une boucle douce par jardin, jamais forte.
3. `docs/tests/zou-test-a-trois.md` : le test à trois de Zou, sur le modèle de celui de Tatou (15 minutes sans aide, notes « ? », « … », « ! », 5 minutes le lendemain), avec les questions propres à Zou (as-tu compris les croisements ? une mutation t'a-t-elle fait plaisir ? as-tu eu envie d'une pub ?).

## Fichiers touchés
`jeux/zou/web/sons.ts`, `jeux/zou/web/musique.ts`, lignes d'appel dans `jeux/zou/web/`, `docs/tests/zou-test-a-trois.md`.

## Fini quand
`npm run verifier` vert, et le jeu lancé une fois sans erreur dans la console. Une personne écoute 2 minutes avant la sortie (une session n'entend rien) : écris-le dans `journal/demandes.md`, section « Pour Jorys B ».
