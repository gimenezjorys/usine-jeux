# Brancher le classement des rivaux dans un jeu

Règle de l'usine (CLAUDE.md, « Classement ») : chaque jeu a une ligue de 10, le joueur et 9 rivaux IA. Modèle complet : Tatou (`jeux/tatou/coeur/partie.ts`, `avancerClassementTatou`, et `jeux/tatou/web/scene.ts`, cherche `classement`).

## Comment ça marche

- **Score** : les pièces que gagne le joueur. `suivrePieces` compte chaque hausse ; une dépense ne retire rien.
- **Rivaux** : chacun a une force (de 0,4 à 1,15 fois le rythme moyen du joueur). Ce rythme suit le joueur à la hausse tout de suite, et ne baisse que lentement. Un élastique les garde près de lui : un rival loin devant ralentit, un rival loin derrière accélère. Leur allure change toutes les 20 s.
- **Scénario** : le joueur part 10e et dépasse vite les plus lents. S'il progresse, il atteint la 1re place. Après 50 s en tête, le 2e sprinte et le dépasse (2 fois par saison au plus), puis le joueur peut reprendre la tête.
- **Saison** de 20 min (temps de jeu, plus l'absence). À la fin : des pièces (des secondes de gains selon la place), des gemmes de renaissance pour le top 3. Le top 3 monte de ligue et les 2 derniers descendent, sur 7 ligues.
- **Absence** : les rivaux avancent (2 h au plus, une fin de saison au plus). Au retour, le joueur voit « X rivaux t'ont dépassé ».
- **Riposte ×2** : pendant 60 s, les gains comptent double au classement. Elle coûte une pub récompensée, ou elle est gratuite une fois par saison si le portail n'a pas de pub.

## Les 5 étapes pour un jeu

1. **Équilibrage** : copie la section `classement` de `jeux/tatou/equilibrage.json`. Règle seulement `rythmeMin`, à peu près les pièces par seconde des toutes premières minutes. Ajoute `classement: ReglageClassement` au type d'équilibrage du jeu.
2. **Partie et sauvegarde** :
   - Ajoute à la partie le champ `classement: EtatClassement`, créé par `creerClassement(eq.classement, graine)`.
   - Sauvegarde-le avec `copierClassement`, relis-le avec `lireClassement(eq.classement, brute.classement, graine)`.
   - Monte le numéro de version et écris la migration (l'ancienne version n'a pas de classement, `lireClassement` en crée un neuf).
   - La renaissance garde le classement (`neuve.classement = partie.classement`).
3. **Cœur du jeu** : écris `avancerClassement<Jeu>(partie, eq, secondes, enLigne)`, copie de `avancerClassementTatou`. Elle suit les pièces, avance, paie les annonces « fin » (pièces et gemmes) puis appelle `oublierPieces`. Au chargement, appelle-la avec l'absence (`enLigne` faux) et rends ses annonces.
4. **Web** : `creerClassementWeb(scene, { textes, portail, reglage, etat, x, y, enregistrer, son, fenetre, quandChange })`.
   - À chaque image : `annoncer(avancerClassement<Jeu>(…, secondes, true))` puis `actualiser()`.
   - Au retour (chargement, onglet revenu) : `annoncer(annonces de l'absence)`.
   - Ajoute `classement.ouverte()` aux panneaux qui couvrent l'écran.
   - Place le bandeau (300 x 62) là où rien ne le couvre, ni la bulle du tutoriel ni les boutons.
5. **Textes** : copie la section `classement` de `jeux/tatou/textes.fr.json` et `textes.en.json`. Les pseudos, les places et les ligues sont les mêmes pour tous les jeux. Change `pieces`/`coins` dans `fin` et `finGemmes` si la monnaie a un autre nom.

Fini quand : le test « vie de joueur » du jeu passe toujours, une ancienne sauvegarde s'ouvre, le bandeau se voit en 844 x 390 et la fenêtre s'ouvre d'un toucher.
