# Les règles du cœur

Le cœur (`commun/coeur/` et `jeux/<nom>/coeur/`) contient les règles du jeu. Il doit compiler **à la fois** pour le navigateur (TypeScript normal) et pour Roblox (roblox-ts, qui le traduit en Luau). D'où ces interdits.

| Interdit dans le cœur | Pourquoi | À la place |
|---|---|---|
| `document`, `window`, `localStorage`, Phaser, services Roblox | Le cœur ne sait pas où il tourne | L'affichage appelle le cœur et lui passe ce qu'il faut |
| `Date`, `performance`, `setTimeout`, `setInterval` | Le temps n'est pas le même partout, et les tests doivent pouvoir l'accélérer | Le temps écoulé est passé en paramètre (`horloge.ts`) |
| `Math.random` | Hasard non rejouable, différent sur Roblox | `hasard.ts` (hasard avec graine) |
| `null` | roblox-ts ne le gère pas (Luau n'a que `nil`) | `undefined` |
| Expressions régulières | Absentes de roblox-ts | Des fonctions de chaînes simples |
| `console` | Absent de Roblox | Rien : le cœur ne parle pas, il renvoie des valeurs |
| `JSON.parse`, `JSON.stringify` | Pas les mêmes sur Roblox | L'affichage lit le JSON et passe un objet au cœur |
| Classes avec héritage, getters, `for...in`, `delete` | Mal ou pas traduits par roblox-ts | Des objets simples et des fonctions |
| Tableaux à trous, `.length` qu'on modifie, index négatifs | Les tableaux Luau commencent à 1 et n'ont pas de trous | `push`, `filter`, `map`, `size()` côté Roblox via les fonctions du cœur |
| Imports de bibliothèques npm | Rien ne garantit qu'elles passent en roblox-ts | Tout est écrit dans le cœur |

Un doute : écris-le dans `docs/pieges.md` et teste avec la compilation roblox-ts (mission U3).

## Ce que le cœur exporte

Rempli par la mission U1 (une ligne par nom : ce qu'il fait).

- `avancer(horloge, secondes)` : fait passer le temps du jeu.
- `creerHasard(graine)`, `tirer(hasard)`, `entre(hasard, min, max)` : hasard rejouable.
