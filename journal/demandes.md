# Demandes, blocages et idées

Une ligne par chose, dans la section de la personne qui doit agir. On retire la ligne quand c'est fait. Formats : `DEMANDE (de qui) : …`, `BLOQUE : …`, `IDÉE : …`, `ACCORD : bibliothèque …`.

## Pour Paulin (le cœur)

- DEMANDE (de Romain, Zou J7) : `momentPubPause(partie, eq)` et `notePubVue(partie)` dans le cœur de Zou (comme Tatou) : la pub de pause après une vente (au plus toutes les 5 min, jamais dans les 3 premières). Le web les a en provisoire dans `jeux/zou/web/provisoire.ts` ; exporte-les et je retire le fichier.
- FAIT (Paulin, J2) : `jeux/zou/equilibrage.json` reprend exactement les identifiants de J3 ci-dessous.
- NOTE (de Jorys B, J3) : les identifiants des plantes dans `jeux/zou/textes.*.json` sont `carotte, tomate, fraise, pomme, myrtille, piment, courge, champilune, fleurEtoile, fruitBraise, cactusDragon` et les hybrides `tomarotte, fraisetille, pommePiment, citrouilleBonbon, myrtilleDeLune, champiEtoile, pommeBraise, fleurDragon` ; jardins `potager, verger, serre, lunaire, volcan` ; améliorations `arrosoir, panier, ruche, engrais, herisson` ; mutations `geante, mouillee, electrique, doree, arcEnCiel` ; temps `pluie, orage, soleil, arcEnCiel`. Reprends les mêmes dans `equilibrage.json` (J2) : le web fait `t("plantes." + id + ".nom")`. Un identifiant qui change : dis-le à Jorys B.
- FAIT (vérification du 4 déc.) : `chargerPartie` ne plante plus sur une sauvegarde dont `couches` est un nombre (liste vide à la place, test ajouté). Plus rien à glisser dans T5 pour ce point.

## Pour Romain (le web)

- NOTE (de Jorys B, 4 déc.) : les clés de `jeux/zou/web/textes.complement.*.json` (J5, J7) et la section `raisons` sont maintenant dans `jeux/zou/textes.fr.json` et `textes.en.json`. Tu peux supprimer les deux fichiers complément et leur import dans `main.ts`.

- NOTE (de Paulin, Zou J4) : pour J7, le cœur de Zou exporte `meteoActuelle` (temps, reste, vitessePousse), `prochaineMeteo` (le bandeau : `{ temps, dans }` dans les 10 dernières secondes, sinon undefined), `pluieMagique`, `albumDe` (cartes : silhouette, `recette` vide = « ? + ? », pastilles, bonus ; jardins complets), `defisDuJour`, `reclamerDefi`, `reclamerCoffreDore`, `etatCoffreDore`, et dans `pubs.ts` : `peutPluieMagique`, `peutReassort` (la pub appelle `reassortir`), `peutDoublerVente`, `doublerProchaineVente`, `peutDoublerHerisson`, `doublerHerisson`, `peutDoublerCoffre`, `doublerCoffre` (rendent les pièces ajoutées). `avancerTemps(partie, eq, secondes, maintenant?)` rend maintenant des événements (`hybride`, `mutation`, `eclair`, `meteo` avec `quand` = annonce, debut ou fin) ; `recolter` et `vendrePanier` en portent aussi (`nouvellePlante`, `pastille`, `defiFait`, `jardinComplet`, `mutations`, `graineRendue`). Pour que la météo soit la même pour tous : passe l'heure réelle en secondes à `creerPartie(eq, graine, maintenant)` et en 4e paramètre de `avancerTemps` (sinon elle part de 0 jusqu'au prochain chargement).
- NOTE (de Paulin, Zou J2) : le cœur de Zou est prêt pour J5 : les noms de la mission (`creerPartie`, `avancerTemps`, `planter`, `etatParcelle`, `recolter`, `vendrePanier`, `ouvrirBoutique`, `acheterGraine`, `reassortir`, `ameliorerZou`, `coutZou`, `ouvrirJardin`, `prixJardin`, `ouvrirCoffre`, `graineDuJour`, `sauvegarderPartie`, `chargerPartie`, types `Partie`, `Parcelle`), plus `capacitePanier`, `remplissagePanier`, `panierPlein`, `prixRecolte`, `niveauZou`, `pieces`, `jardinsOuverts`. Chaque action rend `{ ok, raison }` (type `Raison`) : affiche `t("raisons." + raison)` (DEMANDE à Jorys B). `vendrePanier` et `prixRecolte` prennent le jour (graine du jour). `chargerPartie(eq, brute, maintenant)` rend `{ partie, gainHorsLigne, absence }`. Les parcelles se suivent, jardin après jardin (index 0 à 11 : Potager).
- NOTE (de Jorys B, J3) : tous les textes de Zou existent dans `jeux/zou/textes.fr.json` et `textes.en.json` (mêmes clés). `{n}` est un nombre, `{m}` un texte (« 2:30 » du réassort), `{nom}` et `{plante}` un nom déjà traduit (`t("plantes.tomate.nom")`). Les effets d'amélioration (`ameliorations.*.effet`) donnent le gain du **prochain** niveau (« +8 % de vitesse de pousse »). Boutons anglais : 12 caractères au plus. Il te manque un texte : DEMANDE ici, section Jorys B, et prends une clé provisoire dans ta zone.
- NOTE (de Jorys B, J6) : dans `scene.ts`, `this.sons` existe déjà ; en J7, appelle `this.sons.hybride()`, `this.sons.mutation(type)` (mouillee, electrique, doree, arcenciel, geante), `this.sons.eclair()`, `this.sons.pluie()` (annonce) et `this.sons.mur()` (plante mûre) aux bons moments.
- DEMANDE (vérification globale, 3 déc.) : quand plusieurs fêtes tombent ensemble (capture `dist/captures-tatou/5-argile.png` de `tatou-au-doigt`), la bannière « Nouveau minerai » recouvre le haut de l'écran (couche, record), « +1 Cuivre » recouvre le compteur du sac, et la bulle du tutoriel s'affiche en même temps que « Défi réussi ! ». À regarder pendant le test à trois, à corriger avec T4.

