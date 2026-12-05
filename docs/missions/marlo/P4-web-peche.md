# Marlo P4 : la pêche à l'écran

Voie : Romain · Opus 5.5, moyen. Vague 2 : après P1 ; si P3 n'est pas encore dans main, un `jeux/marlo/web/provisoire.ts` avec ses noms.

## But
Marlo se joue au doigt en 844 x 390 : lancer, voir le flotteur, ferrer au « ! », gagner le combat, voir la carte de la prise (taille, « 1 sur X », prix), choisir seau ou aquarium, vendre, acheter appâts et améliorations, ouvrir les eaux (glisser), retour hors ligne et coffre du jour. Dessin en formes simples (les images arrivent en P8).

## Ce qui existe déjà
`commun/web/` (lancer, bouton, fenêtre, compteurs, bulles, textes, sauvegarde, son, zip), `commun/portails/`. Zou montre la forme d'un jeu web au toucher (`jeux/zou/web/`).

## À lire
`docs/pieges.md` ; dans `jeux/marlo/fiche.md` : « La boucle », « Commandes », « Le mini-jeu, en chiffres », « L'aquarium » ; `jeux/marlo/coeur/index.ts` (ou les « Noms partagés » de P3) ; `commun/web/lancer.ts` ; dans `jeux/zou/web/`, seulement les noms exportés (Grep `export`).

## À faire
Chaque étape : un commit.
1. `jeux/marlo/web/` : `index.html`, `main.ts`, `scene.ts` : l'eau vue de côté, Marlo sur le ponton à gauche, l'étal à droite, les eaux côte à côte (glisser ou flèches).
2. La ligne : lancer (la ligne vole), flotteur qui attend puis plonge avec un « ! » qui saute, ferrer, la barre du combat (zone verte, aiguille, couleur de la rareté, la barre qui tremble au dernier tirage), la fuite.
3. La carte de la prise : nom, taille, « 1 sur X » (bandeau au-delà de 1 sur 1 000), prix, boutons « Seau » (choisi tout seul après 2 s) et « Aquarium ». Le seau, « Vendre » (pluie de pièces).
4. L'aquarium : une fenêtre où les poissons gardés nagent, le gain par seconde, choisir qui sort quand il est plein. Les pièces de l'aquarium tombent toutes seules dans le compteur.
5. Les fenêtres : boutique (appâts et améliorations), eau suivante, le retour hors ligne et le coffre du jour ; la barre des appâts en bas.
6. Le jeu fini, pas une maquette : on joue **dès le premier toucher** (règle de CrazyGames) ; tutoriel en bulles (P2 ou clés provisoires) ; Réglages (son, musique, langue FR/EN, effacer la partie avec confirmation) ; pause et son coupé quand l'onglet est caché ; chaque action qui échoue montre sa raison en une ligne ; chiffres qui s'envolent ; boutons de 44 px au moins ; écran « Tourne ton téléphone ».
7. `docs/tests/marlo-au-doigt.ts` (prêté par cette mission), sur le modèle de `docs/tests/zou-au-doigt.ts` : lance Vite, joue au doigt en 844 x 390 (lancer, ferrer, combat gagné et perdu, aquarium, vendre, boutique, ouvrir la Rivière, réglages, retour hors ligne avec une sauvegarde vieillie), OK ou FAUX par ligne. C'est la vérification de toutes les missions web de Marlo.

## Fichiers touchés
`jeux/marlo/web/**`, `commun/web/**` (ajouts seulement), `docs/tests/marlo-au-doigt.ts` (prêté).

## Fini quand
`npm run verifier` vert, et `node docs/tests/marlo-au-doigt.ts` tout OK (844 x 390, écran tactile simulé, aucune erreur dans la console).
