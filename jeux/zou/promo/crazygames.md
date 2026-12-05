# Zou's Wild Garden sur CrazyGames

Le compte est celui d'un parent : c'est lui qui encaissera (voir `docs/recherche/mineurs.md`, partie 5). Claude a tout préparé ; **le parent clique lui-même sur « Submit »**. Même formulaire que Tatou (`jeux/tatou/promo/crazygames.md`) : si la page dit autrement, suis la page et garde les valeurs ci-dessous.

## Ce qu'on envoie

| Quoi | Fichier | Règle respectée |
|---|---|---|
| Le jeu | `dist/zou-crazygames.zip` (`npm run zip -- zou` sur main ; copie dans les fichiers du projet : `jeux/zou/zou-crazygames.zip`) | 90 fichiers, 3,13 Mo (5 déc.) ; `index.html` à la racine ; limite : 20 Mo au premier chargement |
| Couverture paysage | `images/crazygames-paysage-1920x1080.png` | 1920 x 1080 (16:9) |
| Couverture portrait | `images/crazygames-portrait-800x1200.png` | 800 x 1200 (2:3) |
| Couverture carrée | `images/crazygames-carre-800x800.png` | 800 x 800 (1:1) |
| Vidéo | `dist/zou-promo/zou-video-15s-1920x1080.mp4` (copie dans les fichiers du projet : `jeux/zou/zou-video-15s-1920x1080.mp4`) | 15 s, 3,8 Mo (au plus 20 s et 50 Mo) ; vraie partie filmée |

Couvertures : la planche 9 (Zou et la citrouille arc-en-ciel), sans bordure ni logo, le seul texte est le titre. Captures, vidéo et couvertures se refont en une commande : `node jeux/zou/promo/images.ts`. Contrôle qualité : `crazygames-controle.md`.

## Le formulaire, champ par champ

1. **Game title** : `Zou's Wild Garden`
2. **Game files** : téléverser `zou-crazygames.zip`. Type : HTML5. Moteur, si demandé : `Phaser`.
3. **Orientation** : `Landscape` (paysage).
4. **Mobile / touch support** : oui (tout se joue au doigt, testé en 844 x 390).
5. **Multiplayer** : non (`Singleplayer`).
6. **Category** (genre principal) : `Casual`. Si un deuxième genre est possible : `Idle` (ou `Simulation`).
7. **Tags** (ceux qui existent dans la liste) : `Farming`, `Garden`, `Idle`, `Merge`, `Collecting`, `Cute`, `Mobile`, `2D`.
8. **Short description** :
   > Plant, crossbreed, harvest: what wild plant will you grow?
9. **Description** :
   > Zou is a little bee gardener with a straw hat and a watering can. Plant seeds, watch them grow, harvest and sell your basket at the stall. Then the fun begins: put two ripe plants side by side and Zou buzzes between them to create a brand-new hybrid seed. Tomato + carrot? Find out!
   >
   > Rain, storms and rainbows make your crops mutate: wet, electric, golden or rainbow plants sell for up to 50 times more, and giant ones are worth even more. Unlock the Orchard, the Greenhouse, the Moon Garden and the Volcano Garden, upgrade your watering can, your basket, your beehive and the hedgehog who harvests while you're away.
   >
   > Fill your album with every plant, hybrid and mutation, beat 3 new challenges every day, and come back for the daily chest and the lucky seed of the day!
10. **Controls** :
    > Tap a seed at the bottom, then tap an empty plot to plant it. Tap a ripe plant to harvest. Swipe to see the other gardens.
    > Keyboard: 1 to 9 pick a seed, Space sells your basket.
11. **Languages** : English, French (le jeu prend la langue donnée par CrazyGames, anglais sinon ; bouton pour changer).
12. **SDK** : oui, CrazyGames SDK v3 (pubs et sauvegarde). Pubs : récompensées choisies par le joueur (« Magic rain », « Restock », « Sell × 2 », « Hedgehog × 2 », « Chest × 2 ») et une pub de pause quand un jardin s'ouvre ou après une vente (au plus toutes les 5 minutes) ; aucun achat.
13. **Covers** : les trois images du tableau. **Preview video** : la vidéo.
14. **Usage of AI** (si la question est posée) : oui. Code et textes faits avec l'aide de Claude, images faites avec ChatGPT puis retouchées ; relus et testés par l'équipe.
15. **Launch** : `Basic Launch` (le passage en « Full Launch » est proposé par CrazyGames selon les chiffres). Le jeu remplit déjà les règles du Full Launch : `crazygames-controle.md`.
16. **Stop.** Le parent relit, puis clique lui-même sur « Submit ».

## Les clics du parent

Le compte CrazyGames est le même que pour Tatou (une seule fois : `jeux/tatou/promo/crazygames.md`, « Les clics du parent »). Ensuite : « Submit a game », le formulaire ci-dessus, « Submit », et coller à Claude le courriel de réponse.
