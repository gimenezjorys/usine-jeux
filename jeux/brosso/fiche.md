# Brosso et la ferme aux lucioles (Brosso's Firefly Farm) : la fiche du jeu n°4

**Statut : validée par Romain le 8 décembre 2026** (jeu n°4 fait par Romain tout seul, choix de Jorys du 8 déc.). Quatrième jeu du top 5 (« Jour et nuit : récolte le jour, défense la nuit », `docs/idees/grille.md`, 48/60). Missions : `docs/missions/brosso/`. Chiffres : `equilibrage.json` (écrit par N1 et N3 à partir des tableaux ci-dessous). Textes : `textes.fr.json`, `textes.en.json` (N2).

**Le nom anglais** : **Brosso's Firefly Farm**, cherché le 8 décembre 2026 : aucun jeu ni personnage « Brosso » (recherche web, itch.io, CrazyGames, Roblox). « Firefly Farm » seul existe (un petit jeu itch.io), d'où le prénom devant, comme pour Marlo. Écartés : un hérisson (Hedgies et Hedgehog Farm existent déjà), Piko (jeu itch.io), Bramble (Bramble: The Mountain King), Lantern Farm (trop proche de jeux existants). En réserve : Brosso's Night Farm, Brosso and the Fireflies. N2 revérifie, N10 encore à la sortie.

## En une phrase

