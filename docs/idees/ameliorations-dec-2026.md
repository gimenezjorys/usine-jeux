# Améliorations proposées pour Tatou, Zou et Marlo (10 déc. 2026)

**Rien n'est appliqué.** Ce sont des propositions : Jorys choisit, puis chaque idée retenue devient une mission. Brosso n'est pas concerné (en pause).

Le but : **plus de joueurs qui restent, plus longtemps, et qui reviennent**, donc plus de pubs vues sur Playgama et CrazyGames, et un jeu qui passe la deuxième fois chez CrazyGames (refusé une fois : allure de prototype, pas assez original). Jorys veut des jeux « addictifs », avec **une récompense chaque minute**.

## D'où viennent ces idées

1. **Les trois jeux joués pour de vrai le 10 déc.** depuis main (après les PR #157, #167, #170, #171), avec les joueurs automatiques de [docs/tests/portails-2026-12/joueurs/](../tests/portails-2026-12/joueurs/), au doigt, en 844 x 390, faux SDK de pub compris : Tatou 9 cycles (≈ 9 min), Zou 9 cycles (≈ 9 min), Marlo 8 min. Aucune erreur dans la console.
2. **Ce que CrazyGames mesure pour décider** (pages officielles, lues le 10 déc.) :
   - Pendant le « Basic Launch », **les pubs sont coupées et rien n'est payé**. Le jeu passe au « Full Launch » (celui qui rapporte) seulement si ses chiffres sont bons après 7 jours et 500 parties : **temps de jeu moyen 10 min et plus**, **retour le lendemain 10 à 15 %**, 80 % des visiteurs qui jouent au moins 1 minute, et la miniature cliquée ([Basic Launch metrics](https://docs.crazygames.com/resources/basic-launch-metrics/)).
   - Donc **pour CrazyGames, la durée de jeu et le retour comptent plus que le nombre de pubs** : un jeu qui garde ses joueurs gagne, un jeu qui en met plein les yeux en pubs reste en Basic Launch.
   - Qualité attendue : « des buts clairs que le joueur peut atteindre », « le jeu répond vite », « pas de tâches répétitives ou ennuyeuses », des graphismes sans défaut, un nom et une image originaux ([qualité](https://docs.crazygames.com/requirements/quality/), [jeu](https://docs.crazygames.com/requirements/gameplay/)).
   - Pubs : une pub de pause toutes les **3 min au plus** (CrazyGames la refuse d'elle-même si c'est trop tôt) ; une pub récompensée est **une occasion rare, jamais obligatoire, jamais proposée pendant le jeu actif** ([pubs](https://docs.crazygames.com/requirements/ads/)).
3. **Les succès du même genre** : Grow a Garden (jardin à mutations, météo qui fait muter, boutique qui se réassortit à heure fixe, familiers), Fish It! et Fisch (pêche : rareté « 1 sur X », poissons à variantes brillantes, événements à heure fixe), et les jeux de mine idle des portails (Mine Idle Clicker, Pickaxe Crusher Idle sur CrazyGames, Mr. Mine) : **un objectif toujours affiché**, des coffres et blocs spéciaux à chaque minute, des boosts « × 2 pendant 5 min » contre une pub, et des gains hors ligne qui font revenir.

## Ce que les parties ont montré

| Jeu | Ce qui marche | Ce qui fait partir un joueur |
|---|---|---|
| **Tatou** | Un achat à chaque remontée les 3 premières minutes ; joli, clair ; les dalles et les couches donnent un but. | **Le mur de la Roche** : à 6 min, Tatou bute sur la dalle (84 m) avec **43 pièces pour 1 500 demandées**. De 6 à 9 min, les pièces passent de 35 à 43 : **3 minutes sans aucune récompense**. Rien n'affiche combien il manque, ni quoi faire en attendant. Le coffre enterré rapporte 5 à 15 pièces (presque rien) et arrive rarement (0,6 % des cases). |
| **Zou** | Les premiers achats vite ; la pluie et l'orage donnent des moments forts ; le croisement est une vraie idée à nous. | **On attend** : « Pas encore mûre : 51 s », sans rien à faire entre deux récoltes. Le Verger s'ouvre vers 8 min 30 et **arrive vide** (on n'a que des carottes en poche : le nouveau jardin ne rapporte rien tout de suite). |
| **Marlo** | Compris en 10 s ; le combat est court et bon ; la carte « 1 sur 4 » donne envie ; un achat à chaque vente. | Les gains sont plats (3 à 18 pièces par poisson) **puis une koï légendaire fait passer de 54 à 704 pièces d'un coup** (5 min 41) : avant elle, peu d'émotion ; après, tout est acheté d'un coup et le rythme retombe. 3 poissons échappés sur 19 en 8 min. L'aquarium rapporte encore en silence. |

Commun aux trois : les **gains hors ligne s'arrêtent à 1 h** (Tatou, Zou ; 2 h pour Marlo) alors qu'un joueur revient le lendemain : son « Bon retour ! » est petit, alors que c'est le moment qui fait revenir.

## Les idées, de la plus rentable à la moins rentable

Effort compté en **sessions Claude** : **S** = moins d'une session, **M** = une session, **L** = deux ou trois. « Rentable » = ce que l'idée devrait rapporter en temps de jeu, en retours et en pubs vues, pour l'effort.

### A. Pour les trois jeux d'un coup (à faire en premier : écrit une fois dans `commun/`, branché trois fois)

| # | Idée | Ce que le joueur voit | Pourquoi ça rapporte | Effort |
|---|---|---|---|---|
| **A1** | **Le cadeau qui se remplit** | Une petite boîte en haut, qui se remplit en 2 minutes de jeu ; pleine, elle saute : un toucher l'ouvre (pièces, dynamite, graines, appât, ou un boost de 1 min). Bouton à côté : « × 3 avec une vidéo ». | C'est **la récompense de chaque minute** que Jorys demande, sans toucher à l'équilibre du jeu. Les portails idle qui marchent l'ont presque tous. Le « × 3 » est une pub choisie au calme, permise partout. | **M** |
| **A2** | **Le prochain objectif toujours affiché**, avec une chaîne de petites quêtes | Une barre sous les compteurs : « Roche : 43 / 1 500 », « Verger : 160 / 300 », « Rivière : 29 / 150 ». Une fois atteint, la suivante : « Achète la Lampe », « Fais 3 croisements », « Pêche un poisson rare »… chacune avec sa petite récompense. | Répond au premier critère de CrazyGames (« des buts clairs »), règle le mur de la Roche et la Rivière invisible, et donne un but à chaque minute. Les défis du jour (3 par jour) ne suffisent pas pour la première partie. | **M** |
| **A3** | **Boost « × 2 pendant 5 min » contre une pub** | Un bouton à l'écran calme (surface, étal, ponton) : « Gains × 2 pendant 5 min ▶ », puis un compte à rebours visible. Une fois toutes les 10 min au plus. | Dans les jeux idle des portails, c'est la pub récompensée **la plus regardée** : elle dure, le joueur reste pour en profiter. La mécanique existe déjà (la riposte du classement compte double). | **S** |
| **A4** | **Gains hors ligne jusqu'à 8 h, et « × 3 avec une vidéo » au retour** | « Bon retour ! Ton robot a gagné 2 400 pièces » au lieu de 300. | C'est ce qui fait revenir le lendemain (critère CrazyGames : 10 à 15 %). Le retour ×2 par pub existe déjà ; il gagne de la valeur si le montant est gros. Réglage dans `equilibrage.json` (`horsLigne.dureeMaxSecondes`) + un multiplicateur. | **S** |
| **A5** | **Plus de « jus »** à chaque gain | Les pièces volent jusqu'au compteur, le compteur rebondit, les gros gains s'écrivent en grand doré avec un petit tremblement et un son, une fanfare à chaque achat. | « Le jeu répond vite » et « allure de prototype » : c'est ce qui fait la différence entre un prototype et un jeu fini aux yeux d'un testeur CrazyGames. Ne change aucun chiffre. | **M** |
| **A6** | **Mettre les jeux en règle avec CrazyGames avant le renvoi** | La « Riposte × 2 » (pub) du classement n'apparaît plus en plein jeu (vue pendant que Tatou creusait à 48 m) : seulement au calme (surface, étal, après une vente), dans les trois jeux. Vérifier que « Le rattraper » de Marlo reste rare (une fois par poisson rare : déjà le cas). | CrazyGames interdit le bouton de pub pendant le jeu actif ; un deuxième refus peut limiter le compte. Obligatoire, pas cher. | **S** |
| **A7** | **Événement de 1 min toutes les 8 à 10 min** | Tatou : « Ruée vers l'or ! » (les minerais valent double, des pépites partout) ; Zou : « Lune de miel » (les croisements réussissent à coup sûr) ; Marlo : « Banc de poissons ! » (ça mord tout de suite, plus de rares). Annoncé 30 s avant. | Un moment fort régulier qu'on attend : c'est la météo de Zou et de Marlo, généralisée. Le joueur reste « encore 2 minutes ». | **M** (les trois) |
| **A8** | Pub de pause toutes les 4 min au lieu de 5, **seulement après 10 min de jeu** | Rien de neuf : la pub reste au même moment calme. | +25 % de pubs de pause pour les joueurs qui restent, sans gêner le début. À essayer seulement **après** A1-A2 et en regardant la durée de jeu : si elle baisse, revenir à 5 min. | **S** |

### B. Tatou (sans toucher aux déplacements)

| # | Idée | Ce que le joueur voit | Pourquoi ça rapporte | Effort |
|---|---|---|---|---|
| **B1** | **Casser le mur de la Roche** | La dalle se paie **en plusieurs fois** : chaque vente en fait sauter un morceau (« Dalle : 40 % »), avec une fissure qui grandit. Ou la Roche à 800 au lieu de 1 500. | C'est le trou de 3 min sans récompense vu en jouant. Payer en plusieurs fois garde le prix mais rend chaque vente utile. | **S** à **M** |
| **B2** | **Blocs spéciaux qui brillent** | Dans chaque couche, des cases dorées, des coffres visibles derrière la terre, une « veine » qui scintille : on les voit et on va les chercher. Le coffre enterré rapporte vraiment (une vente entière, une dynamite, un boost de 1 min) au lieu de 5 à 15 pièces. | Une récompense par minute **en creusant**, comme les mines idle et Mr. Mine. Donne une direction au joueur sans toucher aux commandes. | **M** |
| **B3** | **Minerais « brillants »** | Parfois un minerai sort brillant (× 5) ou géant (× 3), avec un éclat et sa carte dans l'album. | Le ressort qui fait le succès de Grow a Garden et Fish It! (la variante rare) ; l'album gagne des cases à remplir. Le code des mutations de Zou sert de modèle. | **M** |
| **B4** | **Compagnon de fouille** | Une taupe ou un ver qu'on achète, qui creuse à côté et ramène des minerais ; plusieurs à collectionner et à faire grandir. | Les familiers sont le moteur des gros jeux Roblox du genre, et ils préparent le portage. Gros travail : à garder pour après les autres. | **L** |

### C. Zou

| # | Idée | Ce que le joueur voit | Pourquoi ça rapporte | Effort |
|---|---|---|---|---|
| **C1** | **Toucher une pousse la fait grandir** | Chaque toucher sur une plante qui pousse : « −1 s », une petite goutte, un son. L'arrosoir (amélioration) fait −2 s. | Supprime l'attente vue en jouant (« Pas encore mûre : 51 s ») : il y a toujours quelque chose à faire, et le joueur actif est récompensé. Le jeu reste jouable sans. | **S** |
| **C2** | **Un nouveau jardin arrive avec ses graines** | Ouvrir le Verger donne 4 pommes et 1 myrtille, plantées toutes seules. | Le Verger arrivait vide : la grosse dépense ne rapportait rien tout de suite. Là, la récompense est immédiate. | **S** |
| **C3** | **La prochaine météo toujours affichée** | Une petite icône : « Orage dans 1:20 ». Et une bulle 30 s avant : « Plante tes meilleures graines ! » | Donne une raison d'attendre et de préparer ; c'est l'attente qui fait rester dans Grow a Garden. Les annonces existent (10 s avant) : on les rallonge et on les garde à l'écran. | **S** |
| **C4** | **Le prix de la mutation en gros sur la plante** | Une plante mûre mutée affiche « × 8 » en doré au-dessus d'elle. | Les mutations sont le cœur du jeu mais leur valeur ne se voit qu'à la vente. La voir donne envie d'en avoir d'autres. | **S** |
| **C5** | **Insectes compagnons** | Une coccinelle, un papillon… qui butinent seuls et augmentent la chance de mutation ou de croisement. | Les familiers de Grow a Garden ; prépare Roblox. Gros travail. | **L** |

### D. Marlo

| # | Idée | Ce que le joueur voit | Pourquoi ça rapporte | Effort |
|---|---|---|---|---|
| **D1** | **L'aquarium qui donne à toucher** | Les pièces de l'aquarium montent en bulles qu'on touche pour les ramasser (ou qui tombent seules au bout de 30 s). | L'idée qui nous distingue (« l'aquarium qui travaille ») devient visible et donne une petite récompense chaque minute. | **S** |
| **D2** | **L'ombre du poisson avant de ferrer** | Sous le flotteur, une ombre : petite et grise pour un commun, grande et dorée pour un rare. | Le frisson « c'est peut-être un gros ! » à chaque lancer, comme dans Fisch ; ça rend les communs moins plats et le légendaire attendu. | **M** |
| **D3** | **Prise parfaite** | Toucher pile au centre de la zone verte : « Parfait ! », prix × 1,5, une série qui monte (× 2 à 5 parfaits). | Récompense l'adresse à chaque lancer, ce qui rend le geste répété moins « répétitif » (critère CrazyGames). | **S** |
| **D4** | **Gains plus réguliers** | Les communs un peu plus chers, les légendaires un peu moins (de × 80 à × 30 environ), pour éviter « 54 → 704 pièces » d'un coup. | Le rythme vu en jouant : plat puis explosion puis plat. Plus régulier = une récompense chaque minute. À régler avec le test « vie de joueur ». | **S** |
| **D5** | Sons en vrais fichiers (comme Tatou et Zou, PR #171) | Des bruitages et une musique de qualité. | Polissage attendu par les portails ; même méthode que pour Tatou et Zou. | **S** |

## Quel jeu renvoyer à CrazyGames

**Recommandation : Zou**, après A1, A2, A5, A6 et C1 à C4 (environ 4 sessions).

- C'est le plus original des trois : **le croisement** n'existe pas dans les jeux de jardin des portails, et le genre (jardin à mutations) est celui du plus gros succès Roblox récent.
- Ses défauts vus en jouant (l'attente, le jardin vide) se règlent avec des idées S.
- Tatou est dans un genre très rempli sur CrazyGames (des dizaines de jeux de mine) : plus dur de paraître « original ». Marlo est le plus clair mais ses images sont encore en cours.

C'est un choix de jeu : Jorys tranche.

## L'ordre conseillé

1. **Session 1** : A6 (en règle), A3 (boost × 2), A4 (hors ligne 8 h), C1 et C2 (Zou). Tout S : effet immédiat sur Playgama, où Tatou et Zou vont sortir.
2. **Session 2** : A1 (le cadeau qui se remplit).
3. **Session 3** : A2 (le prochain objectif et les quêtes), B1 (le mur de la Roche).
4. **Session 4** : A5 (le jus), C3, C4, D1, D3, D4.
5. Puis, si le suivi des joueurs montre que ça marche : A7, B2, B3, D2, D5, et seulement ensuite les compagnons (B4, C5) et A8.

**À mesurer avant et après** : le serveur « Où partent les joueurs » (PR #165) n'est pas encore en ligne. Sans lui, on ne saura pas quelle idée a marché ; le mettre en ligne vaut autant qu'une idée de la liste.
