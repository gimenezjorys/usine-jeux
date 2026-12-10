# Tatou creuse (Tatou Digs Deep) : la fiche du jeu n°1

**Statut : validée par Jorys le 1er décembre 2026.** Premier jeu du top 5 (« Creuser vers le bas », `docs/idees/grille.md`). Chiffres : `equilibrage.json`. Textes : `textes.fr.json`, `textes.en.json`.

## En une phrase

Tatou, un petit tatou mineur, creuse un puits de plus en plus profond, remonte vendre ses pierres, améliore ses griffes et brise la dalle qui ouvre la couche suivante.

## Le personnage

**Tatou** : un tatou orange et rond, carapace à bandes, casque jaune avec une lampe, de grandes griffes. Il se roule en boule quand il saute dans le puits. Personnage, nom et monde originaux. Dessiné en formes simples ou en SVG dans le code.

## La boucle en 3 lignes

1. **Creuser** : on tient une direction ; Tatou avance, et devant une case pleine il la creuse coup après coup puis y entre (un trou sous lui, et il tombe jusqu'en bas en accélérant ; vers le haut, il creuse le bloc du dessus, ou s'il n'y en a pas, monte à la corde jusqu'au prochain bloc ou jusqu'en haut ; en haut, il marche librement) ; chaque coup retire autant de solidité que la force des griffes ; une case cassée lâche parfois un minerai, qui va dans le sac.
2. **Vendre** : sac plein (ou bouton « Remonter »), Tatou remonte en rappel en 2 secondes, vend tout au marchand, puis redescend d'un toucher à sa profondeur.
3. **Améliorer et débloquer** : les pièces achètent les améliorations ; au fond de chaque couche, une dalle impossible à creuser se brise en payant : la couche suivante est plus dure et plus riche.

## Commandes

Joystick sous le pouce gauche (ou flèches, ZQSD, WASD, manette), tenu : Tatou avance et creuse en continu ; vers le haut il creuse, ou monte à la corde s'il n'y a pas de bloc ; le bouton « Remonter » le ramène au marchand d'où qu'il soit ; devant le marchand, pousser à gauche, à droite ou en bas le fait repartir à pied (« Redescendre » le renvoie à sa profondeur). Doigt ou souris tenus sur le monde : Tatou va et creuse vers eux. Espace : dynamite. Boutons d'action en bas à droite, compteurs dans une barre en haut. Paysage, jouable dès 844 x 390.

## Les 10 objets et zones

| # | Nom | Ce qu'il fait | Prix |
|---|---|---|---|
| 1 | Couche **Prairie** | Terre tendre (solidité 2), galets et cuivre | ouverte |
| 2 | Couche **Argile** | 55 rangées, solidité 6, cuivre, ambre, fossiles | 50 pièces |
| 3 | Couche **Roche** | Solidité 12, quartz, argent, fossiles | 1 500 |
| 4 | Couche **Cristal** | Solidité 30, améthyste, jade, géodes | 5 500 |
| 5 | Couche **Magma** | Solidité 70, obsidienne, rubis, géodes | 42 000 |
| 6 | **Griffes** | Force : +1 par niveau | 15 × 1,18^niveau |
| 7 | **Sac** | 8 places, +4 par niveau | 20 × 1,25^niveau |
| 8 | **Lampe frontale** | Chance de pépite géante : +0,2 point par niveau (1 % au départ) | 150 × 1,35^niveau |
| 9 | **Dynamite** | Une charge par niveau ; casse un carré de 3 x 3 ; une charge revient toutes les 45 s | 200 × 1,5^niveau |
| 10 | **Robot fouisseur** | 0,5 pièce par seconde et par niveau, même hors ligne (1 h au plus, à moitié) | 120 × 1,30^niveau |

**Les minerais** (prix de vente en pièces) : galet 2, cuivre 3, ambre 8, quartz 15, argent 25, fossile 40, améthyste 45, jade 70, obsidienne 120, rubis 180, géode 200, et la **pépite géante** 300 (un minerai sur cent environ, dans toutes les couches).

Une case trop dure (plus de 20 touchers) affiche « Trop dur ! Améliore tes griffes ». La dynamite casse les cases jusqu'à 10 fois la force des griffes, et triple la chance de pépite.

## Le moment à filmer (15 secondes)

Tatou, au fond de la Roche, lance une dynamite sur une veine qui brille. Boum, l'écran tremble, un carré de 3 x 3 vole en éclats, et une **pépite géante** plus grosse que lui jaillit en tournant. Il remonte en rappel, la pose sur le comptoir : « +300 » en grosses lettres dorées. Il paie la dalle : elle se fend, une lumière violette monte de la couche Cristal.

## La miniature

Paysage 16:9 (et une version carrée recadrée). Une coupe du sol en cinq bandes nettes : vert, ocre, gris, violet, rouge lave. Au milieu, Tatou, casque jaune et lampe allumée, griffes levées, serre une pépite dorée énorme qui brille (éclats autour). En haut à droite, le titre **TATOU DIGS DEEP** en grosses lettres blanches bordées de noir. Rien d'autre d'écrit. Faite à partir d'une vraie capture, retouchée en SVG.

## 10 minutes de jeu en moyenne

Simulation faite avec les chiffres de `equilibrage.json` (3 touchers par seconde, un joueur qui économise pour la couche suivante) :

| Minute | Ce qui se passe |
|---|---|
| 0 à 1 | Premières cases, premiers galets, première vente, première amélioration vers 30 s |
| 1 à 2 | Couche Argile ouverte (vers 1 min 30) ; premier fossile |
| 2 à 5 | L'Argile, plus longue et plus dure : sac et griffes améliorés, premier robot, souvent la première pépite géante |
| 5 à 7 | Couche Roche ouverte (1 500, vers 5 min en médiane quel que soit le jour ; pub de pause à ce moment calme) |
| 7 à 10 | Première dynamite améliorée ; le Cristal (5 500) est en vue mais pas encore payé |

Après : Cristal vers 30 minutes de jeu d'affilée, le Magma pas en 90 minutes (joueur simulé du cœur, `jouer()` dans `coeur/tests/dix-minutes.test.ts`, 6 parties, sans le robot hors ligne ni le coffre). Il faut donc revenir : avec 2 parties de 10 minutes par jour, le robot hors ligne et le coffre (`vieDeJoueur()` dans le même test), le Cristal s'ouvre à la 2e partie (1er jour), le Magma à la 7e ou 8e (4e jour, une partie plus tôt avec la pub « Vente × 2 »), le fond du monde à la 10e (5e jour) : le contenu tient les 7 jours du test des portails, jusqu'à la couche de la semaine 2. Réglage final du 4 décembre (T5, sans test à trois) : Argile de 55 rangées en solidité 6, Roche 1 800 (1 500 depuis le 10 déc. : à 1 800, les jours où le filon n'était pas un minerai de l'Argile, le joueur simulé attendait plus de 15 min devant la dalle), Cristal 5 500, Magma 42 000, robot × 1,30 par niveau, hors ligne 1 heure.

## Revenir le lendemain

- **Le robot travaille la nuit** : il rapporte hors ligne pendant 1 heure au plus, à moitié prix. Au retour : « Pendant ton absence, le robot a gagné … pièces ».
- **Le coffre du jour** : 100 pièces × (numéro de la couche la plus profonde ouverte)², +10 % par jour de série, jusqu'à 7 jours.
- **Le filon du jour** : chaque jour, un minerai du jeu se vend 2 fois plus cher (tiré au hasard avec le numéro du jour comme graine : le même toute la journée et pour tout le monde). Si sa couche est encore fermée, il dit au joueur quoi viser en l'ouvrant. Pour un débutant (Prairie seule ouverte), il est tiré parmi les minerais de la Prairie : il le trouve tout de suite.
- Les couches sont faites pour plusieurs jours : le Cristal dès le 1er jour, le Magma vers le 4e, le fond du monde vers le 5e.

## Collection, défis, coffres et record (validés le 3 décembre)

Chiffres de départ dans `equilibrage.json` (section `revenir`) ; le réglage fin se fait à T5 et avec les chiffres du portail.
- **L'album des minerais** : chaque minerai est une carte, en silhouette tant qu'il n'a jamais été trouvé. Trouvé 10, 50 puis 200 fois : 1, 2 puis 3 étoiles, et chaque étoile ajoute 5 % à son prix de vente (15 % au plus). Tous les minerais d'une couche trouvés : une récompense de 50 × (numéro de la couche)² pièces, une seule fois. La pépite géante a sa carte dorée.
- **Les 3 défis du jour** : tirés chaque jour avec le numéro du jour comme graine (les mêmes pour tout le monde, comme le filon), parmi : casser 60 cases ; trouver 5 fois le minerai le plus rare de la couche la plus profonde ouverte ; descendre 10 mètres plus bas que son record (seulement s'il reste une couche ouverte où le faire) ; vendre pour 30 × (couches ouvertes)² pièces en une fois ; lancer 3 dynamites (seulement si la dynamite est achetée). Chaque défi rempli : 40 × (couches ouvertes)² pièces ; les trois : le **coffre doré**, 150 × (couches ouvertes)² pièces. Le compte repart à zéro chaque jour.
- **Les coffres enterrés** : une case sur 170 environ, à partir de la 8e rangée et jamais sur une dalle, cache un coffre (placé avec la graine du monde, comme les minerais : il est au même endroit si on recharge). On le voit briller un peu dans la terre. Cassé : 60 % des pièces (25 × couche² × 1 à 3), 25 % la dynamite rechargée à fond, 15 % la prochaine vente × 2 (sans pub).
- **Le record** : la profondeur record se voit dans le puits (une ligne et « Record : 142 m »). Le battre affiche « Nouveau record ! » ; chaque nouveau palier de 25 mètres donne 10 × (couches ouvertes)² pièces.

## Les pubs sur les portails

Par le SDK du portail (`commun/portails/`), jamais ailleurs. itch.io : aucune pub, et aucun bouton de pub. Règles de CrazyGames (Full launch) respectées : une pub récompensée est toujours choisie, son bouton porte une icône vidéo, il n'apparaît **jamais pendant que Tatou creuse** (seulement à la surface, dans une fenêtre ou chez le marchand), jamais deux propositions de suite, aucune récompense si la pub échoue ou est bloquée (le bouton disparaît, une ligne discrète le dit).
- **Récompensées** (validées le 3 décembre) :
  - « Vente × 2 » : la prochaine vente compte double (au plus toutes les 3 minutes).
  - « +3 dynamites » : quand il n'en reste plus et que Tatou est à la surface. Sans pub : une charge s'achète aussi en pièces chez le marchand (50 × numéro de la couche la plus profonde ouverte).
  - « Robot × 2 » : dans la fenêtre du retour, double ce que le robot a gagné hors ligne (une fois par retour, seulement si le gain dépasse 50 pièces).
  - « Coffre × 2 » : dans la fenêtre du coffre du jour, double son contenu (une fois par jour).
- **De pause** : quand une couche s'ouvre (le joueur regarde la dalle se briser) ; et à l'arrivée à la surface, au plus toutes les 5 minutes et jamais dans les 3 premières minutes de la partie. Jamais pendant qu'il creuse, jamais sur un bouton (boutique, réglages). Le portail limite de toute façon à une toutes les 3 minutes.

## Sur Roblox : ce qu'on vendrait

Seulement si le jeu passe le test des portails. Achats honnêtes : prix affiché avant l'achat, **aucun tirage au hasard payant**, rien qui bloque la progression sans payer, achats donnés une seule fois (module `achats.ts` de U3). Le classement (profondeur record) reste gagnable sans rien payer.

| Achat | Type | Prix | Comparaison réelle |
|---|---|---|---|
| Sac géant (capacité × 2) | Game Pass | 199 R$ | Sac infini de Mining Simulator 2 : 799 R$ ([earnaldo](https://earnaldo.com/blog/pickaxe-tycoon-vs-mining-simulator-2)) |
| Vente à distance (vendre sans remonter) | Game Pass | 149 R$ | « Sell Anywhere » de Dig : 249 R$ ([beebom](https://beebom.com/dig-gamepasses)) |
| Pièces × 2 | Game Pass | 249 R$ | « Double XP » de Dig : 249 R$ ; « 2x All Money » de Pickaxe Tycoon : 12 R$ |
| Casque doré (cosmétique) | Game Pass | 99 R$ | Passes de Dig : de 99 à 499 R$ |
| Caisse de 5 dynamites | Developer Product | 25 R$ | « Auto Loot » de Pickaxe Tycoon : 79 R$ |
| Coffre du robot (2 heures de robot d'un coup) | Developer Product | 49 R$ | idem |

## La note avec la grille

| Critère | Note | Appuyée sur |
|---|---|---|
| Cash (× 2) | 7 | DIG : 56,5 millions de visites, record de 119 871 joueurs en même temps le 5 juillet 2025 ([Rolimons](https://www.rolimons.com/game/126244816328678)) ; passes de 99 à 499 R$ ([beebom](https://beebom.com/dig-gamepasses)). Mais Drill Digging Simulator, 121 millions de visites ([Rolimons](https://www.rolimons.com/game/125723653259639)), est retombé à 457 joueurs au plus en août 2026, gains estimés entre 9 et 84 dollars par jour ([RoVitals](https://rovitals.com/game/125723653259639)) : le genre rapporte, mais pas au niveau de Grow a Garden (22,3 millions de joueurs en même temps, [Wikipédia](https://en.wikipedia.org/wiki/Grow_a_Garden)). |
| Rapidité | 8 | La boucle est celle du cœur commun (U1) ; en plus, une grille 2D, un tirage de butin et 4 améliorations. Jouable en 5 à 7 jours à deux. |
| Viralité | 6 | La dynamite et la pépite géante se filment en 15 s ; mais un jeu de creusage se partage moins qu'un jeu de vol ou de mutation (Steal a Brainrot, Grow a Garden). |
| Extensibilité | 9 | Une couche et deux minerais de plus par semaine = quelques lignes de `equilibrage.json` et de textes, sans toucher au code. |
| Faible risque | 7 | Genre ancien et très présent (Motherload en 2004, Mr. Mine, Galactic Drill sur [CrazyGames](https://www.crazygames.com/game/galactic-drill), Obby: Dig Down en juillet 2026) : la mécanique est libre, nos noms et notre personnage sont à nous ; rien de trompeur, rien de violent. Risque : un marché encombré. |

**Score = (2 × 7 + 8 + 6 + 9 + 7) / 6 = 7,3.** Note web (départage) : 7, la catégorie « Mining » de CrazyGames a ses succès (Mr. Mine, Galactic Drill).

## Ce que le jeu n'a pas (pour rester en 5 à 7 jours)

Pas de multijoueur, pas de chat, pas de compte, pas de carburant ni de vie, pas d'achat avec de l'argent réel sur le web. Toute idée en plus : une IDÉE dans `journal/demandes.md`.

## Sauvegarde (version 2)

Version 3 (mission B2) : en plus, l'album (nombre trouvé de chaque minerai, couches complètes déjà payées), les défis du jour (jour, compteurs, défis payés, coffre doré payé), le dernier palier de record payé. Version 4 (mission B4) : les attentes et les « déjà vu » des nouvelles pubs. Les coffres enterrés déjà ouverts sont des cases vides : rien à ajouter.


Pièces, contenu du sac, niveaux des améliorations et du robot, couches ouvertes, profondeur actuelle et record, charges de dynamite et temps avant la prochaine, vente doublée en attente et attente avant la pub « Vente × 2 » (ajoutés en version 2 : une sauvegarde de version 1 s'ouvre sans eux), état des 15 rangées autour de Tatou (au-dessus, le puits est vidé), graine du monde, dernier jour du coffre et série, heure de la dernière sauvegarde (pour le robot hors ligne).

## Contenu chaque semaine

Semaine 2 : sous le Magma, la couche **Cœur de la Terre**, avec deux minerais. Semaine 3 : une nouvelle amélioration (pelle à vapeur). Semaine 4 : un événement du week-end (filon double). Chaque ajout : `equilibrage.json` et les deux fichiers de textes.

## Chiffres du portail (rempli par Jorys B, 7 jours après la sortie)

| Portail | Joueurs | Temps moyen | Retour le lendemain | Décision |
|---|---|---|---|---|
| CrazyGames | | | | |
| itch.io | | | | |

## En ligne

| Portail | Lien | Mis en ligne le | Statut |
|---|---|---|---|
| itch.io | https://paulinmtan.itch.io/tatou-digs-deep | 8 déc. 2026 | Public |
| CrazyGames | | | |
| Playgama | | | |
