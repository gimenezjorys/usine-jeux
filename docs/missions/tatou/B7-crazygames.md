# Tatou B7 : prêt pour CrazyGames (l'étape finale)

Voie : Romain · Opus 5.5, moyen. Après T5 (le réglage final), juste avant la sortie. Prêtés par cette mission : `jeux/tatou/promo/crazygames-controle.md` (neuf).

## But
Tatou passe le contrôle qualité de CrazyGames du premier coup, en **Full launch** (le niveau qui autorise les pubs), et la session de sortie n'a plus qu'à remplir le formulaire.

## Les règles officielles (docs.crazygames.com/requirements, lues le 3 décembre 2026)
- Taille : premier téléchargement 20 Mo au plus (page d'accueil mobile ; 50 Mo au maximum absolu), compté jusqu'au premier `gameplayStart` ; 1 500 fichiers et 250 Mo au plus ; chemins relatifs seulement.
- SDK (v3) : `loadingStart`/`loadingStop`, `gameplayStart` quand le joueur peut jouer, `gameplayStop` quand il ne joue plus (fenêtre, pub, boutique), sauvegarde par le **module Data** du SDK, réglage « couper le son » du SDK respecté, `happytime` aux grands moments (couche ouverte, pépite, record).
- Pubs : seulement par le SDK ; pub de pause au plus une toutes les 3 minutes, jamais pendant le jeu ni sur un bouton de navigation ; jeu en pause et son coupé quand la pub **commence**, rendus quand elle finit ; `adError` : le jeu continue, aucune récompense ; récompensées choisies, avec icône vidéo, jamais pendant le jeu actif, jamais en chaîne ; bloqueur de pub : jamais puni, bouton caché, phrase discrète.
- Joueur : directement dans le jeu (au plus un clic) ; anglais obligatoire, langue tirée de `systemInfo` du SDK (repli anglais) ; commandes mobiles choisies avec `systemInfo` du SDK, **pas** avec `ontouchstart` ou `maxTouchPoints` ; `user-select: none` sur la page ; **pas de bouton plein écran à nous** (CrazyGames le fournit) ; aucun lien vers l'extérieur ; texte lisible à 800 x 450, 907 x 510, 1216 x 684 et 1920 x 1080 ; même vitesse de jeu à 60 et 144 images par seconde ; son relancé au toucher après une coupure sur iPhone ; marche sur Chrome, Edge et Safari.

## À lire
`commun/portails/crazygames.ts`, `commun/portails/portail.ts`, `commun/web/lancer.ts`, `commun/web/bouton.ts` (le plein écran) ; dans `jeux/tatou/web/ecran.ts` : le bouton plein écran (Grep `pleinEcran`) ; `docs/pieges.md`. La doc du SDK (`https://docs.crazygames.com/sdk/`) seulement pour un nom de fonction dont tu doutes.

## À faire
1. Chaque règle ci-dessus vérifiée dans le code ; ce qui manque, corrigé dans `commun/portails/` (pour tous les jeux) ou `jeux/tatou/web/`. En particulier : le bouton plein écran caché dans la version CrazyGames ; la sauvegarde par le module Data quand le SDK est là (l'ancienne sauvegarde locale récupérée une fois) ; `happytime` branché sur `momentFort` ; la langue et les commandes tirées de `systemInfo`.
2. Un contrôle automatique `jeux/tatou/web/tests/crazygames.ts` (Playwright, lancé par `npm run verifier` s'il reste sous 1 minute, sinon par une commande à part notée dans la pull request) : taille et nombre de fichiers du zip CrazyGames, aucun chemin absolu, aucun lien externe, aucun bouton plein écran, partie lancée aux 4 tailles sans erreur dans la console, une capture par taille (non commitée).
3. `jeux/tatou/promo/crazygames-controle.md` : la liste ci-dessus en cases cochées, avec pour chacune où c'est fait (fichier, fonction), et ce qui ne peut se voir que sur le portail (à vérifier par la personne dans leur outil de test « Preview », clic par clic).

## Fichiers touchés
`commun/portails/**`, `commun/web/**`, `jeux/tatou/web/**`, et prêté : `jeux/tatou/promo/crazygames-controle.md`.

## Fini quand
`npm run verifier` vert ; `npm run zips` ; le zip CrazyGames essayé depuis `dist/` en 844 x 390 tactile sans erreur ; toutes les cases de `crazygames-controle.md` cochées ou marquées « à voir sur le portail ». Tu fusionnes, tu t'arrêtes.
