# Audit n°3 : jeux web + Roblox (1er déc. 2026)

> Reprise en Markdown de la page Claude https://claude.ai/artifact/EwN7zdcujFAGR5oTX6CqDj, pour que tout compte puisse la lire. C'est **la référence pour choisir un jeu** : sa partie 2 applique la grille de l'audit Roblox de Paulin ([grille.md](grille.md)), sa partie 7 complète cet audit. Les prompts P0 à P6 de la page ne sont pas repris : ils sont devenus les missions de ce dépôt. Les chiffres sont ceux du 1er décembre 2026 ; « estimation » veut dire hypothèse, pas mesure.

**En bref.** Lancer dans l'ordre un jeu de creusage, un jardin à mutations, un jeu de pêche à collection, un jeu jour/nuit (récolte puis défense) et un jeu d'œufs à créatures. Les cinq partagent la même boucle (collecter, améliorer, débloquer) : un seul cœur TypeScript sert aux cinq, sur le web comme sur Roblox. Chaque jeu sort d'abord sur les portails web (test gratuit) ; seuls ceux qui passent le test sont refaits pour Roblox, avec 15 à 40 € de pub chacun.

**Les chiffres qui changent la donne.** Sur Roblox, il ne faut plus que 100 parties de joueurs très engagés en 60 jours pour s'ouvrir aux moins de 16 ans (500 en juin). La pub Roblox coûte environ 0,7 centime par partie. Poki exige un jeu de moins de 8 Mo.

## 1. Questions d'argent et d'âge (résumé)

- Aucun portail n'écrit d'âge minimum, aucun ne prévoit de parent qui signe : **un adulte titulaire des comptes qui encaissent** reste le plus sûr.
- CrazyGames : part non publiée, paiement dès 100 € vers le 10 du mois suivant (Tipalti), aucune pub pendant le test « Basic ». Exclusivité 2 mois = +50 %.
- Poki : 100 % quand c'est vous qui amenez le joueur, 50 % quand c'est Poki. Exclusivité « web ouvert » 7 ans ; Roblox n'est pas cité (à faire confirmer par écrit).
- Playgama : 70 % puis 80 % puis 90 % sur les sites partenaires, 50 % sur playgama.com.
- Roblox : 100 parties « très engagées » coûtent environ 15 à 40 € de pub (calcul sur un seul cas public). Prévoir 40 € au maximum par jeu.
- Encaisser à trois quand on est mineurs : un parent ouvre les comptes (CrazyGames, Playgama, PayPal, groupe Roblox), déclare les revenus, et un accord écrit d'une page à quatre dit la part de chacun. Le détail : mission R1 (`docs/missions/recherche/R1-mineurs.md`).

## 2. Les 18 idées notées

La référence est l'audit Roblox de Paulin, qui cherche les jeux qui rapportent le plus. Cinq notes sur 10, le cash compte double :

**Score /60 = 2 × Cash + Rapidité + Viralité + Extensibilité + Faible risque.** La note web ne compte pas dans le score : elle départage deux jeux à égalité.

- **Cash** : on peut y vendre des choses honnêtes qui marchent déjà dans les hits de la partie 7.1 (multiplicateurs, auto-collecte, chance, œufs).
- **Rapidité** : faisable en moins d'une semaine à trois avec le cœur partagé.
- **Viralité** : un moment qu'on a envie de filmer (objet rare, mutation, vol, peur).
- **Extensibilité** : on peut ajouter des zones, des events et des saisons sans tout refaire.
- **Faible risque** : peu de concurrents directs, pas de risque de copie d'un jeu connu.
- **Web (départage)** : le genre plaît aussi sur CrazyGames et Poki.

