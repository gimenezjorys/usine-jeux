# Brosso : les images à faire avec ChatGPT (style jouet en blocs, comme Marlo)

**À faire seulement après la validation de la fiche.** Même méthode que Tatou, Zou et Marlo : on colle un texte dans **ChatGPT** (chatgpt.com, gratuit), on télécharge l'image **sans la retoucher**, Claude la découpe et la range (`outils/images/`, mission N8). Style : celui de Marlo (blocs arrondis, jouets en plastique, couleurs vives, gros contour sombre). Vue **de côté** : le grenier à gauche, le chemin au milieu, la forêt à droite.

## Qui fait quelle planche (réservations, 8 déc.)

Avant de faire une planche, regarde ce tableau : une planche réservée ne se fait pas deux fois. Celui qui libère une planche écrit « libre ».

| Planche | Qui | Outil | État |
|---|---|---|---|
| 1 `1-brosso.png` | Claude (fil de Paulin) | ElevenLabs | reçue (10 déc.), dans `images/recues/` (la version Canva du fil de Jorys n'est jamais arrivée) |
| 2 `2-ferme-jour.png` | Claude (fil de Paulin) | ElevenLabs | reçue (10 déc.), dans `images/recues/` |
| 3 `3-chemin-nuit.png` | Claude (fil de Paulin) | ElevenLabs | réservée, le 10 déc. au soir (limite ElevenLabs : 3 images par 24 h) |
| 4 `4-champs.png` | Claude (fil de Paulin) | ElevenLabs | reçue (9 déc.), dans `images/recues/` ; faite sans la planche 2 en référence (même cadrage décrit) |
| 5 `5-plants-fruits.png` | Claude (fil de Paulin) | ElevenLabs | reçue (8 déc.), dans `images/recues/` ; faite en même temps dans Canva par le fil de Jorys : garder celle qui va le mieux avec la 1 |
| 6 `6-grignotes.png` | Claude (fil de Paulin) | ElevenLabs | reçue (8 déc.), dans `images/recues/` |
| 7 `7-lanternes.png` | Claude (fil de Paulin) | ElevenLabs | reçue (8 déc.), dans `images/recues/` |
| 8 `8-roi.png` | Claude (fil de Paulin) | ElevenLabs | reçue (9 déc.), dans `images/recues/` |
| 9 `9-couverture.png` | Claude (fil de Paulin) | ElevenLabs | reçue (9 déc.), dans `images/recues/` ; Brosso décrit en texte, sans la planche 1 |

**1, 2, 3 pas dans `images/recues/` le 10 déc. à 16 h (Paris)** : Claude (fil de Paulin) les refait tout seul avec ElevenLabs (la 1 d'après le Brosso de la 9), pour ne pas attendre un téléchargement à la main. Si Jorys envoie les siennes avant, on garde les siennes.

Canva par le connecteur ne rend qu'une vignette de 200 px : l'original se télécharge à la main dans Canva.

Romain n'a plus de planche à faire : il reprend à N8 quand les 9 sont dans `jeux/brosso/promo/images/recues/`.

## Comment faire (environ 1 minute par planche)

1. Ouvre **une conversation ChatGPT neuve** (pas celle d'un autre jeu) et colle le **message 0** : il donne le style à toutes les images. ChatGPT répond « OK ».
2. **Planche 1** : aucune image jointe, colle seulement son texte. Si Brosso est trop réaliste : « Simpler and cuter, chunkier blocky shapes like a toy figure, brighter colors, bold outline. Same layout. » Recommence jusqu'à un Brosso qui te plaît : il donne le style à tout le reste.
3. **Planches 2 à 9** : joins l'image indiquée en « Référence », puis colle le texte.
4. Compte les cases : s'il en manque ou s'il y en a trop, « Exactly the grid asked: same layout, same count of panels. » Cases qui se touchent : « Pure white background, wider white gaps between panels, nothing touching. »
5. Refus à cause du mot « Roblox » : remplace-le par « blocky toy games ». Grignotes trop effrayantes : « Cuter and rounder, like a plush toy, not scary at all. »
6. Télécharge chaque image et renomme-la comme le titre de la planche (`1-brosso.png`, `2-ferme-jour.png`…), puis envoie-les dans le projet Claude : elles vont dans `jeux/brosso/promo/images/recues/`, avec leur ligne dans `docs/planches.md`.

Limite d'images du jour atteinte : continue le lendemain dans la même conversation (ou Gemini avec les mêmes textes). Rien ne bloque : le jeu se code avec des formes simples en attendant.

## Message 0 : le style

```
For every image in this conversation, use this art direction:

Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no painterly brushstrokes, no gritty, dark or realistic look, nothing scary. Bright, saturated, cheerful colors (at night: deep indigo and violet with warm yellow light, still cute and colorful). Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Side view, like a 2D farm defense game: characters and creatures seen from the side. Keep exactly the same style, proportions and colors in every image. No text, no letters, no numbers, no logo, no frame, no watermark.

For sprite sheets: perfectly flat pure white background (#FFFFFF) everywhere, no gradient, no floor, no shadow under the objects, no glow outside the object. Panels separated by wide empty pure white gaps (at least one tenth of the image width). Every subject stays fully inside its own panel; nothing touches or crosses a gap.

Reply only "OK" for now; I will ask for the images one by one.
```

## Les grilles (pour la découpe, mission N8)

| Planche | Grille (colonnes x lignes) | Contenu |
|---|---|---|
| `1-brosso.png` | 4 x 2 | Brosso : debout lanterne en main, cueille un fruit, porte le panier plein, lève la lanterne (éclair), surpris « ! », content avec une luciole, bâille à l'aube, salut |
| `2-ferme-jour.png` | image entière | fond du Verger le jour : grenier à gauche, pommiers au milieu, étal, lisière de la forêt à droite |
| `3-chemin-nuit.png` | image entière | fond de la nuit : le même cadrage, chemin de terre du grenier à la forêt, 7 petites plateformes de pierre le long du chemin |
| `4-champs.png` | 2 x 2 | fonds de jour : Champ de maïs, Potager aux citrouilles, Vigne du coteau, Colline aux étoiles (même cadrage que le Verger) |
| `5-plants-fruits.png` | 5 x 2 | ligne 1 : pommier, maïs, plant de citrouille, vigne, arbre-étoile ; ligne 2 : pomme, épi, citrouille, grappe de raisin, fruit-étoile |
| `6-grignotes.png` | 5 x 2 | Grignote, Filou, Pataud, Voletteur, Brumette ; Jumelles, Souffleur, Grignote dorée, luciole, fruit d'or |
| `7-lanternes.png` | 5 x 2 | ligne 1 : Lanterne, Tournesol-phare, Champignon-flash, Bocal à lucioles, Feu de camp ; ligne 2 : panier, arrosoir, épouvantail, coffre, carnet |
| `8-roi.png` | 3 x 1 | le Roi Grignote, une pleine lune, une nuée de lucioles |
| `9-couverture.png` | image entière | miniature des portails, Brosso au centre |

---

## Planche 1 : `1-brosso.png` (Brosso en 8 poses)

Référence : **aucune** (texte seul).

```
Using the art direction defined above. Sprite sheet.
Layout: one wide landscape image (3:2), a grid of exactly 4 columns x 2 rows of equal panels (8 panels, no more, no less), one pose per panel. Same character, same size in every panel.

The character: Brosso, a small cute badger farmer (original character), built like a blocky toy figure. A chunky rounded-cube body of light grey fur (#b9b4ad) with a lighter belly, a big cube-shaped white head with two bold black stripes running from the nose over the eyes to the ears, two big simple black eyes with a white shine dot, a small black nose, rosy cheeks and a friendly smile, small round ears. Green overalls (#3fa34d) with one yellow button, a small straw hat, short block arms and legs. He carries a stick with a glowing yellow lantern (#ffd75e) hanging from it. Chibi proportions: the head is about 40% of the total height. Seen from the side, turned to the right.

Panels, left to right, top row then bottom row:
1. standing, holding the lantern stick calmly;
2. picking a red apple from above with one paw, on tiptoe;
3. carrying a big wicker basket full of fruit, proud;
4. raising the lantern high with both arms, a bright burst of yellow light from it;
5. surprised, eyes wide, a big exclamation mark shape above the head (no letter, just a red bold shape);
6. delighted, a small glowing yellow-green firefly sitting on his nose;
7. yawning and stretching, sleepy, the lantern lowered;
8. waving hello with one paw, the lantern stick on the shoulder.
```

---

## Planche 2 : `2-ferme-jour.png` (le Verger, le jour)

Référence : `1-brosso.png`.

```
Using the art direction defined above, same style and colors as the attached image.
One single landscape game background (16:9) filling the whole image, side view, no character, no creature, no text.
A bright blue sky with two chunky white clouds and far green hills. Left: a small red wooden barn (granary) with a white door, standing on the grass, its right side at about one fifth of the width. Middle: a flat green meadow with a light dirt path running horizontally along the bottom third, from the barn to the right edge; leave the area above the path mostly empty (the game draws the trees and fruit there). Near the barn, a small wooden fruit stall with a striped green and white awning. Right: the edge of a cute blocky forest with dark green round trees, the path disappearing into it. Cheerful morning light.
```

---

## Planche 3 : `3-chemin-nuit.png` (le chemin, la nuit)

Référence : `2-ferme-jour.png`.

```
Using the art direction defined above, same style, same framing and same layout as the attached image, but at night.
One single landscape game background (16:9) filling the whole image, side view, no character, no creature, no lantern, no text.
A deep indigo night sky (#1d2350) with small stars and a few soft violet clouds, no moon. The same red barn on the left, a small warm yellow window glowing. The same dirt path along the bottom third, now a little wider, from the barn to the right edge, with 7 small flat round stone platforms placed along the path at equal distances (empty spots where lanterns will stand). Right: the same blocky forest, darker, violet and blue, the path entering a dark opening between the trees. Cute and calm, not scary; colors stay saturated (indigo, violet, teal).
```

---

## Planche 4 : `4-champs.png` (les 4 autres champs, le jour)

Référence : `2-ferme-jour.png`.

```
Using the art direction defined above, same style and same framing as the attached image (barn on the left, path along the bottom third, forest edge on the right, empty space above the path). Sprite sheet of 4 full backgrounds.
Layout: one wide landscape image, a grid of exactly 2 columns x 2 rows of equal 16:9 panels, wide white gaps, no text.
1. Corn field: golden yellow soil, a few tall corn stalks only at the far back, warm late-morning light.
2. Pumpkin patch: dark brown soil with green vines at the back, an orange autumn sky.
3. Hillside vineyard: a sunny slope with neat rows of vines at the back, a small stone wall, purple and green tones.
4. Star hill: a soft lilac grassy hill under a pale twilight sky with the first stars, glowing small crystals in the grass.
```

---

## Planche 5 : `5-plants-fruits.png` (les plants et les fruits)

Référence : `1-brosso.png`.

```
Using the art direction defined above, same style as the attached image. Sprite sheet.
Layout: one wide landscape image, a grid of exactly 5 columns x 2 rows of equal panels, one object per panel, wide white gaps.
Top row (plants, each one standing alone, same height, no fruit on them): 1. a small blocky apple tree; 2. a tall corn plant; 3. a pumpkin plant (big leaves and curly vines on a small soil mound); 4. a grape vine on a short wooden stake; 5. a small magical tree with a lilac trunk and round teal leaves, tiny sparkles.
Bottom row (fruits, each big and alone): 6. a shiny red apple; 7. a yellow corn cob with green husk; 8. an orange pumpkin; 9. a bunch of purple grapes; 10. a glowing yellow star-shaped fruit.
```

---

## Planche 6 : `6-grignotes.png` (les Grignotes et la luciole)

Référence : `1-brosso.png`.

```
Using the art direction defined above, same style as the attached image. Sprite sheet.
Layout: one wide landscape image, a grid of exactly 5 columns x 2 rows of equal panels, one creature per panel, wide white gaps. All facing left (they walk toward the left).
The creatures: the Nibblers (original creatures), small round fluffy balls of shadow, dark violet fur (#4a2f6b), two big glowing yellow-green eyes, two tiny white teeth, short stubby feet. Greedy and funny, like plush toys, never scary.
Top row: 1. a basic Nibbler, walking; 2. a skinny fast Nibbler, leaning forward, running, a little speed swoosh; 3. a big chunky slow Nibbler, three times wider, grumpy; 4. a Nibbler with small bat wings, flying; 5. a misty half-transparent pale lilac Nibbler, like fog.
Bottom row: 6. two tiny twin Nibblers holding hands; 7. a Nibbler with puffed cheeks, blowing a gust of air; 8. a golden Nibbler, shiny gold fur and sparkles; 9. a cute firefly: a small round yellow-green glowing bug with tiny wings; 10. a shiny golden apple with sparkles.
```

---

## Planche 7 : `7-lanternes.png` (les lanternes et les objets)

Référence : `1-brosso.png`.

```
Using the art direction defined above, same style as the attached image. Sprite sheet.
Layout: one wide landscape image, a grid of exactly 5 columns x 2 rows of equal panels, one object per panel, wide white gaps. Lights drawn lit but with no glow outside the object.
Top row (night lights, each standing on the ground, same height): 1. a classic iron lantern on a short wooden post, warm yellow flame; 2. a giant sunflower whose center is a glowing lamp; 3. a big red mushroom with white spots that glows; 4. a big glass jar full of tiny yellow-green fireflies; 5. a cozy campfire with a ring of stones and bright orange flames.
Bottom row (objects): 6. a wicker basket full of fruit; 7. a green watering can; 8. a cute scarecrow with a straw hat; 9. a wooden treasure chest with gold trims, closed; 10. a small brown notebook with a firefly drawn on the cover.
```

---

## Planche 8 : `8-roi.png` (le Roi Grignote, la lune, la nuée)

Référence : `6-grignotes.png`.

```
Using the art direction defined above, same style and same creatures as the attached image. Sprite sheet.
Layout: one wide landscape image, a grid of exactly 3 columns x 1 row of equal panels, wide white gaps.
1. The Nibbler King: a huge round fluffy shadow ball, same dark violet fur, a small wobbly golden crown, big glowing yellow-green eyes, a big greedy grin with two teeth, facing left. Impressive but funny, not scary.
2. A big round full moon, pale yellow with soft craters, a few tiny stars around it.
3. A swarm of about thirty small glowing yellow-green fireflies flying upward in a joyful spiral.
```

---

## Planche 9 : `9-couverture.png` (la miniature des portails)

Références : `1-brosso.png`, `8-roi.png`.

```
Using the art direction defined above, same characters and style as the attached images. NOT a sprite sheet: one single finished illustration, wide landscape (16:9), full background, no white.
Night on the farm under a big full moon. Brosso the badger in the center, raising his glowing lantern high, a burst of warm yellow light around him. In front of him, three small Nibblers caught in the light, surprised, turning into glowing fireflies. On the right, in the shadow of the forest, the huge Nibbler King with his crown and glowing eyes. On the left, the red barn and a few pumpkins. Many fireflies in the air. Leave the top right quarter calm and simple (sky and moon only) for a title added later. Bright, saturated, cute and exciting, readable as a small thumbnail.
```