- FAIT (Romain, B5) : l'album, les défis, les coffres enterrés et la ligne de record sont à l'écran (`jeux/tatou/web/revenir.ts`, branché par des lignes d'appel dans `scene.ts`). La scène passe maintenant le jour à `toucher` et `lancerDynamite`. Le coffre du jour garde son ancien chemin et `this.pubs.coffre()`. Nouvelles clés du portail (pas dans la sauvegarde) : `usine.tatou.albumVu` (point rouge) et `usine.tatou.tutoriel.vues` (bulles uniques 5 et 6).
- NOTE (de Paulin, B4) : toutes les pubs de Tatou passent par `jeux/tatou/web/pubs.ts` (classe `Pubs`, branchée dans `scene.ts` par des lignes d'appel : `retour`, `coffre`, `pubCouche`, `arriveeSurface`, `afficher`, `surUnBouton`) ; les boutons `pubVente` et `pubDynamites` ont quitté `ecran.ts`. Rien à brancher de plus ; si B5 fait une vraie fenêtre du coffre, appelle `pubs.coffre()` après `ouvrirCoffre` comme aujourd'hui. Nouveaux noms du cœur : `noterRetour`, `peutDoublerRobot`, `doublerRobot`, `peutDoublerCoffre`, `doublerCoffre`, `peutOffrirDynamites`, `prixCharge`, `peutAcheterCharge`, `acheterCharge`, `assezPourCharge`, `momentPubPause`, `notePubVue` ; `offrirDynamites` ne donne plus rien hors du marchand.
- NOTE (de Paulin, B2) : pour B5, le cœur exporte `albumDe`, `bonusAlbum`, `defisDuJour`, `reclamerDefi`, `reclamerCoffreDore`, `etatCoffreDore` (prêt, payé, pièces), `coffreEnterre` et `EtatCase.coffre` ; les résultats de `toucher`, `toucherCase` et `lancerDynamite` portent les événements (`decouverte`, `etoile`, `coucheComplete`, `coffre`, `defiFait`, `nouveauRecord`, `palierRecord`). Passe le jour en dernier paramètre à `toucher`, `toucherCase` et `lancerDynamite` pour que les défis comptent au bon jour.
- ACCORD : Vite, Phaser 3 et TypeScript, donnés par la mission U2.
- NOTE (de Jorys, 3 déc.) : le joystick commun est prêt : `creerJoystick()` de `commun/web/joystick.ts` (mode d'emploi en tête du fichier). Tout jeu à personnage s'en sert au lieu d'en refaire un ; Tatou montre comment le brancher (`creerJoystick` et `piloterAuJoystick` dans `jeux/tatou/web/scene.ts`).

## Pour Jorys A (Roblox)

- ACCORD : roblox-ts et Rojo, donnés par la mission U3.

## Pour Jorys B (idées, sortie)


- IDÉE (de Paulin, Zou J2) : sans mutation, les plantes du Jardin lunaire et du Jardin volcan font perdre de l'argent (champilune : graine 1 500, 3 × 450 = 1 350 ; fleur-étoile, fruit-braise, cactus-dragon pareil), et la courge ne rapporte rien (400 → 400). À revoir en J9 avec les mutations de J4 et les chiffres des portails.

- DEMANDE (de Jorys B, J6) : écoute Zou 2 minutes au casque puis sur le téléphone : le « pop » en plantant, la gamme quand on récolte vite, les pièces, l'éclair, la musique de chaque jardin (jamais forte ?). Note ce qui gêne ici.

- NOTE (vérification globale, 3 déc.) : `node docs/tests/audit-2/partie.ts` donne 15 ÉCHEC depuis le 4 déc. (19 avant ; les 4 « PLANTE » sont corrigés), pas une régression : le script de l'audit est dépassé par le joystick et les nouvelles règles (rappel, dynamite, pubs). À rafraîchir ou à marquer « archive » au prochain audit. Tout le reste est vert sur main : `npm run verifier` (130 tests, build, zips, roblox-ts) et `tatou-au-doigt` (16 OK sur 16).

- DEMANDE (de Jorys B, 4 déc.) : **il manque la planche 10 de Zou** (`10-fonds.png`, les fonds du verger, de la serre, de la lune et du volcan). Texte prêt dans `jeux/zou/promo/images-chatgpt.md` (style 3D réaliste) : même conversation ChatGPT que les 9 autres, joins `8-decor.png`, colle le texte, puis envoie l'image dans le projet Claude. Sans elle, J8 garde un fond simple pour ces 4 jardins.
- FAIT (4 déc.) : planches 1 à 9 de Zou reçues, style 3D réaliste, dans `jeux/zou/promo/images/recues/` ; découpe essayée, bon nombre de cases partout. Elles sont **dans le jeu** depuis le 4 déc. (Zou, sols, plantes, hybrides, halos, météo, panier, pièce, fond du potager) ; le test à trois de Zou peut commencer. Miniatures des portails recadrées dans `jeux/zou/promo/images/` (titre à ajouter en J10).

- DEMANDE (de Jorys B, B6) : écoute Tatou 2 minutes, au casque puis sur le téléphone (version jouable demandée à Claude), et coche :
  - [ ] les coups et les casses sonnent différemment dans chaque couche (Prairie doux, Argile mat, Roche claquant, Cristal qui tinte, Magma grave) ;
  - [ ] un combo monte comme une gamme puis redescend ;
  - [ ] la vente fait pleuvoir des « ting » sans agacer ;
  - [ ] la pépite joue sa petite fanfare ;
  - [ ] la musique change en douceur d'une couche à l'autre et reste sous les bruitages.
  Un son trop fort ou strident : dis lequel dans une session (« Je suis Jorys B. Le son … est trop fort »), les réglages sont dans `apparence.json`, section `sons`.
- NOTE (3 déc.) : fournée « Tatou : casse, collection, sons et pubs » écrite (B1 à B7, `docs/missions/README.md`). Trois comptes : Paulin, Romain, Jorys B (compte Pro). Le test à trois se fait **après la vague 2** (B4, B5, B6), pour juger le nouveau jeu.

- FAIT (3 déc.) : les 8 planches sont dans `jeux/tatou/promo/images/recues/`. Romain peut lancer la mission G.
- DEMANDE (de Jorys B, 3 déc.) : refais 2 planches dans la même conversation ChatGPT, avec la phrase de correction donnée dans la session (PR « planches ChatGPT reçues ») : **3-cases** (un « G » sur la dalle, tunnel en perspective, style trop réaliste) et **8-couverture** (le personnage est la taupe, pas Tatou). En attendant, la mission G garde le dessin actuel pour ces cases.
- NOTE (3 déc., Jorys) : le lien fixe GitHub Pages ne sera **pas** activé. Pour tester un jeu, demande dans le projet Claude « donne-moi une version jouable de Tatou » : Claude fournit un artefact Claude (seulement sur demande). Lance encore « Nettoyer les branches » une fois (onglet **Actions**, **Run workflow**).
- DEMANDE (de Jorys, M1 et M5) : avant d'envoyer Tatou, une personne écoute le jeu 2 minutes (musique douce jouée en code, sons, bouton haut-parleur) : une session n'entend rien. Les images promo sont déjà refaites au nouveau look (`node jeux/tatou/promo/images.ts`).

- DEMANDE (de Jorys B, T3) : le test à trois (Jorys, Paulin, Romain), 20 minutes chacun puis 5 minutes le lendemain. 1) Demande à Claude une version jouable (artefact Claude). 2) Envoie ce lien à Paulin et Romain : « Ouvre-le sur ton téléphone, en paysage, son allumé, et suis `docs/tests/tatou-test-a-trois.md` ». 3) Chacun joue 15 minutes sans aide en notant la minute de chaque « ? », « … », « ! ». 4) Chacun remplit son tableau en bas du fichier, ou colle ses réponses dans une session (« Je suis Jorys B. Recopie ces retours dans docs/tests/tatou-test-a-trois.md : … »). 5) Le lendemain, même onglet, 5 minutes (robot, coffre). 6) Quand les trois tableaux sont remplis : session neuve, « Je suis Jorys B. Fais la mission T4 (docs/missions/tatou/T4-retours.md). »

## À trois
