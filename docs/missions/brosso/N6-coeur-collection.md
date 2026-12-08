# Brosso N6 : Grignotes spéciales, pleine lune, carnet, défis, pubs et renaissance

Voie : Paulin · Opus 5.5, élevé. Vague 3 : après N3.

## But
Ce qui fait collectionner et revenir tourne et est testé : les Grignotes spéciales (Voletteur, Brumette, Jumelles, Souffleur, dorée) et le Roi Grignote de la pleine lune, le carnet (Grignotes chassées, pastilles, bonus, fruits d'or), les 3 défis du jour et le coffre doré, les 6 pubs récompensées (avec leur autre façon sans pub) et les moments de pub de pause, la fin et la renaissance, sans changer la version de la sauvegarde.

## À lire
Dans `jeux/brosso/fiche.md` : « Les Grignotes », « La nuit, en chiffres », « Revenir le lendemain », « Les pubs sur les portails », « La fin et la renaissance », « Sauvegarde » ; `jeux/brosso/coeur/index.ts` ; les noms de J1, P1 et N1 dans `commun/coeur/index.ts` ; `jeux/tatou/coeur/renaissance.ts` (l'exemple de l'usine).

## À faire
Chaque étape : un fichier, ses tests, un commit.
1. `grignotes.ts` : ce que fait chaque sorte (vole, invisible hors lumière, se sépare, éteint une lanterne 5 s, s'enfuit vite), le Roi Grignote toutes les 7 nuits (avance par bonds), la Grignote dorée garantie à la nuit 3 de la première partie.
2. `carnet.ts` (avec l'album du commun) : silhouette, nombre chassé, pastilles à 10, 100, 1 000 (+2 % de lucioles chacune, 6 % au plus), fruits d'or trouvés.
3. `defis.ts` (avec les défis du commun) : les 5 défis de la fiche, le coffre doré.
4. `pubs.ts` (avec `peutPub` / `notePub` de P1) : « Tout récupérer » (et contre des lucioles), « Lanterne magique » (et contre 50 lucioles), « Pousse × 2 », « Vente × 2 », « Ferme × 2 », « Coffre × 2 », moments de pause ; **jamais pendant la nuit**.
5. `renaissance.ts` (avec `commun/coeur/renaissance.ts`) : la fin (Colline ouverte et Roi chassé après), ce qui est gardé, les 4 boosts (fortune = vente, vitesse = pousse, production = lucioles, depart = pièces).
6. `avancerTemps` et les actions rendent des événements pour le web (`crepuscule`, `nuit`, `pleineLune`, `chassee` avec sorte et lucioles, `grignote` avec fruits, `lanterneEteinte`, `aube`, `nuitParfaite`, `nouvelleGrignote`, `pastille`, `fruitOr`, `defiFait`, `finDuJeu`).
7. Un test « vie de joueur » (2 parties de 10 minutes par jour, hors ligne et coffre compris) : les Citrouilles au 1er jour, la Vigne au 2e ou 3e, la Colline au 5e ou 6e, le Roi Grignote vu dès la nuit 7 ; après une renaissance, la Colline revient nettement plus vite.

## Noms partagés
`carnetDe`, `defisDuJour`, `reclamerDefi`, `reclamerCoffreDore`, `peutRenaitre`, `renaitre`, `acheterBoost`, et dans `pubs.ts` : `peutToutRecuperer`, `toutRecuperer`, `peutLanterneMagique`, `lanterneMagique`, `peutPousseDouble`, `pousseDouble`, `peutDoublerVente`, `doublerProchaineVente`, `peutDoublerFerme`, `doublerFerme`, `peutDoublerCoffre`, `doublerCoffre`, `momentPubPause`, `notePubVue`. Une NOTE pour Romain (N7) dans `journal/demandes.md`.

## Fichiers touchés
`jeux/brosso/coeur/**`, `jeux/brosso/equilibrage.json`.

## Fini quand
`npm run verifier` vert, une fois.
