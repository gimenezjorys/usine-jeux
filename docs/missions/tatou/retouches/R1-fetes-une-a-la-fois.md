# Retouche R1 : les fêtes une à la fois

Voie : Romain · Opus 5.5, moyen. Écrite par T4 (4 déc., sans test à trois). Session neuve :
`Je suis Romain. Fais la retouche R1 (docs/missions/tatou/retouches/R1-fetes-une-a-la-fois.md).`

## But
Quand plusieurs bonnes nouvelles tombent ensemble, le joueur les lit toutes, une par une, et rien ne cache ce qu'il doit voir (compteurs du haut, sac, prix).

## Ce qui ne va pas (captures de `node docs/tests/tatou-au-doigt.ts`)
1. `5-argile.png` : la carte « Nouveau minerai » (`carteNouvelle`, `carteY` 150) et la bulle du tutoriel (y 150) s'affichent **au même endroit, en même temps** ; la bulle passe aussi pendant « Défi réussi ! ».
2. `5-argile.png` : la carte couvre la ligne du haut (couche, record).
3. `5-argile.png` : deux « +1 Cuivre » / « +1 Ambre » s'écrivent l'un sur l'autre près du sac (`effets.ts`, `fx.texte(ICONE_SAC.x + 70, ICONE_SAC.y + 50, …)`), illisibles.
4. `3-boutique.png` : la pluie de pièces d'un achat passe **sur les prix** des boutons « Upgrade » (« ?1 coins » illisible).

## À lire
`jeux/tatou/web/revenir.ts` (Grep `banniere`, `carteNouvelle`, `prochaineBanniere`), `jeux/tatou/web/tutoriel.ts` (court), dans `jeux/tatou/web/effets.ts` : Grep `texte(` et `pluieDePieces` ; `apparence.json`, section `moments`. `docs/pieges.md`.

## À faire
1. Une seule file pour les fêtes : la carte « Nouveau minerai » entre dans la même file que les bannières (`prochaineBanniere`), jamais deux à la fois.
2. Le tutoriel attend : une bulle ne s'ouvre pas tant qu'une fête est à l'écran ou en file (un petit `occupe()` lu par `tutoriel.ts`), et elle se cache pendant une fête qui arrive.
3. La carte glisse sous la ligne du haut (nouveau `carteY` dans `apparence.json`), sans cacher le joystick ni les boutons de droite.
4. Les « +N minerai » près du sac : un même minerai qui tombe dans la même seconde s'additionne (« +2 Cuivre ») ; deux minerais différents se décalent vers le bas au lieu de se superposer.
5. Dans la boutique, les pièces partent du bouton vers le compteur **derrière** les boutons (profondeur plus basse) ou par un chemin qui ne croise pas les prix.
Aucun chiffre en dur : tout dans `apparence.json`. Ne touche pas aux déplacements de Tatou.

## Fichiers touchés
`jeux/tatou/web/revenir.ts`, `jeux/tatou/web/tutoriel.ts`, `jeux/tatou/web/effets.ts`, `jeux/tatou/web/apparence.json` (et `scene.ts` pour une ligne d'appel au plus).

## Fini quand
`npm run verifier` vert ; `node docs/tests/tatou-au-doigt.ts` : 16 OK, et sur `5-argile.png` et `3-boutique.png` rien ne se chevauche (regarde les deux captures). Coche ta ligne dans `docs/missions/README.md`, retire la DEMANDE « plusieurs fêtes » de `journal/demandes.md`, fusionne, arrête-toi.
