# Demandes, blocages et idées

Une ligne par chose, dans la section de la personne qui doit agir. On retire la ligne quand c'est fait. Formats : `DEMANDE (de qui) : …`, `BLOQUE : …`, `IDÉE : …`, `ACCORD : bibliothèque …`.

## Pour Paulin (le cœur)

- FAIT (Paulin, J2) : `jeux/zou/equilibrage.json` reprend exactement les identifiants de J3 ci-dessous.
- NOTE (de Jorys B, J3) : les identifiants des plantes dans `jeux/zou/textes.*.json` sont `carotte, tomate, fraise, pomme, myrtille, piment, courge, champilune, fleurEtoile, fruitBraise, cactusDragon` et les hybrides `tomarotte, fraisetille, pommePiment, citrouilleBonbon, myrtilleDeLune, champiEtoile, pommeBraise, fleurDragon` ; jardins `potager, verger, serre, lunaire, volcan` ; améliorations `arrosoir, panier, ruche, engrais, herisson` ; mutations `geante, mouillee, electrique, doree, arcEnCiel` ; temps `pluie, orage, soleil, arcEnCiel`. Reprends les mêmes dans `equilibrage.json` (J2) : le web fait `t("plantes." + id + ".nom")`. Un identifiant qui change : dis-le à Jorys B.

## Pour Romain (le web)


- FAIT (Romain, Marlo P7) : le temps, le carnet, les défis et les pubs de Marlo sont à l'écran (`jeux/marlo/web/vie.ts`, `pubs.ts`, `fenetres.ts`). Nouvelles clés du portail (pas dans la sauvegarde) : `usine.marlo.premieres` et `usine.marlo.carnetNouveau`. Essais de test `pluie` et `nuit` (`?debug=1`).

- DEMANDE (de Jorys B, J10) : Zou, le bandeau météo (« It's raining: everything grows faster ») passe sur les noms des jardins (« Veggie Patch », « Orchard ») en haut ; voir `jeux/zou/promo/images/capture-2-pluie.png`. Pas bloquant pour la sortie. J10 a aussi ajouté dans `jeux/zou/web/scene.ts` (prêté) `majPartie` (gameplayStop quand une fenêtre est ouverte) et `momentFort` (happytime) : garde-les.

- NOTE (B7, 5 déc.) : le contrôle CrazyGames est dans `commun/portails/` pour tous les jeux : sauvegarde par le module Data (ancienne partie recopiée une fois), bloqueur de pub = boutons cachés, langue et commandes tirées de `systemInfo`. Nouveaux noms : `portail.appareil()` (`Appareil` : `langue`, `tactile`, `pleinEcran`), `contexte.tactile` (à passer à `creerJoystick({ tactile })`) et `contexte.pleinEcran` (faux sur CrazyGames : ne crée pas de bouton plein écran). Contrôle d'un jeu : `node jeux/tatou/web/tests/crazygames.ts <jeu>`.

- NOTE (de Jorys B, 4 déc.) : les clés de `jeux/zou/web/textes.complement.*.json` (J5, J7) et la section `raisons` sont maintenant dans `jeux/zou/textes.fr.json` et `textes.en.json`. Tu peux supprimer les deux fichiers complément et leur import dans `main.ts`.

- NOTE (de Paulin, Zou J4) : pour J7, le cœur de Zou exporte `meteoActuelle` (temps, reste, vitessePousse), `prochaineMeteo` (le bandeau : `{ temps, dans }` dans les 10 dernières secondes, sinon undefined), `pluieMagique`, `albumDe` (cartes : silhouette, `recette` vide = « ? + ? », pastilles, bonus ; jardins complets), `defisDuJour`, `reclamerDefi`, `reclamerCoffreDore`, `etatCoffreDore`, et dans `pubs.ts` : `peutPluieMagique`, `peutReassort` (la pub appelle `reassortir`), `peutDoublerVente`, `doublerProchaineVente`, `peutDoublerHerisson`, `doublerHerisson`, `peutDoublerCoffre`, `doublerCoffre` (rendent les pièces ajoutées). `avancerTemps(partie, eq, secondes, maintenant?)` rend maintenant des événements (`hybride`, `mutation`, `eclair`, `meteo` avec `quand` = annonce, debut ou fin) ; `recolter` et `vendrePanier` en portent aussi (`nouvellePlante`, `pastille`, `defiFait`, `jardinComplet`, `mutations`, `graineRendue`). Pour que la météo soit la même pour tous : passe l'heure réelle en secondes à `creerPartie(eq, graine, maintenant)` et en 4e paramètre de `avancerTemps` (sinon elle part de 0 jusqu'au prochain chargement).
- NOTE (de Paulin, Zou J2) : le cœur de Zou est prêt pour J5 : les noms de la mission (`creerPartie`, `avancerTemps`, `planter`, `etatParcelle`, `recolter`, `vendrePanier`, `ouvrirBoutique`, `acheterGraine`, `reassortir`, `ameliorerZou`, `coutZou`, `ouvrirJardin`, `prixJardin`, `ouvrirCoffre`, `graineDuJour`, `sauvegarderPartie`, `chargerPartie`, types `Partie`, `Parcelle`), plus `capacitePanier`, `remplissagePanier`, `panierPlein`, `prixRecolte`, `niveauZou`, `pieces`, `jardinsOuverts`. Chaque action rend `{ ok, raison }` (type `Raison`) : affiche `t("raisons." + raison)` (DEMANDE à Jorys B). `vendrePanier` et `prixRecolte` prennent le jour (graine du jour). `chargerPartie(eq, brute, maintenant)` rend `{ partie, gainHorsLigne, absence }`. Les parcelles se suivent, jardin après jardin (index 0 à 11 : Potager).
- NOTE (de Jorys B, J3) : tous les textes de Zou existent dans `jeux/zou/textes.fr.json` et `textes.en.json` (mêmes clés). `{n}` est un nombre, `{m}` un texte (« 2:30 » du réassort), `{nom}` et `{plante}` un nom déjà traduit (`t("plantes.tomate.nom")`). Les effets d'amélioration (`ameliorations.*.effet`) donnent le gain du **prochain** niveau (« +8 % de vitesse de pousse »). Boutons anglais : 12 caractères au plus. Il te manque un texte : DEMANDE ici, section Jorys B, et prends une clé provisoire dans ta zone.
- NOTE (de Jorys B, J6) : dans `scene.ts`, `this.sons` existe déjà ; en J7, appelle `this.sons.hybride()`, `this.sons.mutation(type)` (mouillee, electrique, doree, arcenciel, geante), `this.sons.eclair()`, `this.sons.pluie()` (annonce) et `this.sons.mur()` (plante mûre) aux bons moments.

