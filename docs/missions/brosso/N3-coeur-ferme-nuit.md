# Brosso N3 : le cœur de la ferme et de la nuit

Voie : Romain (jeu n°4 fait seul) · Opus 5.5, élevé. Vague 2 : après N1.

## But
Toutes les règles de base de Brosso tournent et sont testées sans écran : le jour (plants, pousse, cueillir, panier, vente, améliorations, champs), la nuit (crépuscule, vague, Grignotes qui avancent, lanternes, toucher, lucioles, fruits grignotés, aube, nuit parfaite), le coffre et le fruit du jour, le hors ligne, la sauvegarde version 1. Les Grignotes spéciales (Voletteur, Brumette, Jumelles, Souffleur, Roi), le carnet, les défis, les pubs et la renaissance viennent en N6 : prévois leur place (champs vides), ne les code pas.

## Ce qui existe déjà
Le cœur commun (U1, J1, P1) et les vagues de N1. Le cœur de Marlo montre la forme d'un jeu (`jeux/marlo/coeur/index.ts`, `partie.ts`, `equilibrage.ts`) : imite-la, ne l'importe pas.

## À lire
`jeux/brosso/fiche.md` en entier ; `docs/regles-coeur.md` ; `commun/coeur/index.ts` ; `jeux/marlo/coeur/equilibrage.ts` et les 40 premières lignes de `jeux/marlo/coeur/partie.ts`.

## À faire
Chaque étape : un fichier dans `jeux/brosso/coeur/`, ses tests dans `jeux/brosso/coeur/tests/`, un commit.
1. `jeux/brosso/equilibrage.json` : tous les chiffres des tableaux de la fiche, avec ses identifiants (champs = `zones`, fruits = `ressources`, plants, améliorations, lanternes, Grignotes et vague au format de N1 (`jeux/brosso/coeur/vagues.ts`), journée en temps de jeu, quotidien, pubs, `renaissance` copiée de Tatou). `equilibrage.ts` : son type.
2. `ferme.ts` : plants par champ, pousse (fruits mûrs, 3 au plus par plant, fruit d'or 1 sur 50), `cueillir(partie, eq, champ, place)`, panier, `vendrePanier`, `acheterPlant`, l'Épouvantail.
3. `nuit.ts` : `momentDuCycle` (jour, crépuscule, nuit, aube, en temps de jeu ; le 1er jour dure 2 min 30), `appelerNuit`, la vague de N1 (`preparerVague`), le cycle de N1 (`momentDeJeu`), la position de chaque Grignote calculée avec le temps passé (jamais envoyée par le web), `toucherNuit(partie, eq, maintenant, x)` (l'éclair de Brosso), l'effet des lanternes à chaque pas, Grignote chassée → lucioles, Grignote au grenier → fruits grignotés (jamais autre chose), aube et nuit parfaite (coffre de l'aube).
4. `lanternes.ts` : emplacements (3 + champs ouverts, 7 au plus), `poserLanterne`, `deplacerLanterne` (au crépuscule seulement), `ameliorerLanterne`, en lucioles ; la première Lanterne offerte.
5. `ameliorations.ts`, `champs.ts` (ouvrir, prix) et `quotidien.ts` (avec `coffreDuJour` et `tirageDuJour` du commun : coffre du jour et fruit du jour).
6. `partie.ts` : `creerPartie`, `avancerTemps` (la ferme pousse ; hors ligne avec `calculerHorsLigne` : 2 h au plus, à moitié, aucune nuit), `sauvegarderPartie` / `chargerPartie` (version 1 **complète**, contenu dans la fiche ; une nuit en cours n'est pas sauvegardée : au retour, crépuscule et même nuit).
7. Les cas limites, chacun testé : panier plein (le fruit reste sur le plant), pas assez de pièces ou de lucioles, emplacement pris ou fermé, champ pas ouvert, toucher dans le vide, panier vide quand une Grignote arrive, horloge qui recule (on ne perd rien), 30 jours d'absence. Chaque action rend `{ ok, raison }` : le web affiche la raison, il ne recalcule jamais une règle.
8. `index.ts` et un test « 10 minutes » avec un joueur simulé (il cueille tout ce qui est mûr toutes les 2 s, vend panier plein, touche une Grignote sur deux, pose ses lanternes au milieu du chemin) : le Maïs s'ouvre entre 4 et 6 minutes, la nuit 1 est parfaite, 2 nuits au moins en 10 minutes. Hors des bornes : règle `equilibrage.json` et dis-le dans la pull request.

## Noms partagés
Exportés par `jeux/brosso/coeur/index.ts` pour le web : `creerPartie`, `avancerTemps`, `momentDuCycle`, `appelerNuit`, `cueillir`, `vendrePanier`, `acheterPlant`, `coutPlant`, `ameliorerBrosso`, `coutBrosso`, `ouvrirChamp`, `prixChamp`, `poserLanterne`, `deplacerLanterne`, `ameliorerLanterne`, `coutLanterne`, `toucherNuit`, `grignotesVisibles`, `bilanNuit`, `ouvrirCoffre`, `fruitDuJour`, `sauvegarderPartie`, `chargerPartie`, et les types `Partie`, `Grignote`, `Lanterne`, `MomentCycle`, `Raison`. N4 les utilise : un nom changé se change aussi dans cette liste.

## Fichiers touchés
`jeux/brosso/coeur/**`, `jeux/brosso/equilibrage.json`.

## Fini quand
`npm run verifier` vert (types, tests, règles du cœur, compilation Roblox), une fois.
