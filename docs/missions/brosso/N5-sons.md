# Brosso N5 : les sons de la ferme et de la nuit, et le test préparé

Voie : Romain (jeu n°4 fait seul) · Sonnet 5.5, moyen (la méthode existe déjà avec B6, J6 et P5). Vague 2 : après N4. Prêtés par cette mission : `jeux/brosso/web/sons.ts` et `musique.ts` (neufs) et des lignes d'appel dans `jeux/brosso/web/`.

## But
Brosso s'écoute avec plaisir 15 minutes : le « pop » d'un fruit cueilli (une note qui monte quand on en cueille plusieurs d'un geste), la caisse de l'étal, le carillon du crépuscule, le pas des Grignotes (léger, comique), le « fzz » de l'éclair, la luciole qui tinte en éclatant, le « miam » au grenier, le coq de l'aube et la fanfare de la nuit parfaite, le grondement drôle du Roi Grignote. Une musique douce le jour, mystérieuse mais jamais effrayante la nuit. Tout en code (aucun fichier audio). Et le test à trois est prêt.

## À lire
`docs/pieges.md` (n° 2) ; `commun/web/son.ts` ; `jeux/marlo/web/sons.ts` et `musique.ts` (la forme) ; `docs/tests/marlo-test-a-trois.md` (la forme).

## À faire
1. `sons.ts` : cueillir, fruit d'or, vente et pièces, achat, champ ouvert, crépuscule, pas, éclair, luciole, miam, aube, nuit parfaite, Roi Grignote, coffre, erreur ; branche-les aux endroits du jeu.
2. `musique.ts` : une boucle douce de jour, une boucle de nuit plus lente qui monte un peu à la pleine lune, jamais forte.
3. `docs/tests/brosso-test-a-trois.md` : sur le modèle de Marlo, avec les questions propres à Brosso (la nuit est-elle trop dure ou trop facile ? as-tu compris les lanternes ? as-tu eu peur, envie de rire ? as-tu voulu voir la nuit suivante ? as-tu eu envie de « Tout récupérer » ?).

## Fichiers touchés
`jeux/brosso/web/sons.ts`, `jeux/brosso/web/musique.ts`, lignes d'appel dans `jeux/brosso/web/`, `docs/tests/brosso-test-a-trois.md`.

## Fini quand
`npm run verifier` vert, et le jeu lancé une fois sans erreur dans la console. Une personne écoute 2 minutes avant la sortie : écris-le dans `journal/demandes.md`, section « Pour Romain ».
