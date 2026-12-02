# 1. TypeScript en un samedi

Pour qui sait déjà un peu de JavaScript. Tous les exemples viennent de `commun/coeur/` : ouvre le fichier cité à côté. Ensuite : [2-roblox-ts.md](2-roblox-ts.md), puis les [exercices](3-exercices/README.md). La fiche d'une page : [memo.md](memo.md).

## Le programme

| Quand | Quoi |
|---|---|
| Samedi matin | Types, interfaces, unions, génériques (ce fichier, parties 1 à 5) |
| Samedi après-midi | Modules, mode strict, les 15 pièges, le cœur pur (parties 6 à 9), exercices 1 à 4 |
| Dimanche matin | [roblox-ts](2-roblox-ts.md), exercices 5 à 7 |
| Dimanche après-midi | Exercices 8 à 10 |

## 1. Pourquoi TypeScript

TypeScript, c'est du JavaScript avec des **types** : tu dis ce que contient chaque variable, et l'ordinateur vérifie **avant** de lancer le jeu. Une faute de frappe (`etat.stok`) ou un oubli (`undefined` pas géré) devient une erreur rouge dans l'éditeur au lieu d'un bug chez le joueur. `npm run types` lance cette vérification sur tout le dépôt.

## 2. Les types de base

```ts
let pieces: number = 0;          // nombre (entier ou à virgule, c'est le même type)
let nom: string = "hache";       // texte
let ouverte: boolean = true;     // vrai ou faux
let rien: undefined = undefined; // « pas de valeur » (on n'utilise jamais null, voir 2-roblox-ts.md)
const zones: string[] = ["foret"]; // tableau de textes
```

Le plus souvent tu n'écris pas le type : TypeScript le **devine** (`let pieces = 0` est un `number`). On l'écrit surtout pour les paramètres et ce que renvoie une fonction :

```ts
// commun/coeur/nombres.ts
export function minimum(a: number, b: number): number {
  return a < b ? a : b;
}
```

## 3. Les interfaces : la forme d'un objet

Une interface décrit un objet : ses champs et leur type.

```ts
// commun/coeur/horloge.ts
export interface Horloge {
  secondes: number;
  enPause: boolean;
  vitesse: number;
}
```

- Un champ **facultatif** prend un `?` : `version?: number` veut dire « un nombre, ou absent » (voir `SauvegardeBrute` dans `sauvegarde.ts`).
- Un objet dont on ne connaît pas les clés à l'avance s'écrit avec une **signature d'index** : `interface Stock { [id: string]: number }` (dans `ressources.ts`), qui accepte `{ bois: 12, pieces: 40 }`.
- `type` donne un nom à n'importe quel type (`type Id = string`). Pour un objet, préfère `interface`.

## 4. Les unions : « ceci ou cela »

`number | undefined` veut dire « un nombre ou rien ». TypeScript t'**oblige** à traiter le cas « rien » avant d'utiliser la valeur :

```ts
// commun/coeur/boucle.ts : undefined quand l'objet est au niveau maximum
const cout = coutAmelioration(etat, eq, "hache");
if (cout === undefined) return false; // après cette ligne, TypeScript sait que cout est un number
retirer(etat.stock, eq.monnaie, cout);
```

Ce tri s'appelle le **rétrécissement** (narrowing). Il marche avec `=== undefined`, `!== undefined`, et avec les fonctions « gardiennes » qui renvoient `x is number` :

```ts
// commun/coeur/nombres.ts
export function estFini(x: number | undefined): x is number {
  return x !== undefined && x + 0 === x && x - x === 0;
}
```

Une union de textes fixes remplace les « enum » : `type Portail = "crazygames" | "itch" | "local"`.

## 5. Les génériques : une fonction pour tous les types

Un **générique** (`<T>`) est un type « à remplir » au moment de l'appel. Le cœur s'en sert sans le dire : `eq.objets.find(...)` renvoie `ObjetEquilibrage | undefined` parce que `find` est déclaré `find(...): T | undefined` sur un `T[]`.

```ts
// Renvoie l'élément qui a cet id, ou undefined. Marche pour les objets, les zones, les ressources.
function trouverParId<T extends { id: string }>(liste: T[], id: string): T | undefined {
  return liste.find((element) => element.id === id);
}
const hache = trouverParId(eq.objets, "hache"); // ObjetEquilibrage | undefined
```

`T extends { id: string }` veut dire « n'importe quel type, pourvu qu'il ait un champ `id` texte ».

## 6. Les modules : import et export

Chaque fichier est un module. Ce qu'il partage est marqué `export` ; les autres fichiers le prennent avec `import`.

```ts
import { plancher } from "./nombres.ts";            // une fonction
import type { Equilibrage } from "./equilibrage.ts"; // seulement un type : disparaît à la compilation
```

- Dans ce dépôt, on écrit l'extension `.ts` dans les imports (Node lance le TypeScript directement).
- `commun/coeur/index.ts` rassemble tout ce que le cœur partage : **les autres zones n'importent que depuis `index.ts`**.

