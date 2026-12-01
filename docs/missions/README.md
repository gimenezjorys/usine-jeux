# Suivi des missions

Le tableau de bord. Les règles : [CLAUDE.md](../../CLAUDE.md). Choisir un jeu : [idees/grille.md](../idees/grille.md).

## Lancer une mission

1. Ouvre une **session neuve** (une mission = une session).
2. Règle le modèle et l'effort de la ligne : `/model sonnet` ou `/model opus`, puis `/effort low`, `/effort medium` ou `/effort high`.
3. Colle : `Je suis <Jorys A | Jorys B | Romain | Paulin>. Fais ma prochaine mission.`

Chaque voie prend ses missions de haut en bas. Les voies avancent en même temps : un nom qui n'est pas encore dans main se remplace par un `provisoire.ts`. L'auteur coche sa case dans la pull request de sa mission.

## Ce soir (1er décembre 2026) : qui colle quoi, dans l'ordre

Chacun ouvre Claude Code sur le bon dépôt, une session neuve par ligne, règle le modèle et l'effort, puis colle la phrase. Quand une session finit et qu'il reste de la limite : session neuve, ligne suivante.

| Compte | Dépôt | Réglage | À coller |
|---|---|---|---|
| Jorys, Max | usine-jeux | Opus 5.5 · élevé | `Je suis Jorys A. Fais la mission U3 (docs/missions/socle/U3-roblox.md).` |
| Jorys, Pro | usine-jeux | Sonnet 5.5 · moyen | `Je suis Jorys B. Fais la mission U4 (docs/missions/socle/U4-premiere-fiche.md).` |
| Jorys, Pro | usine-jeux | Opus 5.5 · élevé | `Je suis Jorys B. Fais la mission R1 (docs/missions/recherche/R1-mineurs.md).` |
| Jorys, Pro | usine-jeux | Sonnet 5.5 · moyen | `Je suis Jorys B. Fais la mission R2 (docs/missions/recherche/R2-installer-roblox.md).` |
| Paulin | jeu-du-royaume | Opus 5.5 · moyen | `Je suis Paulin. Fais la mission Sortie P (docs/missions/sortie/P-portails.md).` |
| Paulin | usine-jeux | Opus 5.5 · moyen | `Je suis Paulin. Fais la mission U1 (docs/missions/socle/U1-coeur.md).` |
| Paulin | usine-jeux | Sonnet 5.5 · moyen | `Je suis Paulin. Fais la mission R4 (docs/missions/recherche/R4-apprendre-ts.md).` |
| Romain | usine-jeux | Opus 5.5 · élevé | `Je suis Romain. Fais la mission U2 (docs/missions/socle/U2-web-portails.md).` |
| Romain | usine-jeux | Sonnet 5.5 · moyen | `Je suis Romain. Fais la mission R3 (docs/missions/recherche/R3-devlog.md).` |

Ce qui a changé par rapport au pack de prompts de la fournée 2 : les prompts 1, 2 et 3 (trois dépôts) sont devenus U1, U2 et U3 dans ce seul dépôt ; le prompt 6 (12 jeux web) est remplacé par la grille et le top 5 (`docs/idees/grille.md`) et la mission U4 ; le prompt 9 (vos 2 autres jeux) attend que ces jeux soient sur GitHub. Les prompts 4, 5, 7 et 8 sont R1, R2, R3 et R4 : ils se font dans Claude Code pour que le résultat reste dans le dépôt.

## Socle : l'usine (à faire une fois)

| Fait | Voie | Mission | En une phrase | Modèle · effort |
|---|---|---|---|---|
| [x] | Jorys B | Mise en place | Ce dépôt, ses règles, le cœur de départ et le contrôle GitHub. | — |
| [x] | Paulin | [U1 : le cœur partagé](socle/U1-coeur.md) | La boucle « collecter, vendre, améliorer, débloquer » complète dans `commun/coeur/`, avec sauvegarde versionnée et tests. | Opus 5.5 · moyen |
| [x] | Romain | [U2 : le web et les portails](socle/U2-web-portails.md) | Vite + Phaser qui affichent un cœur, une interface Portail (CrazyGames, itch.io, local) avec les pubs, et `npm run zip`. | Opus 5.5 · élevé |
| [x] | Jorys A | [U3 : la base Roblox](socle/U3-roblox.md) | Un projet roblox-ts + Rojo qui compile `commun/coeur/` tel quel et sauvegarde le joueur. | Opus 5.5 · élevé |
| [x] | Jorys B | [U4 : la fiche du premier jeu](socle/U4-premiere-fiche.md) | La fiche du jeu n°1 (le premier du top 5), notée avec la grille, et ses fichiers de données. | Sonnet 5.5 · moyen |

## Recherche et apprentissage

| Fait | Voie | Mission | En une phrase | Modèle · effort |
|---|---|---|---|---|
| [x] | Jorys B | [R1 : les règles pour des mineurs](recherche/R1-mineurs.md) | Qui peut ouvrir quel compte et toucher l'argent, sur chaque portail et sur Roblox, et comment le déclarer en France. | Opus 5.5 · élevé |
| [x] | Jorys B | [R2 : installer Roblox avec Claude](recherche/R2-installer-roblox.md) | Le guide d'installation de Roblox Studio, roblox-ts, Rojo et Claude, pas à pas. | Sonnet 5.5 · moyen |
| [x] | Romain | [R3 : le devlog de 30 jours](recherche/R3-devlog.md) | 30 vidéos courtes prêtes à tourner pour faire connaître l'équipe. | Sonnet 5.5 · moyen |
| [ ] | Paulin | [R4 : TypeScript et roblox-ts en accéléré](recherche/R4-apprendre-ts.md) | Un cours d'un week-end avec exercices corrigés, à partir du cœur de ce dépôt. | Sonnet 5.5 · moyen |

## Jeux

Un jeu = 3 missions, une par voie, plus la sortie. Le modèle : [jeux/MODELE.md](jeux/MODELE.md). Jorys B ajoute les lignes d'un jeu quand sa fiche est validée.

| Fait | Voie | Mission | En une phrase | Modèle · effort |
|---|---|---|---|---|
| [ ] | Paulin | [Tatou creuse : le cœur](jeux/tatou-coeur.md) | Les règles du jeu n°1 (creuser, vendre, améliorer, dynamite, couches, robot, coffre du jour), testées. | Opus 5.5 · moyen |
| [ ] | Romain | [Tatou creuse : le web](jeux/tatou-web.md) | Tatou jouable au doigt en 844 x 390, avec les pubs du portail, en zip. | Sonnet 5.5 · moyen |
| [ ] | Jorys B | [Tatou creuse : la sortie](jeux/tatou-sortie.md) | Tatou en ligne sur itch.io et envoyé à CrazyGames. | Sonnet 5.5 · moyen |
| [ ] | Jorys A | Tatou creuse : Roblox | Seulement si Tatou passe le test des portails (7 jours) : la mission s'écrira alors. | Opus 5.5 · élevé |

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
