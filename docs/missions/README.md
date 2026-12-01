# Suivi des missions

Le tableau de bord. Les règles : [CLAUDE.md](../../CLAUDE.md). Choisir un jeu : [idees/grille.md](../idees/grille.md).

## Lancer une mission

1. Ouvre une **session neuve** (une mission = une session).
2. Règle le modèle et l'effort de la ligne : `/model sonnet` ou `/model opus`, puis `/effort low`, `/effort medium` ou `/effort high`.
3. Colle : `Je suis <Jorys A | Jorys B | Romain | Paulin>. Fais ma prochaine mission.`

Chaque voie prend ses missions de haut en bas. Les voies avancent en même temps : un nom qui n'est pas encore dans main se remplace par un `provisoire.ts`. L'auteur coche sa case dans la pull request de sa mission.

## Socle : l'usine (à faire une fois)

| Fait | Voie | Mission | En une phrase | Modèle · effort |
|---|---|---|---|---|
| [x] | Jorys B | Mise en place | Ce dépôt, ses règles, le cœur de départ et le contrôle GitHub. | — |
| [ ] | Paulin | [U1 : le cœur partagé](socle/U1-coeur.md) | La boucle « collecter, vendre, améliorer, débloquer » complète dans `commun/coeur/`, avec sauvegarde versionnée et tests. | Opus 5.5 · moyen |
| [ ] | Romain | [U2 : le web et les portails](socle/U2-web-portails.md) | Vite + Phaser qui affichent un cœur, une interface Portail (CrazyGames, itch.io, local) avec les pubs, et `npm run zip`. | Opus 5.5 · élevé |
| [ ] | Jorys A | [U3 : la base Roblox](socle/U3-roblox.md) | Un projet roblox-ts + Rojo qui compile `commun/coeur/` tel quel et sauvegarde le joueur. | Opus 5.5 · élevé |
| [ ] | Jorys B | [U4 : la fiche du premier jeu](socle/U4-premiere-fiche.md) | La fiche du jeu n°1 (le premier du top 5), notée avec la grille, et ses fichiers de données. | Sonnet 5.5 · moyen |

## Jeux

Un jeu = 3 missions, une par voie, plus la sortie. Le modèle : [jeux/MODELE.md](jeux/MODELE.md). Jorys B ajoute les lignes d'un jeu quand sa fiche est validée.

| Fait | Voie | Mission | En une phrase | Modèle · effort |
|---|---|---|---|---|
| | | (le jeu n°1 arrive après U4) | | |

## Modèle et effort : comment choisir

| Travail | Modèle | Effort |
|---|---|---|
| Mission bornée dans une zone (la plupart) | Sonnet 5.5 | moyen |
| Textes, données, petites corrections | Sonnet 5.5 | faible |
| Socle (U1 à U3), cœur d'un nouveau jeu | Opus 5.5 | moyen ou élevé |

- **Jamais** effort extra ou max, ni plusieurs agents à la fois : ça vide la limite sans rien apporter à une mission déjà décrite.
- Une mission qui échoue : session neuve, un cran au-dessus.

## Comment ce dossier vit

Une mission = un fichier, toujours dans le même ordre : But, Ce qui existe déjà, À lire, À faire, Noms partagés, Fichiers touchés, Fini quand. Il se suffit à lui-même et tient dans une session.
