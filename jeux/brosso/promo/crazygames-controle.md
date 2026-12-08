# Brosso : le contrôle qualité CrazyGames (Full launch)

Les mêmes règles que Tatou (`jeux/tatou/promo/crazygames-controle.md`, mission B7) ; le commun (`commun/portails/`, `commun/web/lancer.ts`) est le même pour tous les jeux. Contrôle automatique : `node jeux/brosso/web/tests/crazygames.ts` (19 OK le 8 déc.). Les cases « à voir sur le portail » : le parent, dans l'outil **Preview** (en bas).

## Taille et fichiers

- [x] Premier téléchargement 20 Mo au plus : 1,28 Mo, 6 fichiers (contrôle automatique et `npm run zips`).
- [x] 1 500 fichiers et 250 Mo au plus : idem.
- [x] Chemins relatifs seulement, aucun lien vers l'extérieur : contrôle automatique.

## SDK v3

- [x] `loadingStart` / `loadingStop` : `lancer.ts` et `jeux/brosso/web/scene.ts` (`chargementFin` à la fin de `create`) ; vus dans l'ordre par le contrôle.
- [x] `gameplayStart` / `gameplayStop` : `scene.ts`, `majPartie` (en partie seulement sans fenêtre ouverte et onglet visible ; appelée à chaque fenêtre ouverte ou fermée et à l'onglet caché ou revenu) ; pendant une pub : `portail.ts`.
- [x] Sauvegarde par le module Data : le contrôle voit `usine.brosso` dans Data.
- [x] « Couper le son » du SDK respecté : `crazygames.ts`, `ecouterSon` ; `lancer.ts`, `appliquerSon`.
- [x] `happytime` : `portail.momentFort()` à la renaissance.

## Pubs

- [x] Seulement par le SDK : `jeux/brosso/web/pubs.ts` → `portail.pubRecompensee` / `pubPause`.
- [x] **Aucun bouton de pub pendant la nuit** : `pubs.ts`, `afficher` (rien quand la phase est « nuit ») et le cœur refuse toute pub la nuit (`calme`) ; vérifié par `docs/tests/brosso-au-doigt.ts` (« pas de pub la nuit »).
- [x] Pub de pause : à l'aube après le bilan (dès la nuit 2) et quand un champ s'ouvre (`momentPubPause` du cœur : au plus toutes les 5 minutes) ; le SDK tient en plus les 3 minutes.
- [x] Jeu en pause et son coupé pendant la pub : `portail.ts` et `lancer.ts` (horloge du cœur arrêtée).
- [x] `adError` : le jeu continue, aucune récompense, la proposition se tait un moment, une ligne le dit : `pubs.ts`, `echecs`.
- [x] Récompensées choisies, icône vidéo (▶), jamais en chaîne : `pubs.ts` (`enCours`, `ecartSecondes`). Une autre façon sans pub pour « Tout récupérer » et « Lanterne magique » (lucioles).
- [x] Bloqueur de pub jamais puni : boutons de pub cachés, jeu entier.

## Le joueur

- [x] Directement dans le jeu : aucun écran titre, on joue dès le premier toucher.
- [x] Langue tirée de `systemInfo`, repli anglais : le contrôle vérifie FR → `fr`, US → `en`.
- [x] Tout se joue au toucher ou à la souris de la même façon ; rien ne lit `ontouchstart` ni `maxTouchPoints` (seul le message « Tourne ton téléphone » de `index.html` utilise `pointer: coarse` en CSS).
- [x] `user-select: none` : `jeux/brosso/web/index.html` ; vérifié par le contrôle.
- [x] Pas de bouton plein écran à nous : vérifié par le contrôle.
- [x] Lisible aux 4 tailles (800 x 450 à 1920 x 1080) : parties lancées sans erreur, captures dans `dist/captures-crazygames-brosso/`.
- [x] Même vitesse à 60 et 144 images par seconde : `scene.ts`, `update` → `avancer(horloge, rawDelta)`.
- [x] Son relancé au toucher sur iPhone : `reveillerAuToucher` (`commun/web/son.ts`).
- [ ] À voir sur le portail : Chrome, Edge et Safari.
- [ ] Les images du jeu (N8) : aujourd'hui des formes simples.

## À voir sur le portail (le parent, dans « Preview »)

1. Clique **Preview** : la ferme s'affiche en moins de 5 secondes, sans écran titre.
2. Touche une pomme mûre : elle vole au panier ; touche « Vendre ».
3. Clique le bouton **plein écran du portail** : le jeu remplit l'écran, rien n'est coupé.
4. Attends le soir, pose la lanterne offerte, touche les Grignotes : aucun bouton de pub la nuit.
5. À l'aube, si des fruits ont été mangés : « ▶ Get it back » montre une pub de test, le son se coupe, puis les fruits reviennent.
6. Recharge la page : la ferme est toujours là.
7. Si « Test on mobile » (code QR) est proposé : scanner, tourner en paysage, jouer 1 minute.
