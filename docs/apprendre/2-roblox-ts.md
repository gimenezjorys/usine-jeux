# 2. roblox-ts en un dimanche matin

roblox-ts traduit du TypeScript en **Luau**, le langage de Roblox. C'est ce qui permet au cœur de nos jeux (`commun/coeur/`, `jeux/<nom>/coeur/`) de tourner sur le web **et** sur Roblox sans être réécrit. Avant : [1-typescript.md](1-typescript.md). Installer les outils : [docs/installer-roblox.md](../installer-roblox.md). Le projet Roblox du dépôt : `commun/roblox/` et [docs/porter-sur-roblox.md](../porter-sur-roblox.md).

## 1. Ce qui change par rapport au TypeScript du web

roblox-ts n'a pas la bibliothèque standard de JavaScript (`"noLib": true` dans `commun/roblox/tsconfig.json`) : il la remplace par la sienne, calquée sur Luau. Un nom qui existe d'un côté seulement fait une erreur rouge de l'autre.

| Sur le web | En roblox-ts | Dans le cœur (les deux à la fois) |
|---|---|---|
| `null` | n'existe pas (Luau n'a que `nil`) | `undefined` |
| `liste.length` | `liste.size()` | ni l'un ni l'autre : `for...of`, ou `taille()` de l'exercice 3 |
| `texte.length`, `toUpperCase()`... | `texte.size()`, `upper()`, `sub()`, `split()` (les fonctions de Luau) | `+` et les gabarits `` `${x}` `` seulement |
| `map.size` | `map.size()` | un objet `{ [id: string]: number }` ou une liste |
| `Math.floor`, `Math.random` | `math.floor`, `math.random` | `plancher()`, `puissance()`... (`nombres.ts`) et `hasard.ts` |
| `typeof x === "number"` | `typeIs(x, "number")` | `estFini(x)` (`nombres.ts`), ou des types sûrs dès le départ |
| `Object.keys(objet)`, `for...in` | `for (const [cle, valeur] of pairs(objet))` | parcourir une liste de l'équilibrage (`for (const r of eq.ressources)`) |
| `JSON.parse`, `JSON.stringify` | `HttpService.JSONDecode`, `JSONEncode` | l'affichage lit le JSON et passe l'objet |
| `console.log` | `print`, `warn` | rien : le cœur renvoie des valeurs |
| `Date.now()` | `os.time()` (secondes), `os.clock()` | le temps est un paramètre |
| `setTimeout` | `task.delay(secondes, fonction)`, `task.wait()` | rien : l'affichage appelle le cœur |

Et encore :

- **Les tableaux commencent à 1 en Luau** : roblox-ts décale tout seul (`liste[0]` devient `liste[1]`). Mais un tableau ne doit pas avoir de trou : `[1, undefined, 3]` se casse en Luau.
- **Les classes** marchent (héritage compris), mais pas les getters et setters. Le cœur préfère des objets simples et des fonctions : ça se sauvegarde tel quel.
- **Les noms réservés** : une variable ou un paramètre ne peut pas s'appeler `table` ni `type` (ce sont des noms de Luau ; un **champ** `type`, lui, est permis : `intention.type`), ni porter un mot de Luau `end`, `local`, `nil`, `then`, `repeat`, `until`, `elseif`, `and`, `or`, `not`. Trouvé en écrivant l'exercice 5 : la variable `table` est devenue `lots`.
- **Vrai ou faux** : en Luau, `0` et `""` comptent comme vrais. Écris toujours la comparaison (`if (pieces > 0)`) : le sens est le même partout.
- **Le reste `%` d'un négatif** n'est pas le même en JavaScript (`-1 % 3` vaut `-1`) et en Luau (`2`). `plancher()` est écrit pour donner le même résultat des deux côtés ; ailleurs, évite `%` sur des négatifs.
- **Les nombres** sont les mêmes (des nombres à virgule sur 64 bits), et les opérations sur les bits (`>>>`, `&`, `|`, `^`) travaillent sur 32 bits des deux côtés : c'est ce qui permet à `hasard.ts` de tirer exactement la même suite.
- **Les imports** : un chemin relatif comme sur le web. Un fichier JSON s'importe aussi (`import reglages from "./reglages.json"`, dans `commun/roblox/src/serveur/main.server.ts`).

## 2. Le modèle de Roblox : serveur, client, réplication

Un jeu Roblox tourne à deux endroits :

- **Le serveur**, chez Roblox : un seul pour tous les joueurs d'une partie. Il a le dernier mot. Ses scripts vont dans `ServerScriptService` ; avec roblox-ts et Rojo, un fichier `nom.server.ts` devient un script serveur.
- **Le client**, sur la machine de chaque joueur : l'écran, les touches, la caméra. Un fichier `nom.client.ts` devient un script client (`StarterPlayerScripts`). Un fichier sans `.server` ni `.client` devient un module, utilisable par les deux.

