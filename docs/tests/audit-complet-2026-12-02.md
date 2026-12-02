# Audit complet de la base (A1 + A2, 2 décembre 2026)

Combine A1 (`audit-2026-12-02.md`, gardé pour l'historique) et A2. Celui qui lit ce rapport n'a pas besoin d'ouvrir A1. Mission A2, Jorys B, session neuve. Tout a été relancé ; aucun fichier de code ni de données n'a été modifié. Les preuves se rejouent : [audit-2/README.md](audit-2/README.md).

## Verdict

**Note globale : 6 / 10. Pas prête pour un portail** : le jeu jouable tourne encore sur des règles provisoires (et plantera chez qui a déjà joué au passage au vrai cœur), la boutique ne se ferme pas au premier toucher, l'équilibrage ne tient ni une partie ni une semaine.
**À corriger d'abord, dans l'ordre :** 1. M1, le web sur le vrai cœur, avec l'ancienne sauvegarde qui ne plante plus et la boutique qui se ferme ; 2. Jorys protège `main` et choisit le réglage d'équilibrage, M2 l'applique ; 3. M3, un contrôle qui compile, construit et zippe Tatou.
**Ce qui tient à l'épreuve :** le cœur commun et celui de Tatou (65 800 gestes joués, pas un nombre faux, chaque pièce comptée), l'interface Portail (temps arrêté et son coupé pendant une pub, récompense donnée une fois, itch.io sans pub, SDK absent sans casse), la sauvegarde Roblox, et la discipline des documents.

## Les notes

| Partie | Note /10 | Pourquoi (3 lignes au plus) | Prêt ? | À corriger d'abord |
|---|---|---|---|---|
| Cœur commun | 8,5 | Pur, 28 tests, compilé pour Roblox à chaque PR, hasard rejouable ; toute la partie de Tatou passe par lui sans un nombre faux. Faiblesse : le contrôle de pureté n'est qu'une recherche de texte. | Oui | n° 7 (M3) |
| Web et portails | 7 | Mesuré : pendant une pub de 8 s, le robot ne gagne rien et le son se coupe ; récompense donnée une fois ; itch.io sans pub ; SDK absent, refusant ou désactivé : rien ne casse ; zips de 1,17 Mo. Mais une pub qui ne finit jamais fige le jeu, et rien n'accélère un test. | Oui | n° 19, 17 |
| Roblox | 4 | Sauvegarde solide (UpdateAsync, verrou, migrations, achats idempotents). Mais `rojo serve` refuse le projet, le cœur de Tatou est hors contrôle, record perdu, verrou de 30 min, achat hors du jeu à risque ; ni monde, ni interface, ni client. | Non (prévu : après le test des portails) | n° 10, 6 |
| Tatou cœur | 8 | Toute la fiche marche en vrai : 63 contrôles, 65 800 gestes, jusqu'au fond du monde ; une recharge garde tout ce que la fiche cite. Défauts : chargement trop crédule (charges, version), filon du jour instable. | Oui | n° 20, 21, 22 |
| Tatou web | 4 | 10 minutes au doigt sans une erreur de console, langue et rechargement justes. Mais il tourne sur `provisoire.ts`, la boutique ne se ferme pas au premier toucher, rien en portrait, et le passage au vrai cœur plantera chez qui a déjà joué. | Non | n° 1, 3, 2 |
| Tatou visuels | 3 | Rectangles et aplats, Tatou de 30 px, cases de 35 px, panneaux de prototype ; après un rechargement, le puits devient un grand trou noir. | Non pour « Full launch » ; acceptable sur itch.io | n° 12 (M5) |
| Tatou équilibrage | 4 | Le fichier n'est pas la fiche ; en une partie, 38 min sans nouvelle couche ; dès le 2e jour, le robot hors ligne rapporte plus que creuser (75 600 contre 30 050 pièces), et avec les prix de la fiche le monde entier se vide en 50 min de jeu. | Non | n° 4, 5 |
| Tatou fiches des portails | 7 | Honnêtes (IA déclarée, « No payments », contrôles exacts), images aux tailles annoncées. Mais captures et vidéo montrent le jeu provisoire et ses visuels actuels. | Oui pour itch.io ; à refaire après M5 pour CrazyGames | nouvelles captures après M1 |
| Tests et contrôle | 6 | Contrôle GitHub réel, vert sur ses 8 derniers passages. Mais il ne voit ni Tatou (Roblox, construction, zip) ni le navigateur, laisse passer 9 interdits, et `main` n'est pas protégée. | Non | n° 9, 6, 7, 8 |
| Règles et doc | 8 | Courtes, cohérentes, missions bien découpées, aucun lien mort. « Publie » est cité sans être défini, 4 pièges seulement. 2 erreurs de doc corrigées ici. | Oui | n° 16 |
| Structure comparée au Royaume | 6,5 | Même colonne vertébrale (règles, voies, missions, journaux, modèle de PR) et un contrôle GitHub que le Royaume n'a pas. Manquent « publie » et le lien fixe, le panneau Test, l'endurance, le nettoyage des branches, les pièges. | En partie | M7, M6 |
| **Globale** | **6** | Moyenne des onze parties. | **Non** | M1, puis M2 et M3 |

**La base n'est pas prête pour envoyer Tatou à un portail, parce que le jeu jouable n'utilise pas encore le vrai cœur (et plantera à ce passage chez qui a déjà joué), que la boutique ne se ferme pas au premier toucher et que l'équilibrage n'est pas réglé ; elle est prête pour ces corrections : le cœur, les pubs et les outils ont tenu à l'épreuve.**

## Les problèmes de A1 : où en sont-ils

Depuis A1, aucun fichier de code n'a changé (`git diff --stat c1a3886 HEAD -- jeux commun outils package.json vite.config.ts .github` est vide) : chaque problème de code est donc encore là ; les principaux ont été revérifiés en vrai.

| N° A1 | Toujours là ? | Preuve (A2) | N° ici |
|---|---|---|---|
| 1 | Oui | `grep -n provisoire jeux/tatou/web/*.ts` : `scene.ts`, `dessin.ts` et `boutique.ts` l'importent | 1 |
| 2 | Oui | Navigateur : 2 touchers sur « Fermer », le premier fait passer le tutoriel de 4 à 5 (capture 2) | 2 |
| 3 | Oui | `equilibrage.json` : Cristal 10 000, Magma 90 000 ; mesure refaite, mêmes chiffres que A1 | 4 |
| 4 | Oui | API GitHub : `"protected": false`, `"contexts": []` | 9 |
| 5 | Oui | `commun/roblox/out/` : aucun fichier de Tatou ; `roblox-tatou.ts` le compile à part (9 fichiers `.luau`, pas 10 comme l'écrivait A1) | 6 |
| 6 | Oui | Le fichier d'essai de A1, recopié : « Règles du cœur respectées. » | 7 |
| 7 | Oui | `npm run verifier` ne construit que `dist/exemple/local` | 8 |
| 8, 9 | Oui | Code identique | 13, 14 |
| 10 | Oui | Portrait 390 x 844 : image 390 x 219, case de 19 px, aucun message | 11 |
| 11 | Oui | Code identique ; case de 35 px à l'écran | 12 |
| 12 | Oui, et mesuré | 10 minutes au doigt : aucune pub de pause (la pub récompensée de 3,8 min repousse celle de l'Argile, à 5,2 min) | 18 |
| 13 | Oui, et plus | `partie.ts` : 9 999 charges acceptées ; la recharge perd aussi le compte à rebours de la dynamite | 20 |
| 14, 15, 16 | Oui | Code identique | 25, 26, 27 |
| 17 | Oui | 9 tests des corrigés passent, lancés par aucun contrôle | 28 |
| 18, 19 | Oui | Code identique | 29, 30 |
| 20 | Remplacé | La doc officielle se lit maintenant : `ProcessReceipt` reste valable (« legacy »), `BindReceiptHandler` existe à côté ; le vrai risque est ailleurs | 15, 31 |
| 21 | Corrigé par A1 | README, `docs/pieges.md` n° 1 et tableau des missions justes | — |

A1 disait aussi « 35 tests » pour le cœur de Tatou : il y en a 28 (68 en tout : 28 cœur commun, 5 web, 4 portails, 28 Tatou, 3 provisoire).

## Les mécanismes, en vrai

### Tests et contrôle (`audit-2/sorties/controle.txt`)
- `npm ci` : 22 paquets, 0 faille, 3,4 s. `npm run verifier` : code 0 en 9,7 s, **68 tests sur 68**, « Règles du cœur respectées », construction du seul jeu d'exemple, `rbxtsc` sans erreur.
- `npm ci --prefix commun/roblox && npm run compiler --prefix commun/roblox` : 15 fichiers `.luau`, tous du cœur commun et des modules serveur ; **le cœur de Tatou n'est pas compilé** (attendu par la mission : oui ; obtenu : non).
- `node docs/tests/audit-2/roblox-tatou.ts` (copie hors du dépôt, Tatou ajouté) : code 0, **9 fichiers `.luau` pour Tatou, aucune erreur**. Le cœur de Tatou passe donc roblox-ts ; il manque seulement qu'on le vérifie à chaque PR.
- `JEU=tatou npx vite build` et `npm run zip -- tatou` : 1,23 Mo de JavaScript (331 Kio compressé), 2 zips de 1,17 Mo et 2 fichiers ; le SDK CrazyGames est dans le zip CrazyGames seulement.
- GitHub : 55 passages du contrôle depuis le début, les 8 derniers verts ; `main` n'est pas protégée.
- **Verdict : le contrôle tourne vraiment, mais il ne regarde pas les jeux.**

### Le cœur de Tatou, sans écran (`partie.ts`, `audit-2/sorties/partie.txt`)
Une partie jouée avec `jeux/tatou/coeur/index.ts` et le vrai `equilibrage.json`, du premier toucher au fond du monde (rangée 279), en 3 touchers par seconde : **65 800 gestes, et après chacun** : aucun nombre négatif ni faux, sac jamais au-dessus de sa capacité, Tatou jamais dans la roche ni en l'air, et chaque pièce expliquée (vente = somme des minerais × prix, achat = prix affiché, robot = gain par seconde × temps). Bilan final : 4 386,33 pièces = 213 681 gagnées − 209 295 dépensées, au centime.
- **Réussi (57 contrôles sur 63)** : partie neuve conforme à la fiche (force 1, sac de 8, 1 dynamite, 1 % de pépite) ; fissure puis casse ; minerai perdu sac plein ; rappel de 2 s sans geste ni vente en route ; vente avec filon × 2 ; chaque amélioration donne son effet (griffes +1, sac +4, lampe +0,2 point, dynamite +1 charge remplie, robot +0,5/s) ; dynamite 3 x 3, charge rendue en 45 s, gardée quand rien ne casse ; chaque couche s'ouvre ; « trop dur » au Magma avec des griffes de niveau 1 ; dalle sans prix au fond du monde ; niveau maximum refusé ; pubs « Vente × 2 » et « +3 dynamites » ; coffre (100 × couches², +10 % par jour, 7 jours au plus, remis à 1 après un trou, rien si l'horloge recule) ; robot hors ligne (2 h : 18 000 pièces pour un robot de niveau 10 ; 24 h : plafonné à 2 h ; horloge qui recule : 0) ; 41 recharges sans rien perdre de ce que cite la fiche ; sauvegardes vides, négatives, en texte, `null`, version 0 : refusées ou corrigées sans casse.
- **Échoué (6, dont 2 pour le même plantage)** : l'ancienne sauvegarde du web **fait planter** `chargerPartie` (n° 3) ; une sauvegarde trafiquée donne 9 999 charges sur 10 (n° 20) ; une version 2 est lue comme une version 1 (n° 21) ; le filon du jour change quand on ouvre une couche (n° 22) ; la recharge perd l'attente de la pub et le compte à rebours de la dynamite (n° 20).
- Temps de jeu (graine 3, ce joueur achète chaque amélioration une fois) : Argile 1,1 min, Roche 12,4, Cristal 44,8, Magma 203,6 ; fond du monde à 217,6 min. Comparaison avec la fiche : section « L'équilibrage ».
- **Verdict : le cœur fait tout ce que dit la fiche ; il faut le blinder au chargement.**

### La version web, dans un navigateur (`navigateur.ts`, `audit-2/sorties/navigateur-*.txt`, `audit-2/captures/` 1 à 4)
Playwright, Chromium, 844 x 390, `hasTouch`, `isMobile`, `page.touchscreen.tap`, `deviceScaleFactor: 1`. Le jeu ne permet pas d'accélérer le temps : **10 vraies minutes** (n° 17). Le joueur scripté creuse en serpentin, remonte, vend, n'achète que ce qui laisse de quoi payer la dalle.
- Chargement : 0,5 s jusqu'à « chargementFin », **1 203 Kio** téléchargés (servis sans compression). Avec un réseau simulé : 1,2 s en local, **2,2 s en 4G, 7,4 s en 3G rapide**, écran vide pendant ce temps (n° 34).
- Tutoriel : 5 étapes, fini à 5/5. **Boutique : il faut 2 touchers sur « Fermer »** ; le premier tombe sur la bulle et fait passer le tutoriel de 4 à 5 (capture 2, n° 2).
- Après 10 minutes : 24 allers-retours, 3 pubs « Vente × 2 », dynamite utilisée (capture 4 : 0/1, bouton « +3 dynamites » proposé), **Argile ouverte vers 5,2 min**, record 65 m. **Zéro erreur ni avertissement dans la console.**
- Page rechargée : mêmes pièces, record, couches et niveaux. Bouton de langue : titre « Tatou Digs Deep », langue gardée, partie intacte (capture 3). Mais le puits au-dessus de Tatou est devenu un trou noir de 11 cases (n° 23), et le filon affiché est passé du Cuivre au Fossile dans la même journée (captures 1 et 4, n° 22).
- Images par seconde (rendu logiciel, donc pessimiste) : 16, et 11 avec un processeur 4 fois plus lent (n° 35). Portrait : toujours injouable (n° 11).
- **Verdict : le jeu tourne sans une erreur, mais ce n'est pas encore le vrai Tatou.**

### Les pubs (`audit-2/sorties/navigateur-pubs.txt`, `audit-2/captures/` 5 et 6)
Le zip CrazyGames avec un faux SDK v3 réglable (mêmes appels que le vrai : `requestAd`, `adStarted`, `adFinished`, `adError`, `data`, `muteAudio`), une partie prête à la surface avec un robot à 10 pièces par seconde.

| Cas | Attendu | Obtenu | Verdict |
|---|---|---|---|
| SDK accepté, pub de 8 s, bouton touché deux fois | une seule pub, récompense une fois, temps et son arrêtés | 1 seule demande ; son coupé à 28,7 s, rendu à 36,7 s ; **sur 11,4 s dont 8 s de pub, +65 pièces** : 34 de robot (3,4 s) et 32 de vente doublée (16 × 2), au lieu de 146 si le temps avait couru | Juste |
| SDK qui refuse (`adError`) | rien de donné, le jeu continue | aucune récompense, vente normale, jeu qui tourne | Juste |
| SDK absent (adresse bloquée, comme un bloqueur de pub) | le jeu tourne sans pub | aucun bouton de pub, sauvegarde du navigateur ; un avertissement en console (attendu) | Juste |
| SDK désactivé (`disabled`) | aucun bouton de pub | aucune demande | Juste |
| Le portail coupe le son | muet du début à la fin | muet à 0,4 s, toujours muet après la pub | Juste |
| Pub commencée qui ne finit jamais | le jeu reprend un jour | **temps arrêté pour toujours** (plus aucune sauvegarde automatique), son coupé pour toujours, plus aucune pub possible | Faux (n° 19) |
| Pub de pause (scénario `pause`) | après la dalle, jamais en plein geste | demandée 1,4 s après la dalle, une fois, son coupé 3 s ; 150 pièces payées ; elle arrive juste quand les gestes reprennent | Juste, à affiner (n° 33) |
| itch.io | aucune pub, aucun appel à CrazyGames | 0 requête, pas d'écran de pub, aucun bouton (capture 6), console vide | Juste |

### Roblox (`audit-2/sorties/roblox.txt`)
- Compilation : voir plus haut (commun : oui ; Tatou : oui à part, non dans le contrôle).
- **Rojo 7.7.1** (celui de `rokit.toml`) : `rojo build` et `rojo serve` dans `commun/roblox` **refusent le projet** (« `$path` … `out/roblox/src/partage` »), car ce dossier n'existe pas (n° 10). Le test n° 6 de `docs/installer-roblox.md` et l'étape 2 de `docs/porter-sur-roblox.md` échouent donc chez tout le monde. Sans `partage`, la place se construit, Tatou compris.
- Relecture contre la doc actuelle (create.roblox.com, lue le 2 décembre 2026) :
  - **DataStore** : toujours `UpdateAsync`, nouvelle lecture si la clé a changé, `userIds` passés ; une écriture par joueur et par minute, loin du budget (60 + 40 × joueurs par minute) et de 4 Mo par clé. Juste.
  - **Verrou de session** : pris et rafraîchi dans `UpdateAsync`, refus d'écrire sans le verrou, sauvegarde en retard annulée après le départ. Juste, sauf le délai de 30 min (n° 14).
  - **ProcessReceipt** : un seul gestionnaire, reçu gardé, `PurchaseGranted` après la sauvegarde, idempotent : conforme. Mais la doc dit qu'un reçu laissé en `NotProcessedYet` n'est redonné **qu'à la visite suivante** (ou au prochain achat) ; or nous répondons `NotProcessedYet` tant que la partie charge, et un achat fait hors du jeu (vitrine de la page du jeu, en cours de déploiement depuis septembre 2026) arrive justement à l'entrée (n° 15). `BindReceiptHandler` existe à côté ; rien n'oblige à changer.
  - **Game Passes** : `UserOwnsGamePassAsync` est lu une fois, sans nouvel essai, et notre liste ne voit pas un pass acheté hors du jeu pendant la partie (n° 31).
  - **OrderedDataStore** : écriture seulement si le record monte, top relu toutes les 2 min (budget : 5 + 2 × joueurs). Juste, sauf l'envoi du record (n° 13).
- **Ne se vérifie pas sans Roblox Studio** : les vrais appels DataStore (place publiée, « API Services » coché), le verrou entre deux serveurs, `BindToClose`, un achat de test (en Robux réels), la synchronisation Rojo. Exécuter le Luau produit hors de Studio (avec Lune) a été tenté ; le garde-fou de la session l'a refusé : à faire sur un ordinateur de l'équipe.
- **Pour un vrai jeu, il manque** : le monde (le puits en pièces 3D), l'interface (`ScreenGui` : pièces, sac, boutique), les contrôles (toucher une case, `ContextActionService`), les `RemoteEvent` des gestes (seuls le coffre et le classement existent), `jeux/tatou/roblox/` avec son `tsconfig` et son projet Rojo, et une façon de tester sans Studio. Au moins 3 missions Opus, après le test des portails.

## Tous les problèmes (A1 encore vrais + nouveaux)

| N° | Venu de | Gravité | Où | Ce qu'on voit | Preuve | Correction proposée | Voie |
|---|---|---|---|---|---|---|---|
| 1 | A1 n° 1 | bloquant | `jeux/tatou/web/scene.ts:19`, `dessin.ts:6`, `boutique.ts:7` | Le web joue `provisoire.ts`, pas `jeux/tatou/coeur/` | `grep -n provisoire jeux/tatou/web/*.ts` | Brancher le vrai cœur (M1) | Romain |
| 2 | A1 n° 2 | bloquant | `scene.ts:404`, `boutique.ts:38` | La bulle du tutoriel couvre « Fermer » : 2 touchers pour fermer la boutique | Navigateur, capture 2 | Cacher la bulle quand la boutique est ouverte (M1) | Romain |
| 3 | A2 | bloquant | `jeux/tatou/coeur/partie.ts:154`, `jeux/tatou/web/scene.ts:63-65` | La sauvegarde écrite aujourd'hui (`"couches": 1`, même clé, même enveloppe) fait planter le vrai cœur : `TypeError: couches.includes is not a function`, sans `try`, donc écran figé à chaque lancement | `partie.ts`, section 5 | Enveloppe en version 2 et `try`/`catch` autour du chargement (M1) | Romain |
| 4 | A1 n° 3 | important | `jeux/tatou/equilibrage.json` | Cristal 10 000 et Magma 90 000 (la fiche : 4 500 et 18 000) ; en une partie, le Magma n'arrive jamais en 90 min | `audit-2/sorties/equilibrage.txt` | Le réglage choisi par Jorys (M2) | Paulin |
| 5 | A2 | important | `equilibrage.json` (robot, `horsLigne`) | Sur 2 parties de 10 min par jour, le robot hors ligne rapporte 23 400 pièces le 1er jour, puis 75 600 à 117 000 par jour, contre 9 600 à 57 000 pour les ventes ; le fond du monde est atteint 2 parties après l'ouverture du Magma : au 3e jour avec les prix de la fiche | Section « L'équilibrage » | Robot à × 1,30 par niveau, hors ligne 1 h, Magma plus cher (M2) | Paulin |
| 6 | A1 n° 5 | important | `commun/roblox/tsconfig.json`, `package.json` | Le cœur de Tatou n'est jamais compilé pour Roblox par le contrôle | `audit-2/sorties/controle.txt` | `outils/roblox-jeux.ts` (M3) | Jorys B |
| 7 | A1 n° 6 | important | `outils/regles-coeur.ts` | 9 interdits passent (`const M = Math`, `/ab+c/`, `for…in`, `delete`, `globalThis`, imports…) | Fichier d'essai de A1 : « Règles du cœur respectées. » | Lire le code avec l'API de TypeScript (M3) | Jorys B |
| 8 | A1 n° 7 | important | `package.json`, `vite.config.ts:8` | `verifier` ne construit ni ne zippe Tatou | `audit-2/sorties/controle.txt` | Construire et zipper chaque jeu (M3) | Jorys B |
| 9 | A1 n° 4 | important | GitHub, `main` | `main` n'est pas protégée | API : `"protected": false` | 6 clics (« Ce que Jorys fait en personne ») | Jorys |
| 10 | A2 | important | `commun/roblox/default.project.json:16` | `rojo serve` et `rojo build` refusent le projet : `out/roblox/src/partage` n'existe pas | `audit-2/sorties/roblox.txt` | Retirer `partage` ou créer `src/partage/` (M4) | Jorys A |
| 11 | A1 n° 10 | important | `jeux/tatou/web/` | En portrait, image de 390 x 219, cases de 19 px, aucun message | Navigateur, « mesures » | Écran « Tourne ton téléphone » (M1) | Romain |
| 12 | A1 n° 11 | important | `jeux/tatou/web/` | Jeu réduit à 0,54 : textes de 18 px vus à 10 px, cases de 35 px (moins que les 44 px d'un doigt) | Captures | Textes à 24 px, cases de 80 (M5) | Romain |
| 13 | A1 n° 8 | important | `commun/roblox/src/serveur/main.server.ts` | Le record part dans un `PlayerRemoving` qui peut passer après celui de la sauvegarde : record perdu ; rien à la fermeture | Relecture | Rappel `quandPart` (M4) | Jorys A |
| 14 | A1 n° 9 | important | `sauvegarde.ts:14` | `VERROU_PERIME = 30 * 60` : un serveur qui plante bloque le joueur jusqu'à 30 min | Relecture | 3 × la sauvegarde auto (M4) | Jorys A |
| 15 | A2 | important (Roblox) | `achats.ts:31` | `NotProcessedYet` tant que la partie charge ; Roblox ne redonne le reçu qu'à la visite suivante : un achat fait hors du jeu peut ne jamais être donné | Doc MarketplaceService et Developer Products | Attendre la partie (jusqu'à 60 s) avant de répondre (M4) | Jorys A |
| 16 | A2 | important | `CLAUDE.md`, `.github/` | « Publie » cité sans procédure ; aucun lien fixe pour les testeurs ; 7 branches restent sur GitHub à côté de `main` | Comparaison au Royaume | `docs/publier.md`, GitHub Pages, « Nettoyer les branches » (M7) | Jorys B |
| 17 | A2 | important | `commun/web/` | Rien n'accélère le temps du jeu : un test de 10 minutes dure 10 minutes ; aucun accès à l'état pour un script | Navigateur | Panneau `?debug=1` (M6) | Romain |
| 18 | A1 n° 12 | mineur | `commun/portails/reglages.json` | Notre minuterie de 180 s s'ajoute à celle du SDK ; en 10 min, aucune pub de pause | Navigateur | 0 pour CrazyGames (M6) | Romain |
| 19 | A2 | mineur | `commun/portails/portail.ts:72` | Une pub commencée qui ne répond jamais fige le temps et coupe le son pour toujours ; plus aucune pub | Faux SDK, cas « jamais » | Délai de garde de 120 s (M6) | Romain |
| 20 | A1 n° 13 + A2 | mineur | `jeux/tatou/coeur/partie.ts:163` | Charges non plafonnées au chargement (9 999) ; `attentePubVente`, `venteDouble` et le compte à rebours de la dynamite perdus à la recharge | `partie.ts` | Sauvegarde version 2 (M2) | Paulin |
| 21 | A2 | mineur | `jeux/tatou/coeur/partie.ts:137` | Une sauvegarde de version 2 est lue comme une version 1 | `partie.ts` | Refuser une version plus récente (M2) | Paulin |
| 22 | A2 | mineur | `jeux/tatou/coeur/quotidien.ts:31`, `jeux/tatou/fiche.md:68` | Le filon du jour change quand une couche s'ouvre (267 jours sur 365) ; la fiche le dit « le même pour tout le monde » | `partie.ts` ; captures 1 et 4 | Choix de Jorys : filon fixe, ou fiche corrigée (M2) | Paulin |
| 23 | A2 | mineur | `jeux/tatou/coeur/partie.ts:165` (`videJusque`), `dessin.ts` | Après un rechargement, tout le puits au-dessus de la fenêtre gardée devient un trou noir de 11 cases | Capture 3 | Garder les cases creusées (11 bits par rangée), si Jorys le veut (M2) | Paulin |
| 24 | A2 | mineur | `scene.ts` (`regarderPubVente`, `regarderPubDynamites`) | Les pubs écrivent dans la partie au lieu d'appeler `doublerProchaineVente` et `offrirDynamites` | Relecture | Avec le vrai cœur (M1) | Romain |
| 25 | A1 n° 14 | mineur | `scene.ts` (`dire`) | Le message du coffre s'écrit sur le titre de la boutique | Code identique | M1 | Romain |
| 26 | A1 n° 15 | mineur | `jeux/tatou/web/` | Aucun bouton pour couper le son | Code identique | M1 | Romain |
| 27 | A1 n° 16 | mineur | `scene.ts:81` | Onglet caché : le robot ne gagne rien | Code identique | M1 | Romain |
| 28 | A1 n° 17 | mineur | `package.json` | Les 9 tests des corrigés de R4 ne sont lancés par aucun contrôle | `audit-2/sorties/controle.txt` | M3 | Jorys B |
| 29 | A1 n° 18 | mineur | `package.json` (`dev`) | `JEU=tatou npm run dev` ne marche pas sous Windows | Syntaxe du shell | `npm run dev -- tatou` (M3) | Jorys B |
| 30 | A1 n° 19 | mineur | `commun/roblox/src/serveur/quotidien.ts` | Deux récompenses du jour (celle de `commun/roblox` et le coffre de Tatou) | Relecture | À trancher dans la mission Tatou Roblox | Jorys A |
| 31 | A2 | mineur | `achats.ts` (`verifierPasses`) | Un seul essai pour lire les passes ; un pass acheté hors du jeu pendant la partie n'est pas vu | Doc `UserOwnsGamePassAsync` (réponse en cache, mise à jour « eventually ») | `UserOwnsGamePassAsync` à chaque besoin, avec `reessayer` (M4) | Jorys A |
| 32 | A2 | mineur | `docs/pieges.md` | 4 pièges ; le Royaume en a appris 69, dont une dizaine valent ici | Comparaison | M7 | Jorys B |
| 33 | A2 | mineur | `scene.ts` (`briserDalle`) | La pub de pause arrive à la fin des 1,2 s bloquées, quand le joueur reprend ses gestes | Scénario `pause` | La lancer au début de l'animation (M6) | Romain |
| 34 | A1 oubli 7 + A2 | mineur | `commun/web/lancer.ts` | Pas d'écran de chargement : 2,2 s d'écran vide en 4G, 7,4 s en 3G rapide | Navigateur, « mesures » | Barre de progression (M6) | Romain |
| 35 | A1 oubli 4 + A2 | mineur | `jeux/tatou/web/dessin.ts` (`dessinerPuits` dans `update`) | Tout le puits redessiné à chaque image : 16 images/s en rendu logiciel, 11 avec un processeur 4 fois plus lent | Navigateur, « mesures » | Redessiner quand une case change (M5) ; mesurer sur un vrai téléphone d'entrée de gamme | Romain |
| 36 | A1 oubli 5 | mineur | `jeux/tatou/textes.*.json` | FR et EN seulement (le Royaume a ajouté l'espagnol) | — | ES, PT, DE après le test des portails | Jorys B |
| 37 | A1 oubli 6 | mineur | `jeux/tatou/promo/itchio.md` | Rien sur la confidentialité (le jeu ne collecte rien) | — | Une ligne dans la page itch.io (mission de sortie) | Jorys B |

## La structure comparée au Royaume

Lu dans `jeu-du-royaume` (clone en lecture seule) : `CLAUDE.md`, `README.md`, `docs/missions/README.md`, `docs/publier.md`, `docs/portails.md`, `docs/pieges.md`, `docs/tests/README.md`, `journal/`, `.github/`, les scripts de `package.json`, la liste des dossiers.

| Élément | Le Royaume | usine-jeux | L'écart | Reprendre ? | Pourquoi |
|---|---|---|---|---|---|
| Zones et voies | 3 domaines du jeu + parts du socle ; Jorys A et B | Par couche : cœur, web, Roblox, idées et sortie ; mêmes 4 voies | Adapté à plusieurs jeux | Non | Le découpage par couche est le bon pour une usine |
| Sobriété, trois essais, mission trop grosse, autonomie | Texte | Le même | Aucun | Non | — |
| Fusion | On fusionne soi-même, puis on supprime la branche | + contrôle vert obligatoire + ce que Jorys valide | Plus strict ici, mais les branches restent (7 à côté de `main`) | Oui | L'action « Nettoyer les branches » (une session ne peut pas supprimer de branche) |
| Ce qu'on ne fait jamais | + « faire perdre un bâtiment », « image sans licence » | Couvert par la migration et la règle des images | Aucun utile | Non | — |
| Atelier d'images | Réservation, ElevenLabs puis Canva gratuits, registre `imageDe`, `CREDITS.md` par sections | « Formes simples ou SVG en code » | Pas d'atelier | Plus tard | À trancher dans la planche de style ; les quotas gratuits donnent environ 4 images par mois chez ElevenLabs et 5 générations chez Canva (pièges 47 et 68 du Royaume) |
| Pubs | Version portail seulement, récompensée et pause toutes les 4 min | Pareil, plus les règles Roblox | Plus complet ici | Non | — |
| « Publie » et lien fixe | `docs/publier.md` ; toujours le même lien (GitHub Pages) | Cité dans `CLAUDE.md`, jamais défini ; aucun lien pour les testeurs | Manque | **Oui** | Un ami ou un parent ne peut pas essayer Tatou sans zip ; le dépôt public permet GitHub Pages gratuitement |
| Tableau des missions | + colonne « Images », Fable, Haiku, archives des jalons, conseils de limite | Même tableau, plus court | Petits manques | Oui en partie | Haiku pour les petites tâches, débrancher les connecteurs, limites partagées : de la limite économisée |
| Format d'une mission | + « Images », « Méthode » | `MODELE.md` sans | Selon l'atelier | Plus tard | Seulement si l'atelier est repris |
| Journaux et `demandes.md` | 10 lignes, archives, une section par personne | Pareil (`journal/archives/` ouvert par cette PR) | Aucun | Non | — |
| Tests | Méthode de campagne (T1 à T4, rapports, chiffres), panneau Test `?debug=1` (× 10, × 60, absences) | `docs/tests/README.md` court ; rien pour accélérer | Manque le panneau | **Oui** (panneau) ; plus tard (campagne) | Le test de 10 min de chaque mission web en dure 10 ; une campagne vaut quand il y aura plusieurs jeux |
| Outils de vérification | `verifier` dans le navigateur (partie neuve, mémoire, partie avancée), `endurance` (des mois accélérés), `multijoueur`, `attaques` | `verifier` : types, tests, règles, construction de l'exemple, Roblox ; rien dans le navigateur | Pas d'endurance ni de navigateur | **Oui** (endurance du cœur par jeu, passage au navigateur après M6) ; Non (multijoueur, attaques) | La grande partie de `partie.ts` a trouvé 5 défauts que les 28 tests n'avaient pas vus ; pas de serveur ici |
| Contrôle GitHub | Aucun (seulement « Nettoyer les branches ») | `verifier` à chaque PR et sur `main` | **En avance ici** | Non | — |
| Protection de `main` | Non (dépôt privé, offre gratuite) | Non, alors que le dépôt public le permet | À faire | Oui | 6 clics de Jorys |
| Pièges | 69, en sections | 4 | Grand | **Oui** | Une dizaine valent ici : sons inaudibles pour une session, `gh` en REST, vrais touchers, on cache sans retirer, JSON sans `Infinity`, mémoire des téléphones, `npm ci` d'abord, heredoc refusé, quotas d'images |
| Carte du dépôt | `README.md` | `README.md` | Équivalent | Non | — |
| Version portail et zips | `npm run portail` : CrazyGames, GameDistribution, itch.io | `npm run zip` : CrazyGames, itch.io, limites vérifiées | GameDistribution | Plus tard | L'usine vise Poki et Playgama |
| Promo | `promo/` : fiche, kit presse, noms, posts, retours, scripts vidéo | `jeux/tatou/promo/` : fiches CrazyGames et itch.io, images, vidéo ; `docs/recherche/devlog.md` | Pas de « retours » ni de kit presse | Oui (retours) ; plus tard (kit presse, posts) | Les retours et les chiffres des 7 jours doivent avoir une place |
| Images et `CREDITS.md` | 152 lignes, registre | Vide (juste : tout est en code) | Aucun aujourd'hui | Non | — |
| Données séparées | `data/<zone>/` (FR, puis EN et ES) | Équilibrage, textes FR et EN par jeu | Aucun | Non | — |
| Sauvegarde versionnée et migrations | VERSION 2, migrations par zone, testées | Enveloppe web + version du cœur + migrations Roblox, mais aucune migration écrite, et l'ancienne sauvegarde du web plante | La première migration manque | **Oui** | M1 (enveloppe) et M2 (version 2 du cœur, testée) |
| Contrats entre zones | `docs/contrats/<zone>.md` | `regles-coeur.md` ; les noms du cœur de Tatou dans une DEMANDE | Léger | Plus tard | La tête de `jeux/<nom>/coeur/index.ts` suffit |
| Modèle de PR et fusion | Le même, + « fichier unique pas refait » | Le même, + contrôle vert et validation de Jorys | Aucun | Non | — |

**À reprendre, par ordre d'importance :** 1. « publie » et un lien fixe par jeu (M7) ; 2. le panneau Test qui accélère le temps (M6) ; 3. une endurance du cœur par jeu : la grande partie de `partie.ts` devient un test (Paulin, avec M2) ; 4. la première migration testée (M1, M2) ; 5. l'action « Nettoyer les branches » (M7) ; 6. une dizaine de pièges (M7) ; 7. `retours.md` dans la promo de chaque jeu (M7) ; 8. trois conseils de modèle et de limite (M7) ; 9. l'atelier d'images, seulement si la planche de style le demande.

## Corrections de doc faites dans cette PR

- `docs/porter-sur-roblox.md`, dernière ligne : elle laissait croire que le contrôle compile le cœur des jeux ; elle dit maintenant « le cœur commun », et comment compiler celui d'un jeu à part.
- `README.md`, carte : `docs/missions/` cite aussi `recherche/` et `audit/` ; `docs/tests/` cite les audits et leurs preuves.
- `docs/missions/README.md` : case A2 cochée. `journal/jorys.md` : la onzième ligne part dans `journal/archives/jorys.md`, comme le veut l'en-tête.
- Non corrigés exprès : le « même pour tout le monde » de la fiche (c'est une décision, n° 22) ; les « 35 tests » et « 10 fichiers » de A1 (rapport gardé tel quel pour l'historique, chiffres justes ici).

## Missions proposées

Une seule liste, celles de A1 encore utiles fusionnées avec les nouvelles, dans l'ordre où les lancer. Chacune est prête à copier dans `docs/missions/`, au format de `MODELE.md`, dans [audit-2/missions/](audit-2/missions/). Jorys choisit lesquelles entrent dans le tableau.

**Ce que Jorys fait en personne, d'abord :**
1. Protéger `main` (6 clics) : GitHub, dépôt `usine-jeux` → « Settings » → « Branches » → « Add branch ruleset » (ou « Add rule ») → nom de la branche `main` → cocher « Require a pull request before merging » et « Require status checks to pass », choisir `verifier` → « Create ».
2. Choisir le réglage d'équilibrage (section suivante : I conseillé, A ou D) et le filon du jour (fixe pour tous, ou fiche corrigée).

**Puis, en même temps sur les quatre voies :**
| Ordre | Mission | Voie | Modèle · effort | Fichier |
|---|---|---|---|---|
| 1 | M1 : Tatou web sur le vrai cœur (problèmes 1, 2, 3, 11, 24 à 27) | Romain | Sonnet 5.5 · moyen | [M1](audit-2/missions/M1-tatou-web-vrai-coeur.md) |
| 1 | M2 : l'équilibrage et la sauvegarde version 2 (4, 5, 20 à 23) | Paulin | Sonnet 5.5 · moyen | [M2](audit-2/missions/M2-tatou-equilibrage-sauvegarde.md) |
| 1 | M3 : un contrôle qui attrape tout (6, 7, 8, 28, 29) | Jorys B | Opus 5.5 · moyen | [M3](audit-2/missions/M3-controle.md) |
| 1 | M4 : Roblox, Rojo, classement, verrou et achats (10, 13, 14, 15, 31) | Jorys A | Opus 5.5 · moyen | [M4](audit-2/missions/M4-roblox-fiable.md) |
| 2 | M7 : « publie », le lien fixe, les branches, les pièges (16, 32) | Jorys B | Sonnet 5.5 · moyen | [M7](audit-2/missions/M7-publier-et-ranger.md) |
| 2 | M6 : un web qui se teste vite, pubs plus sûres, écran de chargement (17, 18, 19, 33, 34) | Romain, après M1 | Sonnet 5.5 · moyen | [M6](audit-2/missions/M6-web-se-teste-vite.md) |
| 3 | M5a : la planche de style | Jorys B | Sonnet 5.5 · moyen | [M5](audit-2/missions/M5-tatou-habillage.md) |
| 4 | M5 : l'habillage (12, 35) | Romain, après M1 et M5a | Opus 5.5 · moyen | [M5](audit-2/missions/M5-tatou-habillage.md) |
| 5 | Tatou sortie (déjà au tableau) : itch.io après M1 et M2 ; CrazyGames « Full launch » après M5 (37) | Jorys B | Sonnet 5.5 · moyen | `docs/missions/jeux/tatou-sortie.md` |
| plus tard | Tatou Roblox (30), langues (36) | Jorys A, Jorys B | — | après le test des portails |

## Les visuels de Tatou et l'équilibrage

### Les visuels : pourquoi c'est moche, et la direction (A1, mis à jour)
- **Tout est rectangle et aplat** : une grille de carrés d'une couleur, avec des tirets ; ni ombre, ni relief, ni variation. Le puits ressemble à un tableur vert.
- **Tatou est minuscule** (30 px à l'écran en 844 x 390) et fait d'ellipses ; les cases font 35 px.
- **Les panneaux noirs à moitié transparents** mangent 45 % de la largeur, avec du texte système contouré de noir : l'allure d'un prototype.
- **Les couleurs** sont saturées et sans famille ; rien ne dit « mine ».
- **Peu d'animation** : une rotation de ± 8°, une secousse ; pas de particules, pas de minerai qui vole vers le sac.
- **Nouveau (A2)** : après un rechargement, le puits au-dessus de Tatou devient un grand rectangle sombre (capture 3) ; 16 images par seconde en rendu logiciel parce que tout le puits est redessiné à chaque image.

**Direction proposée : « coupe de terrain douillette »**, une 2D vue de côté façon livre d'images, aux contours épais : une palette de 3 tons par couche sur un fond brun-noir ; des cases aux coins arrondis avec ombre intérieure et cailloux dessinés avec la graine ; les minerais visibles dans la roche avant d'être cassés ; Tatou deux fois plus grand, contour de 3 px, 3 poses (creuser, marcher, rouler) ; une interface bois et cuivre et une police ronde sous licence OFL (Fredoka ou Baloo 2, dans `CREDITS.md`) ; particules de terre, minerai qui saute vers le sac, « +300 » doré, éclair de la dynamite, lumière de la couche suivante.

**Le plan :** la planche de style (M5a, ½ mission), puis l'habillage en SVG écrit en code (M5, 1 mission Opus), effets et musique CC0 dans la même mission. Avec les quotas gratuits mesurés par le Royaume (environ 4 images par mois chez ElevenLabs, 5 générations chez Canva), un atelier d'images ne suffirait pas à habiller Tatou : le SVG en code reste le meilleur choix, l'atelier seulement pour les couvertures. Les couvertures (`couverture.cjs`) se refont avec le nouveau Tatou.

### L'équilibrage : ce qui a été mesuré (`audit-2/sorties/equilibrage.txt`)
Le joueur de Paulin (`jouer()` de `dix-minutes.test.ts`, recopié), 6 graines, médianes. **La mesure de A1 est retrouvée au dixième près.**

**Une partie d'affilée de 90 minutes** (minutes de jeu ; entre parenthèses, les parties qui y arrivent) :

| Réglage | Argile | Roche | Cristal | Magma | Plus long sans nouvelle couche |
|---|---|---|---|---|---|
| Fichier actuel : 10 000 / 90 000 | 1,6 | 4,8 | 43,1 | jamais (0/6) | 46,9 min |
| A, la fiche : 4 500 / 18 000 | 1,6 | 4,8 | 22,7 | 68,1 | 45,2 min |
| D : 3 000 / 12 000 | 1,6 | 4,8 | 8,9 | 30,0 | 60,0 min |
| E : A, solidité Cristal 20, Magma 45 | 1,6 | 4,8 | 22,7 | 57,1 | 35,7 min |
| I : 4 500 / 40 000, robot × 1,30, hors ligne 1 h | 1,6 | 4,5 | 29,4 | jamais (0/6) | 60,6 min |

**La vie d'un joueur de portail** : 2 parties de 10 minutes par jour (midi et soir), le coffre chaque jour, le robot hors ligne entre les parties (sauvegarde, puis chargement 7 h ou 17 h plus tard). N° de la partie où la couche s'ouvre, sans pub :

| Réglage | Cristal | Magma | Fond du monde | Robot hors ligne + coffre, 7 jours |
|---|---|---|---|---|
| Fichier actuel | 3 (jour 2) | 8 (jour 4) | 10 (jour 5) | 711 140 pièces |
| A (la fiche) | 2 (jour 1) | 3 (jour 2) | 5 (jour 3) | 753 760 |
| D (conseillé par A1) | 2 (jour 1) | 3 (jour 2) | 5 (jour 3) | 754 660 |
| A, robot × 1,30, hors ligne 1 h | 2,5 (jour 2) | 4,5 (jour 3) | 6,5 (jour 4) | 206 985 |
| **I : 4 500 / 40 000, robot × 1,30, hors ligne 1 h** | **2,5 (jour 2)** | **8,5 (jour 5)** | **10,5 (jour 6)** | **196 545** |
| H : 6 000 / 40 000, robot × 1,30, hors ligne 1 h | 3 (jour 2) | 9 (jour 5) | 11 (jour 6) | 190 130 |

La pub « Vente × 2 », prise dès qu'elle est proposée, avance le Cristal ou le Magma d'une demi-partie à une partie et demie (rien avec le fichier actuel).

**Ce que vaut chaque couche creusée en entier** (sans lampe, filon ni pub) : Prairie 481 pièces (la suivante coûte 150), Argile 2 238 (1 200), Roche 6 483 (10 000), Cristal 26 658 (90 000), Magma 78 707 ; **le monde entier : 114 567 pièces.**

**Ce que ça montre :**
1. **Le mur** (A1) : avec le fichier actuel, la Roche creusée en entier ne paie pas le Cristal (6 483 contre 10 000), et le Cristal ne paie pas le Magma (26 658 contre 90 000) : on attend le robot.
2. **Le robot fait l'économie dès le 2e jour** (nouveau) : avec le fichier actuel, le robot hors ligne rapporte 23 400 pièces le 1er jour, puis 75 600 à 117 000 par jour, contre 9 600 à 57 000 pour les ventes ; les jours 3 et 4, le joueur n'a même plus rien à vendre et attend à la dalle. Un robot qui rapporte 0,5 pièce par seconde et par niveau, et dont le prix ne monte que de 17 % par niveau, est trop bon marché.
3. **Le monde est fini** (nouveau, et c'était l'IDÉE de Paulin) : quel que soit le prix des couches, le fond est atteint 2 parties après l'ouverture du Magma ; avec A ou D, tout se creuse en 50 minutes de jeu et il ne reste plus rien à creuser au 3e jour, alors que le test des portails dure 7 jours.
4. Le joueur scripté au doigt dans le navigateur, plus lent (14 s de creusage par aller-retour, boutique comprise), ouvre l'Argile vers 5,2 min, pas en 1 ou 2 : les minutes de la fiche sont celles d'un joueur parfait.

**Trois réglages possibles, au choix de Jorys** (aucun n'est appliqué) :
1. **I (conseillé pour le test de 7 jours)** : Cristal 4 500 (le prix déjà choisi), Magma 40 000, coût du robot × 1,30 par niveau, hors ligne 1 h au plus. Le Cristal arrive à la 2e ou 3e partie, le Magma au 5e jour, le fond au 6e : le contenu dure jusqu'à la nouvelle couche de la semaine 2 (« Cœur de la Terre »), et le robot hors ligne et le coffre ne rapportent plus que 197 000 pièces en 7 jours, contre 754 000 avec A. Prix : en une seule partie, le Cristal se fait attendre 29 minutes.
2. **A (la fiche)** : 4 500 / 18 000, robot inchangé ; tout s'ouvre en 2 jours et le monde est vidé au 3e.
3. **D (le conseil de A1)** : 3 000 / 12 000 ; le Cristal dès la première partie (9 min), mais le monde est vidé au 3e jour. Bon pour un joueur d'une seule partie, mauvais pour le retour du lendemain.

Dans tous les cas : ajouter une couche par semaine (la fiche le prévoit) compte plus que le prix des couches, puisque le monde se vide en moins d'une heure de jeu.
