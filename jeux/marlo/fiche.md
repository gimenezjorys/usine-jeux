# Marlo et la pêche miraculeuse (Marlo's Lucky Catch) : la fiche du jeu n°3

**Statut : validée par Jorys le 5 décembre 2026.** Troisième jeu du top 5 (« Pêche à collection », `docs/idees/grille.md`). Il passe **après Tatou et Zou** : une mission P ne se prend que si les missions de Tatou et de Zou de la même voie attendent quelque chose. Chiffres : `equilibrage.json` (écrit par P3 à partir des tableaux ci-dessous). Textes : `textes.fr.json`, `textes.en.json` (P2).

**Le nom anglais** : **Marlo's Lucky Catch**, cherché le 5 décembre 2026 : aucun jeu de ce nom, ni « Marlo » en jeu de pêche (itch.io, CrazyGames, Roblox, Poki, recherche web). « Lucky Catch » seul existe (un jeu de société, un objet de Merge Mansion, « One Lucky Catch » sur itch.io), d'où le prénom devant. Écartés : Nilo (déjà une plateforme de jeux, nilo.io), Gloop (« Gloop Fishing » existe), un macareux (« Puffins Let's Fish » existe), Big Catch (déjà sur CrazyGames). En réserve : Marlo's Fish Club, Marlo and the Lucky Pond. P2 revérifie, P10 encore à la sortie.

## En une phrase

Marlo, une petite loutre pêcheuse, lance sa ligne, ferre au bon moment, remplit son carnet de 25 poissons et choisit à chaque belle prise : la **vendre** tout de suite, ou la mettre dans son **aquarium**, où elle rapporte des pièces même jeu fermé.

## Pourquoi ce jeu, et notre angle

- C'est le n°3 de la grille, et un genre qui fait des records sur Roblox en 2026 : Fish It! (environ 267 000 joueurs en même temps, 4,2 milliards de visites, [RoWatcher](https://rowatcher.com/news/fish-it-reels-in-270k-players-inside-roblox-s-most-addictive-casual-game-of-2026)) et Fisch (environ 52 000 en même temps, plus de 5 milliards de visites, [comparatif](https://dungeonpath.com/posts/pillar/roblox-fishing-games-compared/)).
- On n'y va pas en copie. **Notre angle, deux idées simples :**
  1. **L'aquarium qui travaille** : les grands jeux de pêche de Roblox n'en ont pas (comparatif ci-dessus). Chaque belle prise pose une vraie question : la vendre maintenant, ou la garder dans un aquarium aux places comptées, où elle rapporte toute seule ? L'aquarium est aussi la vitrine qu'on montre.
  2. **Le carnet d'indices** : chaque poisson légendaire a une condition (la nuit, sous la pluie, pendant l'orage, avec un appât) écrite comme une devinette dans le carnet (« Ne sort que quand le ciel gronde »). Le joueur revient au bon moment : c'est l'envie de revenir.
- Ce qu'on reprend du genre, parce que ça marche : la rareté affichée « 1 sur 5 000 » (Fish It!), les tailles et les records, les variantes rares.
- Il se fait vite : un seul mini-jeu au toucher, pas de personnage à piloter. Il réutilise le cœur commun (jour, coffre, album, défis, hors ligne), la météo de Zou, les pubs, les sons en code et la découpe d'images.

## Le personnage

**Marlo** : une petite loutre brune toute ronde, bâtie en blocs comme un jouet, ventre crème, un ciré jaune et un chapeau de pluie jaune, une canne à pêche en bois. Elle est assise au bout d'un ponton, à gauche de l'écran. Personnage, nom et monde originaux.

## La boucle en 3 lignes

