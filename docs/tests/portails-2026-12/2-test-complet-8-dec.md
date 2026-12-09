# Test complet de Tatou et Zou, en jouant (8 déc. 2026, soir)

## Comment j'ai joué

- Les vraies versions des portails (zips CrazyGames, identiques à itch.io sauf les pubs), sur un téléphone simulé en paysage (844 x 390), au doigt.
- De fausses pubs qui se comportent comme les vraies : un écran noir plein écran de 8 secondes, sans bouton pour passer. Pendant la pub, j'ai essayé de toucher le jeu et le bouton du son.
- **Tatou** : 3 parties de 5 à 10 minutes (creuser, remonter, vendre, acheter, coffre, pubs), puis une fin de partie à partir d'une partie riche, de la Prairie jusqu'au Magma (224 m).
- **Zou** : 2 parties de 7 à 12 minutes (planter, récolter, vendre, boutique, améliorations, ouverture du Verger, pluie, orage, mutations, défis, pubs).
- Aucune erreur dans la console pendant toutes ces parties.

## Les pubs

| Ce que j'ai vérifié | Tatou | Zou |
|---|---|---|
| Pub de pause : quand ? | 5 min 44 de jeu, à la surface, jamais en train de creuser | à l'ouverture d'un nouveau jardin (le Verger) |
| On ne peut pas la passer | oui (8 s, aucun bouton) | oui |
| Le jeu s'arrête pendant la pub (`gameplayStop`), puis repart (`gameplayStart`) | oui | oui |
| Son coupé pendant la pub | oui (vu dans le code et le jeu) | oui |
| Pubs récompensées : seulement si le joueur les choisit | Vente × 2, +3 dynamites, coffre × 2 | Pluie magique, Vente × 2, Réassort, coffre × 3 |
| Le gain annoncé est le gain reçu | coffre : +100 annoncés, +100 reçus | coffre : +200 annoncés, +200 reçus |
| itch.io | aucun bouton de pub | aucun bouton de pub |

**Deux vrais problèmes de pub, corrigés :**
1. **Les touchers passaient à travers la pub.** En touchant l'écran pendant la pub, j'ai coupé le son du jeu sans le vouloir. Sur CrazyGames, la pub est hors du jeu, donc c'est sans danger. Mais sur les portails qui affichent la pub dans la page du jeu (Playgama, Poki), le joueur pouvait appuyer sur des boutons du jeu à travers la pub. Désormais, le jeu n'écoute plus aucun toucher pendant une pub.
2. **Zou : la pub « Réassort » se lançait par erreur.** Quand une graine est épuisée, sa ligne disparaît de la boutique et le bouton de pub remonte à la place du bouton « Acheter ». En touchant « Acheter » plusieurs fois, on lançait une pub sans le vouloir, et ça m'est arrivé 3 fois. Désormais, le bouton de pub reste toujours à la même place.

## Tatou : ce que j'ai trouvé

**Corrigé ce soir**
- « Remonter » ne menait qu'en haut du puits : il fallait le toucher une **deuxième fois** pour aller chez le marchand, et rien ne le disait. Ça bloquait même mon joueur automatique. Désormais, Tatou va directement chez le marchand.
- Chez le marchand, Tatou était dessiné **par-dessus le marchand**, qui disparaissait. Désormais, il se tient à côté de lui.
- Le bouton « Ouvrir le coffre » faisait 3 lignes et touchait « Vente × 2 ». Il s'appelle maintenant « Coffre ! », comme dans Zou.
- La bulle d'aide dit maintenant ce qui se passe vraiment (« Remonter : Tatou file chez le marchand »).

**Pas corrigé (à décider ou plus long)**
- **Rythme du début trop lent** : après 10 minutes de jeu, j'avais entre 7 et 80 pièces, alors que la première dalle coûte 150 pièces. La première nouvelle couche arrive donc après plus de 10 minutes, ce qui est long pour un jeu de portail, où un joueur décide en 1 à 2 minutes. Je propose de mettre la première dalle à environ 50 pièces. C'est un choix d'équilibrage, donc c'est à vous de décider.
- Avec le sac plein, Tatou continue de creuser, et chaque case affiche « Sac plein ! Remonte vendre » : on casse des blocs pour rien.
- Le « bonus du jour » (Argent × 2) porte sur un minerai qu'on ne trouve pas dans la première couche : il ne sert à rien à un nouveau joueur.
- Le texte « Coffre du jour : 100 pièces · Série : 1 jour » flotte sur le ciel sans fond, et il est difficile à lire.
- L'écran titre cache Tatou et le marchand.

## Zou : ce que j'ai trouvé

**Corrigé ce soir**
- **Deux textes écrits l'un sur l'autre** en bas du jardin : « Pas encore mûre : 27 s » s'écrivait par-dessus « Il pleut : tout pousse plus vite ! ». Désormais, le bandeau de la météo s'efface le temps du message.
- La pub « Réassort » mal placée (voir plus haut).

**Pas corrigé**
- La rangée de petits points rouges sous « 12/20 » (le panier) n'est expliquée nulle part et déborde quand le panier se remplit.
- La bulle « Pluie magique, pousse rapide 90 s » tient sur 3 lignes serrées et touche le panier.
- Après une pub de pause, l'explication de l'orage (« L'orage ! Un éclair frappe… ») a disparu, et le joueur ne l'a pas lue.
- Le nom du jardin (« Potager », « Verger ») flotte sans fond au-dessus des parcelles.
- « La boutique s'est remplie ! » s'écrit sur le bouton « Fermer ».
- Pas d'écran titre (Tatou en a un).
- Le rythme est bon : le Verger s'ouvre vers 6 minutes de jeu, et il y a 1 000 pièces vers 7 minutes.

## Corrigé plus tôt dans la journée (PR #151)

Les bulles qui cachaient « Vendre », Album et Défis, les « (s) », « Sac plein ? » avec un sac vide, les boutons trop chers en gris, le texte coupé dans la boutique, la flèche de l'album, le bouton FR de l'écran titre et le bouton de langue de Zou.