| # | Idée (boucle en une phrase) | Cash | Rapidité | Viral | Ext. | Risque | **Score /60** | Web |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Creuser vers le bas** : creuser des couches, vendre les minerais, améliorer la pioche | 8 | 10 | 6 | 10 | 8 | **50** | 8 |
| 2 | **Jardin à mutations** : planter, attendre, récolter des plantes rares qui mutent | 10 | 8 | 8 | 10 | 4 | **50** | 8 |
| 3 | **Pêche à collection** : lancer, attraper, remplir son aquarium, débloquer des lacs | 10 | 8 | 6 | 10 | 4 | **48** | 8 |
| 4 | **Jour/nuit** : récolter le jour, défendre sa base la nuit (savoir-faire du Royaume) | 8 | 6 | 8 | 10 | 8 | **48** | 8 |
| 5 | **Œufs et créatures** : ouvrir des œufs, faire évoluer, compléter le carnet | 10 | 6 | 8 | 10 | 4 | **48** | 6 |
| 6 | Fuir la vague en ramassant des objets | 8 | 8 | 10 | 8 | 4 | 46 | 6 |
| 7 | Vol de base (on protège la sienne, on pille celle des autres) | 10 | 6 | 10 | 8 | 2 | 46 | 4 |
| 8 | Tower defense en couloir | 8 | 6 | 6 | 10 | 4 | 42 | 8 |
| 9 | Fusion d'objets idle | 6 | 10 | 4 | 8 | 6 | 40 | 10 |
| 10 | Survivant contre des vagues (attaque automatique) | 6 | 8 | 6 | 8 | 6 | 40 | 10 |
| 11 | Horreur courte en coop | 6 | 4 | 10 | 8 | 6 | 40 | 4 |
| 12 | Tycoon d'usine | 8 | 8 | 4 | 8 | 2 | 38 | 8 |
| 13 | Course arcade | 6 | 4 | 6 | 8 | 8 | 38 | 8 |
| 14 | Clicker d'entraînement (force, vitesse) | 8 | 10 | 4 | 6 | 2 | 38 | 6 |
| 15 | Quiz ou dessin à deviner | 4 | 8 | 8 | 6 | 6 | 36 | 6 |
| 16 | Obby court de précision | 4 | 8 | 6 | 8 | 4 | 34 | 6 |
| 17 | Puzzle de tri (couleurs, billes) | 2 | 10 | 4 | 6 | 4 | 28 | 10 |
| 18 | Jeu .io « grandis en mangeant » | 4 | 4 | 6 | 6 | 4 | 28 | 8 |

Avec la grille de Paulin, le top 5 ne change pas. Les deux suivants (fuir la vague, vol de base) sont les plus viraux sur Roblox mais très copiés : on les garde en réserve si un des cinq échoue.

**Ce qui justifie ces notes.**

- Sur CrazyGames (bilan mai 2025 à mai 2026), les jeux « hypercasual » font 78,8 % du temps de jeu et les puzzles 20,6 %. Les sessions durent environ 30 minutes aux États-Unis.
- Sur Roblox, les jeux à collecte calme ont fait les plus gros pics : Grow a Garden (jardin, 22 millions de joueurs simultanés en 2025), Fish It! (pêche, 2,7 millions en déc. 2025), Steal a Brainrot (vol, 25,8 millions en oct. 2025).
- Dans les simulateurs, les deux premiers jeux d'un sous-genre prennent plus de 80 % des revenus. D'où les notes de risque basses pour jardin, pêche et vol : on y va avec un angle à nous, pas en copie.
- Les vidéos qui font monter un jeu montrent un objet rare, une mutation, un vol ou une peur. Un jeu sans « moment à filmer » a une viralité de 2.

## 3. Le top 5, dans l'ordre de sortie

On commence par le creusage : le plus rapide, le moins encombré, et il pose le cœur que les quatre suivants réutilisent.

