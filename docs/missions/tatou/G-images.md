# Tatou G : les images ChatGPT dans le jeu

Voie : Romain · Opus 5.5, moyen. Après M1 et T2, et quand les planches sont dans `jeux/tatou/promo/images/recues/` (au moins `1-tatou.png`). Remplace le point 1 de l'habillage (M5) : les textures dessinées en SVG ne restent qu'en repli.

## But
Tatou, la terre, les minerais, les icônes, le marchand, le robot et le décor du haut viennent des planches ChatGPT, découpées et accordées entre elles. Le jeu a l'air fait par une seule main, et il marche encore si une image manque.

## Ce qui existe déjà
Les planches et leurs textes (`jeux/tatou/promo/images-chatgpt.md` : chaque planche, sa grille, l'ordre des cases) ; les outils du Royaume (`outils/images/README.md`) ; la planche de style (`jeux/tatou/promo/style.md`) ; `jeux/tatou/web/dessin.ts` et `apparence.json`.

## À lire
`outils/images/README.md`, `jeux/tatou/promo/images-chatgpt.md` (seulement les lignes « Sprite sheet » et la liste des cases de chaque planche), `jeux/tatou/promo/style.md` (« Règles de dessin »), `docs/pieges.md`.

## À faire
1. `pip install pillow numpy scipy`. Pour chaque planche reçue, depuis la racine : `python3 -I outils/images/grille.py jeux/tatou/promo/images/recues/<n>-<nom>.png <colonnes> <lignes> /tmp/tatou <nom>`. Regarde la sortie : une case vide, un sujet coupé ou deux sujets dans une case : note-le dans la pull request (la planche est à refaire, demande au « Pour Jorys B ») et garde le repli pour ces images.
2. **La référence** : la meilleure pose de Tatou (debout) devient `jeux/tatou/web/images/reference.png`. Relance ensuite chaque planche avec `IMAGE_REFERENCE=jeux/tatou/web/images/reference.png` devant la commande : toutes les planches prennent le même éclat. Les cases de terre et les cases spéciales (planches 2 et 3) se coupent avec `--sans-couleurs` si le fond est mangé, puis se recadrent en carré plein.
3. **Les tailles** (deux fois la taille affichée, WebP, dans `jeux/tatou/web/images/`) : cases de terre et spéciales 160 x 160 (carrées, bords pleins) ; Tatou 8 poses 240 de haut, pieds au même endroit ; minerais 96 ; icônes 128 ; marchand et robot 240 de haut ; surface 1688 x 780 (paysage, recadrée sans déformer). Noms : `terre-<couche>-<1..3>`, `case-<dalle|dalle-fendue|dalle-finale|herbe|tunnel|fermee>`, `tatou-<debout|creuse|creuse-bas|boule|corde|content|fatigue|dynamite>`, `minerai-<id du cœur>`, `icone-<griffes|sac|lampe|dynamite|robot|piece|coffre|filon>`, `marchand`, `robot`, `surface`.
4. **Dans le jeu** : chargées par Phaser au démarrage depuis `images/`, la liste dans `apparence.json` (clé `images`). Si une image manque ou ne charge pas, le dessin actuel est utilisé : jamais d'écran vide. Tatou à gauche : la pose miroir (la lumière bouge un peu, c'est accepté sur un sujet de 120 px). Les cases voisines ne se répètent pas : la variation 1, 2 ou 3 vient de la graine de la case. Les minerais se voient dans la roche à 70 % de leur taille.
5. La couverture (`8-couverture.png`) : seulement copiée dans `jeux/tatou/promo/images/couverture-chatgpt.png` pour la sortie, pas dans le jeu.
6. `CREDITS.md` : une ligne par planche (« Image générée avec ChatGPT, demandée par Jorys, <date> »). Le poids total de `images/` reste sous 2 Mo (WebP qualité 85).

## Fichiers touchés
`jeux/tatou/web/**`, `jeux/tatou/promo/images/couverture-chatgpt.png` et `CREDITS.md` (prêtés par cette mission).

## Fini quand
`npm run verifier` vert ; Tatou en 844 x 390 tactile, partie neuve, sans erreur dans la console ; une capture avant et une après dans la pull request. Tu fusionnes, tu t'arrêtes.
