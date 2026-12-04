# Zou J8 : les images ChatGPT dans le jeu

Voie : Romain · Opus 5.5, moyen. Vague 3 : après J7 et les 10 planches dans `jeux/zou/promo/images/recues/`. Si elles n'y sont pas : passe ton tour.

## But
Zou a le look de ses planches : Zou, les sols des 5 jardins, les plantes à 3 stades, les hybrides, les halos de mutation, la météo, les icônes, le décor et la miniature des portails.

## À lire
`outils/images/README.md` ; `jeux/zou/promo/images-chatgpt.md` (seulement les titres des planches et leur grille) ; la mission G de Tatou (`docs/missions/tatou/G-images.md`), partie « À faire », pour la méthode.

## À faire
1. Découpe chaque planche avec `outils/images/` (grille donnée par son texte), fond blanc retiré, en `.webp` dans `jeux/zou/web/public/images/` ; les originaux ne se commitent pas.
2. Remplace les formes simples par les images (une image qui manque garde la forme simple) ; une ligne par image dans `CREDITS.md` (généré avec ChatGPT, par Jorys).
3. Les fonds des jardins (planche 10) derrière chaque jardin, avec un fondu au passage de l'un à l'autre en glissant.
4. La miniature des portails (16:9 et carrée) depuis la planche 9, titre ajouté en code ou en SVG.

## Fichiers touchés
`jeux/zou/web/**`, `jeux/zou/promo/images/**` (sauf les originaux), `CREDITS.md` (tes lignes).

## Fini quand
`npm run verifier` vert (il vérifie aussi la taille des zips), le jeu lancé une fois en 844 x 390 sans erreur (`node docs/tests/zou-au-doigt.ts` tout OK), une capture au plus.
