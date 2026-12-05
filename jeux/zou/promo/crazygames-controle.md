# Zou : le contrôle qualité CrazyGames (Full launch)

Les mêmes règles que Tatou (`jeux/tatou/promo/crazygames-controle.md`, mission B7) ; le commun (`commun/portails/`, `commun/web/lancer.ts`) est le même pour les deux jeux. Contrôle automatique : `node jeux/zou/web/tests/crazygames.ts` (19 OK le 5 déc.). Les cases « à voir sur le portail » : le parent, dans l'outil **Preview** (en bas).

## Taille et fichiers

- [x] Premier téléchargement 20 Mo au plus : 3,13 Mo, 90 fichiers (contrôle automatique et `npm run zips`).
- [x] 1 500 fichiers et 250 Mo au plus : idem.
- [x] Chemins relatifs seulement : contrôle automatique.

## SDK v3

- [x] `loadingStart` / `loadingStop` : `lancer.ts` et `jeux/zou/web/scene.ts` (`chargementFin` à la fin de `create`) ; vus dans l'ordre par le contrôle.
- [x] `gameplayStart` / `gameplayStop` : `scene.ts`, `majPartie` (en partie seulement sans fenêtre ouverte et onglet visible ; appelée à chaque fenêtre ouverte ou fermée, `quandChange`, et à l'onglet caché ou revenu) ; pendant une pub : `portail.ts`.
- [x] Sauvegarde par le module Data, ancienne sauvegarde du navigateur recopiée une fois : `commun/portails/crazygames.ts` ; le contrôle voit `usine.zou` dans Data et rien dans le navigateur.
- [x] « Couper le son » du SDK respecté : `crazygames.ts`, `ecouterSon` ; `lancer.ts`, `appliquerSon`.
- [x] `happytime` aux grands moments : `scene.ts`, `portail.momentFort()` à une plante neuve dans l'album, un hybride neuf, un jardin complet et un jardin ouvert.

## Pubs

- [x] Seulement par le SDK : `jeux/zou/web/pubs.ts` → `portail.pubRecompensee` / `pubPause`.
- [x] Pub de pause : quand un jardin s'ouvre et après une vente (`momentPubPause` du cœur : au plus toutes les 5 minutes, jamais dans les 3 premières) ; le SDK tient en plus les 3 minutes.
- [x] Jeu en pause et son coupé pendant la pub : `portail.ts` et `lancer.ts` (horloge du cœur arrêtée : rien ne pousse pendant la pub).
- [x] `adError` : le jeu continue, aucune récompense, la proposition se tait un moment : `pubs.ts`, `echecs`.
- [x] Récompensées choisies, icône vidéo (▶), jamais en chaîne : `pubs.ts` (`enCours`, `ecartPropositionsSecondes`). Le joueur n'a jamais d'action continue : une pub ne s'ouvre jamais sur un toucher de parcelle.
- [x] Bloqueur de pub jamais puni : `crazygames.ts`, `hasAdblock` → boutons de pub cachés, jeu entier.

## Le joueur

- [x] Directement dans le jeu : aucun écran titre, on joue dès le premier toucher.
- [x] Langue tirée de `systemInfo`, repli anglais : `appareilCrazyGames` ; le contrôle vérifie FR → `fr`, US → `en`.
- [x] Commandes choisies avec `systemInfo` : Zou n'a pas de joystick, tout se fait au toucher ou à la souris de la même façon ; rien ne lit `ontouchstart` ni `maxTouchPoints` (seul le message « Tourne ton téléphone » de `index.html` utilise `pointer: coarse` en CSS).
- [x] `user-select: none` : `jeux/zou/web/index.html` ; vérifié par le contrôle.
- [x] Pas de bouton plein écran à nous : Zou n'en a aucun ; le contrôle le vérifie.
- [x] Aucun lien vers l'extérieur : contrôle automatique.
- [x] Lisible aux 4 tailles (800 x 450 à 1920 x 1080) : partie lancée sans erreur, captures dans `dist/captures-crazygames-zou/`.
- [x] Même vitesse à 60 et 144 images par seconde : `scene.ts`, `update(_, delta)` → `avancer(horloge, delta)`.
- [x] Son relancé au toucher sur iPhone : `scene.ts` → `reveillerAuToucher` (`commun/web/son.ts`).
- [ ] À voir sur le portail : Chrome, Edge et Safari.

## À voir sur le portail (le parent, dans « Preview »)

1. Clique **Preview** : le jardin s'affiche en moins de 5 secondes, sans écran titre.
2. Touche une graine en bas, puis une parcelle vide : la graine est plantée.
3. Clique le bouton **plein écran du portail** : le jeu remplit l'écran, rien n'est coupé.
4. Clique « ▶ Magic rain » : une pub de test s'affiche, le son se coupe, puis la pluie tombe dans le jeu.
5. Recharge la page : le jardin est toujours là.
6. Si « Test on mobile » (code QR) est proposé : scanner, tourner en paysage, planter et récolter 30 secondes.
7. Refaire 1 et 2 dans Safari et dans Edge si possible.
