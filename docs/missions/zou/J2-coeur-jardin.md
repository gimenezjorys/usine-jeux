# Zou J2 : le cœur du jardin

Voie : Paulin · Opus 5.5, élevé. Vague 2 : après J1.

## But
Toutes les règles de base de Zou tournent et sont testées sans écran : planter, pousser en temps réel, récolter (une ou plusieurs fois), panier, vendre, boutique qui se remplit toutes les 5 minutes, améliorations, jardins, hérisson hors ligne, coffre et graine du jour, sauvegarde version 1. Les croisements, mutations et la météo viennent en J4 : prévois leur place (champs vides dans la parcelle et la sauvegarde), ne les code pas.

## Ce qui existe déjà
Le cœur commun (U1 et J1). Le cœur de Tatou montre la forme d'un jeu (`jeux/tatou/coeur/index.ts`, `partie.ts`) : imite-la, ne l'importe pas.

## À lire
`jeux/zou/fiche.md` en entier ; `docs/regles-coeur.md` ; `commun/coeur/index.ts` ; `jeux/tatou/coeur/equilibrage.ts` et les 40 premières lignes de `jeux/tatou/coeur/partie.ts` (la forme).

## À faire
Chaque étape : un fichier dans `jeux/zou/coeur/`, ses tests dans `jeux/zou/coeur/tests/`, un commit.
1. `jeux/zou/equilibrage.json` : tous les chiffres des tableaux de la fiche (jardins = `zones`, plantes et hybrides = `ressources` + section `jardin`, améliorations, hérisson = l'objet `robot`, boutique, quotidien, pubs). Les hybrides, mutations et la météo y sont déjà (J4 les lit). Une graine « toujours, sans limite » : `sansLimite: true` (aucun `null` dans le cœur). `equilibrage.ts` : son type.
2. `jardin.ts` : les parcelles (12 par jardin ouvert), `planter`, l'état d'une plante selon le temps (graine, pousse, mûre, fanée) avec l'arrosoir, les récoltes multiples.
3. `panier.ts` : `recolter`, capacité, `vendrePanier` (prix × graine du jour × vente double × bonus d'album).
4. `boutique.ts` : réassort toutes les 5 minutes tiré avec le numéro du réassort comme graine, `acheterGraine`, `reassortir` (pour la pub), graines en poche.
5. `ameliorations.ts` et `quotidien.ts` (avec `coffreDuJour` et `tirageDuJour` de J1).
6. `partie.ts` : `creerPartie`, `avancerTemps` (les plantes poussent aussi hors ligne ; le hérisson avec `calculerHorsLigne`), `sauvegarderPartie` / `chargerPartie` (version 1 **complète**, contenu dans la fiche : les champs de J4 existent déjà, vides, pour que J4 n'ait pas de migration à écrire).
7. Les cas limites, chacun testé : panier plein (la récolte reste sur la plante), parcelle occupée, pas assez de pièces, graine épuisée, jardin pas ouvert, horloge qui recule (on ne perd rien), 30 jours d'absence (rien ne casse, hérisson plafonné). Chaque action rend `{ ok, raison }` : le web affiche la raison avec un texte de J3, il ne recalcule jamais une règle.
8. `index.ts` et un test « 10 minutes » avec un joueur simulé (un toucher par seconde, qui économise) : le Verger s'ouvre entre 1 et 4 minutes, la Serre entre 6 et 12. Le joueur simulé achète la graine la plus rentable de la boutique et replante chaque parcelle libre. Hors de ces bornes : règle `equilibrage.json` et dis-le dans la pull request.

## Noms partagés
Exportés par `jeux/zou/coeur/index.ts` pour le web : `creerPartie`, `avancerTemps`, `planter`, `etatParcelle`, `recolter`, `vendrePanier`, `ouvrirBoutique`, `acheterGraine`, `reassortir`, `ameliorerZou`, `coutZou`, `ouvrirJardin`, `prixJardin`, `ouvrirCoffre`, `graineDuJour`, `sauvegarderPartie`, `chargerPartie`, et les types `Partie`, `Parcelle`. Romain les attend (J5) : un changement de nom = une DEMANDE.

## Fichiers touchés
`jeux/zou/coeur/**`, `jeux/zou/equilibrage.json`.

## Fini quand
`npm run verifier` vert (types, tests, règles du cœur, compilation Roblox), une fois.
