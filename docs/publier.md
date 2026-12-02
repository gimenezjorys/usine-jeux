# « Publie »

Quand la personne écrit **« publie »**, tout ce qui est fini entre dans `main`, est vérifié, zippé, et le lien fixe de chaque jeu est à jour. Envoyer un jeu sur un portail est une autre étape : [publier-portails.md](publier-portails.md).

## Ce que Claude fait, dans l'ordre

1. **Les branches dans main.** `git fetch origin`, puis pour chaque branche GitHub autre que `main` : combien de commits n'est-elle pas dans `main` ? (`gh api repos/gimenezjorys/usine-jeux/compare/main...<branche> --jq .ahead_by`). Zéro : rien à faire. Sinon, prendre sa pull request ouverte, ou en ouvrir une (`gh api -X POST repos/gimenezjorys/usine-jeux/pulls -f head=<branche> -f base=main -f title=…`), et la fusionner (`gh api -X PUT repos/gimenezjorys/usine-jeux/pulls/<n>/merge -f merge_method=merge`) **si** le contrôle `verifier` est vert et la branche à jour avec `main`. Un conflit : garder la version de l'auteur du fichier. Une branche rouge ou en conflit sur le fichier d'un autre : ne pas la fusionner, la nommer dans le compte rendu. Jamais de poussée directe sur `main`. `gh pr` et `gh issue` sont refusés en ligne : toujours `gh api` (REST).
2. **Le contrôle.** `main` à jour, `npm ci` si `node_modules/` manque, puis `npm run verifier` vert.
3. **Les zips.** `npm run zips` : un zip par portail et par jeu dans `dist/` (hors du dépôt). Ils servent à la personne qui clique « Envoyer ».
4. **Le lien fixe.** À chaque fusion dans `main`, l'action « Lien fixe des jeux » ([`.github/workflows/pages.yml`](../.github/workflows/pages.yml)) met en ligne la version itch.io (sans pub, sauvegarde dans le navigateur) de chaque jeu : `https://gimenezjorys.github.io/usine-jeux/<jeu>/` (par exemple `…/tatou/`). Vérifier qu'elle est verte (`gh api "repos/gimenezjorys/usine-jeux/actions/runs?branch=main&per_page=3"`) et ouvrir le lien une fois. C'est le lien des testeurs (famille, amis) : toujours le même, toujours la dernière version. Ce n'est pas une sortie sur un portail.
5. **Le compte rendu**, en 5 lignes : branches fusionnées, branches laissées et pourquoi, contrôle, zips, liens.

Les branches fusionnées disparaissent toutes seules : l'action « Nettoyer les branches » ([`nettoyer-branches.yml`](../.github/workflows/nettoyer-branches.yml)) supprime après chaque fusion celles dont la pull request est fusionnée et où personne n'a poussé depuis (une session ne peut pas supprimer de branche). Une branche où l'on a poussé après la fusion reste : c'est du travail pas encore dans `main`, à fusionner par « publie » ou à abandonner.

## Activer le lien fixe (une fois, par Jorys)

À faire une fois. Avant, l'action reste verte (l'étape « Mettre en ligne » peut échouer sans rendre `main` rouge), mais le lien ne marche pas.

1. Ouvre `https://github.com/gimenezjorys/usine-jeux/settings/pages`, connecté au compte propriétaire du dépôt.
2. Sous « Build and deployment », à « Source », choisis **GitHub Actions**. Rien d'autre à remplir.
3. Après la fusion : onglet **Actions**, à gauche « Lien fixe des jeux », bouton **Run workflow**, branche **main**, **Run workflow**. Attends la coche verte (1 à 2 minutes).
4. Ouvre `https://gimenezjorys.github.io/usine-jeux/tatou/` : Tatou se lance. Colle le lien aux testeurs.
5. Si l'étape « Mettre en ligne » dit que la branche n'est pas autorisée : `Settings`, `Environments`, `github-pages`, « Deployment branches and tags » : ajoute `main`.

Sur une pull request, l'action construit seulement le site (rien n'est mis en ligne) : un jeu qui ne se construit pas pour itch.io le fait voir avant la fusion.
