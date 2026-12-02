# Web : un jeu qui se teste vite

Voie : Romain · Sonnet 5.5, moyen. Après M1.

## But
Une session vérifie 10 minutes de jeu en une minute, et un script lit l'état du jeu sans deviner.

## Ce qui existe déjà
L'horloge du cœur a déjà une vitesse (`horloge.vitesse`, `commun/coeur/horloge.ts`) ; le Jeu du Royaume a un panneau Test (`?debug=1` : temps × 10 et × 60, absences de 2 h et 5 h), seulement en local. Le script de l'audit `docs/tests/audit-2/navigateur.ts` doit lire la sauvegarde et jouer 10 vraies minutes. Problèmes 17, 18, 19, 33 et 34.

## À lire
`commun/web/lancer.ts`, `commun/coeur/horloge.ts`, `docs/tests/audit-2/navigateur.ts` (scénario « partie »).

## À faire
1. Dans `commun/web/` : avec `?debug=1` et le portail local seulement, un petit panneau : temps × 1, × 10, × 60 ; « absence de 2 h » et « de 24 h » (l'heure de la sauvegarde reculée, puis rechargement).
2. Toujours en local avec `?debug=1` : `window.__usine` donne la partie en lecture (pour les scripts de test).
3. `commun/portails/portail.ts` : une pub commencée qui n'a rien répondu en 120 s compte comme finie (temps et son rendus, plus de pub bloquée) ; un test.
4. `intervallePubPause` à 0 pour CrazyGames (le SDK espace déjà les pubs, erreur `adCooldown`), gardé pour le portail local.
5. Un écran de chargement (barre de progression) avant la première image : 7,4 s d'écran vide en 3G mesurées par l'audit.
6. Tatou : la pub de pause se lance au début de l'animation de la dalle (le joueur regarde), pas à la fin quand les gestes reprennent.
7. `docs/tests/README.md` : deux lignes sur le panneau.

## Fichiers touchés
`commun/web/**`, `commun/portails/**`, `jeux/tatou/web/scene.ts`, `docs/tests/README.md` (prêté).

## Fini quand
`npm run verifier` vert ; Tatou en `?debug=1`, temps × 60 : le robot gagne 60 fois plus vite ; le zip CrazyGames ne contient pas le panneau.
