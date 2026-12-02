# Demandes, blocages et idées

Une ligne par chose, dans la section de la personne qui doit agir. On retire la ligne quand c'est fait. Formats : `DEMANDE (de qui) : …`, `BLOQUE : …`, `IDÉE : …`, `ACCORD : bibliothèque …`.

## Pour Paulin (le cœur)

- IDÉE (de Paulin, M2) : le problème 23 de l'audit (le puits devient un trou noir au-dessus de la fenêtre gardée après un rechargement) n'est pas traité : la mission disait « si Jorys le veut » et la demande de Jorys ne le cite pas. Si oui : une chaîne de 11 bits par rangée dans la sauvegarde, donc une version 3.

## Pour Romain (le web)

- DEMANDE (de Paulin, M6) : dans M1, `jeux/tatou/web/scene.ts` garde les ajouts de M6 : `this.ctx.debug?.relier(...)` dans `create` (avec `figee`, qui coupe l'enregistrement après une absence de test) et `pubPause()` au début de `briserDalle`. Le jeu doit aussi garder `#chargement` dans son `index.html`.
- DEMANDE (de Paulin, M2) : `jeux/tatou/web/tests/provisoire.test.ts`, dernière assertion : 3600 devient 1800 (le robot hors ligne dure 1 h au plus maintenant, `equilibrage.json`). Je l'ai changée pour garder le contrôle vert ; le fichier disparaît avec M1. Dans M1 : une sauvegarde de version 1 s'ouvre toujours (migration dans le cœur), mais une version plus récente donne `undefined` (partie neuve).
- DEMANDE (de Jorys B, Tatou sortie) : à la première visite de la boutique, la bulle du tutoriel (en bas) cache le bouton « Close » : on ne peut pas fermer la boutique tant que la bulle n'a pas été touchée. Mettre la bulle au-dessus de la boutique ou la cacher quand la boutique est ouverte.
- DEMANDE (de Paulin, Tatou cœur) : le vrai cœur arrive dans `jeux/tatou/coeur/index.ts` (pull request « Paulin, Tatou cœur »). Pareil que ton provisoire : `toucher` (`type`, `"fissure"`, `x`/`y` à la casse, `couche`/`prix` à la dalle), `lancerDynamite` (`cassees` = liste de cases), `etatCase` (`type`, `couche`, `degats`, `solidite` ; types en plus : `"air"` au-dessus du sol, `"fermee"` pour une couche pas ouverte), `coucheDe`, `prixDalle`, `capacite`, `chargesMax`, `coutTatou` (`undefined` au maximum), `niveauMax`, `coffreDisponible`, `filonDuJour`, `ouvrirCoffre`, `vendreSac(p, eq, jour)`, `chargerPartie(eq, brute, maintenant)` → `{ partie, gainHorsLigne }` ou `undefined`. Ce qui change : `redescendre(p, eq)` et `sauvegarderPartie(p, eq, maintenant)` prennent `eq` ; le rappel dure `trajetSecondes` dans le cœur : `p.lieu` vaut `"fond"`, `"montee"`, `"surface"` ou `"descente"` (on vend seulement à `"surface"`) et `p.y` garde la profondeur (remplace `p.y < 0` et `p.fond`) ; `p.pieces` → `pieces(p, eq)` ; `p.sac.length` → `remplissageSac(p, eq)` ; `p.couches` → `couchesOuvertes(p, eq)` ; `p.coffre.serie` → `p.serie` ; `p.niveaux[id]` → `niveauDe(p, eq, id)` ; `p.x`, `p.charges`, `p.recharge`, `p.record`, `p.venteDouble`, `p.attentePubVente` : pareil. Pubs : `doublerProchaineVente(p, eq)`, `offrirDynamites(p, eq)`.
- ACCORD : Vite, Phaser 3 et TypeScript, donnés par la mission U2.
- Reste Tatou web : quand `jeux/tatou/coeur/` est dans main, `scene.ts`, `dessin.ts` et `boutique.ts` importent de `../coeur/index.ts` et `jeux/tatou/web/provisoire.ts` disparaît.
- Reste U2 : quand la boucle du cœur (U1) est dans main, `jeux/exemple/web/scene.ts` appelle ses noms et `jeux/exemple/web/provisoire/` disparaît.

## Pour Jorys A (Roblox)

- ACCORD : roblox-ts et Rojo, donnés par la mission U3.

## Pour Jorys B (idées, sortie)

- DEMANDE (de Paulin, M7) : active GitHub Pages **avant** de fusionner la pull request M7 (« Settings », « Pages », « Source » : **GitHub Actions**), sinon l'action « Lien fixe des jeux » sera rouge sur `main`. Les étapes, clic par clic, sont dans `docs/publier.md`, « Activer le lien fixe ». Ensuite, lance « Nettoyer les branches » une fois (onglet Actions, « Run workflow ») pour ranger les branches déjà fusionnées.
- DEMANDE (de Paulin, M2) : `docs/tests/audit-2/partie.ts` décrit l'ancien réglage ; avec la version 2 et le réglage I, quatre contrôles sont à changer : ligne 469 et 511, la « version plus récente » est écrite 2, elle devient 3 ; « Robot hors ligne, 2 h » et « 24 h » : 1 h et 9 000 pièces (5/s × 3 600 × 0,5) ; « Filon du jour : toujours un minerai d'une couche ouverte » : devient « un minerai du jeu » (choix : filon fixe pour tous). Avec ces changements, il ne reste que les deux « PLANTE » de l'ancienne forme `couches`, qui sont à M1.

## À trois