- FAIT (Romain, B5) : l'album, les défis, les coffres enterrés et la ligne de record sont à l'écran (`jeux/tatou/web/revenir.ts`, branché par des lignes d'appel dans `scene.ts`). La scène passe maintenant le jour à `toucher` et `lancerDynamite`. Le coffre du jour garde son ancien chemin et `this.pubs.coffre()`. Nouvelles clés du portail (pas dans la sauvegarde) : `usine.tatou.albumVu` (point rouge) et `usine.tatou.tutoriel.vues` (bulles uniques 5 et 6).
- NOTE (de Paulin, B4) : toutes les pubs de Tatou passent par `jeux/tatou/web/pubs.ts` (classe `Pubs`, branchée dans `scene.ts` par des lignes d'appel : `retour`, `coffre`, `pubCouche`, `arriveeSurface`, `afficher`, `surUnBouton`) ; les boutons `pubVente` et `pubDynamites` ont quitté `ecran.ts`. Rien à brancher de plus ; si B5 fait une vraie fenêtre du coffre, appelle `pubs.coffre()` après `ouvrirCoffre` comme aujourd'hui. Nouveaux noms du cœur : `noterRetour`, `peutDoublerRobot`, `doublerRobot`, `peutDoublerCoffre`, `doublerCoffre`, `peutOffrirDynamites`, `prixCharge`, `peutAcheterCharge`, `acheterCharge`, `assezPourCharge`, `momentPubPause`, `notePubVue` ; `offrirDynamites` ne donne plus rien hors du marchand.
- NOTE (de Paulin, B2) : pour B5, le cœur exporte `albumDe`, `bonusAlbum`, `defisDuJour`, `reclamerDefi`, `reclamerCoffreDore`, `etatCoffreDore` (prêt, payé, pièces), `coffreEnterre` et `EtatCase.coffre` ; les résultats de `toucher`, `toucherCase` et `lancerDynamite` portent les événements (`decouverte`, `etoile`, `coucheComplete`, `coffre`, `defiFait`, `nouveauRecord`, `palierRecord`). Passe le jour en dernier paramètre à `toucher`, `toucherCase` et `lancerDynamite` pour que les défis comptent au bon jour.
- ACCORD : Vite, Phaser 3 et TypeScript, donnés par la mission U2.
- NOTE (de Jorys, 3 déc.) : le joystick commun est prêt : `creerJoystick()` de `commun/web/joystick.ts` (mode d'emploi en tête du fichier). Tout jeu à personnage s'en sert au lieu d'en refaire un ; Tatou montre comment le brancher (`creerJoystick` et `piloterAuJoystick` dans `jeux/tatou/web/scene.ts`).
- IDÉE (de Paulin, contrôle qualité de Tatou, 6 déc. ; check-up du 7 déc.) : 1) le jeu est dessiné en 16:9 : sur un téléphone large, les côtés montrent maintenant un dégradé aux couleurs du jeu (index.html) ; un vrai plein écran demanderait `Scale.EXPAND` et des scènes qui suivent la largeur. 2) FAIT (7 déc.) : en haut du puits avec quelque chose dans le sac, « Remonter » mène chez le marchand.

## Pour Jorys A (Roblox)

- ACCORD : roblox-ts et Rojo, donnés par la mission U3.

## Pour Jorys B (idées, sortie)

- DEMANDE (de Paulin, finitions de Zou, 7 déc.) : dans `jeux/zou/fiche.md`, Jardin lunaire 60 000 → 72 000 (tableau et paragraphe du rythme : il peut s'ouvrir dès la fin du 1er jour) ; graine du jour : « la même pour tout le monde, ou une plante d'un jardin ouvert si le joueur n'a pas encore la sienne ».
- DEMANDE (6 déc., renaissance) : ajouter aux fiches de Tatou, Zou et Marlo un paragraphe « Renaissance » (la fin : fond du monde, Jardin volcan, Abysses ; ce qui est gardé ; les 4 boosts et leurs chiffres dans `equilibrage.json`, section `renaissance`), et le mot dans les textes de promo (« Renaissance : recommence plus fort »). Les zips déjà préparés de Tatou et Zou sont à refaire avant l'envoi (« publie »).
- DEMANDE (de Paulin, vérification des pubs, 6 déc.) : deux règles CrazyGames (docs.crazygames.com/requirements/ads) à trancher avant le « Full launch » : 1) « jamais de bouton de pub récompensée sur un écran de jeu actif » : la bulle de Zou au-dessus de l'étal et la barre du haut de Marlo y sont (Tatou est conforme : seulement chez le marchand) ; 2) « proposer une autre façon d'avoir la récompense (en pièces) » : seul Tatou le fait (charge de dynamite). Recommandation : garder tel quel pour la sortie, revoir si CrazyGames refuse.
- NOTE (de Paulin, 6 déc.) : `npm run dev -- <jeu>` puis `?pub=aucune` (pas de pub), `?pub=coupee` (pub qui tombe en erreur) ou `?pub=bloqueur` (bloqueur de pub) : pour tester à la main les cas difficiles d'un portail. `portail.pubPause()` rend maintenant vrai si la pub a été montrée.

- À FAIRE PAR UN HUMAIN (6 déc., P5) : **écouter Marlo 2 minutes** avant la sortie, téléphone en paysage, son allumé (lien fixe `…/usine-jeux/marlo/`) : le « ploc », le « ! » qui fait sursauter, la note qui monte à chaque tirage, la fanfare d'un rare, les pièces, la pluie, et la musique (jamais plus forte que les bruits, plus calme la nuit). Un son trop fort ou désagréable : le noter ici.
- À FAIRE PAR UN HUMAIN (5 déc., B7 + J10) : **Tatou et Zou sont prêts à envoyer**, rien n'est envoyé. Zips, vidéo de Zou et copies : fichiers du projet, `jeux/tatou/` et `jeux/zou/`. Les seuls clics humains, dans l'ordre :
  1. Un parent crée le compte **CrazyGames** (developer.crazygames.com, « Sign up », son adresse, valider le courriel) : c'est lui qui encaissera.
  2. Avec l'accord du parent, créer le compte **itch.io** (itch.io/register, cocher « I'm interested in distributing content »), valider le courriel.
  3. itch.io, une fois par jeu : « Upload new project », remplir avec `jeux/tatou/promo/itchio.md` puis `jeux/zou/promo/itchio.md` (valeurs à coller), « Save » en Draft, jouer 1 minute, puis passer en **Public** : c'est le clic « Publier ».
  4. CrazyGames, une fois par jeu : « Submit a game », remplir avec `jeux/tatou/promo/crazygames.md` puis `jeux/zou/promo/crazygames.md`, faire les étapes « Preview » de `crazygames-controle.md`, puis le parent clique **« Submit »**.
  5. Donner à Claude les liens des pages et coller les courriels de CrazyGames : il remplit « En ligne » des fiches, puis `jeux/zou/promo/retours.md` chaque jour.
