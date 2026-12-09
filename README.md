# Usine de jeux

Le dépôt commun de Jorys, Romain et Paulin pour sortir un petit jeu toutes les 1 à 1,5 semaine : **web d'abord** (CrazyGames, itch.io, puis Poki et Playgama), **Roblox ensuite** pour les jeux qui marchent.

Il remplace les trois dépôts prévus au départ (moule-jeux, sdk-portails, base-roblox-ts) : un seul dépôt, un seul cœur, des règles communes, moins de choses à relier.

## Pour lancer une session

Ouvre Claude Code sur ce dépôt et colle :
`Je suis <Jorys A | Jorys B | Romain | Paulin>. Fais ma prochaine mission.`
Claude lit [CLAUDE.md](CLAUDE.md) et [docs/missions/README.md](docs/missions/README.md), et fait le reste.

## La carte

| Dossier | Ce qu'il contient |
|---|---|
| `CLAUDE.md` | Les règles pour tous les Claude (zones, fusion, autonomie, pubs) |
| `docs/missions/` | Le tableau de bord et une mission par fichier (`socle/` : les outils communs ; `jeux/` : un jeu ; `recherche/` et `audit/` : les recherches et les audits) |
| `docs/idees/` | Les audits et les idées de jeux, la grille, le top 5 et l'état de chaque jeu ([README](docs/idees/README.md)) |
| `docs/regles-coeur.md` | Ce que le cœur a le droit d'utiliser, pour compiler en web et en Roblox |
| `docs/publier-portails.md` | Envoyer un jeu sur CrazyGames et itch.io (partie Claude, partie humain) |
| `docs/publier.md` | « Publie » : les branches dans main, le contrôle, les zips, le lien fixe de chaque jeu (GitHub Pages) |
| `docs/installer-roblox.md` | Installer Roblox Studio, roblox-ts, Rojo et Claude (Windows, puis Mac) |
| `docs/suivi.md` | Où partent les joueurs : les étapes notées par les jeux, le petit serveur (`serveur/`) et sa page |
| `docs/pieges.md` | Les erreurs déjà faites, à ne pas refaire |
| `docs/tests/` | Comment tester un jeu, le format d'un rapport, et les audits (le dernier : `audit-complet-2026-12-02.md`, ses preuves dans `audit-2/`) |
| `docs/apprendre/` | Le cours TypeScript et roblox-ts d'un week-end, avec 10 exercices corrigés |
| `docs/recherche/` | Les résultats des missions de recherche (R1 à R3) |
| `.github/` | Le modèle de pull request et les actions : `verifier` (le contrôle), `pages.yml` (le lien fixe des jeux), `nettoyer-branches.yml` |
| `journal/` | Une ligne par session et par personne ; `demandes.md` pour ce qu'on attend des autres |
| `commun/coeur/` | Le cœur partagé en TypeScript pur (horloge, hasard, boucle collecter, améliorer, débloquer) |
| `commun/web/`, `commun/portails/` | L'affichage web et les SDK des portails (mission U2) |
| `commun/roblox/` | La base roblox-ts (mission U3) |
| `jeux/<nom>/` | Un jeu : `fiche.md`, `equilibrage.json`, `textes.fr.json`, `textes.en.json`, `coeur/`, `web/`, `roblox/`, `promo/` |

## Commandes

- `npm run verifier` : types, tests (cœur, web, portails, outils, corrigés), règles du cœur (lues avec l'API de TypeScript), construction et zips de chaque jeu web, compilation Roblox de `commun/` et de chaque `jeux/*/coeur` (le même contrôle que GitHub).
- `npm test` : les tests seulement.
- `npm run dev -- <jeu>` : lance un jeu dans le navigateur (`exemple` par défaut), sous Windows comme sous Linux ; `--host` pour l'ouvrir sur un téléphone.
- `npm run zip -- <jeu>` : un zip par portail dans `dist/` (CrazyGames, itch.io), avec les limites de taille vérifiées ; `npm run zips` : tous les jeux.
- `npm run roblox` : compile `commun/roblox/`, le cœur commun et le cœur de chaque jeu avec roblox-ts.
