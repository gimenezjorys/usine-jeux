# Tatou creuse : la planche de style

Direction : **entre Roblox et les jeux web des portails** (décision de Jorys, 3 déc. 2026) : une 2D vue de côté faite de blocs aux arêtes arrondies, comme des jouets en plastique, avec le rendu cartoon propre et enfantin des jeux CrazyGames ou Poki : couleurs vives, ombre simple, gros contour sombre, une mine chaude sur un fond brun-noir. Pas de réalisme comme dans le Jeu du Royaume. Les images viennent de ChatGPT (`images-chatgpt.md`, mission G) ; les dessins en SVG ci-dessous ne servent plus que de repli quand une image manque, et la planche de croquis (ancien style arrondi) ne se joint plus à ChatGPT. La palette reste la même.

![Les croquis](images/planche-style.png)

## Décision : tout en SVG écrit en code

On n'utilise aucune image de l'atelier (ElevenLabs, Canva) dans le jeu. Il n'y a donc rien à créditer, à part la police et la musique. Avec quatre images gratuites par mois, l'atelier ne suffirait pas. Il reste réservé aux couvertures. Les textures se fabriquent au démarrage, à partir des SVG ci-dessous (`textures.addBase64` ou `load.svg` dans Phaser).

## Règles de dessin

- **Contour** : 3 px `#1a0f08` partout (cases, Tatou, boutons, minerais), avec des joints et des bouts ronds.
- **Coins** : un rayon de 12 sur une case de 80. Aucun angle droit visible.
- **Lumière** venue du haut à gauche : un reflet clair en haut à gauche et une ombre sombre en bas à droite, sur chaque case et chaque bouton.
- **3 tons par couche** : *clair* pour le reflet et les éclats, *moyen* pour le fond de la case, *sombre* pour l'ombre, les cailloux, les fissures et le tunnel creusé (sombre, à 60 % d'opacité, sur le fond).
- **Variations par la graine** : la place et la taille des 2 ou 3 cailloux, et un retournement horizontal de la case. Jamais deux cases voisines identiques.
- **Les minerais se voient dans la roche** avant d'être cassés, à 70 % de leur taille.
- **Texte** : 24 px au moins, dans la police ronde, clair sur bois, sans contour noir.

## Palette

Fond du puits : `#1a120c` (brun-noir). Contour : `#1a0f08`.

| Couche | Clair | Moyen | Sombre | Accent |
|---|---|---|---|---|
| 1 Prairie | `#c7955a` | `#946538` | `#5c3c20` | herbe `#7cc04a` / `#4f8a2c` |
| 2 Argile | `#eba26a` | `#c46c38` | `#7c3d1d` | |
| 3 Roche | `#a3a7ad` | `#71767e` | `#43474e` | |
| 4 Cristal | `#b49ae6` | `#7658bb` | `#3f2c75` | lueur `#e3d6ff` |
| 5 Magma | `#ff9a4a` | `#c63d22` | `#5e1610` | lave `#ffd25a` |
| Dalle | `#7b818c` | `#4e535e` | `#272a31` | runes `#9fe8ff` |

**Minerais** (une forme et une couleur chacun) : galet `#9a9590` (rond), cuivre `#d9743a` (pépite), ambre `#f3b23a` (goutte), quartz `#e8f4ff` (prisme), argent `#d7dde3` (pépite), fossile `#efe3c8` (spirale), améthyste `#a874e8` (prisme), jade `#4fc48a` (galet poli), obsidienne `#2a2236` avec reflet `#6b5a8a` (éclat), rubis `#e8354a` (taille brillant), géode `#8a8f99` ouverte sur `#c9a2ff`, pépite géante `#ffcf4a` (grosse pépite, deux reflets blancs).

**Tatou** : carapace `#e8862a`, bandes `#b85f12`, tête `#f2a65a`, pattes `#a8541a`, œil `#2b1d0e`, casque `#ffd23f`, lampe `#fff6b0`, griffes `#fff4e6`. Ce sont celles d'aujourd'hui : Tatou reste reconnaissable.

**Interface bois et cuivre** : bois `#8b5a2b`, veines `#74481f`, épaisseur `#5e3b1a`, filet de cuivre `#c8783a`, rivets `#e0a060`, texte `#fff4e0`, or et « +n » `#ffcf4a` avec une ombre `#8a5a10`. Plus de panneau noir transparent : des planches en bois, pleines, collées aux bords. Boutons « bloc » en plastique (coins de 18 au plus, épaisseur, reflet, contour de 4 px), une couleur par rôle : vert agir, or argent, bleu remonter, orange dynamite, violet boutique, rouge fermer, bois pour les petits boutons et les compteurs (`bois.ts`).

## Police

**Fredoka** (graisses 500 et 600), sous licence SIL Open Font License 1.1, de Google Fonts. Le fichier `.woff2` est servi avec le jeu, jamais chargé depuis Google au lancement. Il est noté dans `CREDITS.md` par l'habillage. Si elle manque : `"Baloo 2"` (OFL aussi), puis `sans-serif`.