1. **Pêcher** : on touche l'eau, Marlo lance. Le flotteur attend (3 à 8 secondes), puis plonge avec un « ! » : on touche dans la seconde pour **ferrer**. Vient le **combat** : une aiguille va et vient sur une barre, on touche quand elle est dans la zone verte, 1 à 4 fois selon la rareté.
2. **Garder ou vendre** : la prise s'affiche (nom, taille, rareté « 1 sur X », prix). Elle va au seau, ou, d'un bouton, à l'aquarium. Seau plein (ou bouton « Vendre ») : Marlo vend tout à l'étal.
3. **Améliorer et débloquer** : les pièces achètent des appâts, des améliorations et les eaux suivantes, aux poissons plus chers.

## Commandes

Tout au doigt (ou à la souris), paysage, jouable dès 844 x 390. Toucher l'eau : lancer. Toucher quand le « ! » apparaît : ferrer. Toucher pendant le combat : tirer. Glisser, ou les flèches au bord : changer d'eau. Barre des appâts en bas, compteurs en haut, boutons à droite (Vendre, Boutique, Aquarium, Carnet, Défis). Clavier : Espace lance, ferre et tire ; 1 à 3 choisissent l'appât ; V vend.

## Le mini-jeu, en chiffres

| Étape | Règle |
|---|---|
| Attente | Tirée entre 3 et 8 s ; moulinet : −6 % par niveau ; pluie : ÷ 1,5. Toucher avant le « ! » : « Patience ! », rien de perdu. |
| Ferrer | Fenêtre de 1 s après le « ! ». Ratée : le poisson part, on relance. |
| Combat | Zone verte : 22 % de la barre, +8 % (relatif) par niveau de canne, 60 % au plus. Aller-retour de l'aiguille : 1,6 s (commun), 1,3 s (peu commun), 1,0 s (rare), 0,8 s (légendaire). Touches réussies demandées : 1, 2, 3, 4. Trois touches ratées : le poisson s'échappe. |

Le poisson est tiré au moment du « ! » ; le combat dit déjà sa rareté (couleur de la barre). Le cœur reçoit l'heure du toucher et calcule lui-même où est l'aiguille : le web ne décide jamais d'une prise.

## Les eaux, les poissons et les appâts

Chaque eau est un écran (on glisse de l'une à l'autre). La première est ouverte ; on commence avec 0 pièce et des vers à volonté.

| Eau | Identifiant | Prix | Décor |
|---|---|---|---|
| **Étang** | `etang` | ouverte | eau verte, nénuphars, roseaux |
| **Rivière** | `riviere` | 150 | eau claire, galets, petite cascade |
| **Lac de montagne** | `lac` | 2 500 | eau turquoise glacée, sapins, sommets enneigés |
| **Récif** | `recif` | 1 000 000 | mer bleue, coraux, sable blanc |
| **Abysses** | `abysses` | 100 000 000 | mer sombre la nuit, lueurs au fond |

Rareté, et poids du tirage : commun 60, peu commun 28, rare 10, légendaire 2 (seulement si sa condition est remplie ; sinon il ne sort pas). Prix = prix de base × taille (de × 0,7 pour la plus petite à × 1,3 pour la plus grande) × variante × poisson du jour × bonus du carnet.

