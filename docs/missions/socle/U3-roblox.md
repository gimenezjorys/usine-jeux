# U3 : la base Roblox

Voie : Jorys A · Opus 5.5, effort élevé.

## But

`commun/roblox/` est un projet roblox-ts + Rojo qui compile `commun/coeur/` **sans le modifier**, et donne les briques serveur dont tout jeu Roblox a besoin.

## Ce qui existe déjà

Le cœur et ses règles (`docs/regles-coeur.md`), pensées pour roblox-ts.

## À lire

`docs/regles-coeur.md`, puis sur le web la documentation **actuelle** de roblox-ts et de Rojo (installation, partage d'un dossier TypeScript hors de `src/`).

## À faire

1. Projet roblox-ts dans `commun/roblox/` (son propre `package.json`, `default.project.json` de Rojo) qui importe `commun/coeur/`.
2. Si le cœur utilise une chose que roblox-ts refuse : n'y touche pas, écris une DEMANDE à Paulin avec la ligne exacte, et ajoute la règle à `docs/pieges.md`.
3. Modules serveur commentés : sauvegarde du joueur (DataStore, nouvelles tentatives, verrou de session, version et migration), récompense quotidienne, classement, achats (Developer Products et Game Passes, ProcessReceipt correct et idempotent). Ne jamais faire confiance au client.
4. `docs/porter-sur-roblox.md` : ce qui se réutilise (le cœur, l'équilibrage, les textes), ce qui se réécrit (affichage, interface, contrôles), et l'installation pas à pas (Node, roblox-ts, Rojo, Roblox Studio).
5. Ajoute la compilation roblox-ts à `npm run verifier` si elle tourne sans Roblox Studio.

## Fichiers touchés

`commun/roblox/**`, `docs/porter-sur-roblox.md`, `docs/pieges.md` (une ligne), `.github/workflows/verifier.yml` (prêté).

## Fini quand

`rbxtsc` compile `commun/roblox/` avec le cœur, sans erreur.