## Croquis 1 : une case (80 x 80)

Ici, la Roche avec un quartz. Pour une autre couche, on remplace les trois tons. La fissure (le groupe `fissure`) apparaît à partir de la moitié des dégâts.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80">
  <rect x="2.5" y="2.5" width="75" height="75" rx="12" fill="#71767e" stroke="#1a0f08" stroke-width="3"/>
  <path d="M10 70 H64 Q70 70 70 64 V12" fill="none" stroke="#43474e" stroke-width="6" stroke-linecap="round"/>
  <path d="M10 60 V16 Q10 10 16 10 H58" fill="none" stroke="#a3a7ad" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="22" cy="56" rx="6" ry="4" fill="#43474e"/>
  <ellipse cx="20.5" cy="54.5" rx="2.4" ry="1.4" fill="#a3a7ad"/>
  <ellipse cx="58" cy="22" rx="4" ry="3" fill="#43474e"/>
  <ellipse cx="60" cy="58" rx="3" ry="2.2" fill="#43474e"/>
  <g>
    <path d="M40 24 L50 33 L46 50 L34 50 L29 35 Z" fill="#e8f4ff" stroke="#1a0f08" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 24 L40 50 M29 35 L50 33" stroke="#b9d6f0" stroke-width="2"/>
    <circle cx="36" cy="32" r="2" fill="#ffffff"/>
  </g>
  <g id="fissure">
    <path d="M6 30 L18 34 L22 46 L32 50 M22 46 L18 58" fill="none" stroke="#43474e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>
```

## Croquis 2 : Tatou en 3 poses (120 x 100)

Tatou fait 1,5 case de large, environ 120 px à l'écran (aujourd'hui, 30). Il regarde à droite ; on le retourne pour la gauche.

**Marcher** : les pattes alternent entre deux images, à 8 par seconde.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="120" height="100">
  <g stroke="#1a0f08" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M20 62 Q8 64 3 74 Q14 72 22 68 Z" fill="#b85f12"/>
    <ellipse cx="32" cy="80" rx="7" ry="10" fill="#a8541a" transform="rotate(18 32 74)"/>
    <ellipse cx="74" cy="80" rx="7" ry="10" fill="#a8541a" transform="rotate(-18 74 74)"/>
    <path d="M16 68 Q16 26 56 24 Q92 24 94 64 Q94 72 86 72 H24 Q16 72 16 68 Z" fill="#e8862a"/>
    <path d="M38 28 Q34 50 36 71 M56 25 V71 M74 28 Q78 50 76 71" fill="none" stroke="#b85f12" stroke-width="4"/>
    <path d="M26 46 Q30 36 40 32" fill="none" stroke="#ffb067" stroke-width="3"/>
    <ellipse cx="44" cy="82" rx="7" ry="10" fill="#a8541a" transform="rotate(-14 44 76)"/>
    <ellipse cx="84" cy="82" rx="7" ry="10" fill="#a8541a" transform="rotate(14 84 76)"/>
    <ellipse cx="88" cy="40" rx="5" ry="9" fill="#f2a65a"/>
    <path d="M84 50 Q98 38 114 56 Q117 63 110 65 Q96 69 86 64 Z" fill="#f2a65a"/>
    <path d="M83 50 Q88 32 104 36 L108 44 Q96 40 84 52 Z" fill="#ffd23f"/>
    <circle cx="106" cy="40" r="5" fill="#fff6b0"/>
  </g>
  <circle cx="98" cy="53" r="3.6" fill="#2b1d0e"/>
  <circle cx="99.2" cy="51.8" r="1.2" fill="#ffffff"/>
  <circle cx="113" cy="60" r="2.6" fill="#2b1d0e"/>
</svg>
```