| Eau | Poisson | Identifiant | Rareté | Prix de base | Taille (cm) | Condition (l'indice du carnet) |
|---|---|---|---|---|---|---|
| Étang | Gardon | `gardon` | commun | 4 | 10 à 25 | |
| Étang | Perchette | `perchette` | commun | 6 | 8 à 20 | |
| Étang | Carpe ronde | `carpeRonde` | peu commun | 15 | 30 à 60 | |
| Étang | Moustachu | `moustachu` | rare | 45 | 40 à 90 | |
| Étang | Koï couronnée | `koiCouronnee` | légendaire | 500 | 50 à 100 | sous la pluie |
| Rivière | Goujon farceur | `goujon` | commun | 20 | 8 à 18 | |
| Rivière | Truite tachetée | `truite` | commun | 25 | 25 à 50 | |
| Rivière | Saumon sauteur | `saumon` | peu commun | 70 | 50 à 90 | |
| Rivière | Brochet-dents | `brochet` | rare | 220 | 60 à 120 | |
| Rivière | Esturgeon d'argent | `esturgeon` | légendaire | 2 500 | 100 à 200 | la nuit |
| Lac | Omble bleu | `omble` | commun | 150 | 25 à 50 | |
| Lac | Lotte des glaces | `lotte` | commun | 190 | 30 à 60 | |
| Lac | Corégone nacré | `coregone` | peu commun | 450 | 35 à 70 | |
| Lac | Brochet des neiges | `brochetNeiges` | rare | 1 400 | 70 à 140 | |
| Lac | Poisson-cristal | `poissonCristal` | légendaire | 18 000 | 40 à 80 | pendant l'orage |
| Récif | Poisson-perroquet | `perroquet` | commun | 2 000 | 30 à 70 | |
| Récif | Poisson-ballon | `ballon` | commun | 2 600 | 20 à 45 | |
| Récif | Raie tachetée | `raie` | peu commun | 6 000 | 80 à 180 | |
| Récif | Requin-marteau | `requinMarteau` | rare | 20 000 | 200 à 400 | |
| Récif | Hippocampe d'or | `hippocampeOr` | légendaire | 250 000 | 15 à 35 | pendant l'arc-en-ciel, avec une crevette lumineuse |
| Abysses | Poisson-lanterne | `lanterne` | commun | 25 000 | 15 à 40 | |
| Abysses | Anguille électrique | `anguille` | commun | 32 000 | 100 à 250 | |
| Abysses | Calmar géant | `calmar` | peu commun | 80 000 | 300 à 900 | |
| Abysses | Baudroie lumineuse | `baudroie` | rare | 260 000 | 50 à 120 | |
| Abysses | Serpent des abysses | `serpentAbysses` | légendaire | 3 000 000 | 800 à 2 000 | la nuit, pendant l'orage |

| Appât | Identifiant | Effet | Prix |
|---|---|---|---|
| Ver | `ver` | aucun | gratuit, à volonté |
| Grillon | `grillon` | poids des rares × 2 | 10 pour 30 × 6^(eaux ouvertes − 1) |
| Crevette lumineuse | `crevette` | poids des légendaires × 3 ; demandée par l'hippocampe d'or | 5 pour 150 × 6^(eaux ouvertes − 1) |

Un appât est consommé à chaque lancer, même si le poisson s'échappe. Plus d'appât choisi : Marlo repasse au ver tout seul.

**La rareté affichée** : « 1 sur X », où X = 1 / (chance de ce poisson avec l'appât et le temps du moment × chance de sa variante), arrondi joliment (1 sur 50, 1 sur 1 200, 1 sur 50 000). Au-delà de 1 sur 1 000, un bandeau annonce la prise.

## Les variantes

Tirées à la prise. Au plus **une couleur** (on garde la meilleure), plus éventuellement **géant** ; les multiplicateurs se multiplient.

| Variante | Identifiant | Prix | Quand |
|---|---|---|---|
| Géant | `geant` | × 3 (taille au-delà du maximum : × 1,5 à × 2) | 5 % toujours |
| Fantôme | `fantome` | × 8 | 4 % la nuit |
| Doré | `dore` | × 20 | 1 % toujours, +0,2 point par niveau de porte-bonheur |
| Arc-en-ciel | `arcEnCiel` | × 50 | 0,2 % toujours, 3 % pendant l'arc-en-ciel |

## L'aquarium (notre angle)

- On commence avec **3 places** (amélioration jusqu'à 20). Une prise s'y met d'un bouton sur sa carte ; si l'aquarium est plein, on choisit le poisson qui sort : il est **vendu à son prix** (on ne perd jamais rien).
- Chaque poisson de l'aquarium rapporte **son prix ÷ 300 pièces par seconde** (il rembourse sa vente en 5 minutes). Même jeu fermé : 2 heures au plus, à moitié (le hors ligne du cœur commun).
- À l'écran, les poissons y nagent, avec leur variante qui brille : c'est la vitrine du joueur, et la capture d'écran qu'il partage.
- Un bouton « Tout encaisser » n'existe pas : les pièces tombent toutes seules dans le compteur (pas de geste à répéter).

## Les améliorations

| Amélioration | Identifiant | Effet | Prix |
|---|---|---|---|
| **Canne** | `canne` | Zone verte +8 % par niveau (au plus 15 niveaux) | 20 × 1,25^niveau |
| **Moulinet** | `moulinet` | Attente −6 % par niveau (au plus 15 niveaux) | 25 × 1,25^niveau |
| **Seau** | `seau` | 10 places, +5 par niveau | 25 × 1,25^niveau |
| **Aquarium** | `aquarium` | 3 places, +1 par niveau (20 au plus) | 150 × 1,5^niveau |
| **Porte-bonheur** | `porteBonheur` | Doré +0,2 point ; poids des rares +5 % par niveau | 150 × 1,35^niveau |

## Le temps : jour, nuit et météo

- **Jour et nuit** : un cycle de 12 minutes réelles (9 minutes de jour, 3 de nuit), calculé sur l'**heure réelle** : la même nuit pour tout le monde au même moment.
- **La météo** : celle de Zou, montée dans le cœur commun par P1 (Zou n'est pas rebranché). Toutes les 4 minutes, un temps de 60 s tiré avec le numéro de la tranche : pluie (50 % ; attente ÷ 1,5), orage (25 %), soleil sans rien (25 %) ; après une pluie, une fois sur trois, 30 s d'arc-en-ciel. Un bandeau annonce le temps 10 s avant, et la nuit 10 s avant.
- **Première partie** : pour que le joueur voie tout en 10 minutes, la 1re météo est une pluie (vers la minute 3, la Koï couronnée devient possible) et la 1re nuit commence vers la minute 6 ; ensuite, l'heure réelle. Le **premier légendaire est garanti** : tant qu'aucun n'est pêché, le premier dont la condition est vraie mord à coup sûr (la Koï sous la première pluie).
- Jeu fermé : ni météo ni variante, seulement l'aquarium.

## Le moment à filmer (15 secondes)

La nuit, l'orage gronde sur les Abysses. Le flotteur plonge, « ! ». Bandeau rouge : **1 sur 100 000**. Quatre touches parfaites, la barre tremble. Le **Serpent des abysses**, géant et doré, jaillit de l'eau dans un éclair : 3 000 000 × 3 × 20 = **180 000 000**. Marlo hésite entre « Vendre » et « Aquarium »… et le pose dans l'aquarium, où il se met à nager en brillant pendant que les pièces tombent toutes seules. Variante plus courte : un poisson rare s'échappe, « Le rattraper » (pub), il revient.

## La miniature

Paysage 16:9 (et une version carrée). Au centre, Marlo sur son ponton, canne pliée en deux, tire de l'eau un énorme poisson doré qui brille ; derrière, un aquarium plein de poissons colorés ; un éclair au loin, des gouttes. En haut à droite, le titre **MARLO'S LUCKY CATCH** (ajouté ensuite). Faite à partir de la planche 9 de `promo/images-chatgpt.md`.

## 10 minutes de jeu (cible du réglage)

| Minute | Ce qui se passe |
|---|---|
| 0 à 1 | Premières prises au ver, premier « 1 sur X », première vente |
| 1 à 3 | Canne et seau ; premier poisson à l'aquarium ; la Rivière (150) s'ouvre |
| 3 à 5 | Première pluie : la Koï couronnée devient possible ; premiers grillons |
| 5 à 8 | Première nuit (variante fantôme, l'Esturgeon d'argent) ; aquarium amélioré |
| 8 à 10 | Le Lac de montagne (2 500) s'ouvre (pub de pause à ce moment calme) |

Ensuite : le Récif (1 000 000) et les Abysses (100 000 000) s'ouvrent après plusieurs jours de jeu, avec 2 parties de 10 minutes par jour (l'aquarium hors ligne et le coffre aident ; avec les anciens prix, 60 000 et 1 000 000, le joueur simulé ouvrait tout le 1er jour, l'aquarium rapportant 6 fois sa valeur). Vérifié par les tests « 10 minutes » et « vie de joueur » (P3, P6, P9) ; le vrai réglage se fait avec les chiffres du portail.

## Revenir le lendemain (repris de Tatou et Zou)

- **L'aquarium travaille la nuit** : 2 heures au plus, à moitié ; une fenêtre de retour dit combien.
- **Le coffre du jour** : 100 pièces × (eaux ouvertes)², +10 % par jour de série, jusqu'à 7 jours.
- **Le poisson du jour** : un poisson se vend 2 fois plus cher toute la journée, le même pour tout le monde.
- **Le carnet** : une page par poisson, en silhouette tant qu'il n'est pas pêché, avec son indice s'il est légendaire ; il garde le **record de taille** et allume une pastille par variante déjà obtenue (géant, fantôme, doré, arc-en-ciel). Chaque pastille : +2 % au prix de ce poisson (8 % au plus). Une eau complète : 50 × (numéro de l'eau)² pièces, une fois.
- **Les 3 défis du jour** (tirés avec le numéro du jour) parmi : pêcher 30 poissons ; pêcher un rare ; obtenir une variante ; vendre pour 30 × (eaux ouvertes)² pièces d'un coup ; battre un record de taille. Chaque défi : 40 × (eaux ouvertes)² pièces ; les trois : le coffre doré, 150 × (eaux ouvertes)².

## Les pubs sur les portails

Par le SDK du portail (`commun/portails/`), jamais ailleurs ; itch.io : aucune pub, aucun bouton de pub. Règles de CrazyGames : une pub récompensée est toujours choisie, son bouton porte une icône vidéo, jamais deux propositions de suite, aucune récompense si la pub échoue (le bouton disparaît, une ligne discrète le dit). Une pub ne s'ouvre jamais pendant l'attente, le ferrage ou le combat.

- **Récompensées** :
  - « Le rattraper » : un poisson **rare ou légendaire** vient de s'échapper ; après la pub, le combat reprend là où il était, avec les ratés remis à zéro. Une fois par poisson. C'est la pub la plus désirée du jeu.
  - « Coup de chance » : 3 minutes de poids des rares et légendaires × 2. Au plus toutes les 5 minutes.
  - « Pluie magique » : la pluie tout de suite pendant 60 s (attente ÷ 1,5, la Koï possible). Au plus toutes les 4 minutes, seulement s'il n'y a pas déjà un temps en cours.
  - « Vente × 2 » : la prochaine vente du seau compte double (au plus toutes les 3 minutes).
  - « Aquarium × 2 » : dans la fenêtre du retour, double le gain hors ligne (une fois par retour, s'il dépasse 50 pièces).
  - « Coffre × 2 » : dans la fenêtre du coffre du jour (une fois par jour).
- **De pause** : quand une eau s'ouvre ; et après une vente, au plus toutes les 5 minutes et jamais dans les 3 premières minutes. Le portail limite de toute façon à une toutes les 3 minutes.

## Sur Roblox : ce qu'on vendrait

Seulement si le jeu passe le test des portails. Achats honnêtes : prix affiché avant, **aucun tirage au hasard payant**, rien qui bloque la progression sans payer, achats donnés une seule fois (`achats.ts` de U3).

| Achat | Type | Prix |
|---|---|---|
| Chance × 2 (rares et légendaires) | Game Pass | 249 R$ |
| Aquarium géant (+10 places) | Game Pass | 199 R$ |
| Canne d'or (zone verte × 1,5) | Game Pass | 149 R$ |
| Ciré doré pour Marlo (cosmétique) | Game Pass | 99 R$ |
| Orage pour tout le serveur (60 s) | Developer Product | 35 R$ |
| 10 crevettes lumineuses | Developer Product | 19 R$ |

Repères : Fish It! vend sa « chance avancée » 545 R$ et des bateaux en Game Pass ([RoWatcher](https://rowatcher.com/news/fish-it-reels-in-270k-players-inside-roblox-s-most-addictive-casual-game-of-2026)). Sur Roblox, l'orage acheté profite à tout le serveur : c'est ce qui rend ces achats populaires sans gêner les autres.

## La note avec la grille

| Critère | Note | Appuyée sur |
|---|---|---|
| Cash (× 2) | 8 | Fish It! : environ 267 000 joueurs en même temps et un pic à 2,7 millions, Game Pass de chance à 545 R$ ; Fisch : plus de 5 milliards de visites (sources plus haut). Un cran sous le jardin (Grow a Garden reste le plus gros pic). |
| Rapidité | 8 | Le commun fait déjà le jour, le coffre, l'album, les défis, le hors ligne et (après P1) la météo ; un seul mini-jeu à 3 touches, sans physique. |
| Viralité | 8 | « 1 sur 100 000 », le légendaire qui jaillit et l'aquarium qui brille se filment en 15 s. |
| Extensibilité | 9 | Une eau, un poisson, un appât ou un temps de plus = quelques lignes de `equilibrage.json` et de textes. |
| Faible risque | 4 | Genre très copié : sur CrazyGames, [Tiny Fishing](https://www.crazygames.com/game/tiny-fishing), [Big Catch](https://www.crazygames.com/game/big-catch), [Fish Catch Idle](https://www.crazygames.com/game/fish-catch-idle) ; d'où l'aquarium, le carnet d'indices et nos noms. Rien de trompeur, rien de violent. |

**Score = (2 × 8 + 8 + 8 + 9 + 4) / 6 = 7,5** (Tatou : 7,3 ; Zou : 7,8). Note web (départage) : 8, la pêche marche très bien sur les portails.

## Ce que le jeu n'a pas (pour rester en quelques sessions)

Pas de bateau à piloter, pas de pêche automatique (l'aquarium fait le hors ligne), pas de cuisine, pas de multijoueur, pas d'échange, pas de chat, pas de compte, pas d'achat avec de l'argent réel sur le web, rien à tirer au hasard contre de l'argent. Toute idée en plus : une IDÉE dans `journal/demandes.md`.

## Style des images

Blocs arrondis, couleurs vives, jouets en plastique, gros contour sombre : le style Roblox de Tatou, choisi pour ce jeu (et qui facilite un passage sur Roblox). Vue **de côté** (l'eau et le ponton), les poissons de profil. Si Jorys préfère le 3D réaliste de Zou, seul le « message 0 » de `promo/images-chatgpt.md` change.

## Sauvegarde (version 1)

Écrite en entier dès P3 (les champs du carnet, des variantes, des défis et des pubs vides) ; P6 les remplit sans changer de version, puisqu'aucune partie n'est publiée entre les deux. Contenu : pièces, seau (poisson, taille, variantes), appâts en poche et appât choisi, niveaux des améliorations, eaux ouvertes et eau regardée, aquarium (poisson, taille, variantes), carnet (prises, record de taille et pastilles par poisson, eaux complètes payées), attentes des pubs, chance en cours, défis du jour, dernier jour du coffre et série, première partie (météo et nuit scriptées), heure de la dernière sauvegarde. Une ligne en cours (attente, combat) n'est **pas** sauvegardée : au retour, Marlo relance.

## Contenu chaque semaine

Semaine 2 : une 6e eau (**Grotte de cristal**, 5 poissons dont un légendaire « avec une crevette lumineuse, la nuit »). Semaine 3 : un nouveau temps (brouillard : variante fantôme 3 fois plus souvent). Semaine 4 : le concours du week-end (battre 3 records de taille : un coffre doré de plus). Chaque ajout : `equilibrage.json` et les deux fichiers de textes.

## Chiffres du portail (rempli par Jorys B, 7 jours après la sortie)

| Portail | Joueurs | Temps moyen | Retour le lendemain | Décision |
|---|---|---|---|---|
| CrazyGames | | | | |
| itch.io | | | | |

## En ligne

(Liens et dates après la mission de sortie.)
