# Brosso N11 : le Marais aux nénuphars (semaine 2)

Voie : Romain (jeu n°4 fait seul) · Sonnet 5.5, faible. Après la mise en ligne ; à fusionner 7 jours après (la date est dans la fiche, « En ligne ») : avant, ouvre la pull request sans la fusionner et arrête-toi.

## But
Les joueurs qui ont tout ouvert trouvent un 6e champ, **Marais aux nénuphars**, et une Grignote du marais, la **Grenouillette**, qui saute par-dessus une lanterne, sans une ligne de code en plus si possible (la fiche, « Contenu chaque semaine »).

## À lire
Dans `jeux/brosso/fiche.md` : « Contenu chaque semaine », les tableaux des champs et des Grignotes ; `jeux/brosso/equilibrage.json`.

## À faire
1. Dans `equilibrage.json` : le Marais (prix au-dessus de la Colline), son plant et son fruit `nenuphar` plus chers que le fruit-étoile, la Grenouillette (dès la nuit 20). Si le saut demande du code, une règle de plus dans `grignotes.ts`, testée.
2. Dans `textes.fr.json` et `textes.en.json` (prêtés) : noms, petites phrases ; noms originaux.
3. Une ancienne sauvegarde avec les 5 champs s'ouvre et voit le 6e (test) ; le carnet garde ses pages ; la fin et la renaissance comptent maintenant le Marais.
4. Le test « vie de joueur » : le Marais s'ouvre vers le 8e ou 9e jour.
5. La planche 10 à faire dans ChatGPT (un fond, un plant, un fruit et une Grignote ; texte que tu écris dans `jeux/brosso/promo/images-chatgpt.md`, prêté, sur le modèle de la planche 5), forme simple en attendant ; une ligne « Pour Romain » dans `journal/demandes.md`.

## Fichiers touchés
`jeux/brosso/equilibrage.json`, `jeux/brosso/textes.*.json` (prêtés), `jeux/brosso/coeur/**`, `jeux/brosso/promo/images-chatgpt.md` (prêté, planche 10), `journal/demandes.md`.

## Fini quand
`npm run verifier` vert ; fusion à la date dite, puis tu t'arrêtes. Une ligne « Pour Romain » : refaire les zips et remplacer le jeu sur les portails.
