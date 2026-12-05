# Tatou Digs Deep sur CrazyGames

Le compte est celui d'un parent : c'est lui qui encaissera (voir `docs/recherche/mineurs.md`, partie 5). Claude a tout préparé ; **le parent clique lui-même sur « Submit »**.

Sources des règles (lues le 2 décembre 2026) : [exigences des couvertures et de la vidéo](https://docs.crazygames.com/requirements/game-covers/), [exigences techniques](https://docs.crazygames.com/requirements/technical/), [introduction aux exigences](https://docs.crazygames.com/requirements/intro/). Les noms exacts des champs du portail n'ont pas pu être vérifiés depuis la session : si la page dit autrement, suis la page et garde les valeurs ci-dessous.

## Ce qu'on envoie

| Quoi | Fichier | Règle respectée |
|---|---|---|
| Le jeu | `dist/tatou-crazygames.zip` (faire `npm run zip -- tatou` sur main) | 58 fichiers, 1,51 Mo (5 déc.) ; `index.html` à la racine ; limite : 20 Mo au premier chargement |
| Couverture paysage | `images/crazygames-paysage-1920x1080.png` | 1920 x 1080 (16:9) |
| Couverture portrait | `images/crazygames-portrait-800x1200.png` | 800 x 1200 (2:3) |
| Couverture carrée | `images/crazygames-carre-800x800.png` | 800 x 800 (1:1) |
| Vidéo | `images/crazygames-video-20s-1920x1080.mp4` | 20 s, 1,2 Mo (au plus 20 s et 50 Mo) ; vraie partie filmée |

Couvertures : sans bordure, sans logo ni icône, le seul texte est le titre ; dessinées avec les dessins SVG du jeu (cases, minerais, Tatou) et la police Fredoka. Captures, vidéo et couvertures se refont en une commande : `node jeux/tatou/promo/images.ts`.

## Le formulaire, champ par champ

1. **Game title** : `Tatou Digs Deep`
2. **Game files** : téléverser `tatou-crazygames.zip`. Type : HTML5. Moteur, si demandé : `Phaser`.
3. **Orientation** : `Landscape` (paysage).
4. **Mobile / touch support** : oui (le jeu se joue au doigt, testé en 844 x 390).
5. **Multiplayer** : non (`Singleplayer`).
6. **Category** (genre principal) : `Casual`. Si un deuxième genre est possible : `Clicker`.
7. **Tags** (ceux qui existent dans la liste) : `Mining`, `Digging`, `Upgrade`, `Idle`, `Cute`, `2D`, `Mobile`, `Animal`.
8. **Short description** :
   > Dig, sell, upgrade: how deep can Tatou go?
9. **Description** :
   > Tatou is a little armadillo miner with a helmet and very big claws. Hold the joystick and he digs a shaft through the ground on his own, collect copper, amber, quartz and fossils, then climb back up and sell your bag to the trader.
   >
   > Spend your coins on stronger claws, a bigger bag, a headlamp that finds giant gold nuggets, dynamite that blasts a 3 x 3 square, and a digger bot that keeps earning while you're away. At the bottom of each layer, a stone slab blocks the way: break it to open a deeper, harder and richer layer — Meadow, Clay, Rock, Crystal, then Magma.
   >
   > Come back every day for a daily chest and a lucky vein that sells for double!
10. **Controls** :
    > Mobile: hold the joystick on the left of the screen, Tatou digs on his own. Push up to climb the rope.
    > Keyboard: arrow keys or WASD. Buttons on the right: dynamite, go up, break the slab.
11. **Languages** : English, French (le jeu prend la langue donnée par CrazyGames, anglais sinon ; bouton pour changer).
12. **SDK** : oui, CrazyGames SDK v3 (pubs et sauvegarde). Pubs : une pub récompensée choisie par le joueur (« Sell x 2 », « +3 dynamite ») et une pub de pause quand une couche s'ouvre ; aucun achat.
13. **Covers** : les trois images du tableau. **Preview video** : la vidéo.
14. **Usage of AI** (si la question est posée) : oui. Code et textes faits avec l'aide de Claude, images faites avec ChatGPT puis retouchées, relus et testés par l'équipe.
15. **Launch** : `Basic Launch` (le passage en « Full Launch » est proposé par CrazyGames selon les chiffres). Le jeu remplit déjà les règles du Full Launch : `crazygames-controle.md`.
16. **Stop.** Le parent relit, puis clique lui-même sur « Submit ».

## Les clics du parent (une fois)

1. Ouvrir [developer.crazygames.com](https://developer.crazygames.com/), cliquer « Sign up » et créer le compte avec son adresse.
2. Valider le courriel reçu.
3. Remplir le profil développeur (nom affiché : `Usine de jeux`, ou le nom choisi par l'équipe). Les informations de paiement se remplissent plus tard, quand il y a de l'argent à recevoir.
4. Cliquer « Submit a game » (ou « Add game »), puis suivre le formulaire ci-dessus avec Claude.
5. Coller à Claude le courriel de réponse de CrazyGames.
