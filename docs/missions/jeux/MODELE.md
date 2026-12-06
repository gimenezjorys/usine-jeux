# Modèle : les missions d'un jeu

Copier ce fichier en trois : `<nom>-coeur.md` (Paulin), `<nom>-web.md` (Romain), `<nom>-sortie.md` (Jorys B). La mission Roblox (`<nom>-roblox.md`, Jorys A) ne s'écrit que si le jeu passe le test des portails (voir `docs/idees/grille.md`, « Passer sur Roblox »).

---

# <Nom du jeu> : <le cœur | le web | la sortie>

Voie : <…> · <modèle · effort>.

## But
Une phrase : ce que le joueur peut faire à la fin.

## Ce qui existe déjà
Le cœur commun, la fiche `jeux/<nom>/fiche.md`, les données.

## À lire
`jeux/<nom>/fiche.md`, et seulement les fichiers nommés ici.

## À faire
Étapes numérotées, chacune un commit.

## Noms partagés
Ce que cette mission exporte, et ce qu'elle utilise d'une autre voie (avec le `provisoire.ts` si ce n'est pas encore dans main).

## Fichiers touchés
`jeux/<nom>/<coeur|web|promo>/**`.

## Renaissance (toujours)
Cœur : `peutRenaitre`, `gemmesSiRenaissance`, `renaitre<Jeu>` dans `jeux/<nom>/coeur/renaissance.ts` (sur `commun/coeur/renaissance.ts`), les 4 boosts branchés, sauvegarde et migration, test « vie de joueur » avant/après. Web : bouton « Renaissance » et `creerFenetreRenaissance`. Fiche : la fin du jeu et ce que garde la renaissance. Modèle : Tatou (règle dans `CLAUDE.md`).

## Fini quand
La vérification, une fois. Pour la sortie : le jeu en ligne sur itch.io et envoyé à CrazyGames (procédure : `docs/publier-portails.md`), et `jeux/<nom>/promo/retours.md` créé : une ligne par jour, les retours des joueurs et les chiffres des portails (visites, durée de jeu, pubs), pour décider au bout de 7 jours (`docs/idees/grille.md`, « Passer sur Roblox »). Le lien fixe des testeurs (`docs/publier.md`) est donné aussi.
