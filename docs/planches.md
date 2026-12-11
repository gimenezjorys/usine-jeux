# Registre des planches d'images

Une ligne par planche, la plus récente en haut de chaque jeu. **Toute session qui reçoit, découpe, remplace ou met dans le jeu une image l'écrit ici, dans la même pull request** (règle de `CLAUDE.md`). Ainsi on voit d'un coup d'œil ce qui est dans le jeu sans fouiller GitHub.

États : `attendue` (texte prêt, pas reçue), `reçue` (dans `promo/images/recues/`), `dans le jeu` (découpée dans `web/public/images/`), `à refaire` (reçue mais refusée, dire pourquoi).

## Brosso (`jeux/brosso/`)

Qui fait quoi : tableau en tête de `jeux/brosso/promo/images-chatgpt.md`.

| Planche | État | Reçue | Dans le jeu | Note |
|---|---|---|---|---|
| 3-chemin-nuit | dans le jeu | 10 déc. (#175) | 10 déc. (N8) | fond de nuit, même cadrage que le Verger ; 8 plateformes de pierre (7 demandées : en garder 7 ou en placer 8) ; ElevenLabs, aperçu 1024x576 ; N8 : les 8 plateformes restent comme décor, les emplacements de lanterne sont dessinés par-dessus en code |
| 2-ferme-jour | dans le jeu | 10 déc. (#173) | 10 déc. (N8) | fond du Verger le jour : grange à gauche, étal, chemin en bas, forêt à droite ; ElevenLabs (gpt-image-2), aperçu 1024x576 |
| 1-brosso | dans le jeu | 10 déc. (#173) | 10 déc. (N8) | 8 poses de Brosso (4 x 2) ; même Brosso que la couverture ; ElevenLabs, aperçu 1024x576 |
| 9-couverture | dans le jeu | 9 déc. (#160) | 11 déc. (couvertures des portails) | Brosso lève sa lanterne, Grignotes changées en lucioles, Roi Grignote, grange, pleine lune ; coin haut droit calme pour le titre ; ElevenLabs (gpt-image-2), aperçu 1024x576 |
| 8-roi | dans le jeu | 9 déc. (#159) | 10 déc. (N8) | Roi Grignote, pleine lune, nuée de lucioles ; nuée placée la nuit (classement, mission du 11 déc.) ; ElevenLabs (gpt-image-2, texte seul), aperçu 1024x576 |
| 4-champs | dans le jeu | 9 déc. (#159) | 10 déc. (N8) | 4 fonds de jour (maïs, citrouilles, vigne, colline aux étoiles) en 2x2, chacun ~490 px de large : à agrandir ; ElevenLabs, sans la planche 2 en référence ; N8 : coupée en 4 fonds |
| 7-lanternes | dans le jeu | 8 déc. (#144) | 10 déc. (N8) | 5 lumières, panier, arrosoir, épouvantail, coffre, carnet ; coffre et carnet aussi en pastille sur leurs boutons (11 déc.) ; ElevenLabs (gpt-image-2, texte seul), aperçu 1024x576 |
| 6-grignotes | dans le jeu | 8 déc. (#144) | 10 déc. (N8) | 7 Grignotes, luciole, fruit d'or ; ElevenLabs, aperçu 1024x576 ; faite sans la planche 1 en référence |
| 5-plants-fruits | dans le jeu | 8 déc. (#144) | 10 déc. (N8) | 5 plants, 5 fruits ; ElevenLabs, aperçu 1024x576 |

## Marlo (`jeux/marlo/`)

| Planche | État | Reçue | Dans le jeu | Note |
|---|---|---|---|---|
| 9-couverture | à refaire | 7 déc. (#124/#125) | — | trop peinte (style Pixar) à côté du jeu : les miniatures 16:9 et carrée sont maintenant composées avec les images du jeu (fond de l'Étang, Marlo doré, koï, hippocampe, poisson de cristal, arc-en-ciel) et le titre sur le ruban jaune, par `promo/couverture.ts` (8 déc., #132) |
| 8-aquarium | dans le jeu | 7 déc. (#124/#125) | 7 déc. (#127) | aquarium en image (verre où nagent les poissons) et 2 flotteurs (repos, plongée) ; plus réalistes que le reste, sans gros contour ; ChatGPT (Paulin) ; 8 déc. (#132) : gros contour brun ajouté et couleurs un peu plus vives, comme le reste |
| 7-objets | dans le jeu | 7 déc. (#124/#125) | 7 déc. (#127) | 9 objets sur les boutons (seau, canne, aquarium, carnet, coffre, 3 appâts) ; moulinet et trèfle découpés le 8 déc. (#132), dans la boutique ; ElevenLabs |
| 6-variantes | dans le jeu | 7 déc. (#124/#125) | 7 déc. (#127) | 4 halos derrière les poissons (carte de la prise, aquarium), icône du temps (pluie, orage, arc-en-ciel, lune) en haut à gauche ; ElevenLabs ; 8 déc. (#132) : halos trop pâles (le fantôme ne se voyait pas), rendus plus francs avec une lueur dessous |
| 5-poissons-b | dans le jeu | 7 déc. (#124/#125) | 7 déc. (#127) | 15 poissons (Lac, Récif, Abysses) à l'échelle de la planche 4 ; carte de la prise et aquarium ; ChatGPT (Paulin) |
| 4-poissons-a | dans le jeu | 6 déc. (#110) | 7 déc. (#120) | 10 poissons de l'Étang et de la Rivière (gardon à esturgeon) à la taille de la planche, dans l'aquarium et sur la carte de la prise ; ElevenLabs (gpt-image-2), aperçu 1024x576 |
| 3-fonds | dans le jeu | 7 déc. (#124/#125) | 7 déc. (#127) | fonds de la Rivière, du Lac, du Récif et des Abysses en fondu, 775x416 agrandis à 1024 et rendus plus nets le 8 déc. (#132), comme l'Étang ; Marlo pose ses pieds sur le ponton de chaque fond ; ChatGPT (Paulin) |
| 2-etang | dans le jeu | 6 déc. (#110) | 7 déc. (#120) | fond de l'Étang en fondu (1024x576 étiré à l'écran, un peu doux) ; ponton et étal du dessin remplacés ; ElevenLabs (gpt-image-2), aperçu 1024x576 |
| 1-marlo | dans le jeu | 6 déc. (#110) | 7 déc. (#120) | 8 poses (repos, lancer, combat, prise, « ! », doré, seau plein, salut) ; fil et flotteur du dessin retirés des poses à canne, le jeu trace le sien ; ElevenLabs (gpt-image-2), aperçu 1024x576 |

## Zou (`jeux/zou/`)

| Planche | État | Reçue | Dans le jeu | Note |
|---|---|---|---|---|
| couverture itch v2 | sur itch.io | 9 déc. (ChatGPT) | — | `promo/images/itchio/itchio-couverture-630x500.png` remplacée : Zou en gros, hybrides vifs, titre lisible en 315x250 (taux de clic de l'ancienne : 0,40 %) |
| retouche 1, 3-7 | dans le jeu | — | 8 déc. (#133) | découpes nettoyées : poches de fond blanc restées entre feuilles, tiges et anses retirées (22 images : plantes, Zou qui butine, arrosoir, panier) ; halos doré, électrique et arc-en-ciel en anneau (centre blanc opaque retiré, comme le halo mouillé) ; style 3D peint gardé |
| 10-fonds | dans le jeu | 5 déc. (#91) | 5 déc. | 4 fonds en fondu selon le jardin regardé ; un peu doux (agrandis depuis 1024x576) |
| 9-couverture | dans le jeu | 4 déc. (#79) | 5 déc. | miniatures 16:9 et carrée avec le titre en code (Fredoka) ; couvertures des portails (1920x1080, 800x1200, 800x800, 630x500) le 5 déc. (J10, `promo/images.ts`) |
| 8-decor | dans le jeu | 4 déc. (#79) | 4 déc. (#80) | fond du potager et étal |
| 7-objets | dans le jeu | 4 déc. (#79) | 4 déc. (#80) | 10 objets |
| 6-meteo | dans le jeu | 4 déc. (#79) | 4 déc. (#80) | 4 halos, 4 temps |
| 5-hybrides | dans le jeu | 4 déc. (#79) | 4 déc. (#80) | 8 hybrides |
| 4-plantes-b | dans le jeu | 4 déc. (#79) | 4 déc. (#80) | 5 plantes × 3 stades |
| 3-plantes-a | dans le jeu | 4 déc. (#79) | 4 déc. (#80) | 6 plantes × 3 stades |
| 2-sols | dans le jeu | 4 déc. (#79) | 4 déc. (#80) | 15 sols |
| 1-zou | dans le jeu | 4 déc. (#79) | 4 déc. (#80) | 8 poses ; style « 3D réaliste » accepté |

## Tatou (`jeux/tatou/`)

| Planche | État | Reçue | Dans le jeu | Note |
|---|---|---|---|---|
| 8-couverture | dans le jeu | 5 déc. (#93) | 5 déc. (R2) | vrai tatou avec carapace ; fond des 4 couvertures promo (`promo/images.ts`), titre par-dessus |
| 7-surface | dans le jeu | 4 déc. (#63) | 4 déc. (#63) | nouveau fond de surface, sans la poulie |
| 6-personnages | dans le jeu | 3 déc. (#41) | 3 déc. (#43) | |
| 5-icones | dans le jeu | 3 déc. (#41) | 3 déc. (#43) ; coffre et caillou-étoile ajoutés le 8 déc. (#131) | coffre (`icone-coffre` : bouton, défis, coffre doré) et caillou-étoile (`icone-album`) découpés ; les dessins en code du coffre et de la dynamite remplacés par les images |
| 4-minerais | dans le jeu | 3 déc. (#41) | 3 déc. (#43) | |
| 3-cases | dans le jeu | 5 déc. (#93) | 5 déc. (R2) | herbe, tunnel (rognée, sans quadrillage), dalle, dalle fendue, case aux chaînes ; `dalle-finale` découpée mais pas encore utilisée |
| 2-terre | dans le jeu | 3 déc. (#41) | 3 déc. (#43) | `terre-herbe-1..3`, jamais utilisées et d'un autre style que `case-herbe`, retirées le 8 déc. (#131) |
| 1-tatou | dans le jeu | 3 déc. (#41) | 3 déc. (#43) | |
