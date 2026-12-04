# Zou J10 : prêt pour les portails

Voie : Jorys B (compte Pro) · Sonnet 5.5, moyen. Vague 5 : après J9 et la B7 de Tatou (le contrôle CrazyGames, déjà monté dans `commun/portails/`).

## But
Tout ce qu'il faut pour que le parent clique « Publier » est prêt : les zips, les fiches itch.io et CrazyGames en anglais et en français, la miniature, la vidéo de 15 secondes décrite pas à pas, et `jeux/zou/promo/retours.md` pour suivre les 7 jours.

## À lire
`docs/publier-portails.md` ; `jeux/tatou/promo/crazygames.md`, `itchio.md` et `crazygames-controle.md` (la forme) ; `jeux/tatou/web/tests/crazygames.ts` (le contrôle automatique à reprendre) ; dans `jeux/zou/fiche.md` : « En une phrase », « Le moment à filmer », « La miniature », « Les pubs sur les portails ».

## À faire
1. `jeux/zou/promo/crazygames.md` et `itchio.md` : titre, description courte et longue, commandes, mots-clés, catégorie, âge, sur le modèle de Tatou.
2. Les zips (`npm run zips`) vérifiés : taille, pubs coupées sur itch.io. Le contrôle CrazyGames de Tatou repris pour Zou (`jeux/zou/web/tests/crazygames.ts`, prêté) et `jeux/zou/promo/crazygames-controle.md` coché : chaque règle avec où elle est faite ; ce qui ne se voit que sur le portail, clic par clic pour le parent (outil « Preview »).
3. `jeux/zou/promo/retours.md` (une ligne par jour : retours, visites, durée de jeu, pubs) et la section « En ligne » de la fiche à remplir après le clic.
4. Une vidéo de 15 secondes : `docs/tests/zou-au-doigt.ts` lancé avec la graine du « moment à filmer » de la fiche enregistre la scène (Playwright sait filmer) ; la vidéo va dans `dist/` (non commitée), et la pull request dit où la trouver.
5. Les étapes du clic « Publier », une par une, dans `journal/demandes.md`, section « Pour Jorys B ».

## Fichiers touchés
`jeux/zou/promo/**`, `jeux/zou/web/tests/crazygames.ts` (prêté), `jeux/zou/fiche.md` (« En ligne »), `journal/demandes.md`.

## Fini quand
`npm run verifier` vert, une fois. Tu fusionnes, tu t'arrêtes ; la publication reste au parent.
