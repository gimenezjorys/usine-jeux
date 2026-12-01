# U2 : le web et les portails

Voie : Romain · Opus 5.5, effort élevé.

## But

Un jeu de `jeux/` s'affiche dans le navigateur, se joue au doigt et à la souris, et sort en un zip par portail, avec les pubs du portail branchées.

## Ce qui existe déjà

Le cœur (`commun/coeur/`). Le Jeu du Royaume (dépôt jeu-du-royaume) a déjà fait tout ça en JavaScript : `src/socle/noyau/portail.js` et `outils/portail.js` montrent comment (pubs, temps arrêté et son coupé pendant une pub, zips). Lis seulement ces deux fichiers, par recherche.

## À lire

`docs/regles-coeur.md`, `docs/publier-portails.md`, et sur le web la documentation **actuelle** du SDK CrazyGames v3 (docs.crazygames.com) et de l'envoi HTML d'itch.io.

## À faire

1. Ajoute Vite, Phaser 3 et TypeScript (accord noté dans `journal/demandes.md`, déjà donné par cette mission).
2. `commun/web/` : démarrage Phaser, mise à l'échelle (paysage 16:9, 844 x 390 au minimum), plein écran, tactile et souris, chargement des textes FR/EN selon la langue du joueur, sauvegarde locale dans un try/catch.
3. `commun/portails/` : une interface `Portail` (init, chargement début et fin, partie début et fin, moment fort, pub récompensée, pub de pause, sauvegarde) et ses versions `local`, `crazygames`, `itch` (sans pub). Pendant une pub : temps du cœur arrêté, son coupé.
4. Un jeu d'exemple minimal dans `jeux/exemple/` qui utilise la boucle du cœur (un bouton qui collecte, une amélioration).
5. Scripts : `npm run dev`, `npm run build`, `npm run zip` (un zip par portail dans `dist/`, sous 20 Mo et 1 500 fichiers).
6. Ajoute la construction web à `npm run verifier`.

## Fichiers touchés

`commun/web/**`, `commun/portails/**`, `jeux/exemple/web/**`, `package.json` et `vite.config.ts` (prêtés par cette mission), `.github/workflows/verifier.yml` (prêté).

## Fini quand

`npm run zip` produit les zips, et `jeux/exemple` lancé en 844 x 390 avec écran tactile simulé collecte et améliore sans erreur dans la console.
