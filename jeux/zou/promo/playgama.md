# Zou's Wild Garden sur Playgama

Le compte est le même que pour Tatou (un parent). Claude a tout préparé ; **le parent clique lui-même sur « Submit Game »**. Les règles et les clics du compte : [docs/publication/README.md](../../../docs/publication/README.md), partie 6. Formulaire relu le 10 déc. 2026 ; si la page dit autre chose, suis la page et garde les valeurs ci-dessous.

## Ce qu'on envoie

| Quoi | Fichier (dans les fichiers du projet : `jeux/zou/playgama/`) | Règle de Playgama |
|---|---|---|
| Le jeu | `zou-playgama.zip` (refait par `npm run zip -- zou` sur main) | `index.html` à la racine, au plus 300 Mo ; SDK Bridge v2 en tête et `playgama-bridge-config.json` à côté |
| Couverture carrée | `couverture-carree-800x800.png` | 800 x 800, png ou jpeg, au plus 10 Mo |
| Couverture portrait | `couverture-portrait-1080x1920.png` | 1080 x 1920 |
| Couverture paysage | `couverture-paysage-1920x1080.png` | 1920 x 1080 |
| Captures | `capture-1.png` à `capture-4.png` (1688 x 780, vraie partie au doigt) | facultatives, 3 ou plus conseillées |
| Bande-annonce | `bande-annonce-15s-1920x1080.mp4` | mp4, au plus 100 Mo, paysage conseillé |

Les trois couvertures sont obligatoires avant l'avis. Elles se refont avec `node jeux/zou/promo/images.ts` (la vidéo sort dans `dist/zou-promo/`).

## Le formulaire « Add Game », champ par champ

1. **Title** : `Zou's Wild Garden` (le même titre que dans le jeu)
2. **Game Engine** : `JavaScript` (s'il n'y a que des moteurs : `Other`). Le jeu est fait avec Phaser.
3. **Game Archive** : téléverser `zou-playgama.zip`.
4. **Description** (au moins 100 signes) :
   > Zou is a little bee gardener with a straw hat and a watering can. Plant seeds, watch them grow, harvest and sell your basket at the stall. Then the fun begins: put two ripe plants side by side and Zou buzzes between them to create a brand-new hybrid seed. Rain, storms and rainbows make your crops mutate into wet, electric, golden or rainbow plants worth up to 50 times more. Unlock the Orchard, the Greenhouse, the Moon Garden and the Volcano Garden, and fill your album with every plant, hybrid and mutation.
5. **How to play** (au moins 100 signes) :
   > Tap a seed at the bottom, then tap an empty plot to plant it. Tap a ripe plant to harvest it, then tap "Sell" to sell your basket. Plant two different ripe plants next to each other and Zou makes a hybrid seed. Swipe to visit your other gardens. Computer: 1 to 9 pick a seed, Space sells your basket. Upgrade your watering can, basket and beehive in the shop.
6. **Supported Devices** : cocher `iOS`, `Android` et `Desktop`.
7. **Screen Orientation** : `Landscape` (paysage) seulement.
8. **Category** : `Simulation`. Deuxième choix : `Idle`.
9. **Game Features** : **ne rien cocher** (la ligue est celle du jeu, pas le classement de Playgama ; ni multijoueur ni achats).
10. **Game Languages** : `English`, `French`.
11. **Story** (si le champ existe ; 150 à 900 signes, anglais, sans lien) :
    > Zou the bee loves her little veggie patch. She plants, waters and buzzes from plant to plant, crossing tomatoes with carrots and strawberries with blueberries to see what wild new seeds appear. Rainy days, thunderstorms and rainbows turn the crops into something new. Garden after garden, from the Orchard to the Volcano Garden, can Zou fill the whole album and grow the wildest garden of all?
12. **Media** : les 3 couvertures, les 4 captures, la bande-annonce (type `Trailer`).
13. **Distribution** : `Playgama` + tous les partenaires (ne rien exclure).
14. **Link** : `https://paulinmtan.itch.io/zous-wild-garden`
15. **AI** (si on le demande) : outil `Claude Code`, modèle `Claude Opus`. Code et textes faits avec l'aide de Claude ; images faites avec ChatGPT puis nettoyées et retouchées ; testé par l'équipe.
16. **Test Game** : l'outil de test (QA Tool). Vérifier l'ouverture, une pub de pause, une pub récompensée (« Magic rain »), et la partie retrouvée après un rechargement. Un point qui casse : capture à Claude **avant** d'envoyer.
17. **Stop.** Le parent relit, puis clique lui-même sur **« Submit Game »**.
