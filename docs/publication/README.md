# Publier nos jeux sur les sites de jeux web : le guide complet

Règles relues sur le web le **7 décembre 2026** (sources en bas de chaque partie). Un portail change ses règles souvent : avant chaque envoi, Claude relit la page citée, et si elle dit autre chose, c'est la page qui gagne.

Ce guide remplace `docs/publier-portails.md`. Les valeurs à coller pour chaque jeu sont dans `jeux/<nom>/promo/` (`crazygames.md`, `itchio.md`, `playgama.md`) ; le reste est ici.

## 1. En bref : l'ordre conseillé

| Ordre | Portail | Pourquoi | Argent | Qui ouvre le compte |
|---|---|---|---|---|
| 1 | **itch.io** | Ouvert à tous, en ligne en 10 minutes, sans pub : notre lien à montrer aux amis | Aucun (« No payments ») | Paulin ou Jorys, avec l'accord d'un parent |
| 2 | **CrazyGames** | Gros public (surtout 13-25 ans), envoi ouvert, avis en 1 à 2 jours | Pubs de son SDK, après le « Full Launch » | **Un parent** (il encaisse) |
| 3 | **Playgama** | Envoi ouvert, avis en 24 h, puis redistribué sur plus de 100 sites (YouTube Playables, MSN, Y8…) | 70 % jusqu'à 1 000 $, puis 80 %, puis 90 % | **Un parent** |
| 4 | **Poki** (plus tard) | Le plus gros portail, mais sur dossier et il préfère l'exclusivité web | 50 % des joueurs venus par Poki, 100 % de ceux qu'on amène | **Un parent** signe le contrat |
| 5 (essai) | **Arkadium** | Public adulte (25 ans et plus), 18 millions de joueurs par mois, 300 sites partenaires ; envoi d'un simple lien, puis tri sévère | **30 %** des revenus (et non plus 75 % : chiffre de 2024) ; sans exclusivité en « License » | **Un parent** (il signe le contrat) |
| — | GameDistribution | Même rôle que Playgama (redistribution) : on n'en prend qu'un pour commencer | Partage, versé dès 50 € | — |

**Recommandation** : itch.io et CrazyGames d'abord pour Tatou et Zou (tout est prêt), Playgama juste après (le pilote est fait), Marlo dès que ses 6 dernières images sont dans le jeu. Poki : on lui envoie notre meilleur jeu quand les chiffres de CrazyGames le désignent (temps de jeu, retour des joueurs).

## 2. Où en sont nos 3 jeux

