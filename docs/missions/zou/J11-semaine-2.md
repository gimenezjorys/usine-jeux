# Zou J11 : le Jardin des nuages (semaine 2)

Voie : Paulin · Sonnet 5.5, faible. Après J10 et la mise en ligne. À fusionner 7 jours après la mise en ligne (la date est dans la fiche, « En ligne ») : avant, ouvre la pull request sans la fusionner et arrête-toi.

## But
Les joueurs qui ont tout ouvert trouvent un 6e jardin, **Jardin des nuages**, avec 2 graines et 2 hybrides, sans une ligne de code en plus (la fiche, « Contenu chaque semaine »).

## À lire
Dans `jeux/zou/fiche.md` : « Contenu chaque semaine » et les tableaux des jardins, plantes et hybrides ; `jeux/zou/equilibrage.json`.

## À faire
1. Dans `equilibrage.json` : le Jardin des nuages (prix au-dessus du Jardin volcan), 2 graines plus chères que le cactus-dragon (une « toujours, sans limite », une rare), 2 recettes d'hybride dont une qui mélange un nuage et une plante d'un ancien jardin (pour que les anciens jardins servent encore).
2. Dans `textes.fr.json` et `textes.en.json` (prêtés) : les noms et les petites phrases, noms originaux.
3. Une ancienne sauvegarde avec les 5 jardins s'ouvre et voit le 6e (test) ; l'album garde ses cartes, le bonus « jardin complet » des anciens jardins n'est pas redonné.
4. Le test « semaine de joueur » de J4 : le Jardin des nuages s'ouvre vers le 8e ou 9e jour.
5. Une ligne dans `journal/demandes.md`, « Pour Romain » : 2 plantes à 3 stades et 2 hybrides à dessiner (texte ChatGPT dans `jeux/zou/promo/images-chatgpt.md`, planche 11, que tu écris sur le modèle de la planche 4), forme simple en attendant.

## Fichiers touchés
`jeux/zou/equilibrage.json`, `jeux/zou/textes.*.json` (prêtés), `jeux/zou/coeur/tests/**`, `jeux/zou/promo/images-chatgpt.md` (prêté, planche 11), `journal/demandes.md`.

## Fini quand
`npm run verifier` vert ; fusion à la date dite, puis tu t'arrêtes. Une ligne « Pour Jorys B » : refaire les zips et remplacer le jeu sur les portails.
