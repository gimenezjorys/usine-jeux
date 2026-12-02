# Tatou T2 : le web, corrections du test et premier lancement

Voie : Romain · Sonnet 5.5, moyen. Après M1 (le web sur le vrai cœur) et le test de fin de jeu.

## But
Un joueur qui ouvre Tatou pour la première fois, sur téléphone ou sur ordinateur, comprend en 10 secondes, n'est jamais bloqué, et rien ne casse quand il change d'onglet ou tourne son téléphone.

## Ce qui existe déjà
`jeux/tatou/web/` sur le vrai cœur (M1), le panneau Test `?debug=1` (M6), l'écran de chargement, les portails (`commun/portails/`).

## À lire
Les problèmes de ta voie dans le rapport du test ; `docs/pieges.md` ; dans `jeux/tatou/fiche.md` : « Commandes » et « Les pubs sur les portails ».

## À faire
1. Chaque problème web du rapport, un commit par problème, vérifié avec le panneau Test.
2. **Premier lancement** : un écran titre « Toucher pour jouer » (il débloque aussi le son sur téléphone), puis une aide de 3 bulles au plus (creuser, remonter, améliorer) qui ne cache jamais un bouton. Elle ne revient plus après.
3. **Langue** : anglais par défaut, français si le navigateur est en français (`textes.en.json` et `textes.fr.json`).
4. **Bon citoyen de portail** : son coupé et horloge en pause quand l'onglet est caché ; bouton son gardé dans la sauvegarde ; pas de défilement, de zoom ni de menu au toucher long sur téléphone ; `gameplayStart` et `gameplayStop` du portail aux bons moments.
5. **Fond du monde** : si `fondDuMonde` est dans main (T1), l'afficher ; sinon `provisoire.ts`.

## Fichiers touchés
`jeux/tatou/web/**`, `commun/web/**` si c'est commun à tous les jeux.

## Fini quand
`npm run verifier` vert ; Tatou en 844 x 390 tactile, partie neuve puis ancienne sauvegarde, sans erreur dans la console ; une capture de l'écran titre dans la pull request. Tu fusionnes, tu t'arrêtes.
