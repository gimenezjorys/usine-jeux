# Brosso N2 : les mots et le nom

Voie : Romain (jeu n°4 fait seul) · Sonnet 5.5, moyen. Vague 1 : tout de suite (fiche validée par Romain le 8 déc.).

## But
Tous les mots du jeu existent en français et en anglais, courts, drôles et clairs pour un enfant de 10 ans, et le nom anglais est sûr. L'anglais sonne anglais : pas une traduction mot à mot. Les Grignotes sont gourmandes et drôles, jamais effrayantes.

## À lire
`jeux/brosso/fiche.md` en entier ; `jeux/marlo/textes.fr.json` (la forme des clés, rien d'autre) ; `commun/web/textes.ts` (Grep `remplacer`).

## À faire
1. **Le nom** : revérifie « Brosso's Firefly Farm » et « Brosso et la ferme aux lucioles » sur CrazyGames, Poki, itch.io et Roblox, et le nom anglais des Grignotes (« Nibblers » ou mieux). Un nom pris : 3 autres dans la pull request, garde le meilleur, change-le dans la fiche (prêtée pour le nom).
2. `jeux/brosso/textes.fr.json` et `textes.en.json`, mêmes clés, avec les identifiants de la fiche : `titre`, `champs`, `fruits`, `grignotes` (les 9 : nom, une petite phrase drôle pour le carnet), `lanternes` (nom, effet du prochain niveau avec `{n}`), `ameliorations`, `nuit` (« La nuit tombe dans {n} s », « Nuit {n} », « Pleine lune ! », « Nuit parfaite ! », « Les Grignotes ont mangé {n} fruits »), `panier`, `carnet`, `defis` (les 5 de la fiche), `coffre` (dont le coffre de l'aube), `retour` (« Pendant ton absence, ta ferme a donné {n} pièces »), `pubs` (les 6 de la fiche + `regarder`, `bloquee`, et les autres façons sans pub), `renaissance` (« Renaissance : recommence plus fort »), `tutoriel` (6 bulles au plus : cueillir, vendre, poser la lanterne, toucher une Grignote, les lucioles, le carnet), `reglages`, `raisons`.
3. Chaque bouton anglais tient en 12 caractères au plus.

## Fichiers touchés
`jeux/brosso/textes.fr.json`, `jeux/brosso/textes.en.json`, le nom dans `jeux/brosso/fiche.md`.

## Fini quand
`npm run verifier` vert, une fois. Tu fusionnes, tu t'arrêtes.
