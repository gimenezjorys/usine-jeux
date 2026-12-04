# Tatou T5 : le réglage final

Voie : Paulin · Sonnet 5.5, moyen. Après T4.

## But
Le rythme de Tatou suit la fiche ET ce que les trois testeurs ont ressenti : une amélioration toutes les 30 à 60 secondes au début, une couche nouvelle à chaque partie les 3 premiers jours, le fond du monde vers le 5e jour.

## Retours du test
Pas de test à trois : Jorys a choisi le 4 déc. de passer directement aux retouches. Aucun retour de rythme : règle sur les cibles de la fiche ci-dessous et sur ce que donnent `jouer()` et `vieDeJoueur()`. Si un chiffre te semble douteux, garde la cible de la fiche et écris ton doute dans la pull request.

## À lire
Cette partie « Retours du test » ; `jeux/tatou/equilibrage.json` ; dans `jeux/tatou/fiche.md` : « 10 minutes de jeu en moyenne » ; `jeux/tatou/coeur/tests/dix-minutes.test.ts`.

## À faire
1. Pour chaque retour de rythme : le chiffre à changer dans `equilibrage.json`, et pourquoi (une ligne dans la pull request).
2. Relancer `jouer()` et `vieDeJoueur()`. Viser : première amélioration avant 40 s ; Argile avant 2 min ; Roche entre 5 et 7 min ; Cristal à la 2e partie ; Magma vers la 7e ou 8e partie ; fond du monde vers la 10e (5e jour).
3. Mettre à jour le tableau « 10 minutes de jeu en moyenne » et la phrase du réglage dans `jeux/tatou/fiche.md` (prêté par cette mission) avec les nouveaux chiffres.
4. Les tests du cœur qui vérifient ces moments passent avec les nouveaux chiffres.

## Fichiers touchés
`jeux/tatou/equilibrage.json`, `jeux/tatou/coeur/tests/**`, `jeux/tatou/fiche.md` (prêté : ces deux parties seulement).

## Fini quand
`npm run verifier` vert, tu fusionnes, tu t'arrêtes.