- DEMANDE (de Jorys B, 5 déc.) : fiche de Marlo validée et base jouable faite (P1 à P4). Reste pour toi : les 9 planches de `jeux/marlo/promo/images-chatgpt.md` dans ChatGPT, envoyées dans le projet Claude (elles servent à P8).

- DEMANDE (de Jorys B, J6) : écoute Zou 2 minutes au casque puis sur le téléphone : le « pop » en plantant, la gamme quand on récolte vite, les pièces, l'éclair, la musique de chaque jardin (jamais forte ?). Note ce qui gêne ici.

- FAIT (4 déc.) : planches 1 à 9 de Zou reçues, style 3D réaliste, dans `jeux/zou/promo/images/recues/` ; découpe essayée, bon nombre de cases partout. Elles sont **dans le jeu** depuis le 4 déc. (Zou, sols, plantes, hybrides, halos, météo, panier, pièce, fond du potager) ; le test à trois de Zou peut commencer. Miniatures des portails recadrées dans `jeux/zou/promo/images/` (titre à ajouter en J10).

- DEMANDE (de Jorys B, B6) : écoute Tatou 2 minutes, au casque puis sur le téléphone (version jouable demandée à Claude), et coche :
  - [ ] les coups et les casses sonnent différemment dans chaque couche (Prairie doux, Argile mat, Roche claquant, Cristal qui tinte, Magma grave) ;
  - [ ] un combo monte comme une gamme puis redescend ;
  - [ ] la vente fait pleuvoir des « ting » sans agacer ;
  - [ ] la pépite joue sa petite fanfare ;
  - [ ] la musique change en douceur d'une couche à l'autre et reste sous les bruitages.
  Un son trop fort ou strident : dis lequel dans une session (« Je suis Jorys B. Le son … est trop fort »), les réglages sont dans `apparence.json`, section `sons`.
