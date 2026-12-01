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
| `achats.ts` | ProcessReceipt unique et idempotent (un reçu n'est jamais donné deux fois, PurchaseGranted seulement après sauvegarde), Game Passes vérifiés par Roblox. |
| `reessayer.ts` | Réessaie un appel Roblox qui échoue, avec une attente qui double. |
| `main.server.ts` | Branche le tout ; c'est le modèle que chaque jeu copie. |

Un jeu Roblox vit dans `jeux/<nom>/roblox/` avec la même forme que `commun/roblox/` : son `tsconfig.json` ajoute à `rootDirs` les dossiers du cœur du jeu et de `commun/roblox/src`, et son `default.project.json` (Rojo) range chaque dossier compilé (`out/…`) à sa place. Un fichier importé (`.ts` ou `.json`) doit être dans un `rootDirs` et sous un `$path` de Rojo, sinon roblox-ts refuse de compiler.

## Installation, pas à pas (une fois par ordinateur)

1. **Node.js** : sur [nodejs.org](https://nodejs.org), télécharge la version « LTS », installe-la en cliquant « Suivant » partout. Vérifie dans un terminal : `node -v` affiche un numéro.
2. **Roblox Studio** : sur [create.roblox.com](https://create.roblox.com), connecte-toi, clique « Start Creating », installe Studio.
3. **Rokit** (installe Rojo) : suis la page [github.com/rojo-rbx/rokit](https://github.com/rojo-rbx/rokit) (une ligne à coller dans le terminal), ferme et rouvre le terminal.
4. **Rojo** : dans le dossier `commun/roblox` (ou `jeux/<nom>/roblox`), tape `rokit add rojo-rbx/rojo`. Vérifie : `rojo --version`.
5. **Le plugin Rojo dans Studio** : tape `rojo plugin install`, puis redémarre Studio. Un bouton « Rojo » apparaît dans l'onglet « Plugins ».
6. **roblox-ts** : dans le même dossier, tape `npm install`. Il s'installe dans le projet, rien de global.

## Travailler (à chaque séance)

1. Terminal 1, dans le dossier Roblox : `npm run surveiller` (recompile à chaque enregistrement).
2. Terminal 2, même dossier : `rojo serve`.
3. Studio : ouvre une place vide (« Baseplate »), onglet « Plugins », bouton « Rojo », « Connect ». Le code arrive tout seul.
4. Pour tester la sauvegarde dans Studio : « Game Settings », « Security », coche « Enable Studio Access to API Services » (la place doit être publiée une fois, en privé).
5. « Play » pour essayer. Les messages `[usine]` dans la fenêtre « Output » signalent les problèmes de sauvegarde.

Le contrôle GitHub compile `commun/roblox/` avec `rbxtsc` à chaque pull request : pas besoin de Studio pour savoir si le cœur passe.
