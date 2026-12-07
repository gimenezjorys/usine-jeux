# Marlo P8 : les images ChatGPT dans le jeu

**Fait (7 déc., #120 puis #127)** : les 9 planches sont dans le jeu (`jeux/marlo/web/images.ts`, section `images` de `apparence.json` : un fond `fond-<eau>` ou un poisson `poisson-<id>` ajouté à `liste` se branche tout seul). Pas encore montrés : moulinet et trèfle (pas d'écran pour eux), icônes de ligne de la boutique (demande de `LigneFenetre.icone` dans `commun/web/fenetre.ts`).

Voie : Romain · Sonnet 5.5, moyen (la méthode est rodée par G et J8). Vague 3 : après P7 et les 9 planches de Jorys, rangées dans `jeux/marlo/promo/images/recues/`. Une planche qui manque : fais le reste, garde la forme simple, et laisse la case non cochée avec « reste la planche N ».

## But
Marlo a le look de ses planches : Marlo et ses poses, les 5 eaux, les 25 poissons, les halos de variante, les icônes du temps, les objets, l'aquarium, le flotteur et la miniature des portails.

## À lire
`outils/images/README.md` ; `jeux/marlo/promo/images-chatgpt.md` (le tableau « Les grilles » seulement) ; `docs/missions/zou/J8-images.md`, partie « À faire », pour la méthode.

## À faire
1. Découpe chaque planche avec `outils/images/` (grille du tableau), fond blanc retiré, en `.webp` dans `jeux/marlo/web/public/images/` ; les originaux ne se commitent pas. Une ligne par planche dans `docs/planches.md`.
2. Remplace les formes simples par les images (une image qui manque garde la forme simple) ; une ligne par image dans `CREDITS.md` (généré avec ChatGPT, par Jorys).
3. Les fonds des eaux derrière chaque écran, avec un fondu en glissant ; les poissons nagent dans l'aquarium (petit balancement, retournés quand ils changent de sens).
4. La miniature des portails (16:9 et carrée) depuis la planche 9, titre ajouté en code ou en SVG.

## Fichiers touchés
`jeux/marlo/web/**`, `jeux/marlo/promo/images/**` (sauf les originaux), `CREDITS.md` (tes lignes), `docs/planches.md` (tes lignes).

## Fini quand
`npm run verifier` vert (il vérifie aussi la taille des zips), `node docs/tests/marlo-au-doigt.ts` tout OK, une capture au plus.
