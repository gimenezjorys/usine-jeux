# Tatou creuse : le web

Voie : Romain · Sonnet 5.5, effort moyen.

## But
Tatou se joue dans un navigateur, au doigt et à la souris, en paysage dès 844 x 390, avec les pubs du portail, et se livre en zip pour itch.io et CrazyGames.

## Ce qui existe déjà
`commun/web/` et `commun/portails/` (mission U2), la fiche `jeux/tatou/fiche.md`, les textes `jeux/tatou/textes.fr.json` et `textes.en.json`, les règles dans `jeux/tatou/coeur/` (mission Tatou cœur).

## À lire
`jeux/tatou/fiche.md`, `jeux/tatou/textes.fr.json`, `jeux/tatou/coeur/index.ts`, `commun/web/` et `commun/portails/` (leurs fichiers `index.ts` seulement), `docs/pieges.md`.

## À faire
Chaque étape : un commit.
1. La scène : le puits en coupe, les cinq couches en couleurs, Tatou en formes simples ou SVG (fiche, « Le personnage »), la caméra qui suit Tatou.
2. Les commandes : toucher ou cliquer une case voisine ; clavier (flèches, ZQSD, Espace).
3. L'écran du jeu : pièces, sac, profondeur et record, charges de dynamite, boutons « Remonter » et « Dynamite ».
4. La surface : le marchand (« Tout vendre »), la boutique des 5 améliorations (prix, niveau), « Redescendre ».
5. La dalle : bouton « Briser la dalle », l'animation de la couche qui s'ouvre, et la pub de pause à ce moment-là seulement.
6. Les pubs récompensées (« Vente x 2 », « +3 dynamites ») par `commun/portails/` ; rien si le portail n'en a pas (itch.io).
7. Le coffre du jour, le filon du jour, le message du robot hors ligne ; le tutoriel (5 phrases) à la première partie.
8. Sauvegarde locale (try/catch), langue FR ou EN selon le joueur, son après le premier toucher (`docs/pieges.md`, n° 2), `npm run zip`.

## Noms partagés
Utilise ceux de `jeux/tatou/coeur/index.ts` (liste dans `tatou-coeur.md`) ; s'ils ne sont pas encore dans main : `jeux/tatou/web/provisoire.ts` avec les mêmes noms. Utilise ce qu'exportent `commun/web/` et `commun/portails/`. Aucun chiffre ni texte dans le code : `equilibrage.json` et `textes.*.json`.

## Fichiers touchés
`jeux/tatou/web/**`.

## Fini quand
`npm run verifier` vert, et le jeu lancé une fois en 844 x 390 avec écran tactile simulé : 2 minutes de jeu (creuser, vendre, améliorer), aucune erreur dans la console, une capture.
