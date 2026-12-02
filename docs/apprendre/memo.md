# Mémo : TypeScript, le cœur et roblox-ts sur une page

**Commandes** (à la racine) : `npm run verifier` (tout, avant chaque pull request) · `npm test` · `npm run types` · `npm run compiler --prefix commun/roblox` (le cœur en Luau).

**Types**

```ts
let n: number; let t: string; let b: boolean; const liste: string[] = [];
interface Joueur { nom: string; niveau: number; titre?: string }   // ? = facultatif
let cout: number | undefined;                                      // union : il faut tester
if (cout === undefined) return;                                    // après : cout est un number
function premier<T>(liste: T[]): T | undefined { for (const x of liste) return x; return undefined; }
type Intention = { type: "geste"; objet: string } | { type: "vendreTout" };   // union à étiquette
import { avancer } from "../commun/coeur/index.ts";  import type { Etat } from "...";
```

**Toujours** `===`, `??` (pas `||`), `for...of` (pas `for...in`), une comparaison dans les `if` (`> 0`, pas `if (n)`), `sort((a, b) => a - b)`.

**Le cœur** (`commun/coeur/`, `jeux/<nom>/coeur/`) : l'état entre, des valeurs sortent. Le temps et le hasard sont des paramètres. Aucun chiffre (`equilibrage.json`), aucun texte (`textes.*.json`). Interdits : `Math`, `typeof`, `null`, `JSON`, `console`, `Date`, `setTimeout`, expressions régulières, `.length`, `Object.keys`, `for...in`, `delete`, bibliothèques npm. À la place : `plancher`, `puissance`, `minimum`, `maximum`, `estFini`, `creerHasard`, `tirer`, `entre`, `avancer`. Détail : [docs/regles-coeur.md](../regles-coeur.md).

**roblox-ts** : `undefined` (pas `null`) · `liste.size()` · `math.floor` · `typeIs(x, "number")` · `pairs(objet)` · `print` · `os.time()` · `task.delay` · `HttpService.JSONEncode`. Variables refusées : `table`, `type`, `end`, `local`, `nil`... Pas de getters ni de setters.

**Roblox** : `nom.server.ts` = serveur, `nom.client.ts` = client, le reste = module. Le serveur décide ; le client envoie des intentions par `RemoteEvent` (`FireServer` / `OnServerEvent`, le joueur arrive en premier paramètre). Ce que le serveur met dans `Workspace`, `ReplicatedStorage` ou un attribut est copié chez les clients. Chaque champ reçu est vérifié (`typeIs`), le rythme est limité. `DataStore` : toujours dans `pcall` ; lecture ratée = ne rien écrire.

**Services** : `game.GetService("Players" | "RunService" | "ReplicatedStorage" | "DataStoreService" | "MarketplaceService" | "UserInputService" | "TweenService" | "HttpService" | "Workspace")`. Chaque image : `RunService.Heartbeat.Connect((dt) => collecter(etat, eq, avancer(horloge, dt)))`.

**Bloqué ?** Une erreur : corrige. La même deux fois : change de méthode. Trois fois : arrête et écris `BLOQUE :` dans `journal/demandes.md`.
