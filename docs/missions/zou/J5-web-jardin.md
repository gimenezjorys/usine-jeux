# Zou J5 : le jardin à l'écran

Voie : Romain · Opus 5.5, moyen. Vague 2 : après J1 ; si J2 n'est pas encore dans main, un `jeux/zou/web/provisoire.ts` avec ses noms.

## But
Zou se joue au doigt en 844 x 390 : planter, voir pousser, récolter, vendre à l'étal, acheter des graines et des améliorations, ouvrir les jardins (glisser pour les faire défiler), retour hors ligne et coffre du jour. Dessin en formes simples (les images arrivent en J8). Ce qui sert à tous les jeux monte dans `commun/web/`.

## Ce qui existe déjà
`commun/web/` (lancer, bouton, textes, sauvegarde, son, zip), `commun/portails/`. Tatou montre la forme d'un jeu web (`jeux/tatou/web/`) : fenêtres de la boutique, barre des compteurs, bulles du tutoriel.

## À lire
`docs/pieges.md` ; `jeux/zou/fiche.md` : « La boucle », « Commandes », « Les jardins… » ; `jeux/zou/coeur/index.ts` (ou la liste « Noms partagés » de J2) ; `commun/web/lancer.ts` ; dans `jeux/tatou/web/`, seulement les noms exportés de `boutique.ts`, `ecran.ts` et `tutoriel.ts` (Grep `export`).

## À faire
Chaque étape : un commit.
1. Monte dans `commun/web/` **en copie** (Tatou garde les siennes, il n'est pas rebranché) : une fenêtre (titre, liste, fermer), la barre des compteurs, les bulles de tutoriel. Un mode d'emploi en tête de chaque fichier.
2. `jeux/zou/web/` : `index.html`, `main.ts`, `scene.ts` : les jardins côte à côte, chaque parcelle (vide, graine, pousse, mûre avec un petit rebond), Zou qui vole vers le toucher, l'étal à droite ; glisser fait défiler.
3. La barre des graines (en poche, avec leur nombre), planter, récolter, le panier, « Vendre » (Zou vole à l'étal, pluie de pièces).
4. Les fenêtres : boutique de graines avec le compte à rebours du réassort, améliorations, jardin suivant ; le retour hors ligne et le coffre du jour.
5. Le tutoriel (bulles de J3, ou des clés provisoires) ; la sauvegarde avec `commun/web/sauvegarde.ts` ; l'écran « Tourne ton téléphone ».
6. Le jeu fini, pas une maquette : on joue **dès le premier toucher** (pas d'écran titre qui bloque : la règle de CrazyGames) ; une petite fenêtre Réglages (son, musique, langue FR/EN, effacer la partie avec confirmation) ; le jeu se met en pause et coupe le son quand l'onglet est caché ; chaque action qui échoue montre sa raison (`{ ok, raison }` du cœur) en une ligne courte ; chiffres qui s'envolent (« +5 »), rebond des plantes mûres, petite poussière quand on plante ; boutons de 44 px au moins, texte lisible à 800 x 450.
7. `docs/tests/zou-au-doigt.ts` (prêté par cette mission), sur le modèle de `docs/tests/tatou-au-doigt.ts` : lance Vite, joue au doigt en 844 x 390 (planter, attendre, récolter, vendre, boutique, ouvrir le Verger, réglages, retour hors ligne avec une sauvegarde vieillie) et dit OK ou FAUX par ligne. C'est la vérification « Fini quand » de toutes les missions web de Zou.

## Fichiers touchés
`jeux/zou/web/**`, `commun/web/**` (ajouts seulement), `docs/tests/zou-au-doigt.ts` (prêté).

## Fini quand
`npm run verifier` vert, et le jeu lancé une fois en 844 x 390 avec écran tactile simulé, sans erreur dans la console : `node docs/tests/zou-au-doigt.ts` tout OK.
