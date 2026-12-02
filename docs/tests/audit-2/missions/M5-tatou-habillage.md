# Tatou creuse : la planche de style, puis l'habillage

Deux missions, dans cet ordre.

---

# Tatou creuse : la planche de style

Voie : Jorys B · Sonnet 5.5, moyen.

## But
Une direction visuelle décidée et dessinée, que Romain n'a plus qu'à appliquer.

## Ce qui existe déjà
La direction « coupe de terrain douillette » de l'audit (`docs/tests/audit-complet-2026-12-02.md`, « Les visuels ») ; l'atelier d'images du Jeu du Royaume (ElevenLabs puis Canva, gratuits ; registre d'images ; `CREDITS.md`).

## À faire
1. `jeux/tatou/promo/style.md` : palette (3 tons par couche, fond brun-noir), police ronde sous licence OFL, 3 croquis SVG (une case, Tatou dans ses 3 poses, un bouton).
2. Trancher : tout en SVG écrit en code (rien à créditer), ou des images de l'atelier (alors : reprendre la partie « Atelier d'images » du `CLAUDE.md` du Royaume dans celui de l'usine, et une ligne par image dans `CREDITS.md`).

## Fichiers touchés
`jeux/tatou/promo/style.md`.

## Fini quand
La planche est fusionnée, avec une capture des croquis dans la pull request. La session tranche seule le point 2 (SVG en code conseillé : rien à créditer) et ne pose aucune question ; Jorys regarde la capture après et demande une retouche s'il veut.

---

# Tatou creuse : l'habillage

Voie : Romain · Opus 5.5, moyen. Après T2 (`docs/missions/tatou/T2-web-corrections.md`) et la planche de style.

## But
Tatou a l'air d'un vrai jeu de portail : cases en relief, Tatou grand et animé, effets, interface lisible au téléphone.

## À lire
`jeux/tatou/promo/style.md` ; « Les visuels » et problèmes 12 et 35 du rapport ; `jeux/tatou/web/dessin.ts` et `apparence.json`.

## À faire
1. Textures SVG écrites en code (cases par couche avec variations tirées de la graine, dalle, minerais visibles, Tatou en 3 poses), créées au démarrage.
2. Tatou deux fois plus grand ; cases de 80 ; textes du jeu à 24 px au moins ; police notée dans `CREDITS.md`.
3. Particules de terre, minerai qui saute vers le sac, « +n » doré, éclair et secousse de la dynamite, lumière de la dalle ; une musique CC0 notée dans `CREDITS.md`.
4. Le puits n'est redessiné que quand une case change.

## Fichiers touchés
`jeux/tatou/web/**`, `CREDITS.md` (prêté).

## Fini quand
`npm run verifier` vert ; Tatou en 844 x 390 au doigt, sans erreur dans la console ; une capture avant et une après.
