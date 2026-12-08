# Brosso N7 : la pleine lune, le carnet, les défis, les pubs et la renaissance à l'écran

Voie : Romain · Opus 5.5, moyen. Vague 3 : après N6, N4 et N2.

## But
Ce qui donne envie de rester et de revenir se voit et se sent : le Voletteur qui passe au-dessus, la Brumette qui n'apparaît que dans la lumière, le Souffleur qui éteint une lanterne, la Grignote dorée qui file, la pleine lune et le Roi Grignote qui éclate en 50 lucioles, le carnet, les défis, et les 6 pubs récompensées et les moments de pub de pause qui marchent sans gêner. C'est ce qui fait gagner de l'argent : le joueur doit avoir **envie** de regarder la vidéo (« Tout récupérer » d'abord).

## À lire
Dans `jeux/brosso/fiche.md` : « Les Grignotes », « Le moment à filmer », « Revenir le lendemain », « Les pubs sur les portails », « La fin et la renaissance » ; la NOTE de Paulin (N6) dans `journal/demandes.md` ; `commun/portails/portail.ts` (Grep `pubRecompensee`, `pubPause`) ; `commun/web/renaissance.ts` ; dans `jeux/marlo/web/`, Grep `pubRecompensee`.

## À faire
Chaque étape : un commit.
1. Les Grignotes spéciales à l'écran (vol, brume, séparation, lanterne éteinte, fuite dorée), le bandeau « Pleine lune ! », le Roi Grignote (gros, l'écran tremble à ses bonds) et sa nuée de lucioles.
2. Le carnet : pages des Grignotes (silhouettes, nombre chassé, pastilles), page des fruits d'or ; point rouge quand il y a du nouveau. Les défis du jour et le coffre doré.
3. Les pubs, avec l'icône vidéo, jamais deux propositions de suite, rien si la pub échoue, **aucune pendant la nuit** : « Tout récupérer » au bilan de l'aube (et le bouton en lucioles à côté), « Lanterne magique » au crépuscule, « Pousse × 2 » et « Vente × 2 » près de l'étal, « Ferme × 2 » au retour, « Coffre × 2 » ; les pubs de pause aux moments de la fiche.
4. La fin et le bouton « Renaissance » (fenêtre commune `commun/web/renaissance.ts`).
5. Les premières fois expliquées en une bulle : la première nuit, la première Grignote au grenier, le premier Voletteur, la première pleine lune.
6. `docs/tests/brosso-au-doigt.ts` (prêté) : ajoute une pleine lune, « Tout récupérer » (portail local), le carnet, la renaissance.

## Fichiers touchés
`jeux/brosso/web/**`, `docs/tests/brosso-au-doigt.ts` (prêté).

## Fini quand
`npm run verifier` vert, et `node docs/tests/brosso-au-doigt.ts` tout OK.
