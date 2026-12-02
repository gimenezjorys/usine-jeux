# Roblox : Rojo, classement, verrou et achats fiables

Voie : Jorys A · Opus 5.5, moyen.

## But
`rojo serve` marche, le record arrive toujours au classement, un serveur qui plante ne bloque plus un joueur 30 minutes, et un achat fait hors du jeu est toujours donné.

## Ce qui existe déjà
Les modules serveur de `commun/roblox/src/serveur/` ; les problèmes 10, 13, 14, 15 et 31 de `docs/tests/audit-complet-2026-12-02.md`.

## À lire
Ces problèmes ; `commun/roblox/default.project.json` ; `sauvegarde.ts`, `classement.ts`, `achats.ts`, `main.server.ts` ; la doc actuelle de Roblox sur `ProcessReceipt` et `BindReceiptHandler` (create.roblox.com, classe MarketplaceService).

## À faire
1. `default.project.json` : retirer `partage` (le dossier `src/partage` n'existe pas, `rojo serve` refuse le projet) ou créer `src/partage/` avec un premier module.
2. `demarrerSauvegarde` prend un rappel `quandPart(joueur, donnees)`, appelé avant `parties.delete`, au départ du joueur comme à la fermeture du serveur ; `main.server.ts` y envoie le record.
3. `VERROU_PERIME = 3 * SAUVEGARDE_AUTO`, et le message d'expulsion dit vrai.
4. `traiterRecu` attend que la partie du joueur soit chargée (jusqu'à 60 s, `task.wait`) avant de répondre `NotProcessedYet` : Roblox ne redonne un reçu qu'à la visite suivante, et un achat fait hors du jeu arrive justement pendant le chargement.
5. `possedePass` passe par `UserOwnsGamePassAsync` (Roblox garde la réponse en cache) avec `reessayer`, pour voir aussi un pass acheté hors du jeu pendant la partie.
6. `docs/porter-sur-roblox.md` : une ligne sur `BindReceiptHandler` (l'alternative récente) et sur l'achat hors du jeu (prêté).

## Fichiers touchés
`commun/roblox/**`, `docs/porter-sur-roblox.md` (prêté).

## Fini quand
`npm run verifier` vert (rbxtsc compris) ; `rojo build default.project.json -o essai.rbxl` dans `commun/roblox` répond « Built project ».
