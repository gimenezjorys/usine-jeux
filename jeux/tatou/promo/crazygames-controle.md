# Tatou : le contrôle qualité CrazyGames (Full launch)

Règles : [docs.crazygames.com/requirements](https://docs.crazygames.com/requirements/intro/) (lues le 3 décembre 2026, mission B7). Contrôle automatique : `node jeux/tatou/web/tests/crazygames.ts` (environ 40 s : zip, fichiers, puis le jeu joué depuis `dist/` avec un faux SDK qui note chaque appel, en 844 x 390 au doigt et aux 4 tailles du portail). Les cases « à voir sur le portail » se vérifient par le parent dans l'outil **Preview** du portail (en bas).

## Taille et fichiers

- [x] Premier téléchargement 20 Mo au plus : 1,51 Mo, 58 fichiers (contrôle automatique ; limite dans `commun/portails/reglages.json`, `zip.maxOctets`, vérifiée aussi par `npm run zips`).
- [x] 1 500 fichiers et 250 Mo au plus : idem.
- [x] Chemins relatifs seulement : `base: "./"` dans `vite.config.ts` ; contrôle automatique (aucun `src="/"`, `href="/"`, `url(/`).

## SDK v3

- [x] `loadingStart` / `loadingStop` : `commun/web/lancer.ts` (`portail.chargementDebut`) et `jeux/tatou/web/scene.ts` (`portail.chargementFin` à la fin de `create`) ; vu dans l'ordre par le contrôle.
- [x] `gameplayStart` quand le joueur peut jouer, `gameplayStop` sinon (écran titre, boutique, écran Album/Défis, onglet caché, pub) : `scene.ts`, `majPartie` ; pendant une pub : `commun/portails/portail.ts`, `creerPortail` (fonction `pub`).
- [x] Sauvegarde par le module Data du SDK, l'ancienne sauvegarde du navigateur recopiée une fois : `commun/portails/crazygames.ts`, `lireDonnees` ; test `commun/portails/tests/crazygames.test.ts` ; le contrôle vérifie que rien n'est écrit dans le navigateur.
- [x] Réglage « couper le son » du SDK respecté : `crazygames.ts`, `ecouterSon` (`settings.muteAudio` et `addSettingsChangeListener`), appliqué par `lancer.ts`, `appliquerSon`.
- [x] `happytime` aux grands moments (couche ouverte, pépite, record) : `scene.ts`, `portail.momentFort()` (3 appels), traduit en `happytime` par `crazygames.ts`.

## Pubs

- [x] Seulement par le SDK : `crazygames.ts`, `montrerPub` (`ad.requestAd`).
- [x] Pub de pause au plus une toutes les 3 minutes, jamais pendant le jeu ni sur un bouton de navigation : à l'arrivée chez le marchand (`pubs.ts`, `arriveeSurface`, réglée par `momentPubPause` du cœur) et au début de l'animation d'une couche qui s'ouvre, gestes bloqués (`pubCouche`) ; l'espacement de 3 minutes est en plus tenu par le SDK (erreur `adCooldown`).
- [x] Jeu en pause et son coupé quand la pub commence, rendus à la fin : `portail.ts` (`debut` appelé par `adStarted`), `lancer.ts`, `crochets` (horloge du cœur arrêtée, son coupé).
- [x] `adError` : le jeu continue, aucune récompense : `crazygames.ts` (`adError` → `false`), `portail.ts` (erreur ou délai `delaiPubMax` → `false`).
- [x] Récompensées choisies, avec icône vidéo, jamais pendant le jeu actif, jamais en chaîne : `jeux/tatou/web/pubs.ts` (boutons verts avec `icone-pub`, seulement chez le marchand ou dans la fenêtre du retour ; `enCours` empêche une deuxième pub).
- [x] Bloqueur de pub jamais puni : `crazygames.ts`, `ad.hasAdblock()` dans `init` → `pubsDisponibles()` faux → les boutons de pub disparaissent, le jeu reste entier (test `crazygames.test.ts`). Aucune phrase affichée : rien n'est retiré au joueur, il n'y a donc rien à expliquer.

## Le joueur

- [x] Directement dans le jeu, au plus un clic : l'écran titre se ferme au premier toucher (`titre.ts`).
- [x] Anglais, langue tirée de `systemInfo` du SDK, repli anglais : `crazygames.ts`, `appareilCrazyGames` (langue, sinon pays avec `languesParPays`, sinon `langueSecours` = `en`), utilisée par `lancer.ts` ; le contrôle vérifie FR → `fr` et US → `en`. Le choix du joueur (bouton langue) passe avant.
- [x] Commandes mobiles choisies avec `systemInfo` (`device.type`), pas avec `ontouchstart` ni `maxTouchPoints` : `appareilCrazyGames` → `contexte.tactile` → `creerJoystick({ tactile })` dans `scene.ts`. (Hors CrazyGames, `lancer.ts`, `devinerTactile`.)
- [x] `user-select: none` sur la page : `jeux/tatou/web/index.html` ; vérifié par le contrôle.
- [x] Pas de bouton plein écran à nous : `appareilCrazyGames` → `pleinEcran: false` → `ecran.ts`, `creerBoutonsRonds` ne le crée pas ; le contrôle touche sa place et vérifie que rien ne passe en plein écran.
- [x] Aucun lien vers l'extérieur : contrôle automatique (aucune adresse hors SDK, aucun `window.open` ni `<a href>`).
- [x] Lisible à 800 x 450, 907 x 510, 1216 x 684 et 1920 x 1080 : le jeu est dessiné en 1280 x 720 et mis à l'échelle (`lancer.ts`, `Scale.FIT`) ; partie lancée sans erreur aux 4 tailles, captures dans `dist/captures-crazygames-tatou/`.
- [x] Même vitesse à 60 et 144 images par seconde : tout avance avec le temps écoulé (`scene.ts`, `update(temps, delta)` → `avancer(horloge, delta)`), jamais à l'image.
- [x] Son relancé au toucher après une coupure sur iPhone : `commun/web/son.ts`, `reveillerAuToucher` (`suspended` ou `interrupted` → `resume()`).
- [ ] À voir sur le portail : marche sur Chrome, Edge et Safari (seul Chromium est essayé ici).

## À voir sur le portail (le parent, dans « Preview »)

Une fois le zip téléversé (voir `crazygames.md`), le portail ouvre le jeu dans son outil de test. Le parent :

1. Clique **Preview**. Le jeu s'ouvre : l'écran « Toucher pour jouer » paraît en moins de 5 secondes.
2. Clique au milieu : la partie commence, le panneau du portail affiche `gameplayStart` (onglet des événements du SDK, s'il est montré).
3. Clique le bouton **plein écran du portail** (en bas du cadre) : le jeu remplit l'écran, rien n'est coupé ; il n'y a pas d'autre bouton plein écran dans le jeu.
4. Creuse, remonte chez le marchand, clique un bouton vert avec l'icône vidéo : une pub de test s'affiche, le son du jeu se coupe, puis la récompense arrive.
5. Recharge la page : la partie est toujours là (sauvegarde par le SDK).
6. Si le portail propose « Test on mobile » (code QR) : scanner avec un téléphone, tourner en paysage, jouer 30 secondes au doigt.
7. Refaire 1 et 2 dans Safari (iPhone ou Mac) et dans Edge si possible.
