# Brosso N8 : les images ChatGPT dans le jeu

Voie : Romain (jeu n°4 fait seul) · Sonnet 5.5, moyen (la méthode est rodée par G, J8 et P8). Vague 3 : après N7 et les 9 planches faites par Romain dans ChatGPT, rangées dans `jeux/brosso/promo/images/recues/`. Une planche qui manque : fais le reste, garde la forme simple, et laisse la case non cochée avec « reste la planche N ».

## But
Brosso a le look de ses planches : Brosso et ses poses, la ferme le jour et le chemin la nuit, les 5 champs, les plants et les fruits, les Grignotes et la luciole, les lanternes et les objets, le Roi Grignote, la lune, la nuée, et la miniature des portails.

## À lire
`outils/images/README.md` ; `jeux/brosso/promo/images-chatgpt.md` (le tableau « Les grilles » seulement) ; `docs/missions/marlo/P8-images.md` pour la méthode.

## À faire
1. Découpe chaque planche avec `outils/images/` (grille du tableau), fond blanc retiré, en `.webp` dans `jeux/brosso/web/public/images/` ; les originaux ne se commitent pas. Une ligne par planche dans `docs/planches.md`.
2. Remplace les formes simples par les images (une image qui manque garde la forme simple) ; une ligne par image dans `CREDITS.md` (généré avec ChatGPT, par Romain). Les cercles de lumière restent dessinés en code.
3. Les fonds des champs derrière chaque écran, avec un fondu en glissant ; le fondu du jour à la nuit (ferme de jour → chemin de nuit) ; les Grignotes se dandinent en marchant.
4. La miniature des portails (16:9 et carrée) depuis la planche 9, ou composée avec les images du jeu comme Marlo (`jeux/marlo/promo/couverture.ts`) si la planche est trop peinte ; titre ajouté en code.

## Fichiers touchés
`jeux/brosso/web/**`, `jeux/brosso/promo/images/**` (sauf les originaux), `jeux/brosso/promo/couverture.ts`, `CREDITS.md` (tes lignes), `docs/planches.md` (tes lignes).

## Fini quand
`npm run verifier` vert (il vérifie aussi la taille des zips), `node docs/tests/brosso-au-doigt.ts` tout OK, une capture au plus.
