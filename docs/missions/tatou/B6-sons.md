# Tatou B6 : des sons qu'on a envie d'entendre

Voie : Jorys B (compte Pro) · Opus 5.5, moyen. Vague 2 : après B1. Prêtés par cette mission : `commun/web/son.ts`, `jeux/tatou/web/musique.ts`, `jeux/tatou/web/sons.ts` (neuf), les sections `sons` et `musique` de `jeux/tatou/web/apparence.json`, et des lignes d'appel dans `jeux/tatou/web/scene.ts`, `effets.ts`, `boutique.ts`.

## But
Tatou s'écoute avec plaisir 15 minutes sans lasser : chaque matière sonne différemment, les coups enchaînés montent comme une gamme, la vente fait pleuvoir des pièces, chaque couche a sa musique. Toujours fabriqué en code (aucun fichier audio, rien à créditer), jamais fort, jamais strident.

## Ce qui existe déjà
`commun/web/son.ts` : `jouerSon(jeu, recette)` (une note qui glisse, une forme d'onde, un volume) ; `apparence.json` section `sons` : 9 recettes ; `musique.ts` : une boîte à musique pentatonique en boucle. Les sons passent par Phaser : coupés avec le bouton son, la pub et le portail, muets avant le premier toucher (`docs/pieges.md`, n° 2). B1 a laissé des rappels `quandSon` dans `effets.ts`.

## À lire
`docs/pieges.md` ; `commun/web/son.ts`, `jeux/tatou/web/musique.ts` (courts) ; la section `sons` et `musique` de `apparence.json` ; dans `jeux/tatou/web/effets.ts` : les noms exportés et `quandSon`.

## À faire
1. **`commun/web/son.ts`** devient une petite boîte à sons (pour tous les jeux, sans casser `jouerSon`) : enveloppe attaque-déclin, **bruit** (un tampon de bruit blanc filtré : la terre qui s'effrite, la roche qui craque), filtre passe-bas ou passe-haut, **plusieurs couches** dans une même recette (un « toc » + un bruit), variation de hauteur au hasard de ± 3 % (pour qu'un même son répété ne soit pas une mitraillette), **au plus 8 voix** en même temps (les plus anciennes coupées), un bus général avec un compresseur doux.
2. **`jeux/tatou/web/sons.ts`** : un seul objet `sons` avec une fonction par moment : `coup(couche)`, `casse(couche)`, `minerai(id)`, `pepite()`, `combo(n)`, `vente(nombrePieces)`, `achat()`, `dalle()`, `dynamite()`, `coffre()`, `defi()`, `record()`, `clic()`, `erreur()`, `corde()`. Les recettes dans `apparence.json` :
   - Coup et casse **par couche** : Prairie sourd et doux, Argile mat, Roche claquant, Cristal tintant (une note aiguë en plus), Magma grave et grondant.
   - `minerai` : une note qui monte avec la rareté (5 hauteurs) ; la pépite : une petite fanfare de 4 notes et un scintillement.
   - `combo(n)` : chaque casse d'un combo joue un demi-ton plus haut (jusqu'à + 12), puis revient.
   - `vente` : une pluie de « ting » en arpège, au plus 12, calée sur les pièces qui volent (B1) ; `achat` : un accord majeur court.
   - `dynamite` : mèche (bruit qui grésille) puis boum grave avec un bruit ; `dalle` : craquement qui monte puis effondrement.
3. **La musique par couche** (`musique.ts`) : la même boîte à musique, mais gamme, tempo et timbre changent avec la couche (Prairie gaie, Argile chaude, Roche plus lente, Cristal aérienne avec écho, Magma grave) ; fondu de 2 s au changement ; plus douce au fond qu'à la surface ; volume total de la musique à la moitié des bruitages.
4. **Branchement** : les appels dans `scene.ts`, `effets.ts` (par `quandSon`), `boutique.ts` ; lignes courtes (B4 et B5 y travaillent en même temps).
5. **iPhone** : le son repart au premier toucher après une interruption (appel, autre onglet) ; muet pendant une pub et quand le portail le demande (vérifie-le une fois).

## Fichiers touchés
Ceux prêtés plus haut, rien d'autre.

## Fini quand
`npm run verifier` vert ; 844 x 390 tactile, 2 minutes de jeu sans erreur dans la console. Une session n'entend rien : ajoute dans `journal/demandes.md`, section « Pour Jorys B », la DEMANDE d'écoute de 2 minutes (casque, téléphone) avec 5 cases à cocher (coups par couche, combo, vente, pépite, musique). Tu fusionnes, tu t'arrêtes.
