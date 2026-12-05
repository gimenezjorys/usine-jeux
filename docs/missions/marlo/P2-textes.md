# Marlo P2 : les mots et le nom

Voie : Jorys B (compte Pro) · Sonnet 5.5, moyen. Vague 1 : après la validation de la fiche.

## But
Tous les mots du jeu existent en français et en anglais, courts, drôles et clairs pour un enfant de 10 ans, et le nom anglais est sûr. L'anglais sonne anglais : pas une traduction mot à mot.

## À lire
`jeux/marlo/fiche.md` en entier ; `jeux/zou/textes.fr.json` (la forme des clés, rien d'autre) ; `commun/web/textes.ts` (Grep `remplacer`).

## À faire
1. **Le nom** : revérifie « Marlo's Lucky Catch » et « Marlo et la pêche miraculeuse » sur CrazyGames, Poki, itch.io et Roblox, et les noms anglais des poissons inventés. Un nom pris : 3 autres dans la pull request, garde le meilleur, change-le dans la fiche (prêtée pour le nom).
2. `jeux/marlo/textes.fr.json` et `textes.en.json`, mêmes clés, avec les identifiants de la fiche : `titre`, `poissons` (les 25 : nom, une petite phrase drôle, et pour les légendaires l'**indice** en devinette, « Ne sort que quand le ciel gronde »), `eaux`, `appats`, `ameliorations` (nom, effet du prochain niveau avec `{n}`), `variantes`, `rarete` (« 1 sur {n} », commun…), `peche` (« Patience ! », « Ferre ! », « Il s'est échappé… »), `meteo`, `journee` (« La nuit tombe dans {n} s »), `seau`, `aquarium`, `carnet`, `defis` (les 5 de la fiche), `coffre`, `retour` (« Pendant ton absence, ton aquarium a gagné {n} pièces »), `pubs` (les 6 de la fiche + `regarder`, `bloquee`), `tutoriel` (6 bulles au plus : lancer, ferrer, tirer, vendre, l'aquarium, le carnet), `reglages`, `raisons`.
3. Chaque bouton anglais tient en 12 caractères au plus.

## Fichiers touchés
`jeux/marlo/textes.fr.json`, `jeux/marlo/textes.en.json`, le nom dans `jeux/marlo/fiche.md`.

## Fini quand
`npm run verifier` vert, une fois. Tu fusionnes, tu t'arrêtes.
