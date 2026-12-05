# Marlo : les images à faire avec ChatGPT (style Roblox en blocs)

**À faire seulement après la validation de la fiche.** Même méthode que Tatou et Zou : on colle un texte dans **ChatGPT** (chatgpt.com, gratuit), on télécharge l'image **sans la retoucher**, Claude la découpe et la range (`outils/images/`, mission P8). Style : celui de Tatou (blocs arrondis, jouets en plastique, couleurs vives, gros contour sombre). Vue **de côté** : l'eau, le ponton, les poissons de profil.

## Comment faire (environ 1 minute par planche)

1. Ouvre **une conversation ChatGPT neuve** (pas celle de Tatou ni de Zou) et colle le **message 0** : il donne le style à toutes les images. ChatGPT répond « OK ».
2. **Planche 1** : aucune image jointe, colle seulement son texte. Si Marlo est trop réaliste : « Simpler and cuter, chunkier blocky shapes like a toy figure, brighter colors, bold outline. Same layout. » Recommence jusqu'à un Marlo qui te plaît : il donne le style à tout le reste.
3. **Planches 2 à 9** : joins l'image indiquée en « Référence », puis colle le texte.
4. Compte les cases : s'il en manque ou s'il y en a trop, « Exactly the grid asked: same layout, same count of panels. » Cases qui se touchent : « Pure white background, wider white gaps between panels, nothing touching. »
5. Refus à cause du mot « Roblox » : remplace-le par « blocky toy games ».
6. Télécharge chaque image et renomme-la comme le titre de la planche (`1-marlo.png`, `2-etang.png`…), puis envoie-les dans le projet Claude : elles vont dans `jeux/marlo/promo/images/recues/`.

Limite d'images du jour atteinte : continue le lendemain dans la même conversation (ou Gemini avec les mêmes textes). Rien ne bloque : le jeu se code avec des formes simples en attendant.

## Message 0 : le style

```
For every image in this conversation, use this art direction:

Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no painterly brushstrokes, no gritty, dark or realistic look. Bright, saturated, cheerful colors. Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Side view, like a 2D fishing game: the water seen from the side, fish seen in profile facing right. Keep exactly the same style, proportions and colors in every image. No text, no letters, no numbers, no logo, no frame, no watermark.

For sprite sheets: perfectly flat pure white background (#FFFFFF) everywhere, no gradient, no floor, no shadow under the objects, no glow. Panels separated by wide empty pure white gaps (at least one tenth of the image width). Every subject stays fully inside its own panel; nothing touches or crosses a gap.

Reply only "OK" for now; I will ask for the images one by one.
```

## Les grilles (pour la découpe, mission P8)