| Ordre | Jeu | Semaines | Pourquoi à cette place | Ce qu'on vend sur Roblox (Robux, estimations) |
| --- | --- | --- | --- | --- |
| 1 | Creuser vers le bas | 1,5 (on construit le cœur) | Boucle simple, peu de 3D, peu de concurrents directs | Pioche x2 permanente (149), auto-vente (99), potion de chance 15 min (25), zone VIP (199) |
| 2 | Jardin à mutations | 1 | Le genre le plus regardé sur Roblox depuis 2025, réutilise les minuteries du jeu 1 | Graines rares en boutique tournante (5 à 50), arrosage rapide (99), 2e jardin (149) |
| 3 | Pêche à collection | 1 | Réutilise collection et rareté du jeu 2 | Canne x2 (149), appât de chance (15), aquarium agrandi (99) |
| 4 | Jour/nuit | 1,5 | Savoir-faire du Royaume, un moment fort à filmer chaque nuit | Tourelle bonus (99), réparation instantanée (20), skin de base (49) |
| 5 | Œufs et créatures | 1,5 | Le plus rentable, mais il faut afficher les chances et gérer les pays où c'est interdit | Œufs payants avec probabilités affichées (25 à 100), emplacement de plus (99) |

**Ce qu'un jeu peut rapporter sur Roblox (estimations prudentes).** Un petit dev a déclaré environ 17 Robux par jour pour chaque joueur présent en moyenne ; un Robux vaut 0,0038 $ au DevEx.

| Scénario | Joueurs simultanés en moyenne | Robux par mois | Dollars par mois |
| --- | --- | --- | --- |
| Pessimiste (le cas le plus fréquent) | 0 à 5 | 0 à 2 500 | 0 à 10 $ |
| Médian | 20 | environ 10 000 | environ 40 $ |
| Optimiste | 1 500 | environ 750 000 | environ 2 800 $ |

Sur le web, compter 1 à 5 $ pour 1 000 parties une fois en « Full » : 20 000 parties par mois donnent 20 à 100 $. Le premier jeu sert surtout à construire l'outil, pas à gagner.

## 4. Le circuit de production