| | itch.io | CrazyGames | Playgama | Ce qui manque |
|---|---|---|---|---|
| **Tatou Digs Deep** | **En ligne** (8 déc., [lien](https://paulinmtan.itch.io/tatou-digs-deep)) | Prêt (couvertures, vidéo, textes) | Fiche, images, zip et sons prêts (10 déc.) | Rien côté Claude |
| **Zou's Wild Garden** | **En ligne** (8 déc., [lien](https://paulinmtan.itch.io/zous-wild-garden)) | Prêt | Fiche, images, zip et sons prêts (10 déc.) | Rien côté Claude |
| **Marlo's Lucky Catch** | Textes prêts | Textes prêts | Zip prêt | 6 planches d'images (3, 5 à 9), puis couvertures, captures, vidéo |

Les zips se refont sur main avec `npm run zip -- <jeu>` : `dist/<jeu>-crazygames.zip`, `-itch.zip`, `-playgama.zip`. Une copie du 7 déc. est dans les fichiers du projet (`publication/zips/`). **Refaire les zips juste avant chaque envoi** : main bouge tous les jours.

## 3. Avant tout : ce qu'il faut une seule fois

1. **Une adresse courriel d'équipe** (par exemple une adresse Gmail « usine de jeux ») : tous les comptes de portail dessus, et le mot de passe dans le gestionnaire du parent, jamais dans le dépôt.
2. **Un nom d'éditeur** identique partout : `Usine de jeux` (ou le nom choisi par l'équipe).
3. **Un parent** pour tout compte qui paie : il crée le compte, accepte les conditions, et remplit plus tard les informations de paiement (PayPal ou banque à son nom : PayPal exige 18 ans). Détail et sources : [recherche/mineurs.md](../recherche/mineurs.md).
4. Les informations de paiement ne sont pas pressées : elles se remplissent quand le solde approche du minimum (100 € sur CrazyGames, 100 $ sur Playgama).

## 4. itch.io (gratuit, sans pub)

**Les règles** : un zip avec `index.html` à la racine ; au plus 1 000 fichiers, 500 Mo décompressé, 200 Mo par fichier ; aucun SDK. Publier, même gratuitement, demande 18 ans **ou** l'accord d'un parent. L'aide de l'IA se déclare (case « AI generation disclosure »).

**Claude prépare** : le zip `-itch.zip`, la couverture 630 x 500, 5 captures **toutes différentes** (des moments forts : grosse trouvaille, nouvelle zone, fin du jeu), la page champ par champ (`jeux/<nom>/promo/itchio.md`). Ce qui est en ligne est rangé dans `jeux/<nom>/promo/images/itchio/`.

**Pièges vus le 8 déc. (Tatou)** :
- Valider le courriel du compte **avant** tout envoi de fichier (sinon « Please verify your email address »).
- Le navigateur de l'appli Claude reste bloqué sur l'anti-robot Cloudflare d'itch.io : passer par l'extension Claude in Chrome (Chrome ou Edge).
- « Uploads » ne reçoit **que le zip**, avec la case « This file will be played in the browser ». La couverture va dans « Upload Cover Image » et les captures dans « Add screenshots » (colonne de droite).
- Taille de la fenêtre de jeu : `960` x `540`, **Mobile friendly** + orientation **Landscape**, **Fullscreen button**, jamais « Automatically start ». **À régler après l'envoi du zip** : enregistrées avant, ces options sont perdues (Zou, 8 déc. : sans « Mobile friendly », le jeu ne passe pas en plein écran sur téléphone). Avec elle, itch.io lance le jeu en plein écran et en paysage sur téléphone.
- Les menus déroulants d'itch ne prennent pas une valeur écrite par programme : cliquer le menu, puis l'option.
- Les scripts de captures écrits avant le plein écran (#118) visaient une largeur de 1280 : vérifier chaque capture à l'œil (bandes noires, 4 fois la même image).

**La personne fait** (compte une fois, puis 5 minutes par jeu) :
1. [itch.io/register](https://itch.io/register) : créer le compte, cocher « I'm interested in distributing content on itch.io », valider le courriel.
2. En haut à droite, la flèche à côté du nom, puis « Upload new project ».
3. Remplir avec `itchio.md` (ou laisser Claude le faire, partie 9), enregistrer en `Draft`, jouer 1 minute.
4. Passer « Visibility » à `Public` et enregistrer : **c'est le clic « Publier »**.

Sources : [jeux HTML sur itch.io](https://itch.io/docs/creators/html5), [conditions](https://itch.io/docs/legal/terms).

## 5. CrazyGames (pubs, le plus important pour l'argent)

**Les règles techniques** : 50 Mo au premier chargement (20 Mo pour être sur la page d'accueil mobile, nos jeux font 1,5 à 3 Mo), 250 Mo au total, 1 500 fichiers, chemins relatifs, marche sur Chrome, Edge et un Chromebook de 4 Go, tactile si mobile. Le SDK doit au moins envoyer « Gameplay start » (le nôtre le fait).

**Les deux étapes** :
- **Basic Launch** : le jeu sort environ 2 semaines **sans pub**, CrazyGames mesure le temps de jeu, la conversion et le retour des joueurs.
- **Full Launch** : sur invitation si les chiffres sont bons ; les pubs du SDK s'allument (nos jeux sont déjà prêts : `jeux/tatou/promo/crazygames-controle.md`). Pas d'exclusivité.

**Les images** : 3 couvertures (1920 x 1080, 800 x 1200, 800 x 800), sans bordure, sans logo, seul texte le titre ; une vidéo de 15 à 20 s, sans son, en 1080p paysage **et** portrait 2:3, 50 Mo au plus, commençant par la couverture.

**Les pubs** : seulement celles du SDK ; la pub de pause à un vrai moment calme ; la pub récompensée choisie par le joueur ; jeu en pause et son coupé pendant la pub (fait par `commun/portails/`). Deux points à surveiller dans `journal/demandes.md` (Pour Jorys B) : pas de bouton de pub récompensée sur l'écran de jeu actif, et une autre façon d'avoir la récompense.

**L'argent** : environ 60 % des revenus de pub au développeur (chiffre d'un concours 2026, pas de taux public), versé chaque mois dès 100 €, par virement ou PayPal (Tipalti). Joueurs de 13 ans et plus, contenu PEGI 12.

**La personne (un parent) fait** :
1. [developer.crazygames.com](https://developer.crazygames.com/) : « Sign up », valider le courriel, remplir le profil (nom d'éditeur).
2. « Submit a game », remplir avec `jeux/<nom>/promo/crazygames.md`, faire les « Preview » de l'outil QA du portail.
3. **Cliquer « Submit »**. Coller à Claude le courriel de réponse.

Sources : [exigences techniques](https://docs.crazygames.com/requirements/technical/), [couvertures et vidéo](https://docs.crazygames.com/requirements/game-covers/), [FAQ](https://docs.crazygames.com/faq/), [chiffres du Basic Launch](https://docs.crazygames.com/resources/basic-launch-metrics/).

## 6. Playgama (un envoi, plus de 100 sites)

Règles relues sur le wiki de Playgama le **10 décembre 2026**. Les valeurs à coller : `jeux/<nom>/promo/playgama.md`.

**Les règles** : compte sur developer.playgama.com, le SDK « Bridge » v2 intégré, le zip envoyé (au plus 300 Mo, `index.html` à la racine), un avis en 1 à 5 jours ouvrés, puis le jeu part sur Playgama et ses partenaires (YouTube Playables, MSN, Facebook, Samsung, Xiaomi, Y8…) en 2 semaines au plus. Pour un premier jeu, l'équipe de Playgama ouvre une discussion avec nous pendant l'avis.

**Les images** : trois couvertures obligatoires, au pixel près : carrée 800 x 800, portrait **1080 x 1920** (pas celle de CrazyGames), paysage 1920 x 1080 ; png ou jpeg, 10 Mo au plus. Captures et bande-annonce (mp4, 100 Mo au plus) facultatives mais conseillées (3 captures ou plus).

**Les textes** : titre en anglais, le même que dans le jeu ; description et « How to play » de 100 signes au moins ; une seule catégorie, choisie d'après le geste principal ; « Story » facultative (150 à 900 signes, anglais, sans lien). Ne cocher dans « Game Features » que ce qui passe par Bridge : notre ligue de rivaux n'est **pas** un classement Playgama.

**Ce qui fait refuser un jeu** (liste « self-check » du portail), et où on en est :

| Exigence | Nous |
|---|---|
| SDK chargé dans `<head>`, avant le jeu, jamais injecté ; `playgama-bridge-config.json` à côté d'`index.html` | Fait par `vite.config.ts` dans le zip Playgama (10 déc.) |
| Sauvegarde seulement par le stockage de Bridge (ni `localStorage`, ni cookie) | Fait : toutes nos clés dans une clé Bridge, lue une fois au début (10 déc.) |
| Barre de chargement dite à Bridge, puis `game_ready` une fois le jeu affiché | Fait (10 % puis 100 %, puis `game_ready`) |
| Pubs de pause aux moments calmes, espacées par Bridge (pas de minuteur à nous) | Fait : délai dans le fichier de réglages de Bridge (60 s) |
| Récompense seulement à l'état « rewarded » ; bouton caché si le partenaire n'a pas de pub récompensée | Fait |
| Son coupé pendant une pub, onglet caché, son coupé ou pause demandés par le portail | Fait |
| Aucune mesure en dehors de Bridge (GA4, notre suivi…) | Fait : le suivi « où partent les joueurs » est éteint sur Playgama |
| Au téléphone, aucune aide clavier à l'écran | Fait pour Tatou (sa première bulle parlait des flèches) ; Zou n'en a pas |
| Sons en vrais fichiers (ogg ou mp3), faits à la main ou par un pro : le son fabriqué par le code est refusé | Fait pour Tatou et Zou (10 déc.), puis Marlo (10 déc. soir, une ambiance par eau, de jour et de nuit) : bruitages enregistrés libres (SFX Kit by Wyzowl, CC0) et nos partitions jouées par de vrais instruments (FluidR3, MIT), lus par `commun/web/son-fichier.ts`. Brosso : encore en code, à refaire pareil avant son envoi (`outils/sons/`) |
| Images pas 100 % générées par IA sans retouche, interface faite pour le jeu (pas d'emoji) | Nos planches ChatGPT sont découpées et retouchées : à dire dans la discussion si on nous le demande |
| Jeu qui remplit aussi une fenêtre carrée (1:1) sans bandes vides | Pas vérifié : le jeu est en paysage, des bandes peuvent apparaître sur ordinateur |

**Notre pilote** : `commun/portails/playgama.ts` : il attend Bridge, lit la langue et l'appareil du joueur, dit la barre de chargement et « game_ready », montre les pubs, suit le son et la pause du portail, et range la sauvegarde dans Bridge. Sans SDK (bloqueur, hors ligne), le jeu tourne sans pub, avec la sauvegarde du navigateur. Le zip : `dist/<jeu>-playgama.zip`. Essayé le 10 déc. avec un faux Bridge (le vrai n'est pas joignable depuis une session) : l'outil de test « Test Game » du portail le confirmera au premier envoi.

**L'argent** : 70 % du revenu net jusqu'à 1 000 $, 80 % de 1 000 à 3 000 $, 90 % au-delà ; retrait dès 100 $ par PayPal, Wise, virement ou cryptomonnaie. Pas de frais.

**La personne (un parent) fait**, une seule fois :

1. Ouvrir [developer.playgama.com](https://developer.playgama.com/), cliquer « Sign up », créer le compte avec l'adresse de l'équipe, accepter les conditions.
2. Ouvrir le courriel de Playgama et cliquer le lien de validation.
3. Revenir sur le site, cliquer « Add Game ».

Puis, pour chaque jeu : remplir le formulaire avec `jeux/<nom>/promo/playgama.md` (ou laisser Claude le remplir, partie 9), téléverser le zip et les images depuis `jeux/<nom>/playgama/` des fichiers du projet, cliquer « Test Game », puis **cliquer « Submit Game »**. Coller à Claude chaque message de Playgama.

Bonus pour plus tard : Playgama propose un serveur MCP pour les agents IA (envoi du zip, des couvertures, des captures). S'il devient un connecteur, Claude pourra envoyer lui-même les mises à jour (voir partie 11).

Sources : [envoyer un jeu](https://wiki.playgama.com/playgama/submitting-a-game), [exigences](https://wiki.playgama.com/playgama/game-requirements.md), [self-check](https://wiki.playgama.com/playgama/game-requirements/game-self-check.md), [champs et images (outils MCP)](https://wiki.playgama.com/playgama/mcp/tools.md), [stockage Bridge](https://wiki.playgama.com/playgama/bridge-sdk/api/storage.md), [installation de Bridge](https://wiki.playgama.com/playgama/bridge-sdk/setup.md).

## 7. Poki (plus tard, sur dossier)

**Les règles** : envoi gratuit par [Poki for Developers](https://sdk.poki.com/), une équipe choisit chaque jeu. Le jeu doit couvrir tout l'écran sur téléphone et tablette, en 16:9 ; **aucune requête vers l'extérieur** (polices, images, bibliothèques : tout dans le zip) ; aucun logo ni lien sortant (logo seulement à l'écran de chargement) ; seules les pubs du SDK Poki ; le jeu marche en navigation privée. Premier chargement visé : moins de 8 Mo (nos jeux : 1,5 à 3 Mo).

**Le parcours** : test « Player Fit » (une part des testeurs doit jouer plus de 3 minutes), test web de 3 à 5 jours, sortie douce de 2 à 3 semaines, puis sortie mondiale. Compter un mois ou plus.

**L'argent et l'exclusivité** : 50 % des revenus des joueurs venus par Poki, 100 % de ceux qu'on amène, par virement ou PayPal. Poki préfère l'exclusivité web ; il propose aussi un contrat non exclusif contre une somme fixe. **Décision à prendre à trois le moment venu** : garder un jeu pour Poki seul, ou ne lui envoyer que des jeux déjà sortis.

**Ce qui reste à coder** (le jour où on envoie) : un pilote `commun/portails/poki.ts` (`PokiSDK.init`, `gameLoadingFinished`, `gameplayStart/Stop`, `commercialBreak`, `rewardedBreak`), le SDK mis dans le zip, et vérifier qu'aucune police n'est chargée depuis Internet. Une mission pour Romain.

Sources : [exigences Poki](https://sdk.poki.com/requirements), [contrats Poki](https://sdk.poki.com/deals), [guide 2026](https://app.cinevva.com/guides/publish-game-poki).

## 7 bis. Arkadium (sur dossier, essai avec Zou)

Règles relues sur le site d'Arkadium le **10 décembre 2026**. Les valeurs à coller : `jeux/zou/promo/arkadium.md`.

**Le parcours** : on ne téléverse rien au départ. Un formulaire en ligne ([developers.arkadium.com/submitgame](https://developers.arkadium.com/submitgame)) demande un **lien jouable** (notre page itch.io), le genre et une courte description ; réponse en deux semaines environ. Si l'équipe d'Arkadium dit oui : contrat (signé par un parent), puis un « Game Producer » nous guide pour brancher leur SDK et mettre le jeu en ligne sur arkadium.com et ses partenaires. Ils trient sur le design, l'allure, la rétention (temps de jeu, retours) et l'accord avec leur catalogue (jeux calmes pour adultes : mahjong, solitaire, mots, jardinage…).

**L'argent** : la page dit aujourd'hui **« 30 % revenue share »** pour nous, en « License » (jeu déjà fini, **sans exclusivité**) comme en « Publish » (projet financé, **avec exclusivité**). Le chiffre de 75 % (presse, avril 2024) ne figure plus nulle part. On choisit **License** : Zou reste sur itch.io et pourra partir sur Playgama.

**Ce qu'ils exigent du jeu** (exigences techniques, MUST), et où on en est :

| Exigence | Nous |
|---|---|
| SDK v2 (`ArkadiumGameSDK.getInstance()`), `onTestReady` quand le jeu est prêt (sinon l'Arena reste voilée), `onGameStart` une fois | Fait : `commun/portails/arkadium.ts`, zip `dist/<jeu>-arkadium.zip` (10 déc.) |
| Sauvegarde seulement par le SDK (`persistence`), moins de 500 Ko | Fait : toutes nos clés dans une clé du SDK, écrite par lot |
| Pubs par le SDK : `showInterstitialAd` aux pauses, `showRewardAd` (récompense si `value` vaut 1) | Fait (nos pubs de pause restent espacées de 3 min) |
| Pause quand l'Arena la demande (`GAME_PAUSE`, `GAME_RESUME`) | Fait |
| Son coupé quand l'onglet ou la fenêtre perd le focus ; aucun son avant le premier toucher | Fait (onglet caché et fenêtre quittée) ; le navigateur bloque le son avant le premier toucher |
| Cadre de 2:1 (paysage) à 1:2 (portrait), jamais d'orientation imposée, bandes si le jeu ne remplit pas | Fait dans le zip Arkadium : pas d'écran « Tourne ton téléphone », le jeu reste centré avec des bandes. Vu en 844 x 390, 667 x 375, 800 x 400, 390 x 844, 400 x 800 |
| Pas de bouton plein écran, aucun lien vers l'extérieur, aucune mesure à nous | Zou n'en a pas ; le suivi « où partent les joueurs » n'est pas actif sur Arkadium |
| Anglais obligatoire ; français, italien, allemand, espagnol conseillés | Anglais et français |
| Contenu « E for Everyone » | Oui |

Le vrai SDK n'est pas joignable depuis une session (adresse bloquée) : le pilote est essayé avec un faux SDK. Leur « Sandbox » le confirmera quand le Game Producer nous le demandera.

**La personne (un parent) fait**, une seule fois : remplir le formulaire avec `jeux/zou/promo/arkadium.md` (guide clic par clic en tête du fichier), joindre `zou-pitch-arkadium.pdf`, cocher l'accord, puis **cliquer « Submit game »**. Coller à Claude la réponse d'Arkadium.

Sources : [Arkadium for Developers](https://developers.arkadium.com/), [FAQ](https://developers.arkadium.com/faq), [formulaire](https://developers.arkadium.com/submitgame), [SDK : démarrage](https://arkadiumsdk.z19.web.core.windows.net/docs/getting-started), [exigences techniques](https://arkadiumsdk.z19.web.core.windows.net/docs/technical-requirements), [exigences d'intégration](https://arkadiumsdk.z19.web.core.windows.net/docs/integration-requirements), [cycle de vie](https://arkadiumsdk.z19.web.core.windows.net/docs/features/lifecycle-events), [pubs](https://arkadiumsdk.z19.web.core.windows.net/docs/features/ads), [sauvegarde](https://arkadiumsdk.z19.web.core.windows.net/docs/features/persistence), [annonce de 2024 (75 %)](https://gamesbeat.com/arkadium-opens-platform-for-developers-with-75-revenue-share/).

## 8. Les seules actions qui demandent un humain

Dans l'ordre, le reste est fait par Claude :

1. **Un parent** crée l'adresse courriel d'équipe (si besoin), puis les comptes **CrazyGames** et **Playgama**, et accepte leurs conditions.
2. **Paulin ou Jorys**, avec l'accord du parent, crée le compte **itch.io**.
3. Se connecter à ces sites **dans le navigateur de l'appli Claude sur l'ordinateur** (une fois ; les connexions restent).
4. Pour chaque jeu et chaque site : relire ce que Claude a rempli, puis cliquer **« Submit » / « Public » / l'envoi**.
5. Coller à Claude les courriels de réponse des portails.
6. Avant la sortie : écouter chaque jeu 2 minutes avec le son, et le jouer 5 minutes sur un vrai téléphone.
7. Le jour où l'argent arrive : le parent remplit les informations de paiement.

## 9. Claude peut remplir les formulaires à ta place

Quand l'ordinateur est relié à la conversation et que tu es connecté au site dans le navigateur de l'appli Claude, dis « remplis la page CrazyGames de Tatou » : Claude ouvre la page, colle chaque champ, envoie le zip et les images, puis **s'arrête avant le dernier bouton** et te dit de relire et cliquer. Il ne crée jamais de compte, ne tape jamais de mot de passe, et ne clique jamais lui-même « Submit » ou « Publier ».

Pour envoyer un fichier, les zips et images doivent être sur l'ordinateur : Claude les y copie lui-même (dossier relié à la conversation, par exemple `Téléchargements\usine-jeux\<jeu>-itch\`). L'extension ne sait pas remplir la fenêtre « Ouvrir » de Windows : la personne clique « Upload » et choisit le fichier dans ce dossier, Claude fait tout le reste.

## 10. Après la sortie

- Noter le lien et la date dans `jeux/<nom>/fiche.md` (section « En ligne »).
- Chaque jour la première semaine, puis chaque semaine : coller à Claude les chiffres du tableau de bord (joueurs, temps de jeu moyen, retour à J1 et J7) ; il les range dans `jeux/<nom>/promo/retours.md` et propose les réglages (`equilibrage.json`).
- CrazyGames : si le Basic Launch n'est pas assez bon, corriger le début du jeu (les 3 premières minutes comptent le plus) et renvoyer une mise à jour (traitée en général le jour même).
- Un jeu qui marche bien sur les portails est candidat pour Roblox (partie 11).

## 11. Étapes suivantes

### Porter les 3 jeux sur Roblox

Le cœur de chaque jeu (`jeux/<nom>/coeur/`) passe déjà dans roblox-ts à chaque `npm run verifier` : les règles, les chiffres et les textes se réutilisent tels quels. Ce qui se refait : l'affichage en 3D et l'interface, les contrôles, le serveur qui décide, et l'argent en Game Pass et Developer Products honnêtes au lieu des pubs. Méthode : [porter-sur-roblox.md](../porter-sur-roblox.md) ; installation : [installer-roblox.md](../installer-roblox.md).

L'ordre conseillé :
1. Installer Roblox Studio, Rojo et roblox-ts sur l'ordinateur (une heure, guidé clic par clic ; il faut l'ordinateur et un compte Roblox, avec l'accord d'un parent avant 18 ans).
2. Commencer par le jeu qui a les meilleurs chiffres sur CrazyGames après 2 semaines ; à défaut, **Marlo** (la pêche est le genre qui marche le plus sur Roblox en 2026, et il se joue sans déplacer de personnage), puis Tatou, puis Zou.
3. Une mission par jeu, écrite par Claude dans `docs/missions/` (voie Jorys A) : monde 3D simple, interface, serveur, sauvegarde DataStore, 2 Game Pass et 2 Developer Products, test à plusieurs.
4. Publier sur Roblox : ce clic-là est humain aussi.

### Faire tourner l'usine en automatique

Le but : Claude enchaîne seul tout ce qui ne demande pas d'humain, et ne t'appelle que pour les clics de la partie 8. La chaîne, déjà rodée sur Tatou, Zou et Marlo :

1. **Idée** : Claude cherche les genres qui marchent, passe 3 idées dans la grille (`docs/idees/grille.md`), écrit la fiche. **Humain** : valider la fiche (un mot).
2. **Missions** : Claude découpe le jeu en missions (cœur, web, images, sons, sortie) dans `docs/missions/<jeu>/`.
3. **Fabrication** : un fil par mission, chacun fusionne seul si `npm run verifier` est vert.
4. **Images** : ElevenLabs (3 par jour), sinon les textes à coller dans ChatGPT. **Humain** : seulement si le quota est fini.
5. **Contrôle qualité** : un fil par jeu, joueur robot au doigt en 844 x 390, note sur 10.
6. **Sortie** : zips, couvertures, vidéo, textes FR et EN, formulaires remplis dans le navigateur. **Humain** : le clic d'envoi.
7. **Suivi** : chiffres collés, réglages, puis décision Roblox.

Pour que la chaîne tienne sans toi, il reste à faire (proposé dans le fil de publication) :
- une **compétence Claude** « publier un jeu » qui suit ce guide, pour que chaque nouveau fil sache le faire sans relire tout le dépôt ;
- une **tâche programmée** chaque semaine qui regarde où en est chaque jeu et lance le fil suivant ;
- l'envoi des mises à jour par MCP chez Playgama, si le connecteur existe.
