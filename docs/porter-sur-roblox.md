# Porter un jeu sur Roblox

Un jeu qui marche sur les portails passe sur Roblox sans réécrire ses règles : roblox-ts traduit le TypeScript du cœur en Luau, Rojo envoie le résultat dans Roblox Studio.

## Ce qui se réutilise tel quel

| Quoi | Où | Comment Roblox le lit |
|---|---|---|
| Le cœur commun | `commun/coeur/` | compilé par roblox-ts, rangé dans `ReplicatedStorage.coeur` |
| Le cœur du jeu | `jeux/<nom>/coeur/` | pareil, à côté |
| L'équilibrage | `jeux/<nom>/equilibrage.json` | `import equilibrage from "…/equilibrage.json"` : roblox-ts en fait une table Luau |
| Les textes | `jeux/<nom>/textes.fr.json`, `textes.en.json` | pareil ; Roblox traduit ensuite par sa propre traduction automatique si on veut |
| Sauvegarde, récompense du jour, classement, achats | `commun/roblox/src/serveur/` | modules serveur prêts, voir plus bas |

Condition : le cœur respecte `docs/regles-coeur.md` (en particulier : pas de `Math`, voir `docs/pieges.md`).

## Ce qui se réécrit

- **L'affichage** : Phaser n'existe pas sur Roblox. Le monde est en 3D (pièces, modèles), l'interface en `ScreenGui`.
- **Les contrôles** : Roblox gère déjà le déplacement du personnage ; on ajoute les touches et boutons propres au jeu (`ContextActionService`).
- **Le client et le serveur** : sur Roblox, le cœur tourne **sur le serveur** (le joueur ne peut pas tricher). Le client affiche et demande ; le serveur vérifie et décide, par des `RemoteFunction` / `RemoteEvent` (voir `main.server.ts`).
- **La pub et l'argent** : pas de SDK de portail. À la place, Game Passes et Developer Products (`achats.ts`), honnêtes, jamais pay-to-win pur.
- **La sauvegarde** : le `localStorage` du web devient le DataStore (`sauvegarde.ts`). Même numéro de version, mêmes migrations.

## Les briques de `commun/roblox/`

| Fichier | Ce qu'il fait |
|---|---|
| `sauvegarde.ts` | Charge et sauve la partie (UpdateAsync, nouvelles tentatives, verrou de session, version et migrations, sauvegarde auto chaque minute et à la fermeture du serveur). |
| `quotidien.ts` | Récompense du jour avec série, à l'heure du serveur. |
| `classement.ts` | Record dans un OrderedDataStore, top 10 en cache. |
| `achats.ts` | ProcessReceipt unique et idempotent (un reçu n'est jamais donné deux fois, PurchaseGranted seulement après sauvegarde, attend jusqu'à 60 s le chargement de la partie car un achat fait hors du jeu arrive à ce moment et Roblox ne redonne un reçu refusé qu'à la visite suivante), Game Passes redemandés à Roblox tant qu'ils ne sont pas vus. `MarketplaceService.BindReceiptHandler` est l'alternative récente à `ProcessReceipt` : on garde `ProcessReceipt` tant qu'un seul gestionnaire suffit. |
| `reessayer.ts` | Réessaie un appel Roblox qui échoue, avec une attente qui double. |
| `main.server.ts` | Branche le tout ; c'est le modèle que chaque jeu copie. |

Un jeu Roblox vit dans `jeux/<nom>/roblox/` avec la même forme que `commun/roblox/` : son `tsconfig.json` ajoute à `rootDirs` les dossiers du cœur du jeu et de `commun/roblox/src`, et son `default.project.json` (Rojo) range chaque dossier compilé (`out/…`) à sa place. Un fichier importé (`.ts` ou `.json`) doit être dans un `rootDirs` et sous un `$path` de Rojo, sinon roblox-ts refuse de compiler.

## Installation (une fois par ordinateur)

Suis [installer-roblox.md](installer-roblox.md). Rojo est épinglé dans `commun/roblox/rokit.toml` : dans ce dossier, `rokit install` puis `npm install`.

## Travailler (à chaque séance)

1. Terminal 1, dans le dossier Roblox : `npm run surveiller` (recompile à chaque enregistrement).
2. Terminal 2, même dossier : `rojo serve`.
3. Studio : ouvre une place vide (« Baseplate »), onglet « Plugins », bouton « Rojo », « Connect ». Le code arrive tout seul.
4. Pour tester la sauvegarde dans Studio : « Game Settings », « Security », coche « Enable Studio Access to API Services » (la place doit être publiée une fois, en privé).
5. « Play » pour essayer. Les messages `[usine]` dans la fenêtre « Output » signalent les problèmes de sauvegarde.

Le contrôle GitHub compile `commun/roblox/` et le cœur commun avec `rbxtsc` à chaque pull request : pas besoin de Studio pour savoir si le cœur commun passe. Le cœur d'un jeu (`jeux/<nom>/coeur/`) n'y est pas encore : `node docs/tests/audit-2/roblox-tatou.ts` le compile à part (audit A2).