| Planche | Grille (colonnes x lignes) | Contenu |
|---|---|---|
| `1-marlo.png` | 4 x 2 | Marlo : assis canne en main, lancer, ferrer (canne pliée), fier avec un poisson, surprise « ! », poisson doré au-dessus de la tête, fatigué avec le seau plein, salut |
| `2-etang.png` | image entière | fond de l'Étang : ciel, berge, ponton à gauche, eau sur la moitié basse, étal à droite |
| `3-fonds.png` | 2 x 2 | fonds : Rivière, Lac de montagne, Récif, Abysses (même cadrage que l'Étang) |
| `4-poissons-a.png` | 5 x 2 | ligne 1 : gardon, perchette, carpe ronde, moustachu, koï couronnée ; ligne 2 : goujon, truite, saumon, brochet, esturgeon |
| `5-poissons-b.png` | 5 x 3 | ligne 1 : omble, lotte, corégone, brochet des neiges, poisson-cristal ; ligne 2 : perroquet, ballon, raie, requin-marteau, hippocampe d'or ; ligne 3 : lanterne, anguille, calmar, baudroie, serpent des abysses |
| `6-variantes.png` | 4 x 2 | halos : géant, fantôme, doré, arc-en-ciel ; icônes : pluie, orage, arc-en-ciel, lune |
| `7-objets.png` | 5 x 2 | canne, moulinet, seau, aquarium, trèfle porte-bonheur, ver, grillon, crevette lumineuse, coffre, carnet |
| `8-aquarium.png` | 3 x 1 | grand aquarium vide vu de face, flotteur au repos, flotteur qui plonge |
| `9-couverture.png` | image entière | miniature des portails, Marlo au centre |

---

## Planche 1 : `1-marlo.png` (Marlo en 8 poses)

Référence : **aucune** (texte seul).

```
Using the art direction defined above. Sprite sheet.
Layout: one wide landscape image (3:2), a grid of exactly 4 columns x 2 rows of equal panels (8 panels, no more, no less), one pose per panel. Same character, same size in every panel.

The character: Marlo, a small cute otter fisher (original character), built like a blocky toy figure. A chunky rounded-cube body of warm brown fur color (#8a5a35) with a cream belly (#f3dfb8), a big cube-shaped head with two big simple black eyes with a white shine dot, a small dark nose, white whiskers, rosy cheeks and a friendly smile, small round ears. A bright yellow raincoat (#ffcf2e) and a yellow rain hat, short block arms and legs, a thick flat tail. A simple wooden fishing rod with a red and white float. Chibi proportions: the head is about 40% of the total height. Seen from the side, turned to the right.

Panels, left to right, top row then bottom row:
1. sitting, holding the rod calmly, the line hanging down;
2. casting: the rod swung forward, the line flying;
3. striking: pulling hard with both arms, the rod bent in an arc, feet braced;
4. proudly holding up a medium blue fish with both arms, big smile;
5. surprised, eyes wide, a big exclamation mark shape above the head (no letter, just a red bold shape);
6. overjoyed, holding a big glowing golden fish above the head, sparkles;
7. tired, a sweat drop, carrying a wooden bucket full of fish;
8. waving hello with one paw, the rod on the shoulder.
```

---

## Planche 2 : `2-etang.png` (le fond de l'Étang)

Référence : `1-marlo.png`.

```
Using the art direction defined above, same style and colors as the attached image.
One single landscape game background (16:9) filling the whole image, side view, no character, no fish, no text.
Top half: a bright blue sky with two chunky white clouds, far green hills and blocky trees. Middle: the far bank of a small pond with reeds and cattails. Left: a short wooden pier coming from the left edge, its end at about one quarter of the width, at the water level (the character will sit there). Right: a small wooden fish stall with a striped red and white awning on the bank, near the right edge. Bottom half: calm green pond water seen from the side, the surface as a clean horizontal line at mid-height, lily pads with one pink flower floating on the surface, and below the surface the water gets a little darker toward the bottom, with a few blocky pebbles and water plants at the very bottom. Leave the middle of the water empty (the game draws the fish and the line there).
```

---

## Planche 3 : `3-fonds.png` (les 4 autres eaux)

Référence : `2-etang.png`.

```
Using the art direction defined above, same style, framing, water height and pier position as the attached image.
Sprite sheet with a perfectly flat pure white background (#FFFFFF) between the panels.
Layout: one image (16:9), a grid of exactly 2 columns x 2 rows of equal landscape panels (4 panels, no more, no less). Each panel is a complete game background filling its whole panel, same layout as the attached image: sky and far scenery on top, the same wooden pier on the left at the water level, a small stall on the right bank, the water surface as a horizontal line at mid-height, the middle of the water left empty.
Panels, left to right, top row then bottom row:
1. River: clear light blue running water with small white foam lines, round grey pebbles on the bottom, a small waterfall in the distance, green banks, warm afternoon light;
2. Mountain lake: turquoise icy water, pine trees and snowy blocky mountain peaks far away, a few small floating ice blocks, cold bright light;
3. Coral reef: bright blue sea, white sand beach on the right with one palm tree, colorful blocky corals and sea anemones on the sandy bottom, sunny sky;
4. Abyss: a dark navy night sea under a starry sky with a big moon, the pier made of dark wood with a lantern, the water very deep and dark with small glowing cyan and purple dots far below.
```

---

## Planche 4 : `4-poissons-a.png` (Étang et Rivière)

Référence : `1-marlo.png`.

```
Using the art direction defined above, same style as the attached image. Sprite sheet.
Layout: one wide landscape image (2:1), a grid of exactly 5 columns x 2 rows of equal panels (10 panels, no more, no less). One fish per panel, seen in profile facing right, filling most of its panel, all at the same scale on screen (small fish drawn as big as large ones). Original cute blocky fish with big friendly eyes.
Top row, left to right:
1. a small silver-grey roach with red fins;
2. a small yellow-green perch with dark vertical stripes and a spiky orange top fin;
3. a round chubby bronze carp with big scales;
4. a dark grey catfish with long funny whiskers (a moustache);
5. a legendary white and orange koi with a small golden crown on its head, sparkles.
Bottom row, left to right:
6. a tiny mischievous sandy gudgeon with a grin;
7. a brown-green trout with red and black spots;
8. a pink-silver salmon in a leaping pose;
9. a long green pike with a toothy grin;
10. a legendary large shiny silver sturgeon with bony plates along its back, moonlight sparkles.
```

---

## Planche 5 : `5-poissons-b.png` (Lac, Récif, Abysses)

Référence : `4-poissons-a.png`.

```
Using the art direction defined above, same style, scale and framing as the attached image. Sprite sheet.
Layout: one landscape image (5:3), a grid of exactly 5 columns x 3 rows of equal panels (15 panels, no more, no less). One fish or sea creature per panel, in profile facing right, filling most of its panel, all at the same scale on screen.
Top row (mountain lake), left to right: 1. a blue char with white-edged fins; 2. a pale blue-white burbot with frosty tips; 3. a pearly silver whitefish with a soft rainbow sheen; 4. a white and pale blue snow pike with snowflake spots; 5. a legendary fish made of clear faceted ice-blue crystal, glowing softly.
Middle row (coral reef), left to right: 6. a bright green and pink parrotfish with a beak-like mouth; 7. a round yellow pufferfish, puffed up, with small soft spikes; 8. a spotted blue ray seen from the side, gliding; 9. a grey hammerhead shark, friendly face; 10. a legendary golden seahorse, shiny, sparkles.
Bottom row (abyss), left to right: 11. a small dark lanternfish with glowing blue dots; 12. a long dark eel with yellow lightning-shaped stripes; 13. a big purple giant squid with curly tentacles; 14. a dark anglerfish with a glowing yellow lure, toothy but funny, not scary; 15. a legendary long deep-sea serpent, dark teal with glowing cyan stripes and a fin crest, coiled to fit its panel, epic but kid-friendly.
```

---

## Planche 6 : `6-variantes.png` (halos et icônes de temps)

Référence : `4-poissons-a.png`.

```
Using the art direction defined above, same style as the attached image. Sprite sheet.
Layout: one wide landscape image (2:1), a grid of exactly 4 columns x 2 rows of equal square panels (8 panels, no more, no less).
Top row: four empty glowing auras, round, to be placed behind a fish, with nothing in the middle: 1. giant: big white and blue sparkles in a wide ring with small arrows pointing outward; 2. ghost: a soft translucent pale cyan mist ring with small wisps; 3. golden: a bright golden glow ring with golden sparkles; 4. rainbow: a rainbow-colored glow ring with colorful sparkles.
Bottom row: four weather icons, chunky and bold: 5. a blue rain cloud with blocky drops; 6. a dark storm cloud with a yellow lightning bolt; 7. a rainbow arc with two small white clouds; 8. a pale yellow crescent moon with two small stars.
```

---

## Planche 7 : `7-objets.png` (les objets)

Référence : `1-marlo.png`.

```
Using the art direction defined above, same style as the attached image. Sprite sheet.
Layout: one wide landscape image (5:2), a grid of exactly 5 columns x 2 rows of equal square panels (10 panels, no more, no less). One object per panel, filling most of it, seen from the front and a little from the side, like a game icon.
Top row, left to right: 1. a wooden fishing rod with a red and white float; 2. a shiny metal fishing reel with a crank; 3. a wooden bucket full of fish; 4. a small glass fish tank with water and two little fish; 5. a green four-leaf clover charm on a string.
Bottom row, left to right: 6. a cute pink earthworm; 7. a green cricket; 8. a glowing pink-orange shrimp with sparkles; 9. a wooden treasure chest with golden trim, closed; 10. a small brown leather notebook with a fish drawing on the cover.
```

---

## Planche 8 : `8-aquarium.png` (l'aquarium et le flotteur)

Référence : `7-objets.png`.

```
Using the art direction defined above, same style as the attached image. Sprite sheet.
Layout: one wide landscape image (3:1), a grid of exactly 3 columns x 1 row of panels (3 panels, no more, no less); the first panel is twice as wide as the two others.
1. a big empty aquarium seen from the front, wide rectangle, wooden frame and stand, clear blue water, light sand on the bottom, a few water plants and pebbles on the sides, a small treasure chest decoration in a corner, the middle left empty (the game draws swimming fish there);
2. a red and white fishing float, upright, at rest;
3. the same float diving, half under a small splash with blocky water drops.
```

---

## Planche 9 : `9-couverture.png` (la miniature des portails)

Références : `1-marlo.png`, `5-poissons-b.png`.

```
Using the art direction defined above, same characters and style as the attached images. NOT a sprite sheet: one single finished illustration, wide landscape (16:9), full background, no white.
Marlo the otter fisher in the center, standing on a wooden pier at the left, the fishing rod bent in a big arc, pulling out of the water a huge shiny golden fish that leaps high with a big splash and sparkles. Behind on the right, a big aquarium full of colorful glowing fish (a rainbow one, a ghostly one). A dramatic but cheerful sky: a far lightning bolt, a few rain drops, a rainbow peeking out. Leave the top right quarter calm and simple (sky only) for a title added later. Bright, saturated, exciting, readable as a small thumbnail.
```
