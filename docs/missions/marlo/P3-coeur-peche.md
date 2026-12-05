# Marlo P3 : le cœur de la pêche

Voie : Paulin · Opus 5.5, élevé. Vague 2 : après P1.

## But
Toutes les règles de base de Marlo tournent et sont testées sans écran : lancer, attendre, ferrer, combattre, tirer le poisson et sa taille, seau, vente, appâts, améliorations, eaux, **aquarium** (garder ou vendre, gain par seconde, hors ligne), coffre et poisson du jour, sauvegarde version 1. Les conditions des légendaires, les variantes, le carnet, les défis et les pubs viennent en P6 : prévois leur place (champs vides), ne les code pas.

## Ce qui existe déjà
Le cœur commun (U1, J1, P1). Le cœur de Zou montre la forme d'un jeu (`jeux/zou/coeur/index.ts`, `partie.ts`, `equilibrage.ts`) : imite-la, ne l'importe pas.

## À lire
`jeux/marlo/fiche.md` en entier ; `docs/regles-coeur.md` ; `commun/coeur/index.ts` ; `jeux/zou/coeur/equilibrage.ts` et les 40 premières lignes de `jeux/zou/coeur/partie.ts`.

## À faire
Chaque étape : un fichier dans `jeux/marlo/coeur/`, ses tests dans `jeux/marlo/coeur/tests/`, un commit.
1. `jeux/marlo/equilibrage.json` : tous les chiffres des tableaux de la fiche, avec ses identifiants (eaux = `zones`, poissons = `ressources` + section `peche`, appâts, améliorations, aquarium, mini-jeu, variantes, météo et journée au format de P1, quotidien, pubs). `equilibrage.ts` : son type.
2. `ligne.ts` : l'état de la ligne (repos, attente, touche, combat, prise, fuite) ; `lancer(partie, eq, maintenant)`, `toucher(partie, eq, maintenant)` qui ferre ou tire selon l'état. L'aiguille du combat se calcule avec le temps passé (aller-retour de la fiche), jamais envoyée par le web.
3. `tirage.ts` : le poisson tiré au « ! » (poids par rareté, appât, porte-bonheur), sa taille, son prix, et la rareté « 1 sur X » arrondie joliment.
4. `seau.ts` et `aquarium.ts` : prise au seau ou à l'aquarium (plein : le poisson choisi sort et se vend à son prix), `vendreSeau`, gain par seconde de l'aquarium.
5. `ameliorations.ts`, `appats.ts` (acheter, choisir, retour au ver tout seul), `eaux.ts` (ouvrir, prix) et `quotidien.ts` (avec `coffreDuJour` et `tirageDuJour` du commun).
6. `partie.ts` : `creerPartie`, `avancerTemps` (l'aquarium rapporte, aussi hors ligne avec `calculerHorsLigne` : 2 h au plus, à moitié), `sauvegarderPartie` / `chargerPartie` (version 1 **complète**, contenu dans la fiche ; une ligne en cours n'est pas sauvegardée).
7. Les cas limites, chacun testé : seau plein (la prise reste sur sa carte jusqu'à la vente), aquarium plein, pas assez de pièces, plus d'appât, eau pas ouverte, toucher trop tôt, ferrage raté, horloge qui recule (on ne perd rien), 30 jours d'absence. Chaque action rend `{ ok, raison }` : le web affiche la raison, il ne recalcule jamais une règle.
8. `index.ts` et un test « 10 minutes » avec un joueur simulé (il ferre à 0,3 s, touche au milieu de la zone verte une fois sur deux, garde au mieux ses 3 plus belles prises) : la Rivière s'ouvre entre 1 et 4 minutes, le Lac entre 7 et 12. Hors des bornes : règle `equilibrage.json` et dis-le dans la pull request.

## Noms partagés
Exportés par `jeux/marlo/coeur/index.ts` pour le web : `creerPartie`, `avancerTemps`, `lancer`, `toucher`, `etatLigne`, `garderAuSeau`, `mettreEnAquarium`, `vendreSeau`, `gainAquarium`, `acheterAppat`, `choisirAppat`, `ameliorerMarlo`, `coutMarlo`, `ouvrirEau`, `prixEau`, `ouvrirCoffre`, `poissonDuJour`, `sauvegarderPartie`, `chargerPartie`, et les types `Partie`, `Prise`, `EtatLigne`, `Raison`. Romain les attend (P4) : un changement de nom = une DEMANDE.

## Fichiers touchés
`jeux/marlo/coeur/**`, `jeux/marlo/equilibrage.json`.

## Fini quand
`npm run verifier` vert (types, tests, règles du cœur, compilation Roblox), une fois.
