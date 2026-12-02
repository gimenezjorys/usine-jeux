# Tatou creuse : la sortie

Voie : Jorys B · Sonnet 5.5, effort moyen. Après toute l'étape 5 de `docs/missions/tatou/README.md` (habillage, retouches, réglage final).

## But
Tatou est en ligne sur itch.io et envoyé à CrazyGames, avec ses fiches de portail et ses images.

## Ce qui existe déjà
Le jeu fini (missions Tatou cœur et Tatou web), `npm run zip`, la fiche `jeux/tatou/fiche.md` (accroche, moment à filmer, miniature).

## À lire
`jeux/tatou/fiche.md`, `docs/publier-portails.md` (toute la procédure), `docs/recherche/mineurs.md` (partie 5 : qui ouvre quel compte).

## À faire
Suivre `docs/publier-portails.md`, partie Claude, étape par étape :
1. `npm run verifier` vert, `npm run zips`, le jeu essayé depuis `dist/` en 844 x 390 tactile, version CrazyGames et version itch.io (sans pub).
1 bis. **Nouvelles images** : les anciennes captures montrent le jeu d'avant l'habillage, toutes sont refaites. 5 captures en partie réelle (panneau Test `?debug=1` pour arriver vite à chaque couche, panneau caché sur la capture), et une vidéo de 15 s du « moment à filmer » enregistrée avec Playwright (`recordVideo`), dans `jeux/tatou/promo/images/`. Le script `node jeux/tatou/promo/images.ts` le fait déjà (4 captures, 20 s de vidéo, les couvertures) : l'adapter.
2. `jeux/tatou/promo/crazygames.md` et `jeux/tatou/promo/itchio.md` : chaque champ du formulaire, dans l'ordre, avec la valeur exacte (titre « Tatou Digs Deep », accroche, descriptions FR et EN, tags, catégorie, contrôles).
3. Les images aux tailles exactes du portail, à partir de vraies captures et de la miniature décrite dans la fiche, dans `jeux/tatou/promo/`.
4. Guider le parent qui a le compte, clic par clic, jusqu'avant « Publier » ; il clique lui-même.
5. Après la mise en ligne : liens et dates dans la section « En ligne » de la fiche ; 7 jours plus tard, le tableau « Chiffres du portail » et la proposition (abandonner, améliorer, porter sur Roblox).

## Noms partagés
Aucun.

## Fichiers touchés
`jeux/tatou/promo/**`, `jeux/tatou/fiche.md` (sections « En ligne » et « Chiffres du portail »).

## Fini quand
Le jeu en ligne sur itch.io et envoyé à CrazyGames (procédure : `docs/publier-portails.md`).
