# Zou J7 : la météo, l'album, les défis et les pubs à l'écran

Voie : Romain · Opus 5.5, moyen. Vague 3 : après J4, J5 et J3.

## But
Ce qui donne envie de rester et de revenir se voit et se sent : la pluie tombe, l'éclair frappe, la plante mutée brille, « ? + ? » se retourne en hybride, l'album et les défis s'ouvrent, et les 5 pubs récompensées et les 2 moments de pub de pause de la fiche marchent sans gêner. C'est ce qui fait gagner de l'argent : le joueur doit avoir **envie** de regarder la vidéo.

## À lire
Dans `jeux/zou/fiche.md` : « Les croisements », « Les mutations et la météo », « Revenir le lendemain », « Les pubs sur les portails » ; la NOTE de Paulin (J4) dans `journal/demandes.md` ; `commun/portails/portail.ts` (Grep `pubRecompensee`, `pubPause`) ; dans `jeux/tatou/web/`, Grep `pubRecompensee` pour voir comment Tatou branche une pub.

## À faire
Chaque étape : un commit.
1. La météo : bandeau d'annonce, pluie, orage (éclair sur la plante choisie par le cœur), arc-en-ciel ; Zou qui butine entre deux voisines, l'hybride qui naît avec une petite fête.
2. Les mutations sur les plantes et dans le panier (halo, couleur, taille), le prix qui s'affiche quand on récolte une plante mutée.
3. L'album (cartes, silhouettes, pastilles, recettes « ? + ? ») et les défis du jour (barres, réclamer, coffre doré).
4. Les pubs, avec les fonctions de `pubs.ts` du cœur : Pluie magique (bouton météo), Réassort (boutique), Vente × 2 (étal), Hérisson × 2 (retour), Coffre × 2 (coffre) ; pause à l'ouverture d'un jardin et après une vente. itch.io : aucun bouton de pub. Une pub qui échoue : le bouton disparaît, une ligne discrète le dit.

5. Les premières fois expliquées, une bulle chacune et une seule fois : premier croisement, première pluie, premier orage, première mutation, album ouvert, défis. Une fête courte (petit zoom, étincelles, son de J6) pour chaque « première » ; jamais deux bannières l'une sur l'autre (file d'attente, comme le souci noté pour Tatou).
6. `docs/tests/zou-au-doigt.ts` complété : une pluie, un hybride, une mutation, l'album, les défis, une pub récompensée sur le portail local, aucune pub sur itch.io.

## Fichiers touchés
`jeux/zou/web/**`, `docs/tests/zou-au-doigt.ts`.

## Fini quand
`npm run verifier` vert, et le jeu lancé une fois en 844 x 390 avec écran tactile simulé et le portail local, sans erreur dans la console : `node docs/tests/zou-au-doigt.ts` tout OK.
