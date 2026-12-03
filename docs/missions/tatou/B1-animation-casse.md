# Tatou B1 : l'animation de casse

Voie : Romain · Opus 5.5, élevé. Vague 1 : se fait en même temps que B2 (Paulin) et B3 (Jorys B). Les déplacements de Tatou ne bougent pas : la personne les a réglés elle-même (PR #44 à #49), **tu n'y touches pas** (`aller`, `piloter`, la chute, la corde, le joystick).

## But
Chaque coup de griffe se sent et chaque case qui cède **éclate** : on a envie de casser la suivante. Un enfant qui regarde l'écran doit dire « oh ! » à la première pépite. Tout reste lisible, rapide (jamais plus de 0,4 s qui bloque l'œil) et fluide sur un téléphone moyen.

## Ce qui existe déjà
Dans `jeux/tatou/web/dessin.ts` : `Puits` (la case tremble au coup, `eclater` : une copie qui gonfle et 4 morceaux), `terre()` (grains), `texteFlottant()`, `versLeSac()` (le minerai vole vers le sac), `eclairerCouche()` ; dans `scene.ts` : `cameras.main.shake` à la dynamite (l. ~407), à la dalle (~486, ~508) et à la chute (~327). La vibration existe dans `commun/web/joystick.ts` (`R.vibration`). Les réglages visuels sont dans `apparence.json`.

## À lire
`docs/pieges.md` ; dans `dessin.ts` : la classe `Puits` (méthodes `secouer` ou équivalent, `eclater`), `terre`, `texteFlottant`, `versLeSac` ; dans `scene.ts` : les endroits qui appellent ces fonctions (Grep `eclater`, `versLeSac`, `shake`, `texteFlottant`) ; dans `jeux/tatou/coeur/creuser.ts` : `ResultatToucher` et `ResultatToucherCase` (ce que tu reçois à chaque coup).

## À faire
Tout le code neuf va dans un fichier neuf, `jeux/tatou/web/effets.ts` (une fonction par effet, commentée) ; `scene.ts` et `dessin.ts` ne reçoivent que les appels. Tous les chiffres (durées, nombres, couleurs, forces) vont dans `apparence.json`, section `effets`.

1. **Le coup** : la case recule de 3 px dans le sens du coup puis revient (déjà là, garde-le) ; **fissures** dessinées par-dessus en 3 stades selon la part de solidité retirée (33 %, 66 %, 90 %), des traits clairs en étoile qui partent du point touché, tirés de la graine de la case (pas de `Math.random` qui change à chaque image) ; 2 à 3 grains de la couleur de la couche giclent à chaque coup.
2. **La case qui éclate** : un **arrêt sur image** de 45 ms (le monde se fige, l'interface non : `this.tweens.timeScale` et le temps du jeu suspendus, puis relancés ; jamais pendant la chute), un **flash blanc** de 60 ms sur la case, la case gonfle à 1,15 et éclate en **8 éclats** aux tons de la couche (rotation, gravité, rebond sur le sol de la case voisine, fondu), un petit **nuage de poussière** qui s'étale, et une **onde** (cercle qui s'agrandit et s'efface en 200 ms). La caméra tressaute de 1 px seulement (pas de grosse secousse à chaque case : c'est ce qui fatigue).
3. **Le minerai** : il jaillit de la case en arc, tourne, rebondit une fois, brille (étoile qui scintille) puis file vers l'icône du sac avec une **traînée** ; l'icône du sac **gonfle** (1,25) en le recevant ; un texte « +1 Cuivre » de la couleur de rareté du minerai (5 couleurs de rareté dans `apparence.json`). Plus le minerai est rare, plus l'éclat est grand et plus le son de B6 montera (laisse un appel `sons?.minerai(id)` facultatif, voir « Noms partagés »).
4. **La pépite géante** : un **ralenti** de 0,35 s (le temps du jeu à 0,3), des **rayons** de lumière qui tournent derrière elle, une pluie de confettis dorés, la caméra qui tremble (150 ms), une vibration de 40 ms, la pose « content » de Tatou (déjà là) et « PÉPITE GÉANTE ! » en grosses lettres dorées qui rebondissent.
5. **Les combos** (purement visuel, aucune règle ne change) : des cases cassées à moins de 0,8 s d'écart font monter un compteur discret près de Tatou (« ×3 », « ×4 »…) qui grossit et vire à l'orange à ×10 ; à chaque palier de 5, un petit éclat d'étoiles. Le compteur s'efface 1 s après le dernier coup.
6. **La vente** : les pièces jaillissent du comptoir et volent vers le compteur de pièces en file (au plus 12 pièces dessinées, peu importe la somme) ; le compteur **roule** jusqu'au nouveau total (0,6 s) et pulse à chaque arrivée.
7. **L'achat** : la carte achetée dans la boutique saute, un anneau doré, « Niveau 4 ! ».
8. **Dynamite et dalle** : garde les secousses actuelles ; ajoute un flash orange, 20 éclats et un anneau de fumée à la dynamite ; à la dalle, des fissures qui courent sur toute la dalle avant la casse (0,5 s), puis l'éclat.
9. **La vibration** : 8 ms quand une case éclate, 40 ms pépite et dynamite, réglée par `R.vibration.actif` (pas de nouvelle option). Rien en continu.
10. **La performance** : les éclats et grains viennent d'une **réserve** d'objets réutilisés (pas de `add.image` puis `destroy` à chaque coup) ; au plus 80 particules vivantes ; tous les mouvements utilisent le temps écoulé (`delta`), pour que le jeu soit pareil à 60, 120 et 144 images par seconde (règle CrazyGames).

## Noms partagés
`effets.ts` exporte au moins `coupDeGriffe`, `casePete`, `mineraiJaillit`, `pepiteGeante`, `combo`, `pluieDePieces`, `effetAchat`. Ces fonctions acceptent un rappel facultatif `quandSon?: (nom: string) => void` que B6 branchera : tu n'écris aucun son.

## Cohabitation
B5 (Romain, vague 2) et B6 (Jorys B, vague 2) toucheront `scene.ts` juste après toi : garde tes changements dans `scene.ts` à des lignes d'appel courtes.

## Fichiers touchés
`jeux/tatou/web/effets.ts` (neuf), `jeux/tatou/web/scene.ts`, `jeux/tatou/web/dessin.ts`, `jeux/tatou/web/boutique.ts`, `jeux/tatou/web/ecran.ts`, `jeux/tatou/web/apparence.json`.

## Fini quand
`npm run verifier` vert ; `tatou-au-doigt` (M6) passe ; Tatou en 844 x 390 tactile, partie neuve, 2 minutes de jeu sans erreur dans la console, et avec le panneau Test (`?debug=1`) une pépite forcée et une dynamite. Une capture au moment où une case éclate, dans la pull request. Tu fusionnes, tu t'arrêtes.
