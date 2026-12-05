# Zou J8 : les images ChatGPT dans le jeu

**Reste (5 déc.) : l'étape 4 ; la planche 10 est reçue et découpée (`fond-verger|serre|lunaire|volcan.webp`), il reste à les brancher en fondu.** L'étape 5 (miniatures avec titre) est faite. Tout le reste est fait (PR « Zou : les images dans le jeu ») : `jeux/zou/web/images.ts`, liste dans `apparence.json` (clé `images`), découpe refaite par `python3 -I` sur les planches de `recues/`. Pour les fonds : découpe `10-fonds.png` en 2 x 2, `fond-<verger|serre|lunaire|volcan>.webp` 1280 x 720, et fais-les apparaître en fondu selon le jardin regardé (aujourd'hui `fond-potager` reste fixe derrière tous).

Voie : Romain · Opus 5.5, moyen. Vague 3 : après J7. Les planches 1 à 9 sont dans `jeux/zou/promo/images/recues/` (style 3D réaliste, découpe déjà essayée : bon nombre de cases partout) ; la grille de chacune est dans le tableau « Les grilles » de `jeux/zou/promo/images-chatgpt.md`. La planche 10 peut manquer : fais tout le reste, garde un fond simple pour ces 4 jardins, et laisse la ligne de J8 non cochée avec « reste la planche 10 ».

## But
Zou a le look de ses planches : Zou, les sols des 5 jardins, les plantes à 3 stades, les hybrides, les halos de mutation, la météo, les icônes, le décor et la miniature des portails.

## À lire
`outils/images/README.md` ; `jeux/zou/promo/images-chatgpt.md` (seulement les titres des planches et leur grille) ; la mission G de Tatou (`docs/missions/tatou/G-images.md`), partie « À faire », pour la méthode.

## À faire
1. Découpe chaque planche avec `outils/images/` (grille donnée par son texte), fond blanc retiré, en `.webp` dans `jeux/zou/web/public/images/` ; les originaux ne se commitent pas.
2. Remplace les formes simples par les images (une image qui manque garde la forme simple) ; une ligne par image dans `CREDITS.md` (généré avec ChatGPT, par Jorys).
3. Points relevés à la découpe : les halos électrique, doré et arc-en-ciel (planche 6) ont un centre blanc lumineux, à poser en mode additif (ou à recouper avec `--sans-couleurs`) ; la pose « pollen » de Zou a sa fleur coupée au bord droit (acceptée). Les images sont réalistes : pas de contour noir à ajouter autour.
4. Les fonds des jardins (planche 10) derrière chaque jardin, avec un fondu au passage de l'un à l'autre en glissant.
5. La miniature des portails (16:9 et carrée) depuis la planche 9, titre ajouté en code ou en SVG.

## Fichiers touchés
`jeux/zou/web/**`, `jeux/zou/promo/images/**` (sauf les originaux), `CREDITS.md` (tes lignes).

## Fini quand
`npm run verifier` vert (il vérifie aussi la taille des zips), le jeu lancé une fois en 844 x 390 sans erreur (`node docs/tests/zou-au-doigt.ts` tout OK), une capture au plus.
