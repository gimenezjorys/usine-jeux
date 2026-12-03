# Zou J3 : les mots et le nom

Voie : Jorys B (compte Pro) · Sonnet 5.5, moyen. Vague 1 : après la validation de la fiche.

## But
Tous les mots du jeu existent en français et en anglais, courts, drôles et clairs pour un enfant de 10 ans, et le nom anglais est sûr (aucun jeu du même nom). L'anglais sonne anglais : pas une traduction mot à mot.

## À lire
`jeux/zou/fiche.md` en entier ; `jeux/tatou/textes.fr.json` (la forme des clés, rien d'autre) ; `commun/web/textes.ts` (Grep `remplacer` : comment `{n}` est remplacé).

## À faire
1. **Le nom** : cherche sur le web « Zou's Wild Garden », « Zou et le jardin fou » et les noms de plantes inventés (Tomarrot, Moonshroom…) sur CrazyGames, Poki, itch.io et Roblox. Un nom déjà pris : propose 3 autres dans la pull request et garde le meilleur ; change-le dans la fiche (prêtée par cette mission pour le nom).
2. `jeux/zou/textes.fr.json` et `textes.en.json`, mêmes clés : `titre`, `plantes` (les 11 plantes et les 8 hybrides : nom et une petite phrase drôle), `jardins`, `ameliorations` (nom, effet avec `{n}`), `mutations`, `meteo` (nom et annonce « Pluie dans {n} s ! »), `boutique` (« Réassort dans {m} »), `panier`, `album`, `defis` (les 5 modèles de la fiche), `coffre`, `retour` (« Pendant ton absence, le hérisson a gagné {n} pièces »), `pubs` (les 5 de la fiche + `regarder`, `bloquee`), `tutoriel` (6 bulles au plus : planter, récolter, vendre, croiser, la météo, l'album), `reglages`.
3. Chaque bouton anglais tient en 12 caractères au plus.

## Fichiers touchés
`jeux/zou/textes.fr.json`, `jeux/zou/textes.en.json`, le nom dans `jeux/zou/fiche.md`.

## Fini quand
`npm run verifier` vert, une fois. Tu fusionnes, tu t'arrêtes.
