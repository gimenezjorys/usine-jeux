# Tatou T6 : la couche de la semaine 2

Voie : Paulin · Sonnet 5.5, faible. Après la sortie. À fusionner 7 jours après la mise en ligne (la date est dans la fiche, « En ligne ») : avant, ouvre la pull request sans la fusionner et arrête-toi.

## But
Les joueurs qui ont atteint le fond du monde trouvent une nouvelle couche, **Cœur de la Terre**, avec deux minerais, sans une ligne de code en plus.

## À lire
Dans `jeux/tatou/fiche.md` : « Contenu chaque semaine » et « Les 10 objets et zones » ; `jeux/tatou/equilibrage.json`.

## À faire
1. Dans `equilibrage.json` : la couche 6 (solidité, prix de sa dalle, deux minerais et leurs prix, plus chers que le rubis et la géode), sous le Magma ; le fond du monde passe dessous.
2. Dans `textes.fr.json` et `textes.en.json` (prêtés par cette mission) : le nom de la couche et des deux minerais, noms originaux.
3. Une ancienne sauvegarde au fond du monde s'ouvre et voit la nouvelle couche (test).
4. `vieDeJoueur()` : la couche 6 s'ouvre vers le 8e ou 9e jour pour un joueur régulier.

## Fichiers touchés
`jeux/tatou/equilibrage.json`, `jeux/tatou/textes.*.json` (prêtés), `jeux/tatou/coeur/tests/**`.

## Fini quand
`npm run verifier` vert ; fusion à la date dite, puis tu t'arrêtes. Une ligne dans `journal/demandes.md` « Pour Jorys B » : refaire les zips et remplacer le jeu sur les portails.
