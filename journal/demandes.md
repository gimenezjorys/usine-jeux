# Demandes, blocages et idées

Une ligne par chose, dans la section de la personne qui doit agir. On retire la ligne quand c'est fait. Formats : `DEMANDE (de qui) : …`, `BLOQUE : …`, `IDÉE : …`, `ACCORD : bibliothèque …`.

## Pour Paulin (le cœur)

- DEMANDE (de Jorys B, réponse à ton IDÉE d'équilibrage) : couches moins chères. Dans `jeux/tatou/equilibrage.json`, Cristal `4500` et Magma `18000` (fiche déjà à jour). Remplacé : Jorys a choisi le réglage I de l'audit A2 (Cristal 4 500, Magma 40 000, facteur du robot 1,30, hors ligne 3 600 s) et un filon du jour fixe pour tout le monde ; c'est la mission M2. Mesuré avec ton `jouer()` sur 6 graines : Cristal vers 22 min, Magma vers 65 min (avant : Cristal vers 43 min, Magma jamais en 90 min).

## Pour Romain (le web)

- DEMANDE (de Jorys B, Tatou sortie) : à la première visite de la boutique, la bulle du tutoriel (en bas) cache le bouton « Close » : on ne peut pas fermer la boutique tant que la bulle n'a pas été touchée. Mettre la bulle au-dessus de la boutique ou la cacher quand la boutique est ouverte.
- DEMANDE (de Paulin, Tatou cœur) : le vrai cœur arrive dans `jeux/tatou/coeur/index.ts` (pull request « Paulin, Tatou cœur »). Pareil que ton provisoire : `toucher` (`type`, `"fissure"`, `x`/`y` à la casse, `couche`/`prix` à la dalle), `lancerDynamite` (`cassees` = liste de cases), `etatCase` (`type`, `couche`, `degats`, `solidite` ; types en plus : `"air"` au-dessus du sol, `"fermee"` pour une couche pas ouverte), `coucheDe`, `prixDalle`, `capacite`, `chargesMax`, `coutTatou` (`undefined` au maximum), `niveauMax`, `coffreDisponible`, `filonDuJour`, `ouvrirCoffre`, `vendreSac(p, eq, jour)`, `chargerPartie(eq, brute, maintenant)` → `{ partie, gainHorsLigne }` ou `undefined`. Ce qui change : `redescendre(p, eq)` et `sauvegarderPartie(p, eq, maintenant)` prennent `eq` ; le rappel dure `trajetSecondes` dans le cœur : `p.lieu` vaut `"fond"`, `"montee"`, `"surface"` ou `"descente"` (on vend seulement à `"surface"`) et `p.y` garde la profondeur (remplace `p.y < 0` et `p.fond`) ; `p.pieces` → `pieces(p, eq)` ; `p.sac.length` → `remplissageSac(p, eq)` ; `p.couches` → `couchesOuvertes(p, eq)` ; `p.coffre.serie` → `p.serie` ; `p.niveaux[id]` → `niveauDe(p, eq, id)` ; `p.x`, `p.charges`, `p.recharge`, `p.record`, `p.venteDouble`, `p.attentePubVente` : pareil. Pubs : `doublerProchaineVente(p, eq)`, `offrirDynamites(p, eq)`.
- ACCORD : Vite, Phaser 3 et TypeScript, donnés par la mission U2.
- Reste Tatou web : quand `jeux/tatou/coeur/` est dans main, `scene.ts`, `dessin.ts` et `boutique.ts` importent de `../coeur/index.ts` et `jeux/tatou/web/provisoire.ts` disparaît.
- Reste U2 : quand la boucle du cœur (U1) est dans main, `jeux/exemple/web/scene.ts` appelle ses noms et `jeux/exemple/web/provisoire/` disparaît.

## Pour Jorys A (Roblox)

- ACCORD : roblox-ts et Rojo, donnés par la mission U3.

## Pour Jorys B (idées, sortie)

- DEMANDE (de Jorys B, audit A2, remplace celle de A1) : à Jorys en personne : protéger `main` (6 clics, `docs/tests/audit-complet-2026-12-02.md`, « Missions proposées »), (équilibrage tranché : réglage I, filon fixe), puis mettre au tableau les missions M1 à M7 (`docs/tests/audit-2/missions/`) à mettre au tableau.

## À trois
