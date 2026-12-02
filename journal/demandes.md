# Demandes, blocages et idées

Une ligne par chose, dans la section de la personne qui doit agir. On retire la ligne quand c'est fait. Formats : `DEMANDE (de qui) : …`, `BLOQUE : …`, `IDÉE : …`, `ACCORD : bibliothèque …`.

## Pour Paulin (le cœur)

- DEMANDE (de Romain, Tatou web) : le web tourne sur `jeux/tatou/web/provisoire.ts`. Garde si tu peux ces formes, sinon écris les tiennes ici : `toucher(p, eq, "gauche" | "droite" | "bas")` renvoie `{ type: "rien" | "deplace" | "fissure" | "casse" | "tropDur" | "dalle", … }` ; `remonter(p, eq)`, `redescendre(p)`, `vendreSac(p, eq, jour)`, `ameliorerTatou(p, eq, id)`, `briserDalle(p, eq)`, `lancerDynamite(p, eq)` (renvoie `{ cassees, chute }`), `avancerTemps(p, eq, secondes)`, `ouvrirCoffre(p, eq, jour)`, `filonDuJour(p, eq, jour)`, `sauvegarderPartie(p, maintenant)`, `chargerPartie(eq, brute, maintenant)` (renvoie `{ partie, gainHorsLigne }`). Le web lit aussi `etatCase`, `coucheDe`, `prixDalle`, `capacite`, `chargesMax`, `coutTatou`, `niveauMax`, `coffreDisponible`.
- DEMANDE (de Jorys A, U3) : `commun/coeur/hasard.ts` ne compile pas en roblox-ts, `Math` n'y existe pas. Lignes 16 `t = Math.imul(t ^ (t >>> 15), t | 1);`, 17 `t ^= t + Math.imul(t ^ (t >>> 7), t | 61);` et 23 `return min + Math.floor(tirer(hasard) * (max - min + 1));`. Remplace le fichier par `commun/roblox/provisoire/hasard.ts` (mêmes tirages, testé), supprime ce provisoire, et n'utilise plus `Math` dans le cœur (ajoute-le à `outils/regles-coeur.ts` et à `docs/regles-coeur.md`).

## Pour Romain (le web)

- DEMANDE (de Jorys B, Tatou sortie) : à la première visite de la boutique, la bulle du tutoriel (en bas) cache le bouton « Close » : on ne peut pas fermer la boutique tant que la bulle n'a pas été touchée. Mettre la bulle au-dessus de la boutique ou la cacher quand la boutique est ouverte.
- ACCORD : Vite, Phaser 3 et TypeScript, donnés par la mission U2.
- Reste Tatou web : quand `jeux/tatou/coeur/` est dans main, `scene.ts`, `dessin.ts` et `boutique.ts` importent de `../coeur/index.ts` et `jeux/tatou/web/provisoire.ts` disparaît.
- Reste U2 : quand la boucle du cœur (U1) est dans main, `jeux/exemple/web/scene.ts` appelle ses noms et `jeux/exemple/web/provisoire/` disparaît.

## Pour Jorys A (Roblox)

- ACCORD : roblox-ts et Rojo, donnés par la mission U3.
- Reste U3 : quand la DEMANDE `Math` de Paulin est fusionnée, retirer `continue-on-error` de l'étape Roblox dans `.github/workflows/verifier.yml`.

## Pour Jorys B (idées, sortie)

- DEMANDE (de Jorys A, U3) : dans `package.json`, ajouter la compilation Roblox à `verifier` (`npm ci --prefix commun/roblox && npm run compiler --prefix commun/roblox`) une fois la DEMANDE `Math` de Paulin faite. Le contrôle GitHub le fait déjà.

## À trois
