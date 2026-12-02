# Tatou : les images à faire avec ChatGPT

La technique du Jeu du Royaume : on colle un texte complet dans **ChatGPT** (chatgpt.com, gratuit), on joint une image de référence, on télécharge l'image obtenue **sans la retoucher**. Claude la découpe, retire le fond blanc, accorde les couleurs et la range dans le jeu (`outils/images/`, mission G). Toutes les images ont l'air faites par la même main parce que chaque texte commence par le même bloc de style et joint la même référence.

Direction : la planche de style (`style.md`) : 2D vue de côté, gros contours bruns, formes rondes, mine chaude sur fond brun-noir.

## Comment faire (environ 1 minute par planche)

1. Ouvre **une seule conversation** ChatGPT pour les 8 planches, dans l'ordre (elle garde le même Tatou et le même style).
2. **Planche 1** : joins la planche de style. Sur GitHub, ouvre `jeux/tatou/promo/images/planche-style.png`, clique sur l'icône « Download raw file », puis glisse le fichier dans ChatGPT. Colle le texte.
3. **Planches 2 à 8** : joins le résultat de la planche 1 (le Tatou validé), et colle le texte de la planche.
4. Si le résultat est pâle, plat ou mal découpé, réponds dans la même conversation : « More saturated, more contrast, thicker dark brown outlines, exactly the same style as the reference, wide pure white gaps between panels. » Une planche ratée se refait, jamais à la main.
5. Télécharge chaque image (bouton de téléchargement, pas une capture d'écran) et renomme-la `1-tatou.png`, `2-terre.png`… comme dans le titre de chaque planche.
6. Envoie les 8 images dans le projet Claude : Claude les met sur GitHub dans `jeux/tatou/promo/images/recues/`, puis tu lances la mission G.

Si ChatGPT dit que la limite d'images du jour est atteinte : continue le lendemain, ou prends Gemini (gemini.google.com) avec les mêmes textes (image refusée si le petit logo de Gemini est visible).

## Le bloc de style (déjà inclus dans chaque texte plus bas)

> Cozy, polished 2D mobile game art for a casual digging game, storybook look. Chunky rounded shapes, bold dark brown outlines of even thickness, soft painted shading: a light highlight on the upper left of every shape and a darker shade on the lower right. Warm, saturated, luminous colors, the darkest tone is a warm dark brown, never pure black. Light from the upper left. Flat side view, like a cross-section of the ground in a picture book. Exactly the same style, outline thickness, palette and lighting as the attached reference image. No text, no letters, no numbers, no frame, no watermark.

---

## Planche 1 : `1-tatou.png` (Tatou en 8 poses)

Référence : `planche-style.png`.

```
Cozy, polished 2D mobile game art for a casual digging game, storybook look. Chunky rounded shapes, bold dark brown outlines of even thickness, soft painted shading: a light highlight on the upper left of every shape and a darker shade on the lower right. Warm, saturated, luminous colors, the darkest tone is a warm dark brown, never pure black. Light from the upper left. Flat side view, like a cross-section of the ground in a picture book. Exactly the same style, outline thickness, palette and lighting as the attached reference image. No text, no letters, no numbers, no frame, no watermark.

Sprite sheet: one single square image, a grid of 4 columns x 2 rows of equal panels separated by wide empty pure white gaps, one pose per panel, same character, same size and same position in every panel, nothing crossing between panels, perfectly flat pure white background.

The character: Tatou, a small, round, cute armadillo miner (original character). Orange shell (#e8862a) with darker orange bands (#b85f12), light orange head (#f2a65a), big friendly dark eyes, small pointy snout, short legs, big cream-white digging claws, a yellow miner helmet (#ffd23f) with a glowing headlamp. Seen from the side, facing right, full body, no ground, no shadow.

Panels, left to right, top row then bottom row:
1. standing idle, smiling;
2. digging to the right, both claws thrust forward, small dirt bits flying;
3. digging straight down, claws down, body tilted;
4. rolled into a tight ball, shell bands visible, eyes closed (jumping);
5. climbing up a rope with both claws;
6. very happy, holding a huge glowing golden nugget above his head;
7. tired and sweating, claws hanging (the rock is too hard);
8. throwing a lit red dynamite stick, fuse sparkling.
```

## Planche 2 : `2-terre.png` (les 5 couches, 3 cases chacune)

Référence : `1-tatou.png`.

```
Cozy, polished 2D mobile game art for a casual digging game, storybook look. Chunky rounded shapes, bold dark brown outlines of even thickness, soft painted shading: a light highlight on the upper left of every shape and a darker shade on the lower right. Warm, saturated, luminous colors, the darkest tone is a warm dark brown, never pure black. Light from the upper left. Flat side view, like a cross-section of the ground in a picture book. Exactly the same style, outline thickness, palette and lighting as the attached reference image. No text, no letters, no numbers, no frame, no watermark.

Sprite sheet: one single image, a grid of 3 columns x 5 rows of equal square panels separated by wide empty pure white gaps. Each panel is one square ground block for a 2D digging game, filling its whole panel, with rounded corners, a dark brown outline, a light highlight on the upper left edge and a dark shade on the lower right edge, two or three small pebbles and a few cracks. The three blocks of a row are the same material with small differences (pebbles placed differently). No ore, no character.

Rows, top to bottom:
1. Meadow soil: soft brown earth (#946538, highlight #c7955a, shade #5c3c20);
2. Clay: orange terracotta clay (#c46c38, highlight #eba26a, shade #7c3d1d);
3. Rock: grey stone (#71767e, highlight #a3a7ad, shade #43474e);
4. Crystal: purple crystalline rock with tiny glints (#7658bb, highlight #b49ae6, shade #3f2c75, glints #e3d6ff);
5. Magma: dark red hot rock with thin glowing yellow-orange veins (#c63d22, highlight #ff9a4a, shade #5e1610, veins #ffd25a).
```

## Planche 3 : `3-cases.png` (dalles et cases spéciales)

Référence : `2-terre.png`.

```
Cozy, polished 2D mobile game art for a casual digging game, storybook look. Chunky rounded shapes, bold dark brown outlines of even thickness, soft painted shading: a light highlight on the upper left of every shape and a darker shade on the lower right. Warm, saturated, luminous colors, the darkest tone is a warm dark brown, never pure black. Light from the upper left. Flat side view, like a cross-section of the ground in a picture book. Exactly the same style, outline thickness, palette and lighting as the attached reference image. No text, no letters, no numbers, no frame, no watermark.

Sprite sheet: one single image, a grid of 3 columns x 2 rows of equal square panels separated by wide empty pure white gaps. Each panel is one square block for a 2D digging game, same size and same rounded corners as the blocks of the reference image, filling its whole panel.

Panels, left to right, top row then bottom row:
1. a sealed stone slab: smooth dark blue-grey stone (#4e535e) carved with glowing cyan runes (#9fe8ff), heavy and solid;
2. the same slab cracked open: a big glowing crack in the middle, light leaking out;
3. the final slab at the bottom of the world: black obsidian with glowing golden runes and a small golden padlock shape;
4. the top surface block: meadow soil with a thick strip of bright green grass and little tufts on top (#7cc04a, shade #4f8a2c);
5. an empty dug tunnel: very dark warm brown back wall (#1a120c) with subtle darker pebbles, no outline on the outer edge;
6. a locked block: dark stone wrapped with a rusty chain, a small closed padlock in the center.
```

## Planche 4 : `4-minerais.png` (les 12 minerais)

Référence : `1-tatou.png`.

```
Cozy, polished 2D mobile game art for a casual digging game, storybook look. Chunky rounded shapes, bold dark brown outlines of even thickness, soft painted shading: a light highlight on the upper left of every shape and a darker shade on the lower right. Warm, saturated, luminous colors, the darkest tone is a warm dark brown, never pure black. Light from the upper left. Flat side view, like a cross-section of the ground in a picture book. Exactly the same style, outline thickness, palette and lighting as the attached reference image. No text, no letters, no numbers, no frame, no watermark.

Sprite sheet: one single image, a grid of 4 columns x 3 rows of equal panels separated by wide empty pure white gaps, one object per panel, centered, about the same size in every panel, perfectly flat pure white background, no ground, no shadow, no glow around the object.

Game items, each with its own clear shape and color, readable at very small size. Left to right, top row first:
1. a round grey pebble (#9a9590);
2. a copper nugget (#d9743a);
3. a drop of golden amber (#f3b23a) with a tiny bubble inside;
4. a clear quartz prism (#e8f4ff);
5. a silver nugget (#d7dde3);
6. a cream spiral fossil shell (#efe3c8);
7. a purple amethyst crystal cluster (#a874e8);
8. a smooth green jade stone (#4fc48a);
9. a sharp black obsidian shard with a violet reflection (#2a2236, #6b5a8a);
10. a brilliant-cut red ruby (#e8354a);
11. a geode split open, grey outside, purple crystals inside (#8a8f99, #c9a2ff);
12. a huge golden nugget (#ffcf4a) with two white shine spots, the most precious.
```

## Planche 5 : `5-icones.png` (améliorations et icônes)

Référence : `4-minerais.png`.

```
Cozy, polished 2D mobile game art for a casual digging game, storybook look. Chunky rounded shapes, bold dark brown outlines of even thickness, soft painted shading: a light highlight on the upper left of every shape and a darker shade on the lower right. Warm, saturated, luminous colors, the darkest tone is a warm dark brown, never pure black. Light from the upper left. Flat side view, like a cross-section of the ground in a picture book. Exactly the same style, outline thickness, palette and lighting as the attached reference image. No text, no letters, no numbers, no frame, no watermark.

Sprite sheet: one single image, a grid of 4 columns x 2 rows of equal panels separated by wide empty pure white gaps, one game icon per panel, centered, filling most of its panel, perfectly flat pure white background, no ground, no shadow, no glow.

Icons, left to right, top row first:
1. three big cream-white digging claws (strength upgrade);
2. a brown leather backpack full of stones (bag upgrade);
3. a yellow miner helmet with a bright headlamp (lamp upgrade);
4. two red dynamite sticks tied together, fuse lit;
5. a small round copper drilling robot with a drill nose and two little treads (robot upgrade);
6. a thick shiny gold coin with an embossed paw print;
7. a small wooden treasure chest with gold trim, slightly open, light inside (daily chest);
8. a golden star sparkling above a glowing ore vein in a rock (vein of the day).
```

## Planche 6 : `6-personnages.png` (le marchand et le robot)

Référence : `1-tatou.png`.

```
Cozy, polished 2D mobile game art for a casual digging game, storybook look. Chunky rounded shapes, bold dark brown outlines of even thickness, soft painted shading: a light highlight on the upper left of every shape and a darker shade on the lower right. Warm, saturated, luminous colors, the darkest tone is a warm dark brown, never pure black. Light from the upper left. Flat side view, like a cross-section of the ground in a picture book. Exactly the same style, outline thickness, palette and lighting as the attached reference image. No text, no letters, no numbers, no frame, no watermark.

Sprite sheet: one single image, a grid of 2 columns x 1 row of equal panels separated by a wide empty pure white gap, one character per panel, full body, side view facing left, same scale as the armadillo of the reference image, perfectly flat pure white background, no ground, no shadow.

1. The merchant: an old, kind, plump mole shopkeeper (original character), small round glasses, green apron, holding a little brass scale, welcoming smile.
2. The digging robot: a small round copper robot with a spinning drill nose, two little treads, one big friendly round glass eye glowing yellow, a few rivets.
```

## Planche 7 : `7-surface.png` (le décor du haut)

Référence : `3-cases.png`.

```
Cozy, polished 2D mobile game art for a casual digging game, storybook look. Chunky rounded shapes, bold dark brown outlines of even thickness, soft painted shading: a light highlight on the upper left of every shape and a darker shade on the lower right. Warm, saturated, luminous colors, the darkest tone is a warm dark brown, never pure black. Light from the upper left. Flat side view, like a cross-section of the ground in a picture book. Exactly the same style, outline thickness, palette and lighting as the attached reference image. No text, no letters, no numbers, no frame, no watermark.

Game background, wide landscape format 16:9, filling the whole image (no white background). A sunny meadow seen from the side: light blue sky with two round soft clouds and distant green hills, a strip of bright green grass along the bottom quarter of the image. On the right, a small wooden merchant stall with a striped red and cream awning, a counter and a few crates of stones (nobody behind it). In the middle, on the grass, a wooden pulley frame with a rope going down into the ground. The left half of the sky stays calm and simple (room for the game interface). No characters.
```

## Planche 8 : `8-couverture.png` (la miniature des portails)

Référence : `1-tatou.png`.

```
Cozy, polished 2D mobile game art for a casual digging game, storybook look. Chunky rounded shapes, bold dark brown outlines of even thickness, soft painted shading: a light highlight on the upper left of every shape and a darker shade on the lower right. Warm, saturated, luminous colors, the darkest tone is a warm dark brown, never pure black. Light from the upper left. Flat side view, like a cross-section of the ground in a picture book. Exactly the same style, outline thickness, palette and lighting as the attached reference image. No text, no letters, no numbers, no frame, no watermark.

Game cover art, wide landscape format 16:9, filling the whole image. A cross-section of the ground in five clear horizontal bands from top to bottom: green meadow, orange clay, grey rock, purple crystal, red glowing magma. In the center, Tatou the armadillo miner from the reference image, big, joyful, claws raised, holding a huge glowing golden nugget with sparkles around it. A few colorful ores visible in the bands. The upper right quarter stays simple and calm (the title will be added later). Exciting, bright, inviting, readable as a small thumbnail.
```