- NOTE (3 déc.) : fournée « Tatou : casse, collection, sons et pubs » écrite (B1 à B7, `docs/missions/README.md`). Trois comptes : Paulin, Romain, Jorys B (compte Pro). Le test à trois se fait **après la vague 2** (B4, B5, B6), pour juger le nouveau jeu.

- NOTE (3 déc., Jorys) : le lien fixe GitHub Pages ne sera **pas** activé. Pour tester un jeu, demande dans le projet Claude « donne-moi une version jouable de Tatou » : Claude fournit un artefact Claude (seulement sur demande). Lance encore « Nettoyer les branches » une fois (onglet **Actions**, **Run workflow**).
- DEMANDE (de Jorys, M1 et M5) : avant d'envoyer Tatou, une personne écoute le jeu 2 minutes (musique douce jouée en code, sons, bouton haut-parleur) : une session n'entend rien. Les images promo sont déjà refaites au nouveau look (`node jeux/tatou/promo/images.ts`).

- DEMANDE (de Jorys B, T3) : le test à trois (Jorys, Paulin, Romain), 20 minutes chacun puis 5 minutes le lendemain. 1) Demande à Claude une version jouable (artefact Claude). 2) Envoie ce lien à Paulin et Romain : « Ouvre-le sur ton téléphone, en paysage, son allumé, et suis `docs/tests/tatou-test-a-trois.md` ». 3) Chacun joue 15 minutes sans aide en notant la minute de chaque « ? », « … », « ! ». 4) Chacun remplit son tableau en bas du fichier, ou colle ses réponses dans une session (« Je suis Jorys B. Recopie ces retours dans docs/tests/tatou-test-a-trois.md : … »). 5) Le lendemain, même onglet, 5 minutes (robot, coffre). 6) Quand les trois tableaux sont remplis : session neuve, « Je suis Jorys B. Fais la mission T4 (docs/missions/tatou/T4-retours.md). »

## À trois
