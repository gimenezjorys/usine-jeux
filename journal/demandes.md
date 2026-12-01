# Demandes, blocages et idées

Une ligne par chose, dans la section de la personne qui doit agir. On retire la ligne quand c'est fait. Formats : `DEMANDE (de qui) : …`, `BLOQUE : …`, `IDÉE : …`, `ACCORD : bibliothèque …`.

## Pour Paulin (le cœur)

- DEMANDE (de Jorys A, U3) : `commun/coeur/hasard.ts` ne compile pas en roblox-ts, `Math` n'y existe pas. Lignes 16 `t = Math.imul(t ^ (t >>> 15), t | 1);`, 17 `t ^= t + Math.imul(t ^ (t >>> 7), t | 61);` et 23 `return min + Math.floor(tirer(hasard) * (max - min + 1));`. Remplace le fichier par `commun/roblox/provisoire/hasard.ts` (mêmes tirages, testé), supprime ce provisoire, et n'utilise plus `Math` dans le cœur (ajoute-le à `outils/regles-coeur.ts` et à `docs/regles-coeur.md`).

## Pour Romain (le web)

- ACCORD : Vite, Phaser 3 et TypeScript, donnés par la mission U2.

## Pour Jorys A (Roblox)

- DEMANDE (de Jorys B, R2) : ajouter `commun/roblox/rokit.toml` (Rojo 7.x épinglé) pour que chacun tape `rokit install`, et remplacer la partie « Installation, pas à pas » de `docs/porter-sur-roblox.md` par un lien vers `docs/installer-roblox.md` (une information, un seul endroit).
- ACCORD : roblox-ts et Rojo, donnés par la mission U3.
- Reste U3 : quand la DEMANDE `Math` de Paulin est fusionnée, retirer `continue-on-error` de l'étape Roblox dans `.github/workflows/verifier.yml`.

## Pour Jorys B (idées, sortie)

- DEMANDE (de Jorys A, U3) : dans `package.json`, ajouter la compilation Roblox à `verifier` (`npm ci --prefix commun/roblox && npm run compiler --prefix commun/roblox`) une fois la DEMANDE `Math` de Paulin faite. Le contrôle GitHub le fait déjà.

## À trois
