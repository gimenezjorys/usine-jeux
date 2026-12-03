# Tatou B5 : l'album, les défis et les coffres à l'écran

Voie : Romain · Opus 5.5, moyen. Vague 2 : après B1 (tes effets), B2 (le cœur) et B3 (les mots). Si B2 ou B3 n'est pas encore dans main : `provisoire.ts` comme d'habitude, retiré dès qu'ils arrivent.

## But
Le joueur **voit** pourquoi revenir : un album qui se remplit, trois défis du jour toujours sous les yeux, des coffres qui brillent dans la terre et qui éclatent en pièces, une ligne de record à battre. Chaque récompense a son petit moment de fête, fait avec les effets de B1.

## À lire
`docs/pieges.md` ; dans `jeux/tatou/fiche.md` : « Collection, défis, coffres et record » ; dans `jeux/tatou/coeur/index.ts` : les noms de B2 (`albumDe`, `defisDuJour`, `reclamerDefi`, `reclamerCoffreDore`, `coffreEnterre`, les champs ajoutés aux résultats) ; `jeux/tatou/web/effets.ts` (B1, seulement les noms exportés) ; `jeux/tatou/web/boutique.ts` (comment une fenêtre s'ouvre et se ferme, à imiter) ; les clés `album`, `defis`, `coffre`, `record` de `textes.fr.json`.

## À faire
Le code neuf va dans `jeux/tatou/web/revenir.ts` ; `scene.ts` et `ecran.ts` ne reçoivent que des lignes d'appel (B4 et B6 y travaillent en même temps).
1. **La barre du haut** gagne deux pastilles, « Album » (avec un point rouge quand une étoile ou un minerai nouveau attend d'être vu) et « Défis » (« 1/3 », qui pulse quand un défi est fait et pas réclamé). À la surface seulement, elles ouvrent leur fenêtre ; au fond, elles ne montrent que le compte (on ne coupe pas le joueur qui creuse).
2. **La fenêtre Album** : une grille de cartes par couche (silhouettes grises pour les minerais jamais trouvés, la carte dorée de la pépite), sous chaque carte « Trouvé 23 fois » et ses étoiles, le bonus de prix ; une couche complète a son ruban. Défilement au doigt si la grille dépasse ; lisible en 844 x 390 et à 800 x 450.
3. **La fenêtre Défis** : les trois défis avec leur barre de progression, un bouton « Réclamer » qui verse les pièces (pluie de pièces de B1) ; le coffre doré quand les trois sont faits (il s'ouvre en gros, rayons, pièces) ; « De nouveaux défis demain » ensuite.
4. **Les moments** (lus dans les résultats du cœur, à chaque coup) : `decouverte` → une carte « Nouveau minerai ! » glisse 1,2 s en haut ; `etoile` → étoile qui vole vers la pastille Album ; `coucheComplete` → bannière ; `defiFait` → « Défi réussi ! » et la pastille qui pulse ; `nouveauRecord` → « Nouveau record ! » une seule fois par descente ; `palierRecord` → « 125 m ! +40 ».
5. **Les coffres enterrés** : la case qui cache un coffre (`etatCase(...).coffre`) laisse passer un petit éclat doré qui scintille toutes les 2 s ; cassée, le coffre saute hors de la case, s'ouvre, et sa récompense jaillit (pièces vers le compteur, ou dynamite vers son bouton, ou « × 2 » qui se pose sur le bouton Vendre).
6. **La ligne de record** dans le puits : un trait pointillé à la rangée record, avec « Record : 142 m » sur le bord ; elle disparaît quand Tatou la dépasse et revient à la nouvelle profondeur.
7. Le **tutoriel** montre ses deux bulles nouvelles (B3) la première fois qu'une pastille apparaît.
8. Tout chiffre visuel dans `apparence.json` (section `revenir`).

## Fichiers touchés
`jeux/tatou/web/revenir.ts` (neuf), `jeux/tatou/web/scene.ts`, `ecran.ts`, `tutoriel.ts`, `apparence.json`.

## Fini quand
`npm run verifier` vert ; `tatou-au-doigt` passe ; 844 x 390 tactile, partie neuve puis ancienne sauvegarde, sans erreur dans la console ; avec le panneau Test : un coffre, un défi fait, une étoile, un record. Une capture de l'album dans la pull request. Tu fusionnes, tu t'arrêtes.
