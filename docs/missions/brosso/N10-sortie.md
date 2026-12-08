# Brosso N10 : prêt pour les portails

Voie : Romain (jeu n°4 fait seul) · Sonnet 5.5, moyen. Vague 5 : après N9.

## But
Tout ce qu'il faut pour que le parent clique « Publier » est prêt : les zips, les fiches itch.io et CrazyGames en anglais et en français, la miniature, la vidéo de 15 secondes, et `jeux/brosso/promo/retours.md` pour suivre les 7 jours.

## À lire
`docs/publication/README.md` ; la compétence `publier-un-jeu-usine` ; `jeux/zou/promo/crazygames.md`, `itchio.md` et `crazygames-controle.md` (la forme) ; `jeux/zou/web/tests/crazygames.ts` ; dans `jeux/brosso/fiche.md` : « En une phrase », « Le moment à filmer », « La miniature », « Les pubs sur les portails ».

## À faire
1. Revérifie le nom anglais sur les portails (dernière fois) ; `jeux/brosso/promo/crazygames.md` et `itchio.md` sur le modèle de Zou.
2. Les zips (`npm run zips`) vérifiés : taille, pubs coupées sur itch.io. Le contrôle CrazyGames repris pour Brosso (`jeux/brosso/web/tests/crazygames.ts`, prêté) et `jeux/brosso/promo/crazygames-controle.md` coché ; vérifie surtout « aucun bouton de pub pendant la nuit ».
3. `jeux/brosso/promo/retours.md` et la section « En ligne » de la fiche à remplir après le clic.
4. La vidéo de 15 secondes du « moment à filmer » par `docs/tests/brosso-au-doigt.ts` (Playwright filme) ; elle va dans `dist/` (non commitée).
5. Les étapes du clic « Publier », une par une, dans `journal/demandes.md`, section « Pour Romain ».

## Fichiers touchés
`jeux/brosso/promo/**`, `jeux/brosso/web/tests/crazygames.ts` (prêté), `jeux/brosso/fiche.md` (nom, « En ligne »), `journal/demandes.md`.

## Fini quand
`npm run verifier` vert, une fois. Tu fusionnes, tu t'arrêtes ; les clics « Publier » des comptes tenus par un parent restent au parent.
