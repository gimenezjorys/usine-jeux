# Tatou creuse : le web sur le vrai cœur

Voie : Romain · Sonnet 5.5, moyen (Opus 5.5, moyen, si une première session échoue).

## But
Le Tatou jouable utilise `jeux/tatou/coeur/`, ne plante pas sur une ancienne sauvegarde, et se joue au doigt sans piège (boutique, portrait, son).

## Ce qui existe déjà
Le web (`jeux/tatou/web/`) sur `provisoire.ts` ; le vrai cœur dans main ; la liste des changements de noms (demande de Paulin dans `journal/demandes.md`). Audit : `docs/tests/audit-complet-2026-12-02.md`, problèmes 1, 2, 3, 11, 24, 25, 26, 27.

## À lire
La demande de Paulin dans `journal/demandes.md`, `jeux/tatou/coeur/index.ts`, puis `scene.ts`, `dessin.ts` et `boutique.ts` par recherche.

## À faire
1. `scene.ts`, `dessin.ts` et `boutique.ts` importent de `../coeur/index.ts` ; remplacer `p.pieces`, `p.sac.length`, `p.couches`, `p.coffre.serie`, `p.niveaux[id]`, `p.y < 0`, `p.fond` comme le dit la demande ; supprimer `provisoire.ts` et `tests/provisoire.test.ts`.
2. Les anciennes sauvegardes : celles d'aujourd'hui (forme de `provisoire.ts`, `"couches": 1`) font planter `chargerPartie` (`TypeError: couches.includes is not a function`, preuve : `node docs/tests/audit-2/partie.ts`). Passer l'enveloppe à `version: 2` dans `creerSauvegarde` (une enveloppe 1 devient une partie neuve par `migrer`), et entourer `chargerPartie` d'un `try`/`catch` qui repart d'une partie neuve.
3. Les pubs passent par le cœur : `doublerProchaineVente(p, eq)` après « Vente × 2 », `offrirDynamites(p, eq)` après « +3 dynamites » (plus d'écriture directe dans la partie).
4. La bulle du tutoriel se cache quand la boutique est ouverte et revient à sa fermeture ; le message du coffre ne s'écrit plus sur le titre de la boutique.
5. Un bouton son (haut-parleur) à côté du plein écran, gardé par le portail.
6. En portrait : un écran « Tourne ton téléphone » (textes FR et EN).
7. Onglet de nouveau visible : l'absence compte pour le robot, comme au chargement.

## Noms partagés
Utilise ceux de `jeux/tatou/coeur/index.ts`, rien de nouveau.

## Fichiers touchés
`jeux/tatou/web/**`, `jeux/tatou/textes.fr.json` et `textes.en.json` (deux clés, prêtés).

## Fini quand
`npm run verifier` vert ; Tatou lancé une fois en 844 x 390 au doigt : creuser, vendre, ouvrir et fermer la boutique dès la première visite (un seul toucher), briser la dalle de l'Argile, zéro erreur dans la console ; avec `docs/tests/audit-2/ancienne-sauvegarde.json` posée dans le stockage sous la clé `usine.tatou`, le jeu démarre sur une partie neuve, sans plantage.
