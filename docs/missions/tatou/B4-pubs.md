# Tatou B4 : des pubs qui rapportent sans gêner

Voie : Paulin · Opus 5.5, moyen. Vague 2 : après B2 (sauvegarde version 3). Prêté par cette mission : `jeux/tatou/web/pubs.ts` (neuf) et des lignes d'appel dans `jeux/tatou/web/scene.ts` et `ecran.ts`.

## But
Les quatre pubs récompensées et les deux moments de pub de pause de la fiche marchent, au bon moment, sans jamais couper un joueur qui creuse, et chacune respecte les règles de CrazyGames. C'est ce qui fait gagner de l'argent : un joueur doit avoir **envie** de regarder la vidéo.

## Ce qui existe déjà
Cœur : `peutDoublerVente`, `doublerProchaineVente` (`sac.ts`), `offrirDynamites` (`dynamite.ts`), `attentePubVente` dans la sauvegarde. Web : `regarderPubVente` et `regarderPubDynamites` dans `scene.ts` (Grep `pubRecompensee`), la pub de pause à l'ouverture d'une couche (Grep `pubPause`), l'interface `Portail` de `commun/portails/portail.ts` (`pubsDisponibles`, `pubRecompensee`, `pubPause`).

## À lire
`docs/regles-coeur.md` ; dans `jeux/tatou/fiche.md` : « Les pubs sur les portails » et « Revenir le lendemain » ; `commun/portails/portail.ts` ; `jeux/tatou/coeur/sac.ts`, `dynamite.ts`, `quotidien.ts` ; dans `scene.ts` : les fonctions citées plus haut et la fenêtre du retour (Grep `horsLigne`).

## À faire
1. **Cœur** (`jeux/tatou/coeur/pubs.ts`, neuf, chiffres dans `equilibrage.json` section `pubs`) :
   - `peutDoublerRobot(partie, eq, gain)` / `doublerRobot` : une fois par retour, si le gain dépasse 50.
   - `peutDoublerCoffre(partie, jour)` / `doublerCoffre(partie, eq, jour)` : une fois par jour, juste après l'ouverture du coffre du jour.
   - `peutOffrirDynamites` : seulement quand il n'y a plus de charge **et** que Tatou est à la surface ; `prixCharge(partie, eq)` et `acheterCharge(partie, eq)` (50 × numéro de la couche la plus profonde ouverte), l'alternative sans pub.
   - `momentPubPause(partie, eq, secondesDePartie)` : vrai à l'arrivée à la surface si 5 minutes sont passées depuis la dernière pub et pas dans les 3 premières minutes ; `notePubVue(partie)`.
   - Sauvegarde **version 4** (attentes et « déjà vu »), migration depuis 3, 2 et 1. `VERSION_TATOU = 4`.
   - Tests dans `jeux/tatou/coeur/tests/pubs.test.ts` : chaque règle ci-dessus, et qu'une pub refusée ou en échec ne donne rien.
2. **Web** (`jeux/tatou/web/pubs.ts`, neuf) : un seul endroit qui décide quel bouton de pub montrer et quand. Règles :
   - Bouton avec **icône vidéo** et le texte de la récompense (`pubs.*` de B3) ; style « bonbon » vert des boutons existants.
   - **Jamais pendant que Tatou creuse** (lieu `fond`) : « Vente × 2 » et « +3 dynamites » à la surface, « Robot × 2 » dans la fenêtre du retour, « Coffre × 2 » dans la fenêtre du coffre.
   - Jamais deux propositions de suite dans la même minute ; aucun bouton si `pubsDisponibles()` est faux (itch.io) ; si la pub échoue ou est bloquée : aucune récompense, le bouton disparaît, une ligne discrète (`pubs.bloquee`), le jeu continue. Pas de fenêtre qui bloque.
   - Le jeu est en pause et muet pendant la pub (le portail s'en charge déjà : vérifie-le une fois et dis-le).
   - La pub de pause à l'arrivée à la surface (`momentPubPause`), en plus de celle de la couche ; jamais sur un bouton (boutique, réglages).
   - Chez le marchand, la charge de dynamite à acheter en pièces.
3. Dans `scene.ts` et `ecran.ts`, seulement des lignes d'appel vers `pubs.ts` (B5 et B6 y travaillent en même temps).

## Fichiers touchés
`jeux/tatou/coeur/**`, `jeux/tatou/equilibrage.json`, et prêtés : `jeux/tatou/web/pubs.ts`, des lignes d'appel dans `jeux/tatou/web/scene.ts` et `ecran.ts`.

## Fini quand
`npm run verifier` vert ; avec le pilote local (`commun/portails/local.ts`, qui simule une pub), chaque bouton vu et essayé une fois en 844 x 390 tactile, sans erreur dans la console ; une ancienne sauvegarde ouverte. Tu fusionnes, tu t'arrêtes.
