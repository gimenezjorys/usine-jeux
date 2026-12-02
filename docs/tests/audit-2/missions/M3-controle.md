# Outils : un contrôle qui attrape tout

Voie : Jorys B · Opus 5.5, moyen.

## But
`npm run verifier` (et donc le contrôle GitHub) attrape tout ce que les deux audits ont fait passer à travers.

## Ce qui existe déjà
`outils/regles-coeur.ts` (recherche de texte), `npm run roblox` (seulement `commun/coeur`), `npm run build` (seulement le jeu d'exemple). La méthode qui compile Tatou pour Roblox : `docs/tests/audit-2/roblox-tatou.ts`. Problèmes 6, 7, 8, 28, 29.

## À lire
Les problèmes cités dans `docs/tests/audit-complet-2026-12-02.md` ; `outils/regles-coeur.ts` ; `package.json` ; `vite.config.ts` ; `docs/tests/audit-2/roblox-tatou.ts`.

## À faire
1. `outils/regles-coeur.ts` lit le code avec l'API de TypeScript : identifiants `Math`, `Date`, `console`, `JSON`, `globalThis`, `window`, `document`, `localStorage`, `performance`, `setTimeout`, `setInterval`, et aussi `null`, expressions régulières, `typeof`, `for…in`, `delete`, `get`, `class … extends`, imports non relatifs. Test : `outils/tests/trous/` avec les 9 cas du rapport, tous refusés.
2. `outils/roblox-jeux.ts` : pour chaque `jeux/*/coeur`, la compilation roblox-ts de `roblox-tatou.ts` (copie temporaire, `rootDirs`, `include`, `$path` de Rojo) ; ajoutée à `npm run roblox`.
3. `npm run verifier` construit et zippe chaque `jeux/*/web` (`npm run zip -- <jeu>`), avec les limites ; les zips restent hors du dépôt.
4. Les tests et les types de `docs/apprendre/3-exercices/corriges` entrent dans `npm test` et `npm run types`.
5. `npm run dev -- <jeu>` marche sous Windows comme sous Linux (`outils/dev.ts`).
6. README, « Commandes », à jour.

## Fichiers touchés
`outils/**`, `package.json`, `README.md` (« Commandes »).

## Fini quand
`npm run verifier` vert sur main, et rouge sur une branche d'essai qui contient un `/ab+c/` dans `jeux/tatou/coeur/` (essai non poussé).
