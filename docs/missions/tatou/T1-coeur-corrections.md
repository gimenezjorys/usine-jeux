# Tatou T1 : le cœur, corrections du test et fin de partie

Voie : Paulin · Opus 5.5, moyen. Après le test de fin de jeu (sinon : voir « Le rapport du test » dans `README.md` de ce dossier).

## But
Le cœur de Tatou n'a plus aucun bug relevé par le test, et le joueur qui atteint le fond du monde a une fin claire : rien ne plante, rien ne se bloque, et il sait quoi faire ensuite.

## Ce qui existe déjà
`jeux/tatou/coeur/` (sauvegarde version 2, réglage I), ses tests (`dix-minutes.test.ts` : `jouer()` et `vieDeJoueur()`), `equilibrage.json`.

## À lire
Les problèmes de ta voie dans le rapport du test ; dans `jeux/tatou/fiche.md` : « Les 10 objets et zones », « Revenir le lendemain », « Contenu chaque semaine » ; `docs/regles-coeur.md` en cherchant seulement la règle dont tu as besoin.

## À faire
1. Chaque problème du cœur du rapport : d'abord un test qui le montre (rouge), puis la correction (vert). Un commit par problème.
2. **Le fond du monde.** Sous le Magma, une dalle finale qui ne se paie pas. Quand Tatou l'atteint, le cœur rend un état `fondDuMonde: true` (exporté par `jeux/tatou/coeur/index.ts`). La partie continue normalement : vendre, améliorer, coffre, robot. Le record de profondeur est gardé. La sauvegarde garde tout (si sa forme change : version 3 et sa migration, et une sauvegarde version 2 s'ouvre).
3. **Cas limites**, un test chacun : sac plein au fond, dynamite au bord de la grille et sur la dalle, robot hors ligne sur plus de 1 h, horloge du téléphone reculée (aucun gain négatif, aucun coffre deux fois), deux onglets qui sauvegardent (la plus récente gagne).
4. `vieDeJoueur()` relancé : si le fond du monde arrive avant le 4e jour ou après le 7e, note-le pour T5 (ne règle pas les chiffres ici).

## Noms partagés
Exporte `fondDuMonde`. Le web (T2 ou l'habillage) l'affiche avec un texte de Jorys B : écris la DEMANDE dans `journal/demandes.md` (« Pour Jorys B » : le texte FR et EN ; « Pour Romain » : l'afficher).

## Fichiers touchés
`jeux/tatou/coeur/**`, `jeux/tatou/equilibrage.json` (seulement si le fond du monde a besoin d'une ligne).

## Fini quand
`npm run verifier` vert, tous les nouveaux tests passent, tu fusionnes, tu t'arrêtes.