**Creuser** : le corps penche vers l'avant de 15°, les griffes sortent, et la pose alterne avec Marcher à chaque coup. Les particules de terre partent des griffes.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="120" height="100">
  <g transform="rotate(15 56 60)" stroke="#1a0f08" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M20 62 Q8 58 2 48 Q14 54 22 58 Z" fill="#b85f12"/>
    <ellipse cx="34" cy="80" rx="7" ry="10" fill="#a8541a"/>
    <path d="M16 68 Q16 26 56 24 Q92 24 94 64 Q94 72 86 72 H24 Q16 72 16 68 Z" fill="#e8862a"/>
    <path d="M38 28 Q34 50 36 71 M56 25 V71 M74 28 Q78 50 76 71" fill="none" stroke="#b85f12" stroke-width="4"/>
    <path d="M26 46 Q30 36 40 32" fill="none" stroke="#ffb067" stroke-width="3"/>
    <ellipse cx="46" cy="82" rx="7" ry="10" fill="#a8541a"/>
    <ellipse cx="92" cy="74" rx="7" ry="11" fill="#a8541a" transform="rotate(-60 92 74)"/>
    <path d="M100 70 L110 66 L104 74 L112 74 L103 79 L109 83 L99 80 Z" fill="#fff4e6"/>
    <ellipse cx="88" cy="40" rx="5" ry="9" fill="#f2a65a"/>
    <path d="M84 50 Q98 38 114 56 Q117 63 110 65 Q96 69 86 64 Z" fill="#f2a65a"/>
    <path d="M83 50 Q88 32 104 36 L108 44 Q96 40 84 52 Z" fill="#ffd23f"/>
    <circle cx="106" cy="40" r="5" fill="#fff6b0"/>
    <circle cx="98" cy="53" r="2.2" fill="#2b1d0e" stroke="none"/>
    <path d="M94 50 Q98 47 102 50" fill="none" stroke="#2b1d0e" stroke-width="2.5"/>
    <circle cx="113" cy="60" r="2.6" fill="#2b1d0e" stroke="none"/>
  </g>
  <g fill="#946538" stroke="#1a0f08" stroke-width="2">
    <circle cx="104" cy="96" r="3"/>
    <circle cx="114" cy="88" r="2.5"/>
    <circle cx="96" cy="92" r="2"/>
  </g>
</svg>
```

**Rouler** : pendant la remontée et la redescente, Tatou devient une boule qui tourne. Le dessin tourne en entier, à un tour toutes les 0,6 s.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" width="120" height="100">
  <g fill="none" stroke="#c8783a" stroke-width="3" stroke-linecap="round" opacity="0.7">
    <path d="M6 40 H22 M2 54 H18 M8 68 H24"/>
  </g>
  <g stroke="#1a0f08" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="64" cy="54" r="38" fill="#e8862a"/>
    <path d="M40 24 Q52 54 40 84 M64 16 Q76 54 64 92 M88 24 Q98 54 88 84" fill="none" stroke="#b85f12" stroke-width="4"/>
    <path d="M38 40 Q44 26 58 22" fill="none" stroke="#ffb067" stroke-width="4"/>
    <path d="M86 84 Q96 90 100 82 Q94 82 90 78 Z" fill="#b85f12"/>
    <path d="M90 22 Q100 12 108 22 L102 30 Q96 26 92 30 Z" fill="#ffd23f"/>
    <circle cx="105" cy="18" r="4" fill="#fff6b0"/>
  </g>
</svg>
```

## Croquis 3 : un bouton (220 x 76)

Le bouton est une planche de bois avec un filet de cuivre, posée sur son épaisseur. Quand on l'appuie, elle descend de 6 px et l'épaisseur disparaît. Il est assez grand pour le doigt : 56 px de haut au moins à l'écran.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 76" width="220" height="76">
  <rect x="3" y="11" width="214" height="62" rx="18" fill="#5e3b1a" stroke="#1a0f08" stroke-width="3"/>
  <rect x="3" y="3" width="214" height="62" rx="18" fill="#8b5a2b" stroke="#1a0f08" stroke-width="3"/>
  <path d="M24 22 Q70 18 120 24 T196 22 M28 48 Q80 44 130 50 T192 46" fill="none" stroke="#74481f" stroke-width="2" stroke-linecap="round"/>
  <rect x="10" y="10" width="200" height="48" rx="12" fill="none" stroke="#c8783a" stroke-width="3"/>
  <g fill="#e0a060" stroke="#1a0f08" stroke-width="1.5">
    <circle cx="18" cy="18" r="3"/><circle cx="202" cy="18" r="3"/>
    <circle cx="18" cy="50" r="3"/><circle cx="202" cy="50" r="3"/>
  </g>
  <circle cx="52" cy="34" r="14" fill="#ffcf4a" stroke="#1a0f08" stroke-width="3"/>
  <circle cx="52" cy="34" r="8" fill="none" stroke="#c98f1a" stroke-width="2.5"/>
  <text x="132" y="44" text-anchor="middle" font-family="Fredoka, 'Baloo 2', sans-serif" font-weight="600" font-size="28" fill="#3a2410">Vendre</text>
  <text x="132" y="42" text-anchor="middle" font-family="Fredoka, 'Baloo 2', sans-serif" font-weight="600" font-size="28" fill="#fff4e0">Vendre</text>
</svg>
```

## Effets (pour l'habillage)

- **Terre** : 6 à 10 ronds aux tons *moyen* et *sombre* de la couche, avec un contour de 2 px, qui retombent en 0,4 s.
- **Minerai vers le sac** : il saute en arc vers l'icône du sac en 0,5 s, puis « +n » `#ffcf4a`, en Fredoka 32 px, monte et s'efface.
- **Dynamite** : un éclair blanc de 80 ms sur tout l'écran, puis une secousse de 6 px pendant 0,25 s.
- **Dalle** : ses runes `#9fe8ff` pulsent. Une fois cassée, la couche suivante s'éclaire depuis le bas avec un dégradé de son ton *clair*, en 1 s.
