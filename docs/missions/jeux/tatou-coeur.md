# Tatou creuse : le cœur

Voie : Paulin · Opus 5.5, effort moyen.

## But
Toutes les règles de Tatou tournent et sont testées sans écran : creuser, ramasser, vendre, améliorer, dynamite, couches, robot hors ligne, coffre et filon du jour, sauvegarde version 1.

## Ce qui existe déjà
Le cœur commun (`commun/coeur/`, mission U1 : boucle, ressources, hors ligne, sauvegarde, hasard), la fiche `jeux/tatou/fiche.md`, les chiffres `jeux/tatou/equilibrage.json`.

## À lire
`jeux/tatou/fiche.md`, `jeux/tatou/equilibrage.json`, `docs/regles-coeur.md`, `commun/coeur/index.ts`.

## À faire
Chaque étape : un fichier dans `jeux/tatou/coeur/`, ses tests dans `jeux/tatou/coeur/tests/`, un commit. Une valeur d'amélioration = `depart + parNiveau × niveau` ; un coût = la `FormuleCout` du cœur commun.
1. `equilibrage.ts` : le type `EquilibrageTatou` = `Equilibrage` du cœur commun + la partie `creusage` du JSON.
2. `monde.ts` : la grille (largeur `largeurPuits`), la couche et la solidité de chaque rangée, la dalle au fond de chaque couche ; générée par une graine (`creerHasard`), jamais stockée en entier.
3. `creuser.ts` : toucher une case voisine (gauche, droite, dessous) retire la force des griffes ; « trop dur » au-delà de `touchersMaxParCase` ; une case cassée tire son butin (`chanceMinerai`, poids de la couche, pépite avec la lampe) ; Tatou tombe dans les cases vides.
4. `sac.ts` : capacité, sac plein, remonter et redescendre (`trajetSecondes`), vendre tout (prix × filon du jour × vente double de la pub).
5. `ameliorations.ts` : griffes, sac, lampe, dynamite (coût, niveau max) ; le robot et les couches passent par `ameliorer` et `debloquer` du cœur commun.
6. `dynamite.ts` : charges, recharge selon le temps passé en paramètre, carré de 3 x 3, limite de solidité, pépite × 3.
7. `quotidien.ts` : coffre du jour (série, plafond), filon du jour tiré avec le numéro du jour comme graine ; le jour est passé en paramètre.
8. `partie.ts` : l'état complet, `sauvegarderPartie` / `chargerPartie` (version 1, contenu dans la fiche), gains du robot hors ligne avec `calculerHorsLigne`.
9. `index.ts` : exporte les noms ci-dessous. Un test « 10 minutes » : avec 3 touchers par seconde et un joueur qui économise, la Roche s'ouvre entre 4 et 8 minutes.

## Noms partagés
Exportés par `jeux/tatou/coeur/index.ts` pour le web (et Roblox plus tard) : `creerPartie`, `toucher`, `remonter`, `redescendre`, `vendreSac`, `ameliorerTatou`, `briserDalle`, `lancerDynamite`, `avancerTemps`, `ouvrirCoffre`, `filonDuJour`, `sauvegarderPartie`, `chargerPartie`, et le type `Partie`. Le web les attend : s'ils changent de nom, préviens Romain par une DEMANDE.
Utilisés de `commun/coeur/index.ts` (U1) : `creerHasard`, `tirer`, `entre`, `creerEtat`, `ameliorer`, `coutAmelioration`, `debloquer`, `calculerHorsLigne`, `plancher`, `puissance`. Si U1 n'est pas encore dans main : un `jeux/tatou/coeur/provisoire.ts` avec les mêmes noms.

## Fichiers touchés
`jeux/tatou/coeur/**`. Un chiffre faux dans `jeux/tatou/equilibrage.json` : corrige-le (prêté par cette mission) et dis-le dans la pull request.

## Fini quand
`npm run verifier` vert (types, tests, règles du cœur), une fois.
