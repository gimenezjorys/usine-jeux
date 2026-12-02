# Tatou creuse : l'équilibrage et la sauvegarde version 2

Voie : Paulin · Sonnet 5.5, moyen.

## But
Le rythme des couches suit le réglage choisi par Jorys (sur une partie et sur plusieurs jours), et une recharge ne perd ni ne donne plus rien.

## Ce qui existe déjà
Le cœur de Tatou (sauvegarde version 1) ; les mesures de l'audit (`docs/tests/audit-complet-2026-12-02.md`, « L'équilibrage » ; scripts `docs/tests/audit-2/equilibrage.ts` et `partie.ts`). Problèmes 4, 5, 20, 21, 22, 23.

## À lire
La section « L'équilibrage » du rapport, `jeux/tatou/equilibrage.json`, `chargerPartie` et `sauvegarderPartie` dans `jeux/tatou/coeur/partie.ts`, `filonDuJour` dans `quotidien.ts`.

## À faire
1. `jeux/tatou/equilibrage.json` au réglage choisi par Jorys (prix des couches, `facteur` du coût du robot, `horsLigne.dureeMaxSecondes`).
2. Test `dix-minutes` : une assertion sur la minute d'ouverture du Cristal ; un test « vie de joueur » (2 parties de 10 min par jour, coffre, robot hors ligne, comme `equilibrage.ts`) : le Magma ne s'ouvre pas avant le jour visé.
3. Sauvegarde version 2 : on garde aussi `recharge`, `venteDouble` et `attentePubVente` ; migration 1 → 2 (une partie version 1 s'ouvre, testée) ; `chargerPartie` plafonne les charges à `chargesMax + dynamitesOffertes` et refuse une version plus récente que `VERSION_TATOU`.
4. Le filon du jour, selon le choix de Jorys : (a) le même toute la journée pour tout le monde (tiré parmi tous les minerais du jeu ; s'il est dans une couche fermée, il sert d'appât), ou (b) on garde le code et la fiche dit « parmi tes couches ouvertes ».
5. Si Jorys le veut (problème 23) : la sauvegarde garde aussi les cases creusées au-dessus de la fenêtre (une chaîne de 11 bits par rangée), pour que le puits ne devienne pas un grand trou noir après un rechargement.
6. Le paragraphe « Après » et « Revenir le lendemain » de `jeux/tatou/fiche.md` aux nouveaux chiffres (prêté).

## Noms partagés
`VERSION_TATOU` passe à 2 ; aucun nom exporté ne change (DEMANDE à Romain seulement si c'était le cas).

## Fichiers touchés
`jeux/tatou/equilibrage.json`, `jeux/tatou/coeur/**`, `jeux/tatou/fiche.md` (deux paragraphes, prêtés).

## Fini quand
`npm run verifier` vert ; `node docs/tests/audit-2/partie.ts` : plus d'échec sur les charges, la version 2 et la recharge.
