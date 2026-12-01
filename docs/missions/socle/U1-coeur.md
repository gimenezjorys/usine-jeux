# U1 : le cœur partagé

Voie : Paulin · Opus 5.5, effort moyen.

## But

`commun/coeur/` contient tout ce que les cinq jeux du top 5 partagent : la boucle « collecter, vendre, améliorer, débloquer une zone », pilotée seulement par un `equilibrage.json`, testée, et qui compilera telle quelle en roblox-ts.

## Ce qui existe déjà

`commun/coeur/` : `horloge.ts` (temps passé en paramètre), `hasard.ts` (hasard avec graine), `index.ts` (ce qui est exporté), et leurs tests dans `commun/coeur/tests/`. `npm run verifier` les vérifie.

## À lire

`docs/regles-coeur.md` (en entier, court), `commun/coeur/index.ts`.

## À faire

1. `ressources.ts` : un stock de ressources (ajouter, retirer, a assez).
2. `boucle.ts` : collecter (gain par seconde et par geste), vendre, améliorer un objet (coût qui monte selon une formule de l'équilibrage), débloquer une zone ; tout lit un objet d'équilibrage typé (`Equilibrage`), jamais un chiffre en dur.
3. `horsLigne.ts` : gains pendant l'absence, plafonnés (durée max lue dans l'équilibrage).
4. `sauvegarde.ts` : état → objet simple (sans classe), avec `version` et une fonction `migrer(ancien)`.
5. Un `equilibrage.exemple.json` dans `commun/coeur/` et les tests de chaque fichier (`node --test`).
6. Exporte tout dans `index.ts`.

## Noms partagés

Ceux exportés par `commun/coeur/index.ts` : les autres voies s'en servent. Les écrire dans `docs/regles-coeur.md`, section « Ce que le cœur exporte ».

## Fichiers touchés

`commun/coeur/**`, la section « Ce que le cœur exporte » de `docs/regles-coeur.md` (prêtée par cette mission).

## Fini quand

`npm run verifier` est vert, et un test joue 10 minutes simulées de la boucle d'exemple sans valeur négative ni NaN.
