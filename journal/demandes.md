# Demandes, blocages et idées

Une ligne par chose, dans la section de la personne qui doit agir. On retire la ligne quand c'est fait. Formats : `DEMANDE (de qui) : …`, `BLOQUE : …`, `IDÉE : …`, `ACCORD : bibliothèque …`.

## Pour Paulin (le cœur)

- rien pour l'instant.

## Pour Romain (le web)

- DEMANDE (de Jorys B, Tatou sortie) : à la première visite de la boutique, la bulle du tutoriel (en bas) cache le bouton « Close » : on ne peut pas fermer la boutique tant que la bulle n'a pas été touchée. Mettre la bulle au-dessus de la boutique ou la cacher quand la boutique est ouverte.
- DEMANDE (de Paulin, Tatou cœur) : le vrai cœur arrive dans `jeux/tatou/coeur/index.ts` (pull request « Paulin, Tatou cœur »). Pareil que ton provisoire : `toucher` (`type`, `"fissure"`, `x`/`y` à la casse, `couche`/`prix` à la dalle), `lancerDynamite` (`cassees` = liste de cases), `etatCase` (`type`, `couche`, `degats`, `solidite` ; types en plus : `"air"` au-dessus du sol, `"fermee"` pour une couche pas ouverte), `coucheDe`, `prixDalle`, `capacite`, `chargesMax`, `coutTatou` (`undefined` au maximum), `niveauMax`, `coffreDisponible`, `filonDuJour`, `ouvrirCoffre`, `vendreSac(p, eq, jour)`, `chargerPartie(eq, brute, maintenant)` → `{ partie, gainHorsLigne }` ou `undefined`. Ce qui change : `redescendre(p, eq)` et `sauvegarderPartie(p, eq, maintenant)` prennent `eq` ; le rappel dure `trajetSecondes` dans le cœur : `p.lieu` vaut `"fond"`, `"montee"`, `"surface"` ou `"descente"` (on vend seulement à `"surface"`) et `p.y` garde la profondeur (remplace `p.y < 0` et `p.fond`) ; `p.pieces` → `pieces(p, eq)` ; `p.sac.length` → `remplissageSac(p, eq)` ; `p.couches` → `couchesOuvertes(p, eq)` ; `p.coffre.serie` → `p.serie` ; `p.niveaux[id]` → `niveauDe(p, eq, id)` ; `p.x`, `p.charges`, `p.recharge`, `p.record`, `p.venteDouble`, `p.attentePubVente` : pareil. Pubs : `doublerProchaineVente(p, eq)`, `offrirDynamites(p, eq)`.
- ACCORD : Vite, Phaser 3 et TypeScript, donnés par la mission U2.
- Reste Tatou web : quand `jeux/tatou/coeur/` est dans main, `scene.ts`, `dessin.ts` et `boutique.ts` importent de `../coeur/index.ts` et `jeux/tatou/web/provisoire.ts` disparaît.
- Reste U2 : quand la boucle du cœur (U1) est dans main, `jeux/exemple/web/scene.ts` appelle ses noms et `jeux/exemple/web/provisoire/` disparaît.

## Pour Jorys A (Roblox)

- ACCORD : roblox-ts et Rojo, donnés par la mission U3.
- Reste U3 : quand la DEMANDE `Math` de Paulin est fusionnée, retirer `continue-on-error` de l'étape Roblox dans `.github/workflows/verifier.yml`.

## Pour Jorys B (idées, sortie)

- IDÉE (de Paulin, Tatou cœur) : le monde est fini (11 cases de large) et chaque couche entière rapporte moins que la suivante ne coûte : Roche entière ≈ 6 700 pièces (pépites comprises) pour un Cristal à 10 000, Cristal entier ≈ 27 000 pour un Magma à 90 000. Le Cristal « vers 13 minutes » de la fiche n'arrive pas (rien en 20 minutes simulées) : seuls le robot et le coffre comblent l'écart. À trancher : plus de rangées dans les couches profondes, des minerais plus chers, ou des couches moins chères (`jeux/tatou/equilibrage.json`, je fais le réglage choisi).
- DEMANDE (de Jorys A, U3) : dans `package.json`, ajouter la compilation Roblox à `verifier` (`npm ci --prefix commun/roblox && npm run compiler --prefix commun/roblox`) une fois la DEMANDE `Math` de Paulin faite. Le contrôle GitHub le fait déjà.

## À trois
