# Marlo P11 : la Grotte de cristal (semaine 2)

Voie : Paulin · Sonnet 5.5, faible. Après la mise en ligne ; à fusionner 7 jours après (la date est dans la fiche, « En ligne ») : avant, ouvre la pull request sans la fusionner et arrête-toi.

## But
Les joueurs qui ont tout ouvert trouvent une 6e eau, **Grotte de cristal**, avec 5 poissons dont un légendaire, sans une ligne de code en plus (la fiche, « Contenu chaque semaine »).

## À lire
Dans `jeux/marlo/fiche.md` : « Contenu chaque semaine » et les tableaux des eaux et des poissons ; `jeux/marlo/equilibrage.json`.

## À faire
1. Dans `equilibrage.json` : la Grotte de cristal (prix au-dessus des Abysses), 5 poissons plus chers que ceux des Abysses (2 communs, 1 peu commun, 1 rare, 1 légendaire « la nuit, avec une crevette lumineuse »).
2. Dans `textes.fr.json` et `textes.en.json` (prêtés) : noms, petites phrases, indice ; noms originaux.
3. Une ancienne sauvegarde avec les 5 eaux s'ouvre et voit la 6e (test) ; le carnet garde ses pages, le bonus « eau complète » des anciennes eaux n'est pas redonné.
4. Le test « vie de joueur » : la Grotte s'ouvre vers le 8e ou 9e jour.
5. Une ligne « Pour Romain » dans `journal/demandes.md` : un fond et 5 poissons à dessiner (planche 10 que tu écris dans `jeux/marlo/promo/images-chatgpt.md`, prêté, sur le modèle de la planche 5), forme simple en attendant.

## Fichiers touchés
`jeux/marlo/equilibrage.json`, `jeux/marlo/textes.*.json` (prêtés), `jeux/marlo/coeur/tests/**`, `jeux/marlo/promo/images-chatgpt.md` (prêté, planche 10), `journal/demandes.md`.

## Fini quand
`npm run verifier` vert ; fusion à la date dite, puis tu t'arrêtes. Une ligne « Pour Jorys B » : refaire les zips et remplacer le jeu sur les portails.
