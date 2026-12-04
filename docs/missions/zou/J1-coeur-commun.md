# Zou J1 : le cœur commun grandit

Voie : Paulin · Opus 5.5, moyen. Vague 1 : après la validation de la fiche.

## But
Le jour, le coffre du jour, le « filon » du jour, l'album et les défis du jour, écrits une fois pour Tatou, existent dans `commun/coeur/` sous une forme qui sert à tous les jeux : Zou s'en sert, les jeux 3 à 5 aussi. Tatou n'est pas touché.

## Ce qui existe déjà
Dans Tatou : `jeux/tatou/coeur/quotidien.ts` (coffre, série, filon tiré avec le jour comme graine) et `revenir.ts` (album, étoiles, défis du jour, coffre doré). Le cœur commun : `creerHasard`, `tirer`, `entre`, `calculerHorsLigne`.

## À lire
`docs/regles-coeur.md` ; `commun/coeur/index.ts` ; `jeux/tatou/coeur/quotidien.ts` (court) ; dans `jeux/tatou/coeur/revenir.ts`, seulement les fonctions `defisDuJour`, `reclamerDefi`, `etatCoffreDore`, `noterTrouvaille`, `albumDe` (Grep, puis le morceau) ; dans `jeux/zou/fiche.md` : « Revenir le lendemain ».

## À faire
Chaque étape : un fichier dans `commun/coeur/`, ses tests dans `commun/coeur/tests/`, un commit. Rien ne connaît un jeu : les chiffres et les listes arrivent en paramètre.
1. `quotidien.ts` : `coffreDuJour(etat, jour, reglage)` (série, plafond, base × multiplicateur passé par le jeu) et `tirageDuJour(liste, jour, sel)` (un élément tiré avec le numéro du jour comme graine : le même pour tout le monde).
2. `album.ts` : un album générique : `noterDansAlbum(album, id, marque?)` (compte, marques comme « dorée »), `etoilesDe`, `bonusAlbum` (paliers ou marques, plafond), `familleComplete` (récompense une seule fois). Forme sauvegardable simple (objets de nombres et de listes).
3. `defis.ts` : `tirerDefis(modeles, jour, nombre)` (seulement les modèles possibles, passés par le jeu), `compterDefi`, `reclamerDefi`, `coffreDore` ; remise à zéro quand le jour change.
4. `index.ts` : exporte ces noms ; une ligne pour chacun dans `docs/regles-coeur.md` (prêté par cette mission pour cette liste).

## Noms partagés
Exportés par `commun/coeur/index.ts` : `coffreDuJour`, `tirageDuJour`, `noterDansAlbum`, `etoilesDe`, `bonusAlbum`, `familleComplete`, `tirerDefis`, `compterDefi`, `reclamerDefi`, `coffreDore`, et les types `Album`, `EtatDefis`, `ModeleDefi`. J2, J4 et J5 les attendent.

## Fichiers touchés
`commun/coeur/**`, la liste de `docs/regles-coeur.md`. Pas `jeux/tatou/**`.

## Fini quand
`npm run verifier` vert (il compile aussi le cœur commun pour Roblox), une fois.
