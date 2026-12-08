# Brosso's Firefly Farm sur CrazyGames

Le compte est celui d'un parent : c'est lui qui encaissera (voir `docs/recherche/mineurs.md`, partie 5). Claude a tout préparé ; **le parent clique lui-même sur « Submit »**. Même formulaire que Tatou et Zou (`jeux/tatou/promo/crazygames.md`) : si la page dit autrement, suis la page et garde les valeurs ci-dessous.

## Ce qu'on envoie

| Quoi | Fichier | Règle respectée |
|---|---|---|
| Le jeu | `dist/brosso-crazygames.zip` (`npm run zip -- brosso` sur main) | 6 fichiers, 1,28 Mo (8 déc.) ; `index.html` à la racine ; limite : 20 Mo au premier chargement |
| Couverture paysage | `images/crazygames-paysage-1920x1080.png` | 1920 x 1080 (16:9) |
| Couverture portrait | `images/crazygames-portrait-800x1200.png` | 800 x 1200 (2:3) |
| Couverture carrée | `images/crazygames-carre-800x800.png` | 800 x 800 (1:1) |
| Vidéo | `dist/brosso-promo/brosso-video-15s-1920x1080.mp4` | 15 s (au plus 20 s et 50 Mo) ; vraie partie filmée (pleine lune, le Roi Grignote) |

**Couvertures provisoires** : une vraie image du jeu en formes simples. Quand les 9 planches ChatGPT sont arrivées (N8), refaire captures, vidéo et couvertures en une commande : `node jeux/brosso/promo/images.ts` (prendre alors la planche 9 comme fond). Mieux vaut envoyer **après N8** : CrazyGames juge aussi la beauté. Contrôle qualité : `crazygames-controle.md`.

## Le formulaire, champ par champ

1. **Game title** : `Brosso's Firefly Farm`
2. **Game files** : téléverser `brosso-crazygames.zip`. Type : HTML5. Moteur, si demandé : `Phaser`.
3. **Orientation** : `Landscape` (paysage).
4. **Mobile / touch support** : oui (tout se joue au doigt, testé en 844 x 390).
5. **Multiplayer** : non (`Singleplayer`).
6. **Category** (genre principal) : `Casual`. Si un deuxième genre est possible : `Idle` (ou `Tower Defense`).
7. **Tags** (ceux qui existent dans la liste) : `Farming`, `Idle`, `Defense`, `Night`, `Collecting`, `Cute`, `Mobile`, `2D`.
8. **Short description** :
   > Harvest by day, light up the night: turn hungry shadows into fireflies!
9. **Description** :
   > Brosso is a little badger farmer with a straw hat. By day, tap or swipe across his apple trees to harvest, sell your basket at the stall, buy more plants and unlock new fields: corn, pumpkins, a hillside vineyard and the magical Star Hill.
   >
   > When the sun sets, the Nibblers come out of the forest: fluffy balls of shadow that want to eat your harvest. Place lanterns along the path, then tap the Nibblers to light them up. Every Nibbler chased away turns into a glowing firefly, and fireflies buy brighter lanterns: sunflower beacons, flash mushrooms, firefly jars and campfires.
   >
   > Watch out for the Flappers flying over your lights, the Misties you only see in the glow, the Puffers who blow out your lanterns… and on every full moon, the giant Nibbler King! Fill your notebook, beat 3 new challenges every day and come back for the daily chest.
10. **Controls** :
    > Tap a ripe fruit to harvest it, or swipe across the plants. Tap Sell at the stall. At dusk, tap a spot on the path to place a lantern. At night, tap the Nibblers to light them up. Swipe left or right to change field.
11. **Languages** : English, French (le jeu prend la langue donnée par CrazyGames, anglais sinon ; bouton pour changer dans les réglages).
12. **SDK** : oui, CrazyGames SDK v3 (pubs et sauvegarde). Pubs : récompensées choisies par le joueur (« Get it back », « Magic light », « Grow × 2 », « Sell × 2 », « Farm × 2 », « Chest × 2 »), **jamais pendant la nuit**, et une pub de pause à l'aube après le bilan (dès la nuit 2) ou quand un champ s'ouvre (au plus toutes les 5 minutes) ; aucun achat.
13. **Covers** : les trois images du tableau. **Preview video** : la vidéo.
14. **Usage of AI** (si la question est posée) : oui. Code et textes faits avec l'aide de Claude, images faites avec ChatGPT (après N8) ; relus et testés par l'équipe.
15. **Launch** : `Basic Launch`. Le jeu remplit déjà les règles du Full Launch : `crazygames-controle.md`.
16. **Stop.** Le parent relit, puis clique lui-même sur « Submit ».

## Les clics du parent

Le compte CrazyGames est le même que pour Tatou (création une seule fois : `jeux/tatou/promo/crazygames.md`, « Les clics du parent »). Ensuite : « Submit a game », le formulaire ci-dessus, « Submit », et coller à Claude le courriel de réponse.
