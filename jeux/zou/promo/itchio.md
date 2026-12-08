# Zou's Wild Garden sur itch.io

Le jeu est gratuit, sans pub et sans paiement. Avant 18 ans, il faut l'accord d'un parent pour publier (voir `docs/recherche/mineurs.md`). Claude a tout préparé ; **le parent ou Jorys, avec son accord, clique lui-même sur « Save » puis rend la page publique**. Même page que Tatou (`jeux/tatou/promo/itchio.md`).

## Ce qu'on envoie

| Quoi | Fichier |
|---|---|
| Le jeu | `dist/zou-itch.zip` (`npm run zip -- zou` sur main ; copie dans les fichiers du projet : `jeux/zou/zou-itch.zip`) : 90 fichiers, 3,12 Mo (5 déc.), `index.html` à la racine, aucune pub ni bouton de pub |
| Couverture | `images/itchio/itchio-couverture-630x500.png` (630 x 500) |
| Captures | `images/itchio/` : `capture-1-jardin`, `-2-hybride`, `-3-tous-les-jardins`, `-4-defi-reussi`, `-5-boutique` (1688 x 780, vraies parties) |

Copie prête sur l'ordinateur de Paulin : `Téléchargements\usine-jeux\zou-itch\` (8 déc.).

## La page « Create a new project », champ par champ

1. **Title** : `Zou's Wild Garden`
2. **Project URL** : `zous-wild-garden`
3. **Short description or tagline** : `Crossbreed crazy plants with a tiny bee and grow the wildest garden ever!`
4. **Classification** : `Games`
5. **Kind of project** : `HTML`
6. **Release status** : `Released`
7. **Pricing** : `No payments`
8. **Uploads** : « Upload files », choisir `zou-itch.zip`, puis cocher **« This file will be played in the browser »**.
9. **Embed options** : `Embed in page`. **Viewport dimensions** : `960` x `540`.
10. **Frame options** : cocher **Mobile friendly**, orientation **Landscape** ; cocher **Fullscreen button** ; ne pas cocher « Automatically start on page load » ni « Enable scrollbars ».
11. **Details, Description** (bouton `<>` de l'éditeur, coller ce HTML) :
    ```html
    <h2>Plant two seeds side by side... and watch something brand-new grow!</h2>
    <p>Zou the little bee runs the wildest garden around. Plant, harvest and sell at the stall. Put two ripe plants next to each other and Zou buzzes over to create a <strong>surprise hybrid</strong>. Then the weather joins in: rain, storms and rainbows turn your crops into wet, electric, golden or rainbow plants worth <strong>up to 50x more</strong>!</p>
    <ul>
    <li>★ Crossbreed plants and discover surprise hybrids</li>
    <li>★ Weather mutations: wet, electric, golden and rainbow (up to x50!)</li>
    <li>★ 5 gardens to unlock: Veggie Patch, Orchard, Greenhouse, Moon Garden and Volcano Garden</li>
    <li>★ Fill your album and beat the daily challenges</li>
    <li>★ Rebirth for gems and permanent boosts, then grow even faster</li>
    <li>★ Plays great on your phone, nothing to download</li>
    </ul>
    <p><strong>Can you grow every plant in the album? Click Run game and start planting!</strong></p>
    <p><strong>Controls:</strong> pick a seed at the bottom, then tap an empty plot (or fly Zou over it with the joystick on the left). Tap a ripe plant to harvest it. Basket full? Tap Sell. Keyboard: 1 to 9 pick a seed, Space sells.</p>
    <hr>
    <h2>Deux plantes côte à côte... et une plante toute neuve pousse !</h2>
    <p>Zou, la petite abeille jardinière, tient le jardin le plus fou du monde. Plante, récolte et vends à l'étal. Deux plantes mûres côte à côte, et Zou fait naître un <strong>hybride surprise</strong>. Puis la météo s'en mêle : pluie, orage et arc-en-ciel transforment tes récoltes en plantes mouillées, électriques, dorées ou arc-en-ciel qui valent <strong>jusqu'à 50 fois plus</strong> !</p>
    <ul>
    <li>★ Croise les plantes et découvre des hybrides surprises</li>
    <li>★ Mutations météo : mouillée, électrique, dorée, arc-en-ciel (jusqu'à x50 !)</li>
    <li>★ 5 jardins à ouvrir : potager, verger, serre, jardin lunaire et jardin du volcan</li>
    <li>★ Remplis ton album et réussis les défis du jour</li>
    <li>★ Renaissance : gagne des gemmes et des boosts pour toujours, et repousse encore plus vite</li>
    <li>★ Parfait sur téléphone, rien à télécharger</li>
    </ul>
    <p><strong>Sauras-tu faire pousser toutes les plantes de l'album ? Clique sur Run game et commence à planter !</strong></p>
    <p><strong>Commandes :</strong> choisis une graine en bas, puis touche une parcelle vide (ou fais voler Zou dessus avec le joystick à gauche). Touche une plante mûre pour la récolter. Panier plein ? Touche Vendre. Clavier : 1 à 9 choisissent la graine, Espace vend.</p>
    ```
12. **Genre** : `Simulation`
13. **Tags** : `farming`, `gardening`, `idle`, `incremental`, `cute`, `2d`, `casual`, `mobile`, `touch`, `singleplayer`
14. **AI generation disclosure** : `Yes`, puis cocher **Code**, **Graphics** et **Text & Dialog** (code et textes avec Claude, images avec ChatGPT ; relus et testés par l'équipe).
15. **App store links** : rien. **Custom noun** : rien.
16. **Community** : `Comments`.
17. **Visibility & access** : `Draft` pour le premier enregistrement.
18. **Cover image** : `itchio-couverture-630x500.png`. **Screenshots** : les 5 captures, dans l'ordre. **Trailer** : rien pour l'instant.
19. Cliquer « Save & view page », jouer 1 minute sur la page (ordinateur et téléphone), puis revenir dans « Edit game », passer **Visibility** à `Public` et enregistrer. **C'est le clic « Publier » : il est fait par la personne, pas par Claude.**

Le compte itch.io est le même que pour Tatou (création une seule fois : `jeux/tatou/promo/itchio.md`, « Les clics de la personne »).
