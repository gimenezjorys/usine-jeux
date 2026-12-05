# Marlo P10 : prêt pour les portails

Voie : Jorys B (compte Pro) · Sonnet 5.5, moyen. Vague 5 : après P9 et la J10 de Zou. **Publication mise de côté par Jorys le 4 décembre : ne se lance que quand il rouvre les sorties.**

## But
Tout ce qu'il faut pour que le parent clique « Publier » est prêt : les zips, les fiches itch.io et CrazyGames en anglais et en français, la miniature, la vidéo de 15 secondes, et `jeux/marlo/promo/retours.md` pour suivre les 7 jours.

## À lire
`docs/publier-portails.md` ; `jeux/zou/promo/crazygames.md`, `itchio.md` et `crazygames-controle.md` (la forme) ; `jeux/zou/web/tests/crazygames.ts` ; dans `jeux/marlo/fiche.md` : « En une phrase », « Le moment à filmer », « La miniature », « Les pubs sur les portails ».

## À faire
1. Revérifie le nom anglais sur les portails (dernière fois) ; `jeux/marlo/promo/crazygames.md` et `itchio.md` sur le modèle de Zou.
2. Les zips (`npm run zips`) vérifiés : taille, pubs coupées sur itch.io. Le contrôle CrazyGames repris pour Marlo (`jeux/marlo/web/tests/crazygames.ts`, prêté) et `jeux/marlo/promo/crazygames-controle.md` coché.
3. `jeux/marlo/promo/retours.md` et la section « En ligne » de la fiche à remplir après le clic.
4. La vidéo de 15 secondes du « moment à filmer » par `docs/tests/marlo-au-doigt.ts` (Playwright filme) ; elle va dans `dist/` (non commitée).
5. Les étapes du clic « Publier », une par une, dans `journal/demandes.md`, section « Pour Jorys B ».

## Fichiers touchés
`jeux/marlo/promo/**`, `jeux/marlo/web/tests/crazygames.ts` (prêté), `jeux/marlo/fiche.md` (nom, « En ligne »), `journal/demandes.md`.

## Fini quand
`npm run verifier` vert, une fois. Tu fusionnes, tu t'arrêtes ; la publication reste au parent.
