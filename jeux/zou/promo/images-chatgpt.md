# Zou : les images à faire avec ChatGPT (style 3D réaliste)

**Où on en est (4 déc.)** : planches 1 à 9 reçues, dans `jeux/zou/promo/images/recues/` (découpe vérifiée : bon nombre de cases partout). **Reste la planche 10** (`10-fonds.png`), plus bas, avec le même style. Le texte des planches 1 à 9 est dans l'historique git de ce fichier : on ne les refait pas.

Style choisi par Jorys le 4 déc. : 3D stylisée réaliste (vraies matières, vraie lumière), plus l'ancien look « jouet en blocs ». La mission J8 découpe et range les images (`outils/images/`).

## Comment faire la planche 10

1. Ouvre la **même conversation ChatGPT** que les planches 1 à 9. Conversation neuve : colle d'abord le **message 0**, puis joins `8-decor.png`.
2. Joins `8-decor.png` (la référence), puis colle le texte de la planche 10.
3. Mauvais nombre de cases ou cases qui se touchent : « Exactly the grid asked, same number of panels, pure white background, wide white gaps, nothing touching. » Trop enfantin : « More realistic and mature: real material textures, cinematic lighting, like a still from a high-end 3D animated film. Same layout. »
4. Télécharge l'image, renomme-la `10-fonds.png`, envoie-la dans le projet Claude : elle va dans `jeux/zou/promo/images/recues/`.

## Message 0 : le style (seulement dans une conversation neuve)

```
For every image in this conversation, use this art direction:

Premium mobile game art with the polished stylized-3D look of top-grossing mobile games and modern animated feature films. Realistic materials and textures: dense soft fuzz, waxy leaves, glossy fruit skin with tiny water droplets, grainy moist soil, worn wood, brushed metal, woven straw. Physically based lighting: warm soft key light from the upper left, gentle bounce light, subtle ambient occlusion and contact shading on the subject itself. Rich, natural, saturated colors. Crisp fine detail, high-end 3D render quality.
Proportions slightly stylized but grounded and believable. NOT cute, NOT chibi, NOT babyish, NOT a plastic toy, no thick black outlines, no flat cartoon shading, no blocky cube shapes.
Strong clear silhouettes and a subtle rim light, so every subject reads well at small size on a phone screen.
Gentle three-quarter top-down view (seen from the front and a little from above), near-orthographic, no strong perspective, for a 2D mobile gardening game.
Keep exactly the same style, scale and lighting in every image. No text, no letters, no numbers, no logo, no frame, no watermark.

For sprite sheets: perfectly flat pure white background (#FFFFFF) everywhere, no gradient, no floor, no cast shadow, no glow. Panels separated by wide empty pure white gaps (at least one tenth of the image width). Every subject stays fully inside its own panel; nothing touches or crosses a gap.

Reply only "OK" for now; I will ask for the images one by one.
```

## Les grilles (pour la découpe, mission J8)

| Planche | Grille (colonnes x lignes) | Contenu |
|---|---|---|
| `1-zou.png` | 4 x 2 | Zou : vol, arrosoir, tomate, pollen (fleur coupée au bord), surprise, carotte d'or, fatiguée, salut |
| `2-sols.png` | 3 x 5 | colonnes : sec, arrosé, bordure ; lignes : potager, verger, serre, lune, volcan |
| `3-plantes-a.png` | 6 x 3 | colonnes : carotte, tomate, fraise, pommier, myrtille, piment ; lignes : pousse, moitié, mûr |
| `4-plantes-b.png` | 5 x 3 | colonnes : citrouille, champi lune, fleur étoile, braise, cactus dragon ; lignes : pousse, moitié, mûr |
| `5-hybrides.png` | 4 x 2 | tomarotte, fraise bleue, pomme piment, citrouille bonbon, baie lune, champi étoile, pomme braise, fleur dragon |
| `6-meteo.png` | 4 x 2 | halos : mouillé, électrique, doré, arc-en-ciel ; icônes : pluie, orage, arc-en-ciel, soleil |
| `7-objets.png` | 5 x 2 | arrosoir, panier, ruche, engrais, hérisson, graines, pièce, coffre, album, défis |
| `8-decor.png` | image entière | fond du potager et étal (à droite) |
| `9-couverture.png` | image entière | miniature des portails, Zou au centre |
| `10-fonds.png` | 2 x 2 | **à faire** : verger, serre, lune, volcan |

## Planche 10 : `10-fonds.png` (les fonds des 4 autres jardins)

Référence : `8-decor.png`.

```
Using the art direction defined above, same style, horizon height and lighting as the attached image.

Sprite sheet with a perfectly flat pure white background (#FFFFFF) between the panels, separated by wide empty white gaps (at least one tenth of the image width).
Layout: one image (3:2), a grid of exactly 2 columns x 2 rows of equal landscape panels (4 panels, no more, no less). Each panel is a complete game background filling its whole panel: sky and distant scenery in the top half, a flat empty ground seen from a little above in the lower half (the game will draw the garden plots there), nothing on that ground, no characters, no plants.
Panels, left to right, top row then bottom row:
1. Orchard: green hills with fruit trees far away, a low wooden fence, warm golden afternoon light;
2. Greenhouse: inside a large bright glass greenhouse, white metal frames and glass panes as the sky, hanging pots in the distance, light grey stone-tiled floor;
3. Moon garden: a deep blue night sky with a huge glowing moon and stars, pale lilac rocky hills, soft blue-grey ground;
4. Volcano garden: a dark red evening sky, a volcano in the distance with an orange glow at its top, black basalt rocks, dark ash ground with thin glowing cracks.
```
