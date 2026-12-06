# Marlo P7 : le temps, le carnet, les défis et les pubs à l'écran

Voie : Romain · Opus 5.5, moyen. Vague 3 : après P6, P4 et P2.


> **Déjà là depuis la base (#103)** : une partie de ce but est faite. Avant chaque étape, cherche le nom (Grep) dans `jeux/marlo/coeur/` et `jeux/marlo/web/` : ce qui marche et est testé ne se refait pas ; complète seulement.

## But
Ce qui donne envie de rester et de revenir se voit et se sent : la pluie tombe, l'orage gronde, la nuit tombe sur l'eau, le bandeau « 1 sur 50 000 » claque, le poisson doré brille dans l'aquarium, le carnet s'ouvre avec ses indices, et les 6 pubs récompensées et les moments de pub de pause marchent sans gêner. C'est ce qui fait gagner de l'argent : le joueur doit avoir **envie** de regarder la vidéo (« Le rattraper » d'abord).

## À lire
Dans `jeux/marlo/fiche.md` : « Les variantes », « Le temps », « Revenir le lendemain », « Les pubs sur les portails » ; la NOTE de Paulin (P6) dans `journal/demandes.md` ; `commun/portails/portail.ts` (Grep `pubRecompensee`, `pubPause`) ; dans `jeux/zou/web/`, Grep `pubRecompensee`.

## À faire
Chaque étape : un commit.
1. Le temps : pluie, orage (éclairs), arc-en-ciel, nuit (l'eau s'assombrit, lueurs), bandeaux d'annonce 10 s avant.
2. Les variantes sur la carte de la prise et dans l'aquarium (halo, taille du géant), le bandeau de rareté, les records (« Nouveau record : 87 cm ! »).
3. Le carnet : pages par eau, silhouettes, indices des légendaires, pastilles, record de taille, bonus ; point rouge quand il y a du nouveau. Les défis du jour et le coffre doré.
4. Les pubs, avec l'icône vidéo, jamais deux propositions de suite, rien si la pub échoue : « Le rattraper » sur la fuite d'un rare ou légendaire, « Coup de chance » et « Pluie magique » dans la barre, « Vente × 2 » près du seau, « Aquarium × 2 » au retour, « Coffre × 2 » ; les pubs de pause aux moments de la fiche, jamais pendant une ligne en cours.
5. Les premières fois expliquées en une bulle : la première nuit, la première pluie, le premier légendaire possible, le premier aquarium plein.
6. `docs/tests/marlo-au-doigt.ts` (prêté) : ajoute la nuit, un légendaire, « Le rattraper » (portail local), le carnet.

## Fichiers touchés
`jeux/marlo/web/**`, `docs/tests/marlo-au-doigt.ts` (prêté).

## Fini quand
`npm run verifier` vert, et `node docs/tests/marlo-au-doigt.ts` tout OK.
