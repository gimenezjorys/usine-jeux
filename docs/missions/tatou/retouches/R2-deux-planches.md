# Retouche R2 : les deux planches refaites

Voie : Romain · Sonnet 5.5, moyen. Écrite par T4 (4 déc.). **Seulement quand Jorys a envoyé les deux planches refaites** dans le projet (rangées dans `jeux/tatou/promo/images/recues/`, date du fichier après le 4 déc.). Session neuve :
`Je suis Romain. Fais la retouche R2 (docs/missions/tatou/retouches/R2-deux-planches.md).`

## But
Les cases de terre et la couverture sont au même style que le reste (Roblox : blocs, plastique, couleurs vives), avec **Tatou** sur la couverture.

## Ce qui ne va pas
- `3-cases.png` : un « G » sur la dalle, tunnel en perspective, style trop réaliste. Le jeu garde pour l'instant le dessin en code de ces cases.
- `8-couverture.png` : le personnage est une taupe, pas Tatou.

## À lire
`docs/missions/tatou/G-images.md` (la découpe, les noms de fichiers), `outils/images/` (les outils de découpe), `jeux/tatou/promo/style.md`.

## À faire
1. Vérifie que les deux fichiers sont bien nouveaux (et corrects : pas de lettre, Tatou sur la couverture). Sinon : rien à faire, écris `BLOQUE : planches pas reçues` dans `journal/demandes.md` (section Jorys B) et arrête-toi.
2. Découpe `3-cases.png` comme G l'aurait fait et remplace le dessin en code des cases dans le jeu (`jeux/tatou/web/public/images/`, `textures.ts`). Images en `.webp`, jamais plus grandes que l'écran du jeu.
3. Refais les couvertures promo avec `8-couverture.png` (`node jeux/tatou/promo/images.ts`).

## Fichiers touchés
`jeux/tatou/web/public/images/**`, `jeux/tatou/web/textures.ts`, `jeux/tatou/promo/**` (prêté pour les couvertures).

## Fini quand
`npm run verifier` vert ; `node docs/tests/tatou-au-doigt.ts` : 16 OK, et sur `1-creuser.png` les nouvelles cases. Coche ta ligne, fusionne, arrête-toi.
