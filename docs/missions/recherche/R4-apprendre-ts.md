# R4 : TypeScript et roblox-ts en accéléré

Voie : Paulin · Sonnet 5.5, effort moyen.

## But
Un cours d'un week-end pour passer de JavaScript à TypeScript, puis à roblox-ts, en partant de ce dépôt.

## À lire
`docs/regles-coeur.md`, `commun/coeur/` (court).

## À faire
Écris `docs/apprendre/` :
1. `1-typescript.md` : types, interfaces, unions, génériques, modules, mode strict, les 15 pièges classiques, et comment écrire un cœur pur testable (exemples tirés de `commun/coeur/`).
2. `2-roblox-ts.md` : ce qui change par rapport au TypeScript web (pas de null, tableaux, Map, chaînes, classes, ce qui n'est pas pris en charge), le modèle Roblox (client, serveur, réplication, RemoteEvent, ne jamais faire confiance au client), les services importants, et comment un même fichier compile pour les deux.
3. `3-exercices/` : 10 exercices progressifs (du compteur de clics au mini-jeu avec sauvegarde), d'abord en web puis en roblox-ts, chacun avec énoncé, indice et corrigé commenté. Les corrigés du cœur passent `npm run verifier` (mets-les sous `docs/apprendre/3-exercices/`, hors des dossiers vérifiés si besoin).
4. `memo.md` : une fiche d'une page.

## Fichiers touchés
`docs/apprendre/**`, une ligne dans la carte de `README.md`.

## Fini quand
Le cours est fusionné et `npm run verifier` reste vert.
