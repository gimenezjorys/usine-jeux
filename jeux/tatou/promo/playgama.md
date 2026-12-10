# Tatou Digs Deep sur Playgama

Le compte est celui d'un parent (il encaisse). Claude a tout préparé ; **le parent clique lui-même sur « Submit Game »**. Les règles du portail et les clics du compte : [docs/publication/README.md](../../../docs/publication/README.md), partie 6. Formulaire relu sur le wiki de Playgama le 10 déc. 2026 ; si la page dit autre chose, suis la page et garde les valeurs ci-dessous.

## Ce qu'on envoie

| Quoi | Fichier (dans les fichiers du projet : `jeux/tatou/playgama/`) | Règle de Playgama |
|---|---|---|
| Le jeu | `tatou-playgama.zip` (refait par `npm run zip -- tatou` sur main) | `index.html` à la racine, noms en lettres latines, au plus 300 Mo ; SDK Bridge v2 en tête et `playgama-bridge-config.json` à côté |
| Couverture carrée | `couverture-carree-800x800.png` | 800 x 800, png ou jpeg, au plus 10 Mo |
| Couverture portrait | `couverture-portrait-1080x1920.png` | 1080 x 1920 |
| Couverture paysage | `couverture-paysage-1920x1080.png` | 1920 x 1080 |
| Captures | `capture-1.png` à `capture-4.png` (1688 x 780, vraie partie au doigt) | facultatives, 3 ou plus conseillées |
| Bande-annonce | `bande-annonce-20s-1920x1080.mp4` | mp4, au plus 100 Mo, paysage conseillé |

Les trois couvertures sont obligatoires avant l'avis. Elles se refont avec `node jeux/tatou/promo/images.ts`.

## Le formulaire « Add Game », champ par champ

1. **Title** : `Tatou Digs Deep` (le même titre que dans le jeu : exigence 3.5.1)
2. **Game Engine** : `JavaScript` (s'il n'y a que des moteurs : `Other`). Le jeu est fait avec Phaser.
3. **Game Archive** : téléverser `tatou-playgama.zip`.
4. **Description** (au moins 100 signes) :
   > Tatou is a little armadillo miner with a helmet and very big claws. Dig a shaft through the ground, collect copper, amber, quartz and fossils, then climb back up and sell your bag to the trader. Spend your coins on stronger claws, a bigger bag, a headlamp that finds giant gold nuggets, dynamite that blasts a 3 x 3 square, and a digger bot that keeps earning while you're away. At the bottom of each layer a stone slab blocks the way: break it to open a deeper, richer layer, from the Meadow down to the Magma.
5. **How to play** (au moins 100 signes) :
   > Mobile: hold the joystick on the left and Tatou digs on his own; push up to climb the rope. Computer: arrow keys or WASD. When your bag is full, tap "Go up", then sell everything to the trader. Upgrade your claws, bag and lamp in the shop, use dynamite on hard rock, and break the slab at the bottom of each layer to go deeper.
6. **Supported Devices** : cocher `iOS`, `Android` et `Desktop`.
7. **Screen Orientation** : `Landscape` (paysage) seulement. Tenu en hauteur, le jeu affiche « tourne ton téléphone ».
8. **Category** (une seule, d'après le geste principal) : `Idle`. Deuxième choix si `Idle` n'apparaît pas : `Arcade`.
9. **Game Features** : **ne rien cocher**. Le classement du jeu est une ligue de rivaux du jeu lui-même, pas le classement de Playgama : le cocher ferait refuser le jeu (exigence 1.1.3). Pas de multijoueur, pas d'achats.
10. **Game Languages** : `English`, `French`.
11. **Story** (si le champ existe ; 150 à 900 signes, anglais, sans lien) :
    > Tatou the armadillo loves to dig. With his yellow helmet and his big claws, he goes down through the meadow, the clay, the rock, glittering crystal caves and finally the glowing magma. Every layer is harder and richer than the last. A friendly trader buys everything he brings back, and a little digger bot keeps working while he rests. How deep can Tatou go?
12. **Media** : les 3 couvertures, les 4 captures, la bande-annonce (type `Trailer`).
13. **Distribution** : `Playgama` + tous les partenaires (ne rien exclure).
14. **Link** (jeu déjà publié ailleurs) : `https://paulinmtan.itch.io/tatou-digs-deep`
15. **AI** (si on le demande) : outil `Claude Code`, modèle `Claude Opus`. Code et textes faits avec l'aide de Claude ; images faites avec ChatGPT puis découpées et retouchées à la main ; testé par l'équipe.
16. **Test Game** : ouvre l'outil de test (QA Tool) de Playgama. Vérifier : le jeu s'ouvre, une pub de pause passe, une pub récompensée donne sa récompense, et la partie revient après un rechargement. Si un point casse, coller la capture à Claude **avant** d'envoyer.
17. **Stop.** Le parent relit, puis clique lui-même sur **« Submit Game »**. (« Save as Draft » garde le brouillon sans l'envoyer.)

Après l'envoi : avis en 1 à 5 jours ouvrés. Pour un premier jeu, l'équipe de Playgama écrit dans les jours qui suivent et ouvre une discussion (Telegram, Discord ou courriel) : coller chaque message à Claude.
