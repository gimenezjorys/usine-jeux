# Tatou : les images à faire avec ChatGPT (entre Roblox et jeux web)

On colle un texte complet dans **ChatGPT** (chatgpt.com, gratuit), on télécharge l'image obtenue **sans la retoucher**. Claude la découpe, retire le fond blanc, accorde les couleurs et la range dans le jeu (`outils/images/`, mission G).

**Le style voulu : un milieu entre Roblox et les jeux web des portails** (CrazyGames, Poki), pas le réalisme du Jeu du Royaume. Des formes en blocs aux arêtes arrondies, comme des jouets en plastique (le côté Roblox), avec le rendu cartoon propre, net et enfantin des jeux web (le côté portails) : couleurs vives, ombre simple, gros contour sombre pour bien lire sur un téléphone. Chaque texte commence par le même bloc de style : c'est ce qui fait que les 8 images ont l'air faites par la même main.

## Comment faire (environ 1 minute par planche)

1. Ouvre **une seule conversation** ChatGPT pour les 8 planches, dans l'ordre : elle garde le même Tatou et le même style.
2. **Planche 1** : ne joins **aucune image** (l'ancienne planche de style est en dessin plat arrondi, elle tirerait ChatGPT vers le mauvais style). Colle seulement le texte.
3. Regarde le Tatou obtenu. S'il est trop réaliste ou trop détaillé, réponds dans la même conversation : « Simpler and cuter, chunkier blocky shapes like a Roblox toy, clean cartoon look of a CrazyGames browser game, brighter colors, bold outline. Same layout. » S'il est trop carré et raide, réponds : « A bit softer and rounder, more like a polished cartoon mobile game, keep it chunky. Same layout. » Recommence jusqu'à un Tatou qui te plaît : c'est lui qui donne le style à tout le reste.
4. **Planches 2 à 8** : joins l'image (ou les images) de la planche indiquée en « Référence » (télécharge-la d'abord), puis colle le texte. Ne joins jamais `planche-style.png` (ancien style).
5. Compte les cases : s'il en manque ou s'il y en a trop, réponds « Exactly the grid asked: same layout, same count of panels. »
6. Si un résultat est pâle, mal découpé ou que les cases se touchent, réponds : « Brighter and more saturated colors, exactly the same cartoon toy style as the reference, pure white background, wider white gaps between panels, nothing touching. » Une planche ratée se refait, jamais à la main.
7. Si ChatGPT refuse à cause du mot « Roblox », remplace « Roblox games » par « blocky toy games » : la suite du texte décrit déjà tout le style.
8. Télécharge chaque image (bouton de téléchargement, pas une capture d'écran) et renomme-la comme dans le titre de la planche : `1-tatou.png`, `2-terre.png`…
9. Envoie les 8 images dans le projet Claude : Claude les met sur GitHub dans `jeux/tatou/promo/images/recues/`, puis la mission G les met dans le jeu.

Limite d'images du jour atteinte : continue le lendemain, dans la même conversation. Ou prends Gemini (gemini.google.com) avec les mêmes textes et la même référence (image refusée si le petit logo de Gemini est visible).

## Le bloc de style (déjà inclus dans chaque texte plus bas)

> Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no fur, no painterly brushstrokes, no gritty, dark or realistic look. Bright, saturated, cheerful colors. Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Orthographic side view, no perspective, for a 2D side-view mobile digging game. Keep exactly the same style, proportions and colors in every image of this conversation. No text, no letters, no numbers, no logo, no frame, no watermark.

Pour les planches à découper, il est suivi de ce bloc (déjà inclus aussi), qui permet la découpe automatique :

> Sprite sheet on a perfectly flat pure white background (#FFFFFF) everywhere: no gradient, no floor, no shadow under the objects, no glow. The panels are separated by wide empty pure white gaps (at least one tenth of the image width). Every subject stays fully inside its own panel, nothing touches or crosses a gap.

---

## Planche 1 : `1-tatou.png` (Tatou en 8 poses)

Référence : **aucune** (texte seul).

```
Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no fur, no painterly brushstrokes, no gritty, dark or realistic look. Bright, saturated, cheerful colors. Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Orthographic side view, no perspective, for a 2D side-view mobile digging game. Keep exactly the same style, proportions and colors in every image of this conversation. No text, no letters, no numbers, no logo, no frame, no watermark.

Sprite sheet on a perfectly flat pure white background (#FFFFFF) everywhere: no gradient, no floor, no shadow under the objects, no glow. The panels are separated by wide empty pure white gaps (at least one tenth of the image width). Every subject stays fully inside its own panel, nothing touches or crosses a gap.

Layout: one single wide landscape image (3:2), a grid of exactly 4 columns x 2 rows of equal panels (8 panels, no more, no less), one pose per panel. Same character, same size, feet at the same height in every panel.

The character: Tatou, a small cute armadillo miner (original character), built like a blocky toy figure. A big cube-shaped head (#f2a65a) with a short square snout and a tiny dark nose, two big simple black eyes with a white shine dot, a friendly smile. A boxy rounded body covered by a shell made of 4 thick stacked orange plastic bands (#e8862a) with darker grooves between them (#b85f12). Four short block legs (#a8541a). Oversized chunky cream-white claws made of little blocks (#fff4e6). A yellow block-shaped miner helmet (#ffd23f) with a round glowing headlamp (#fff6b0). A short cone-shaped tail. Chibi proportions: the head is about 40% of the total height. Seen from the side, facing right, full body.

Panels, left to right, top row then bottom row:
1. standing idle, smiling;
2. digging to the right, both claws thrust forward, a few small cube-shaped dirt bits flying;
3. digging straight down, claws down, body tilted forward;
4. rolled into a tight ball, shell bands visible, eyes closed (jumping);
5. climbing up a vertical rope with both claws;
6. very happy, holding a huge glowing golden nugget above the head;
7. tired, a sweat drop on the head, claws hanging (the rock is too hard);
8. throwing a lit red dynamite stick, the fuse sparkling.
```

## Planche 2 : `2-terre.png` (les 5 couches, 3 cases chacune)

Référence : `1-tatou.png`.

```
Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no fur, no painterly brushstrokes, no gritty, dark or realistic look. Bright, saturated, cheerful colors. Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Orthographic side view, no perspective, for a 2D side-view mobile digging game. Keep exactly the same style, proportions and colors in every image of this conversation. No text, no letters, no numbers, no logo, no frame, no watermark.

Sprite sheet on a perfectly flat pure white background (#FFFFFF) everywhere: no gradient, no floor, no shadow under the objects, no glow. The panels are separated by wide empty pure white gaps (at least one tenth of the image width). Every subject stays fully inside its own panel, nothing touches or crosses a gap.

Layout: one single tall portrait image (2:3), a grid of exactly 3 columns x 5 rows of equal square panels (15 panels, no more, no less). Each panel is one ground block for a 2D digging game: a perfectly square cube seen straight from the front (only the front face visible, no top or side face), filling its whole panel, with a slight bevel on its four edges (lighter bevel on the top and left edges, darker bevel on the bottom and right edges). Simple chunky details only: two or three small square pebbles and one or two straight cracks. It must tile well next to copies of itself. The three blocks of a row are the same material with small differences (pebbles placed differently). Same style as the attached reference. No ore, no character.

Rows, top to bottom:
1. Meadow soil: brown earth (#946538, light bevel #c7955a, dark bevel #5c3c20);
2. Clay: orange terracotta (#c46c38, light bevel #eba26a, dark bevel #7c3d1d);
3. Rock: grey stone (#71767e, light bevel #a3a7ad, dark bevel #43474e);
4. Crystal: purple crystal rock with a few small shiny square glints (#7658bb, light bevel #b49ae6, dark bevel #3f2c75, glints #e3d6ff);
5. Magma: dark red hot rock with a few thin glowing yellow-orange lava lines (#c63d22, light bevel #ff9a4a, dark bevel #5e1610, lava #ffd25a).
```

## Planche 3 : `3-cases.png` (dalles et cases spéciales)

Référence : `2-terre.png`.

```
Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no fur, no painterly brushstrokes, no gritty, dark or realistic look. Bright, saturated, cheerful colors. Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Orthographic side view, no perspective, for a 2D side-view mobile digging game. Keep exactly the same style, proportions and colors in every image of this conversation. No text, no letters, no numbers, no logo, no frame, no watermark.

Sprite sheet on a perfectly flat pure white background (#FFFFFF) everywhere: no gradient, no floor, no shadow under the objects, no glow. The panels are separated by wide empty pure white gaps (at least one tenth of the image width). Every subject stays fully inside its own panel, nothing touches or crosses a gap.

Layout: one single wide landscape image (3:2), a grid of exactly 3 columns x 2 rows of equal square panels (6 panels, no more, no less). Each panel is one square block seen straight from the front, exactly like the blocks of the attached reference (same size, same bevel, same style), filling its whole panel.

Panels, left to right, top row then bottom row:
1. a sealed stone slab: smooth dark blue-grey stone (#4e535e) with simple glowing cyan abstract square marks (#9fe8ff), NOT letters, NOT the letter G, no readable symbol at all, heavy and solid;
2. the same slab cracked open: a big glowing zigzag crack in the middle, light coming out;
3. the final slab at the bottom of the world: black obsidian block with glowing golden runes and a small golden padlock;
4. the top surface block: meadow soil (#946538) with a thick layer of bright green grass on top (#7cc04a, darker #4f8a2c), the grass made of small square tufts;
5. an empty dug tunnel: a very dark warm brown back wall (#1a120c) with a few slightly darker square pebbles, flat, no bevel, no outline;
6. a locked block: dark stone wrapped in a chunky rusty chain, a small closed padlock in the center.
```

## Planche 4 : `4-minerais.png` (les 12 minerais)

Référence : `1-tatou.png`.

```
Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no fur, no painterly brushstrokes, no gritty, dark or realistic look. Bright, saturated, cheerful colors. Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Orthographic side view, no perspective, for a 2D side-view mobile digging game. Keep exactly the same style, proportions and colors in every image of this conversation. No text, no letters, no numbers, no logo, no frame, no watermark.

Sprite sheet on a perfectly flat pure white background (#FFFFFF) everywhere: no gradient, no floor, no shadow under the objects, no glow. The panels are separated by wide empty pure white gaps (at least one tenth of the image width). Every subject stays fully inside its own panel, nothing touches or crosses a gap.

Layout: one single wide landscape image (3:2), a grid of exactly 4 columns x 3 rows of equal panels (12 panels, no more, no less), one item per panel, centered, about the same size in every panel.

Game items, like chunky low-poly gems and nuggets, each with its own clear shape and color, readable at very small size. Left to right, top row first:
1. a round grey pebble (#9a9590);
2. a blocky copper nugget (#d9743a);
3. a drop of golden amber (#f3b23a) with a tiny bubble inside;
4. a clear quartz prism, slightly blue-white (#e8f4ff);
5. a blocky silver nugget (#d7dde3);
6. a cream spiral fossil shell (#efe3c8);
7. a purple amethyst crystal cluster of 3 prisms (#a874e8);
8. a smooth green jade stone (#4fc48a);
9. a sharp black obsidian shard with a violet reflection (#2a2236, #6b5a8a);
10. a faceted red ruby (#e8354a);
11. a geode split open, grey outside, purple crystals inside (#8a8f99, #c9a2ff);
12. a huge golden nugget (#ffcf4a) with two white shine spots, clearly the most precious.
```

## Planche 5 : `5-icones.png` (améliorations et icônes)

Référence : `4-minerais.png`.

```
Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no fur, no painterly brushstrokes, no gritty, dark or realistic look. Bright, saturated, cheerful colors. Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Orthographic side view, no perspective, for a 2D side-view mobile digging game. Keep exactly the same style, proportions and colors in every image of this conversation. No text, no letters, no numbers, no logo, no frame, no watermark.

Sprite sheet on a perfectly flat pure white background (#FFFFFF) everywhere: no gradient, no floor, no shadow under the objects, no glow. The panels are separated by wide empty pure white gaps (at least one tenth of the image width). Every subject stays fully inside its own panel, nothing touches or crosses a gap.

Layout: one single wide landscape image (3:2), a grid of exactly 4 columns x 2 rows of equal panels (8 panels, no more, no less), one game icon per panel, centered, filling most of its panel.

Icons, left to right, top row first:
1. three big chunky cream-white digging claws (#fff4e6) (strength upgrade);
2. a blocky brown backpack full of grey stones (bag upgrade);
3. a yellow block-shaped miner helmet (#ffd23f) with a bright headlamp (lamp upgrade);
4. two red dynamite sticks tied together, fuse lit;
5. a small boxy copper drilling robot with a drill nose and two little treads (robot upgrade);
6. a thick shiny gold coin (#ffcf4a) with an embossed paw print;
7. a small blocky wooden treasure chest with gold trim, slightly open, light coming out (daily chest);
8. a golden star sparkling above a grey rock block with a glowing ore vein (vein of the day).
```

## Planche 6 : `6-personnages.png` (le marchand et le robot)

Référence : `1-tatou.png`.

```
Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no fur, no painterly brushstrokes, no gritty, dark or realistic look. Bright, saturated, cheerful colors. Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Orthographic side view, no perspective, for a 2D side-view mobile digging game. Keep exactly the same style, proportions and colors in every image of this conversation. No text, no letters, no numbers, no logo, no frame, no watermark.

Sprite sheet on a perfectly flat pure white background (#FFFFFF) everywhere: no gradient, no floor, no shadow under the objects, no glow. The panels are separated by wide empty pure white gaps (at least one tenth of the image width). Every subject stays fully inside its own panel, nothing touches or crosses a gap.

Layout: one single wide landscape image (3:2), a grid of exactly 2 columns x 1 row of equal panels (2 panels), one character per panel, full body, seen from the side facing left, same scale and same blocky toy style as the armadillo of the attached reference.

1. The merchant: an old, kind, plump mole shopkeeper (original character) built like a blocky toy figure: cube head with a pink square nose, small round glasses, a green apron, holding a little brass scale, welcoming smile.
2. The digging robot: a small boxy copper robot with a spinning drill nose, two little treads, one big friendly round glass eye glowing yellow, a few rivets.
```

## Planche 7 : `7-surface.png` (le décor du haut)

Référence : `3-cases.png`. Ne joins pas l'ancienne `surface` (ChatGPT recopierait sa poulie et son trou). Résultat : `jeux/tatou/web/public/images/surface.webp` (880 x 467), bas de l'image = ligne d'herbe des cases.

```
Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no fur, no painterly brushstrokes, no gritty, dark or realistic look. Bright, saturated, cheerful colors. Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Orthographic side view, no perspective, for a 2D side-view mobile digging game. Keep exactly the same style, proportions and colors in every image of this conversation. No text, no letters, no numbers, no logo, no frame, no watermark.

Game background, wide landscape image (3:2), filling the whole image (no white background, no grid, no frame). It will be cropped to about 1.9:1 by cutting a little from the top and the bottom, so keep everything inside the middle 80% of the height. A sunny blocky meadow seen exactly from the side, like a flat 2D platform game backdrop: bright light blue sky with two chunky blocky clouds, distant rolling green hills made of big rounded blocks, and three or four cube-shaped trees far away. The ground is a perfectly flat, level strip of bright green grass seen from the side, along the bottom eighth of the image, with its top edge as one straight horizontal line across the whole width (no slope, no ground plane going into the distance, no path). On the right, with its center at about three quarters of the width, a small blocky wooden merchant stall with a striped red and cream awning, a counter and two crates of grey stones, standing on that grass line (nobody behind it). The middle and left of the ground stay completely open and empty: no well, no hole, no mine entrance, no pulley, no wooden frame, no rope, no ladder, no rails, no big rock, nothing standing on the grass there (the character walks along the whole grass line). The bottom left corner stays simple and low (a few small grass tufts at most): an on-screen joystick sits there. The top sixth of the image is plain sky only (the game interface covers it). No characters, no animals.
```

## Planche 8 : `8-couverture.png` (la miniature des portails)

Référence : `1-tatou.png`, `2-terre.png` et `4-minerais.png` (les trois, dans cet ordre).

```
Kid-friendly casual mobile game art, halfway between the blocky toy look of Roblox games and the polished cartoon style of popular browser games on CrazyGames or Poki. Chunky, simple shapes built from slightly rounded blocks and cubes (soft bevels, never sharp, never perfectly round blobs either), big and readable, cute and cheerful. Clean cartoon rendering: flat bright colors with simple soft shading (one light tone on the upper left, one darker tone on the lower right) and a small glossy highlight, like smooth plastic toys. No realistic textures, no fur, no painterly brushstrokes, no gritty, dark or realistic look. Bright, saturated, cheerful colors. Simple bright lighting from the upper left, no dramatic shadows. A bold clean dark brown outline (#1a0f08) around every object, like a sticker, so it reads clearly at small size on a phone screen. Orthographic side view, no perspective, for a 2D side-view mobile digging game. Keep exactly the same style, proportions and colors in every image of this conversation. No text, no letters, no numbers, no logo, no frame, no watermark.

Game cover art, wide landscape image (3:2), filling the whole image (no white background, no grid). Tatou exactly in the center, so the image can also be cropped to a square or a tall portrait without cutting him. A cross-section of the ground made of square blocks, in five clear horizontal bands from top to bottom: green grass meadow, orange clay, grey rock, purple crystal, red glowing magma. In the center, Tatou the blocky armadillo miner from the first attached image (an ARMADILLO with a segmented armor shell on his back and a pointed snout, NOT a mole, NOT a mouse; copy the first attached image exactly) (ground blocks like the second, gems like the third), big, joyful, claws raised, holding a huge glowing golden nugget with sparkles around it. A few colorful gems and nuggets visible in the bands. The upper right quarter stays simple and calm (the title will be added later). Exciting, bright, inviting, readable as a small thumbnail.
```
