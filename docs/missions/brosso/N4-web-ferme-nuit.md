# Brosso N4 : la ferme et la nuit à l'écran

Voie : Romain · Opus 5.5, moyen. Vague 2 : après N1 ; si N3 n'est pas encore dans main, un `jeux/brosso/web/provisoire.ts` avec ses noms.

## But
Brosso se joue au doigt en 844 x 390 : cueillir (toucher ou glisser), vendre, acheter plants et améliorations, ouvrir les champs (glisser), puis le crépuscule, la nuit sur le chemin (Grignotes qui avancent, lanternes qui éclairent, toucher pour éclairer, lucioles qui montent), l'aube et son bilan, le retour hors ligne et le coffre du jour. Dessin en formes simples (les images arrivent en N8).

## Ce qui existe déjà
`commun/web/` (lancer, bouton, fenêtre avec icône de ligne, compteurs, bulles, textes, sauvegarde, son, zip), `commun/portails/`. Marlo montre la forme d'un jeu web au toucher (`jeux/marlo/web/`).

## À lire
`docs/pieges.md` ; dans `jeux/brosso/fiche.md` : « La boucle », « Commandes », « La nuit, en chiffres », « Les lanternes » ; `jeux/brosso/coeur/index.ts` (ou les « Noms partagés » de N3) ; `commun/web/lancer.ts` ; dans `jeux/marlo/web/`, seulement les noms exportés (Grep `export`).

## À faire
Chaque étape : un commit.
1. `jeux/brosso/web/` : `index.html`, `main.ts`, `scene.ts` : la ferme vue de côté, le grenier et l'étal à gauche, les plants au milieu, la forêt à droite ; les champs côte à côte (glisser ou flèches).
2. Le jour : fruits qui mûrissent et brillent, cueillir au toucher et en glissant, le fruit qui vole au panier, « Vendre » (pluie de pièces), boutique (plants, améliorations), champ suivant.
3. Le passage à la nuit : bandeau du crépuscule, le ciel qui rougit puis bleuit, la vue qui glisse vers le chemin, les emplacements de lanterne (poser, déplacer, améliorer : le temps s'arrête dans la fenêtre).
4. La nuit : les Grignotes qui avancent (position lue dans le cœur à chaque image), les cercles de lumière des lanternes, l'éclair au toucher, la Grignote qui pâlit puis éclate en luciole qui vole au compteur, les fruits grignotés au grenier (« miam », chiffre rouge), compteur « Nuit n° ».
5. L'aube : bilan (Grignotes chassées, lucioles, fruits grignotés, « Nuit parfaite ! » et coffre de l'aube), puis le jour revient.
6. Le jeu fini, pas une maquette : on joue **dès le premier toucher** (règle de CrazyGames) ; tutoriel en bulles (N2 ou clés provisoires) ; Réglages (son, musique, langue FR/EN, effacer la partie avec confirmation) ; pause et son coupé quand l'onglet est caché ; chaque action qui échoue montre sa raison en une ligne ; chiffres qui s'envolent ; boutons de 44 px au moins ; écran « Tourne ton téléphone ».
7. `docs/tests/brosso-au-doigt.ts` (prêté par cette mission), sur le modèle de `docs/tests/marlo-au-doigt.ts` : lance Vite, joue au doigt en 844 x 390 (cueillir, vendre, boutique, poser une lanterne, appeler la nuit, toucher des Grignotes, aube, ouvrir le Maïs, réglages, retour hors ligne avec une sauvegarde vieillie), OK ou FAUX par ligne. C'est la vérification de toutes les missions web de Brosso.

## Fichiers touchés
`jeux/brosso/web/**`, `commun/web/**` (ajouts seulement), `docs/tests/brosso-au-doigt.ts` (prêté).

## Fini quand
`npm run verifier` vert, et `node docs/tests/brosso-au-doigt.ts` tout OK (844 x 390, écran tactile simulé, aucune erreur dans la console).