**La réplication** : ce que le serveur met dans le monde (`Workspace`), dans `ReplicatedStorage`, dans un attribut (`joueur.SetAttribute("pieces", 40)`) ou une valeur (`IntValue`, `NumberValue`) est **copié chez tous les clients**. Ce qu'un client change chez lui reste chez lui. Exemples : exercices 1 (attribut) et 4 (`NumberValue`).

**Se parler** : un `RemoteEvent` placé dans `ReplicatedStorage`.

```ts
// client : demander
canal.FireServer({ type: "ameliorer", objet: "hache" });
// serveur : écouter. Le premier paramètre est ajouté par Roblox : c'est le vrai joueur.
canal.OnServerEvent.Connect((joueur, brut) => { /* vérifier brut, puis appeler le cœur */ });
// serveur vers client : canal.FireClient(joueur, ...) ou canal.FireAllClients(...)
```

Un `RemoteFunction` attend une réponse (`InvokeServer`, `OnServerInvoke`) : `commun/roblox/` s'en sert pour le coffre du jour et le classement. Le serveur n'appelle jamais `InvokeClient` : un client peut ne jamais répondre.

## 3. Ne jamais faire confiance au client

Un tricheur contrôle entièrement son client : il peut envoyer n'importe quoi, 1000 fois par seconde. Donc :

1. **Le client envoie une intention, jamais un résultat** : « je veux améliorer la hache », jamais « j'ai 5000 pièces ».
2. **Le serveur garde l'état** de chaque joueur (une `Map<Player, Etat>`) et appelle lui-même le cœur : `ameliorer(etat, eq, "hache")` paie et refuse si c'est trop cher.
3. **Le serveur vérifie chaque champ** reçu avec `typeIs` (un texte est bien un texte, l'objet existe).
4. **Le serveur limite le rythme** (pas plus de 12 intentions par seconde, par exemple).

C'est tout l'exercice 9. L'avantage du cœur pur : les règles du serveur sont exactement celles déjà testées par `npm test`.

## 4. Les services à connaître

On les prend avec `game.GetService("Nom")`, comme dans `commun/roblox/`.

| Service | Pour quoi |
|---|---|
| `Players` | Les joueurs : `PlayerAdded`, `PlayerRemoving`, `UserId` (la clé de sauvegarde) |
| `Workspace` | Le monde en 3D : les pièces (`Part`), ce qu'on voit |
| `ReplicatedStorage` | Ce que serveur et clients partagent : `RemoteEvent`, modules, valeurs |
| `ServerScriptService` | Les scripts du serveur (invisibles des clients) |
| `RunService` | `Heartbeat` : appelé à chaque image avec `dt` en secondes ; c'est là qu'on appelle `avancer()` puis `collecter()` |
| `DataStoreService` | La sauvegarde : `GetAsync`, `SetAsync`, `UpdateAsync`, toujours dans `pcall` (ça peut échouer). La vraie version, avec verrou et réessais : `commun/roblox/src/serveur/sauvegarde.ts` |
| `MarketplaceService` | Game Pass et Developer Products : `commun/roblox/src/serveur/achats.ts` |
| `UserInputService` | Touches, souris, écran tactile (côté client) |
| `TweenService` | Les animations douces (une porte qui s'ouvre) |
| `HttpService` | `JSONEncode`, `JSONDecode`, `GenerateGUID` |

## 5. Un même fichier pour les deux

```
commun/coeur/boucle.ts  ──>  Vite (web) : jeux/<nom>/web/ l'importe, le navigateur le lance
                        └──>  roblox-ts : commun/roblox/tsconfig.json l'inclut ("../coeur"), il devient boucle.luau
```

Ce qui garantit que ça marche :

- `npm run verifier` : les types, les tests, et `outils/regles-coeur.ts`, qui refuse dans le cœur ce que roblox-ts ne connaît pas (`Math`, `typeof`, `null`, `JSON`...).
- Le contrôle GitHub compile aussi le cœur avec roblox-ts (`npm run compiler --prefix commun/roblox`).
- Côté Roblox, le serveur fait le même travail que l'affichage web : il passe le temps et l'équilibrage au cœur.

```ts
// Un serveur Roblox qui fait tourner le cœur commun (exercice 10 en entier)
RunService.Heartbeat.Connect((dt) => {
  for (const [, etat] of parties) collecter(etat, eq, dt);
});
```

Maintenant, les [exercices 5 à 7](3-exercices/README.md).