Brosso, un petit blaireau fermier, récolte ses fruits le jour, et la nuit, quand les Grignotes (des boules d'ombre gourmandes) sortent de la forêt pour dévorer sa récolte, il allume ses lanternes : chaque Grignote chassée par la lumière se change en **luciole** qui vient briller sur sa ferme.

## Pourquoi ce jeu, et notre angle

- C'est le n°4 de la grille, et le genre « survivre aux nuits » a fait l'un des plus gros succès de Roblox : 99 Nights in the Forest (pic à 14,2 millions de joueurs en même temps, [PC Gamer](https://www.pcgamer.com/games/survival-crafting/with-a-peak-player-count-of-14-2-million-99-nights-in-the-forest-has-an-audience-other-multiplayer-games-would-kill-for-to-find-these-behemoth-playerbases-you-need-to-be-on-a-platform-like-roblox/) ; 442 000 dans l'audit, partie 7.1). Sur CrazyGames, les jeux « récolte le jour, défends la nuit » existent déjà ([Nightfall Survival Siege](https://www.crazygames.com/game/nightfall-survival-siege-gxt), [99 Nights Online](https://www.crazygames.com/game/99-nights-online)), mais ils sont sombres, avec des armes et des zombies.
- On n'y va pas en copie. **Notre angle, deux idées simples :**
  1. **La lumière au lieu des armes** : personne n'est tué. Les Grignotes ont peur de la lumière ; on les chasse en touchant l'écran (un éclair de la lanterne de Brosso) et avec des lanternes posées sur le chemin. Une Grignote chassée devient une **luciole** : la nuit se remplit de lumière à mesure qu'on gagne. C'est mignon, jamais effrayant, accepté partout (enfants, portails).
  2. **La nuit nourrit le jour** : les lucioles gagnées la nuit achètent et améliorent les lanternes, et chaque nuit « parfaite » (rien de grignoté) donne le **coffre de l'aube**. Le jour finance la nuit, la nuit protège le jour : une boucle à deux temps qu'aucun de nos trois jeux n'a.
- Ce qu'on reprend du genre, parce que ça marche : le compteur de nuits (« Nuit 12 »), la tension qui monte avant la tombée de la nuit, le gros ennemi de la pleine lune.
- Il se fait vite : le jour reprend la boucle de Zou et de Tatou (récolter, vendre, améliorer, débloquer) avec le cœur commun ; la nuit est une petite défense sur **un seul chemin**, sans construction libre.

## Le personnage

**Brosso** : un petit blaireau tout rond, bâti en blocs comme un jouet, tête blanche à deux bandes noires, ventre gris clair, une salopette verte et un chapeau de paille, une lanterne jaune accrochée à un bâton. Il se tient devant son grenier, à gauche de l'écran. Les **Grignotes** : de petites boules d'ombre violettes et duveteuses, deux grands yeux jaune-vert qui brillent, des petites dents, plus gourmandes que méchantes. Personnages, noms et monde originaux.

## La boucle en 3 lignes

1. **Le jour (2 min 20)** : les arbres et les plants donnent des fruits ; on touche un fruit mûr pour le cueillir. Il va au panier ; panier plein (ou bouton « Vendre ») : Brosso vend tout à l'étal.
2. **La nuit (environ 75 secondes)** : les Grignotes sortent de la forêt à droite et marchent vers le grenier à gauche. Les lanternes posées sur le chemin les éclairent et les font pâlir ; on touche une Grignote pour l'éclairer d'un coup. Chassée, elle devient une luciole. Celles qui atteignent le grenier grignotent des fruits du panier, puis repartent.
3. **Améliorer et débloquer** : les pièces achètent des plants, des améliorations et les champs suivants ; les lucioles achètent et améliorent les lanternes.

## Commandes

Tout au doigt (ou à la souris), paysage, jouable dès 844 x 390. Le jour : toucher un fruit mûr le cueille (glisser sur plusieurs fruits les cueille tous) ; glisser, ou les flèches au bord, change de champ. La nuit : la vue passe au chemin de la forêt ; toucher une Grignote l'éclaire ; toucher un emplacement vide ouvre le choix de la lanterne (seulement au crépuscule et au début de la nuit, le temps s'arrête alors). Compteurs en haut (pièces, lucioles, nuit n°), boutons à droite (Vendre, Boutique, Lanternes, Carnet, Défis). Clavier : Espace vend, 1 à 5 choisissent la lanterne à poser.

## La nuit, en chiffres

| Règle | Chiffre |
|---|---|
| Cycle | 2 min 20 de jour (2 min le tout premier jour), puis la nuit (environ 75 s, finit à l'aube quand toutes les Grignotes sont parties) ; compté en **temps de jeu**, jamais en heure réelle : aucune nuit jeu fermé. Bouton « Appeler la nuit » dès que le panier est vendu. |
| Crépuscule | 15 s avant la nuit : bandeau, le ciel rougit, on peut poser et améliorer les lanternes. |
| Grignotes par nuit | 5 + 2 × (n° de la nuit), au plus 60 ; elles arrivent sur 60 s. |
| Solidité | « Ombre » : 1 au départ, × 1,12 par nuit. Un éclair au doigt enlève 1 ombre (Lanterne de Brosso : +15 % par niveau). Une Grignote qui n'a plus d'ombre devient une luciole. |
| Vitesse | Traverser le chemin : 14 s (Grignote), moins pour les rapides. |
| Grignoter | Une Grignote au grenier mange 3 % des fruits du panier (au moins 1 si le panier n'est pas vide) et un fruit mûr sur les plants, puis repart. **Jamais** de pièces, de lanterne, de plant ou de niveau perdus. |
| Lucioles | 1 par Grignote chassée (dorée : 10 ; Roi : 50). |
| Nuit parfaite | Aucune Grignote au grenier : coffre de l'aube, 40 × (champs ouverts)² pièces. |
| Pleine lune | Toutes les 7 nuits (7, 14, 21…) : le **Roi Grignote** arrive en dernier. |

Le cœur reçoit l'heure de chaque toucher et sa position, et calcule lui-même où sont les Grignotes : le web ne décide jamais qu'une Grignote est chassée.

## Les champs, les plants et les fruits

Chaque champ est un écran le jour (on glisse de l'un à l'autre). Le premier est ouvert ; on commence avec 0 pièce et 2 pommiers. Chaque champ a 8 places de plants. Un plant donne un fruit toutes les N secondes (le fruit mûr reste sur le plant, 3 au plus par plant).

| Champ | Identifiant | Prix | Plant | Fruit | Pousse | Prix du fruit | Prix d'un plant |
|---|---|---|---|---|---|---|---|
| **Verger** | `verger` | ouvert | pommier | `pomme` | 6 s | 2 | 10 × 1,35^plants |
| **Champ de maïs** | `mais` | 250 | maïs | `epi` | 8 s | 8 | 60 × 1,35^plants |
| **Potager aux citrouilles** | `citrouilles` | 5 000 | citrouille | `citrouille` | 12 s | 50 | 600 × 1,35^plants |
| **Vigne du coteau** | `vigne` | 300 000 | vigne | `raisin` | 15 s | 700 | 10 000 × 1,35^plants |
| **Colline aux étoiles** | `colline` | 20 000 000 | arbre-étoile | `fruitEtoile` | 20 s | 12 000 | 200 000 × 1,35^plants |

Un fruit d'or (× 10) pousse 1 fois sur 50 ; il brille et se voit de loin.

## Les Grignotes (le carnet)

Elles arrivent selon le numéro de la nuit. Toutes se changent en lucioles, aucune n'est tuée.

| Grignote | Identifiant | Dès la nuit | Ce qu'elle fait |
|---|---|---|---|
| Grignote | `grignote` | 1 | marche droit, 1 ombre |
| Filou | `filou` | 2 | court deux fois plus vite, 0,6 ombre |
| Pataud | `pataud` | 4 | lent, 4 ombres |
| Voletteur | `voletteur` | 6 | vole au-dessus du chemin : seuls le doigt et le Tournesol l'atteignent |
| Brumette | `brumette` | 9 | invisible hors de la lumière |
| Jumelles | `jumelles` | 12 | chassée, se sépare en deux petites |
| Souffleur | `souffleur` | 15 | éteint 5 s la lanterne la plus proche |
| Grignote dorée | `doree` | 3 | rare (1 sur 40), s'enfuit vite, 10 lucioles |
| Roi Grignote | `roiGrignote` | 7 (pleine lune) | énorme, 40 ombres × solidité, 50 lucioles, avance par bonds |

## Les lanternes

On pose une lanterne sur un emplacement du chemin. Emplacements : 3 au départ, +1 par champ ouvert (7 au plus). La première Lanterne est offerte au tutoriel. Une lanterne se déplace gratuitement au crépuscule.

| Lanterne | Identifiant | Effet | Prix (lucioles) | Amélioration |
|---|---|---|---|---|
| **Lanterne** | `lanterne` | cercle de lumière : 0,5 ombre/s aux Grignotes dedans, elles ralentissent de 30 % | 10 | +25 % par niveau, 10 × 1,4^niveau |
| **Tournesol-phare** | `tournesol` | long rayon qui balaie le chemin et le ciel (atteint les Voletteurs) | 40 | +25 %, 40 × 1,4^niveau |
| **Champignon-flash** | `champignon` | un éclair toutes les 3 s dans un petit cercle : 2 ombres | 120 | +25 %, 120 × 1,4^niveau |
| **Bocal à lucioles** | `bocal` | n'éclaire pas : +20 % de lucioles gagnées dans tout le chemin (au plus 2 bocaux) | 300 | +10 %, 300 × 1,5^niveau |
| **Feu de camp** | `feu` | grand cercle, 2 ombres/s, rien ne passe dedans sans pâlir | 1 500 | +25 %, 1 500 × 1,4^niveau |

## Les améliorations (pièces)

| Amélioration | Identifiant | Effet | Prix |
|---|---|---|---|
| **Panier** | `panier` | 20 fruits, +10 par niveau | 25 × 1,3^niveau |
| **Arrosoir** | `arrosoir` | pousse −5 % par niveau (15 niveaux au plus) | 40 × 1,3^niveau |
| **Lanterne de Brosso** | `lanterneBrosso` | éclair au doigt +15 % par niveau, et un peu plus large | 30 × 1,35^niveau |
| **Grenier** | `grenier` | les Grignotes mangent 3 % moins 0,2 point par niveau (1 % au plus bas) | 100 × 1,4^niveau |
| **Épouvantail** | `epouvantail` | cueille tout seul 1 fruit toutes les 4 s, −8 % par niveau (le jour seulement) | 300 × 1,45^niveau |

## Le moment à filmer (15 secondes)

Pleine lune sur la Colline aux étoiles, nuit 21. Le chemin est plein de Grignotes, les lanternes brillent en cercles chauds. Bandeau violet : **le Roi Grignote**. Il avance par bonds, énorme, ses yeux font trembler l'écran ; le Feu de camp crépite, le Tournesol le balaie, le doigt tape, tape… Il éclate d'un coup en une **nuée de 50 lucioles** qui montent dans le ciel et retombent en pluie dorée sur la ferme. Le soleil se lève : « Nuit parfaite ! ». Variante plus courte : une Grignote dorée file vers le grenier, un dernier toucher, elle se change en 10 lucioles.

## La miniature

Paysage 16:9 (et une version carrée). Au centre, Brosso lève sa lanterne qui illumine tout ; devant lui, des Grignotes surprises qui se changent en lucioles ; à droite, l'énorme Roi Grignote dans l'ombre de la forêt, sous une pleine lune ; à gauche, le grenier et des citrouilles. En haut à droite, le titre **BROSSO'S FIREFLY FARM** (ajouté ensuite, en code). Faite à partir de la planche 9 de `promo/images-chatgpt.md`, ou composée avec les images du jeu comme Marlo si la planche est trop peinte.

## 10 minutes de jeu (cible du réglage)

| Minute | Ce qui se passe |
|---|---|
| 0 à 2 | Premières pommes, première vente, un 3e pommier ; la Lanterne offerte est posée (tutoriel) |
| 2 à 3,5 | Premier crépuscule (le 1er jour ne dure que 2 min), nuit 1 : 7 Grignotes faciles, premières lucioles, nuit parfaite (coffre de l'aube) |
| 3,5 à 7 | Plus de pommiers ; le Champ de maïs (250) s'ouvre vers la minute 5 à 7 ; une 2e Lanterne |
| 7 à 8 | Nuit 2 : les Filous |
| 9 à 10 | Nuit 3 : la Grignote dorée, garantie dès le début (pub de pause à l'aube, moment calme) |

Ensuite : les Citrouilles au 1er jour, la Vigne au 2e ou 3e, la Colline au 4e à 6e, avec 2 parties de 10 minutes par jour (le hors ligne et le coffre aident). Le Roi Grignote se voit dès la nuit 7, donc dans la 2e ou 3e partie. Vérifié par les tests « 10 minutes » et « vie de joueur » (N3, N6, N9) ; le vrai réglage se fait avec les chiffres du portail.

## Revenir le lendemain (repris du cœur commun)

- **La ferme pousse jeu fermé** : 2 heures au plus, à 15 % de ce qu'elle donne en jouant (les fruits s'arrêtent à 3 par plant quand personne ne cueille) ; une fenêtre de retour dit combien. Aucune nuit jeu fermé (« Les Grignotes dorment le jour »).
- **Le coffre du jour** : 100 pièces × (champs ouverts)², +10 % par jour de série, jusqu'à 7 jours ; plus 5 lucioles × (champs ouverts).
- **Le fruit du jour** : un fruit (parmi les 5) se vend 2 fois plus cher toute la journée, le même pour tout le monde.
- **Le carnet** : une page par Grignote, en silhouette tant qu'on ne l'a pas chassée, avec le nombre chassé ; pastilles à 10, 100 et 1 000 chassées, chacune +2 % de lucioles (au plus 6 % par Grignote). Une page « fruits » garde les fruits d'or trouvés.
- **Les 3 défis du jour** (tirés avec le numéro du jour) parmi : chasser 40 Grignotes ; une nuit parfaite ; cueillir 150 fruits ; vendre pour 30 × (champs ouverts)² pièces d'un coup ; chasser une Grignote dorée. Chaque défi : 40 × (champs ouverts)² pièces ; les trois : le coffre doré, 150 × (champs ouverts)² pièces et 20 lucioles.

## Les pubs sur les portails

Par le SDK du portail (`commun/portails/`), jamais ailleurs ; itch.io : aucune pub, aucun bouton de pub. Règles de CrazyGames : une pub récompensée est toujours choisie, son bouton porte une icône vidéo, jamais deux propositions de suite, aucune récompense si la pub échoue (le bouton disparaît, une ligne discrète le dit). **Aucune pub et aucun bouton de pub pendant la nuit** (écran de jeu actif) : elles se proposent au crépuscule, à l'aube et le jour, à l'étal.

- **Récompensées** :
  - « Tout récupérer » : à l'aube, si des fruits ont été grignotés (panier et plants), ils reviennent tous au panier. Une fois par nuit. C'est la pub la plus désirée du jeu.
  - « Lanterne magique » : au crépuscule, un Feu de camp de plus pour la nuit qui vient (posé sur le chemin, hors emplacement). Au plus une nuit sur deux.
  - « Pousse × 2 » : 3 minutes de pousse deux fois plus rapide (le jour). Au plus toutes les 5 minutes.
  - « Vente × 2 » : la prochaine vente du panier compte double (au plus toutes les 3 minutes).
  - « Ferme × 2 » : dans la fenêtre du retour, double le gain hors ligne (une fois par retour, s'il dépasse 50 pièces).
  - « Coffre × 2 » : dans la fenêtre du coffre du jour (une fois par jour).
  - Chaque récompense a aussi une autre façon de l'avoir, sans pub (règle CrazyGames) : « Tout récupérer » contre des lucioles (2 par fruit), « Lanterne magique » contre 50 lucioles.
- **De pause** : à l'aube, après le bilan de la nuit, au plus toutes les 5 minutes et jamais avant la nuit 2 ; et quand un champ s'ouvre. Le portail limite de toute façon à une toutes les 3 minutes.

## La fin et la renaissance

- **La fin** : la Colline aux étoiles ouverte **et** le Roi Grignote chassé une nuit de pleine lune après l'ouverture de la Colline. Le bouton « Renaissance » apparaît alors (règle de l'usine, `CLAUDE.md`).
- **Ce qui est gardé** : gemmes, boosts achetés, carnet (Grignotes chassées, pastilles, fruits d'or), défis du jour, série du coffre. Le reste repart à zéro : pièces, lucioles, plants, champs, lanternes, améliorations, numéro de la nuit (la nuit 1 revient, facile).
- **Ce que chaque boost accélère** (`commun/coeur/renaissance.ts`, section `renaissance` de `equilibrage.json`, chiffres de départ de Tatou) : `fortune` = prix de vente des fruits ; `vitesse` = pousse des plants ; `production` = lucioles gagnées la nuit ; `depart` = pièces au départ. Chaque renaissance : tous les gains × (1 + 0,25 × renaissances).
- Le test « vie de joueur » (N6) montre qu'après une renaissance la Colline revient nettement plus vite.

## Sur Roblox : ce qu'on vendrait

Seulement si le jeu passe le test des portails. Achats honnêtes : prix affiché avant, **aucun tirage au hasard payant**, rien qui bloque la progression sans payer, achats donnés une seule fois (`achats.ts` de U3). Partie 7.3 de l'audit.

| Achat | Type | Prix |
|---|---|---|
| Lucioles × 2 (pour toujours) | Game Pass | 199 R$ |
| Emplacement de lanterne en plus | Game Pass | 99 R$ |
| Lanterne d'or (une lanterne × 1,5) | Game Pass | 149 R$ |
| Brosso en pyjama étoilé (cosmétique) | Game Pass | 49 R$ |
| Pluie de lucioles pour tout le serveur (60 s, lucioles × 2) | Developer Product | 35 R$ |
| Réparer le grenier (rend les fruits grignotés de la nuit) | Developer Product | 20 R$ |

Repères : l'audit (partie 3) prévoyait pour ce genre tourelle bonus 99 R$, réparation instantanée 20 R$, skin de base 49 R$. Sur Roblox, les nuits se jouent à plusieurs sur le même chemin : c'est le bonus « jouer avec des amis » que Roblox récompense (partie 7.2).

## La note avec la grille

| Critère | Note | Appuyée sur |
|---|---|---|
| Cash (× 2) | 8 | 99 Nights in the Forest : pic à 14,2 millions de joueurs, 26,7 milliards de visites (audit, 7.1) ; ce genre vend bien du confort (lanternes, emplacements) sans hasard payant. Un cran sous les œufs ou le jardin. |
| Rapidité | 6 | Le jour reprend la boucle commune ; la nuit est un système neuf (Grignotes qui avancent, lanternes, touchers) : c'est le plus long de nos quatre jeux, d'où 1,5 semaine dans l'audit. |
| Viralité | 8 | Le Roi Grignote qui éclate en 50 lucioles, la nuit qui se remplit de lumière : un moment à filmer chaque pleine lune ; la peur douce marche en vidéo (audit, 7.2). |
| Extensibilité | 9 | Une Grignote, une lanterne, un champ ou un événement de nuit de plus = quelques lignes de `equilibrage.json` et de textes. |
| Faible risque | 7 | Peu copié sous cette forme : les jeux du genre sont sombres et armés (99 Nights, Nightfall Survival Siege) ; le nôtre est doux, sans arme, sans mort. Un peu de risque : la défense demande un vrai réglage de difficulté. |

**Score = (2 × 8 + 6 + 8 + 9 + 7) / 6 = 7,7** (Tatou : 7,3 ; Zou : 7,8 ; Marlo : 7,5). Note web (départage) : 8, les jeux de défense et de ferme marchent bien sur les portails.

## Ce que le jeu n'a pas (pour rester en quelques sessions)

Pas de Brosso à piloter, pas de construction libre (un seul chemin, des emplacements fixes), pas de combat avec des armes, pas de mort ni de partie perdue, rien de perdu à part quelques fruits (récupérables), pas de multijoueur, pas d'échange, pas de chat, pas de compte, pas d'achat avec de l'argent réel sur le web, rien à tirer au hasard contre de l'argent. Toute idée en plus : une IDÉE dans `journal/demandes.md`.

## Style des images

Le style de Marlo et de Tatou : blocs arrondis, jouets en plastique, couleurs vives, gros contour brun sombre (#1a0f08), police Fredoka, fenêtres du web commun avec une icône par ligne. Vue **de côté** : le grenier à gauche, le chemin au milieu, la forêt à droite. **Le jour** : verts tendres, ciel bleu clair, fruits rouges et orange. **La nuit** : bleu indigo (#1d2350) et violet, la lumière des lanternes en cercles jaune chaud (#ffd75e) dessinés par le jeu, les lucioles vert-jaune (#d8ff6a). Les Grignotes : violet sombre duveteux (#4a2f6b), yeux jaune-vert lumineux, mignonnes, jamais effrayantes. Jamais réaliste.

## Sauvegarde (version 1)

Écrite en entier dès N3 (les champs du carnet, des défis, des pubs et de la renaissance vides) ; N6 les remplit sans changer de version, puisqu'aucune partie n'est publiée entre les deux. Contenu : pièces, lucioles, panier (fruits), champs ouverts et champ regardé, plants par champ (et fruits mûrs), niveaux des améliorations, lanternes (emplacement, sorte, niveau), numéro de la nuit et temps de jeu dans le cycle, carnet (Grignotes chassées, pastilles, fruits d'or), attentes des pubs, pousse × 2 en cours, défis du jour, dernier jour du coffre et série, renaissance, première partie (1er jour court, Grignote dorée garantie), heure de la dernière sauvegarde. Une nuit en cours n'est **pas** sauvegardée : au retour, c'est le crépuscule et la même nuit recommence.

## Contenu chaque semaine

Semaine 2 : un 6e champ (**Marais aux nénuphars**, fruit `nenuphar`) et une Grignote du marais (`grenouillette`, saute par-dessus une lanterne). Semaine 3 : une lanterne de plus (Lampion volant, suit les Voletteurs). Semaine 4 : la nuit d'orage du week-end (éclairs qui chassent tout le chemin d'un coup, Grignotes deux fois plus nombreuses, lucioles × 2). Chaque ajout : `equilibrage.json` et les deux fichiers de textes.

## Chiffres du portail (rempli par Jorys B, 7 jours après la sortie)

| Portail | Joueurs | Temps moyen | Retour le lendemain | Décision |
|---|---|---|---|---|
| CrazyGames | | | | |
| itch.io | | | | |

## En ligne

Pas encore en ligne (8 déc.) : tout est prêt (`promo/crazygames.md`, `promo/itchio.md`), il reste les images (N8) puis le clic « Publier » d'un parent. Après l'envoi : lien et date ici, chiffres dans `promo/retours.md`.

Nom revérifié le 8 déc. : « Brosso's Firefly Farm » est libre ; il existe de petits jeux itch.io nommés seulement « Firefly Farm », d'où le nom de Brosso devant.