## 7. Le mode strict

`tsconfig.json` met `"strict": true`. Les trois vérifications qui comptent le plus :

- **`strictNullChecks`** : `undefined` n'entre pas dans un `number`. C'est ce qui force à gérer les unions de la partie 4.
- **`noImplicitAny`** : chaque paramètre a un type connu. Sinon il serait `any`, « n'importe quoi », et plus rien n'est vérifié.
- **`strictFunctionTypes`**, `strictPropertyInitialization` et les autres : moins visibles, ils ferment les trous restants.

`erasableSyntaxOnly` interdit en plus ce que Node ne sait pas effacer : `enum`, `namespace`, les paramètres de constructeur `private x`. On utilise des unions de textes et des objets simples à la place.

## 8. Les 15 pièges classiques

| # | Piège | Ce qui se passe | La bonne façon |
|---|---|---|---|
| 1 | `==` | `0 == ""` est vrai | Toujours `===` et `!==` |
| 2 | `any` | Plus aucune vérification | Un vrai type, ou `unknown` puis un test |
| 3 | `as` pour faire taire une erreur | Tu mens au compilateur, le bug arrive plus tard | `as` seulement pour un JSON qu'on sait juste (`as Equilibrage` dans les tests) |
| 4 | Lire une clé absente | `stock["or"]` vaut `undefined` mais TypeScript dit `number` | `stock[id] ?? 0` (`quantite()` dans `ressources.ts`) |
| 5 | Objets partagés | Deux variables, un seul objet : modifier l'un change l'autre | Copier quand on donne l'objet ailleurs (`sauvegarder()` copie) |
| 6 | Nombres à virgule | `0.1 + 0.2 !== 0.3` | Comparer avec un écart (`Math.abs(a - b) < 1e-9` dans les tests), arrondir à l'affichage |
| 7 | NaN contagieux | `NaN` + n'importe quoi = `NaN`, et `NaN !== NaN` | Filtrer à l'entrée (`estFini()` dans `ajouter()`) |
| 8 | `this` perdu | Une méthode passée en paramètre oublie son objet | Des fonctions simples qui prennent l'état en paramètre (tout le cœur) |
| 9 | `await` oublié | On reçoit une promesse au lieu de la valeur | `await` devant chaque appel `async` (jamais dans le cœur, qui n'attend rien) |
| 10 | `for...in` | Parcourt les clés, même héritées, et n'existe pas en roblox-ts | `for (const x of liste)` |
| 11 | Vrai ou faux implicite | `if (pieces)` est faux pour `0` | Comparer : `if (pieces > 0)` |
| 12 | `sort()` sur des nombres | `[10, 9].sort()` donne `[10, 9]` (tri de textes) | `sort((a, b) => a - b)` |
| 13 | JSON non vérifié | `JSON.parse` rend `any` : un champ manquant passe | Vérifier ce qu'on lit (`migrer()` et `charger()` dans `sauvegarde.ts`) |
| 14 | `||` au lieu de `??` | `0 || 5` donne `5` | `??` ne remplace que `undefined` (et null) |
| 15 | Muter pendant qu'on parcourt | Ajouter à un tableau dans son propre `for...of` | Construire un nouveau tableau (`filter`, `map`) |

## 9. Écrire un cœur pur et testable

Le cœur (`commun/coeur/`, `jeux/<nom>/coeur/`) contient les **règles** du jeu et rien d'autre. Les règles complètes : [docs/regles-coeur.md](../regles-coeur.md). Les quatre idées :

1. **L'état entre, des valeurs sortent.** Une fonction reçoit l'état et l'équilibrage, le modifie, renvoie ce qu'il faut afficher. `geste(etat, eq, "hache")` renvoie le gain ; l'affichage dessine « +1 ».
2. **Le temps est un paramètre.** Le cœur ne lit jamais l'heure. L'affichage appelle `avancer(horloge, dt)` puis `collecter(etat, eq, secondes)`. En test, on fait passer 10 minutes en une boucle (`tests/simulation.test.ts`).
3. **Le hasard a une graine.** `creerHasard(42)` donne toujours la même suite : un test qui échoue rate toujours de la même façon.
4. **Aucun chiffre en dur.** Les prix, gains et durées sont dans `equilibrage.json` ; le cœur lit l'objet `Equilibrage`.

Un test, avec `node:test` (lancés par `npm test`) :

```ts
// commun/coeur/tests/boucle.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { creerEtat, geste, quantite } from "../index.ts";
import { exemple } from "./exemple.ts";

test("un geste rapporte selon le niveau", () => {
  const eq = exemple();
  const e = creerEtat(eq);
  assert.equal(geste(e, eq, "hache"), 1);
  assert.equal(quantite(e.stock, "bois"), 1);
});
```

Écris le test **avant** ou **avec** la fonction : il décrit ce que la règle doit faire, et il le revérifie à chaque changement.