Un seul dépôt (celui-ci) : le cœur commun en TypeScript pur (règles, économie, sauvegarde en données, temps donné de l'extérieur, testé), la version web (Vite + Phaser, 16:9, au doigt, moins de 8 Mo pour garder Poki possible, SDK du portail, pas d'achat), la version Roblox (roblox-ts + Rojo qui reprend le cœur ; on refait seulement l'affichage 3D, les contrôles, le multijoueur et la boutique). Un nouveau jeu réutilise le cœur et change surtout ses fiches : objets, zones, prix, textes.

## 5. Le planning par sessions Claude

Un jeu web demande environ 7 sessions de 5 heures, réparties sur les comptes (estimation, à corriger avec les vrais jeux). Le rythme : deux jeux avancent en même temps, décalés d'une demi-semaine (Romain fait le web du jeu N pendant que Paulin écrit le cœur du jeu N+1). Si quelqu'un n'a pas le temps (Bac), on passe à un jeu toutes les deux semaines sans sauter de test. **Les jeux à succès passent avant les nouveaux jeux.**

## 6. Quand continuer, quand arrêter

Seuils fixés à l'avance, pour ne pas s'attacher à un jeu qui ne marche pas. Repères Roblox (GameAnalytics, 500 jeux, 2025-2026) : un jeu moyen garde 10,3 % de ses joueurs le lendemain et 1,6 % au bout de 7 jours, et 3,8 % des joueurs paient.

**Sur le web (test CrazyGames, 7 à 21 jours).**

| Résultat du test | Décision |
| --- | --- |
| Moins de 5 min de jeu en moyenne, ou moins de 5 % de retour le lendemain | On arrête, on passe au jeu suivant |
| 5 à 10 min, ou 5 à 10 % de retour | Une seule mise à jour, puis on arrête si ça ne passe pas |
| Passage en « Full » | On le met aussi sur Playgama, et il devient candidat Roblox |

**Sur Roblox, après le portage.**

| Moment | Abandonner si | Améliorer si | Miser plus si |
| --- | --- | --- | --- |
| J3 (environ 1 000 visites payées) | Retour J1 sous 5 %, ou sessions sous 4 min | Retour J1 entre 5 et 10 % | Retour J1 au-dessus de 12 % et sessions de plus de 10 min |
| J7 | Retour J7 sous 1 % | Retour J7 entre 1 et 2 % | Retour J7 au-dessus de 3 % et plus de 2 % de payeurs |
| J14 | Moins de 100 parties engagées atteintes avec 40 € de pub | Seuil atteint mais moins de 5 joueurs en moyenne | Plus de 20 joueurs en moyenne et 80 % de likes ou plus |

« Miser plus » : une mise à jour par semaine (zone, event, code), 20 € de pub de plus, et le jeu suivant attend. Budget de pub : 40 € au maximum par jeu Roblox, seulement après le test web (décision à trois).

## 7. Audit Roblox : les compléments demandés par Paulin

Gagner de l'argent sur Roblox est possible mais rare : le créateur médian qui encaisse touche environ 1 500 $ par an, et les 1 000 premiers se partagent l'essentiel.

### 7.1 Les jeux en chiffres (22 relevés sur 60 demandés)

| Jeu | Genre | Joueurs simultanés (date) | Visites | Ce qui l'a fait monter |
| --- | --- | --- | --- | --- |
| Steal a Brainrot | Vol et collection | 25,8 M au pic (oct. 2025), 276 k (sept. 2026) | 68,7 Md | Mèmes « brainrot », voler les autres |
| Grow a Garden | Jardin idle | 22,3 M au pic (août 2025), 35 k (sept. 2026) | 35 Md | Sessions de 5 min, retour chaque jour, fait par un ado en quelques jours |
| Fish It! | Pêche | 2,7 M au pic (déc. 2025), 250 à 350 k (mars 2026) | 4,2 Md | Mécanique simple |
| Steal An Egg | Vol d'œufs | 1,8 M (sept. 2026) | ? | Le gros succès de l'été 2026 |
| 99 Nights in the Forest | Survie et peur | 442 k au pic | 26,7 Md | Coop, tension qui monte |
| Escape Tsunami For Brainrots | Fuir et collecter | 350 k (mars 2026) | 5 Md | Mème + survie |
| Pet Simulator 99 | Simulateur de pets | 250 k (2026) | ? | Échanges entre joueurs |
| Bee Swarm Simulator | Simulateur | 78 k (2026) | ? | Quêtes, actif depuis 2018 |
| Hooked! | Pêche | ? (+9 019 % en mars 2026) | ? | A suivi la vague de Fish It! |

Les autres relevés (Brookhaven, Murder Mystery 2, Blox Fruits, Adopt Me!, Tower of Hell…) sont des genres hors de notre portée (social, anime, obby). Taux d'échec des copies : aucun chiffre public ; environ 80 % du top 50 de 2024 est sorti du top 200 début 2026 (source faible).

### 7.2 Comment un jeu est découvert

- Signaux officiels de Roblox (oct. 2025) : part de visiteurs qui jouent vraiment, temps de jeu sur 7 jours, jours joués, Robux dépensés, et jours où l'on joue **avec des amis**. La pub ne nuit pas à la visibilité gratuite.
- En août 2026, 33 % des 1 000 jeux les plus joués avaient moins de 90 jours : les nouveaux ont leur chance.
- Vidéos qui marchent : mèmes, vols, révélation d'un objet rare, codes, défis de 24 h, horreur en épisodes.
- Plaintes des joueurs : jeux payés pour gagner, achats trop insistants. L'ouverture : un jeu généreux sans payer, qui vend du confort et du temps.
- Pour nos jeux : bonus quand on joue entre amis dès la première minute, une miniature avec un objet rare, un moment à filmer.

### 7.3 Ce que Roblox permet de vendre

On garde **70 %** de ce qui se vend en Robux dans le jeu. Le DevEx convertit 30 000 Robux minimum en 114 $ (0,0038 $ par Robux), dès 13 ans.

| Mécanique | Genres | Effet revenu | Règle Roblox | Risque |
| --- | --- | --- | --- | --- |
| Pass permanent (x2 gains, auto-vente, VIP) | Tous les idle | Fort, achat unique | 70 % pour nous | Faible |
| Produit consommable (potion de chance, boost 15 min) | Collecte, pêche, jardin | Fort et répété | 70 %, la chance expliquée en chiffres | Faible |
| Objets aléatoires payants (œufs, roues) | Œufs, pets | Le plus fort | Chances affichées en %, total 100 %, avant l'achat ; vérifier par joueur si c'est interdit (pays, âge) et proposer une autre voie | Moyen : un oubli = sanction |
| Abonnement mensuel | Jeux qui durent | Moyen, régulier | 70 %, 49 Robux minimum, pas de faux avantages | Faible |
| Serveur privé payant | Social, coop | Faible à moyen | 70 % | Faible |
| Pub vidéo récompensée | Tous | Faible | 2 000 visiteurs par mois minimum, créateur de 13 ans ou plus vérifié, récompense non aléatoire, jamais de Robux | Faible |

**Interdit** : tromper ou presser l'acheteur, faux stock limité, faux compte à rebours, renvoyer vers un achat hors Roblox, promettre des Robux gratuits. **Chiffres réels à attendre** : 3,8 % de payeurs, un payeur médian dépense 0,70 à 0,81 $ par an dans un jeu ; beaucoup de petits achats à 25 à 149 Robux, pas des « baleines ».

### 7.4 Un seul compte qui encaisse

Recommandation : **un groupe Roblox possédé par le compte du parent majeur**. Les jeux sont publiés au nom du groupe (ils restent si un compte est banni) ; Jorys, Romain et Paulin en sont membres avec le droit de modifier les jeux ; les Robux arrivent dans les fonds du groupe, le propriétaire fait le DevEx à son nom (formulaire W-8BEN), déclare en France et reverse les parts selon l'accord écrit. Risque principal : le vol ou le bannissement du compte propriétaire (e-mail dédié, double authentification, aucun outil de triche, personne d'autre ne s'y connecte).

### 7.6 Décisions recommandées (à valider à trois)

| Décision | Recommandation |
| --- | --- |
| Web d'abord, ou Roblox directement ? | Web d'abord : test gratuit, et seuls les gagnants coûtent de la pub Roblox |
| Budget de pub Roblox | 40 € maximum par jeu, seulement après le test web |
| Qui possède le groupe Roblox et les comptes qui encaissent | Un parent majeur |
| Objets aléatoires payants (œufs) | Oui au jeu 5 seulement, une fois les règles maîtrisées |

### 7.7 Incertitudes

Part exacte de CrazyGames, âge minimum pour être payé sur les portails, Roblox dans l'exclusivité Poki, coût réel de 100 parties engagées (un seul cas public), part des jeux qui sortent de la phase 16+, taux d'échec des copies, 38 des 60 jeux demandés non relevés, revenu par joueur simultané (un seul témoignage), fiscalité française à valider avec impots.gouv.fr ou un comptable.

## Sources principales

Roblox : [publication Kids et Select](https://create.roblox.com/docs/production/publishing/kids-and-select), [monétisation](https://create.roblox.com/docs/production/monetization), [DevEx](https://create.roblox.com/docs/production/monetization/developer-exchange), [objets aléatoires payants](https://create.roblox.com/docs/production/monetization/paid-random-items), [pubs vidéo récompensées](https://create.roblox.com/docs/production/promotion/rewarded-video-ads). Portails : [CrazyGames, paiements](https://docs.crazygames.com/payouts/), [Poki, contrats](https://sdk.poki.com/deals.html), [Playgama, conditions](https://playgama.com/termsofuse). Données : [GameAnalytics, rapport Roblox](https://www.gameanalytics.com/cn/reports/2025-roblox-report), [bilan CrazyGames (Outlook Respawn)](https://respawn.outlookindia.com/gaming/gaming-news/hypercasual-and-puzzle-titles-dominate-99-of-web-browser-gaming). La liste complète est sur la page d'origine.
