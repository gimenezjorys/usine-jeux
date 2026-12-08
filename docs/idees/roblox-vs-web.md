# Roblox ou jeux web, pour un jeu toutes les 1,5 semaine (1er déc. 2026)

> Résumé de la page Claude https://claude.ai/artifact/SKurDgdSjZaGFpeWccfvgm (deux onglets : verdict et comparatif sur 47 critères). Elle a conduit à la stratégie de ce dépôt : **web d'abord, Roblox pour les gagnants**. Les chiffres détaillés et toutes les sources sont sur la page d'origine.

## Verdict

À notre cadence (un petit jeu propre toutes les 1 à 1,5 semaine), **les jeux web collent mieux que Roblox** : ils donnent un test gratuit avec de vrais joueurs en 7 à 21 jours. Roblox garde le plus gros plafond, mais depuis juin 2026 chaque nouveau jeu y démarre réservé aux 16 ans et plus. À temps de jeu égal, les deux paient à peu près pareil : environ 1 centime par heure jouée (estimation). La différence se joue sur l'accès au public, pas sur l'argent par joueur.

Comparatif sur 47 critères : web 20, Roblox 15, égalité 12. Mais sur les 6 critères lourds, Roblox mène 4 à 2 : le web gagne « joueurs gratuits au lancement » et « cadence d'un jeu par semaine » ; Roblox gagne « âge pour encaisser (13 ans) », « plafond de revenu », « pub bon marché (environ 0,008 $ par partie) » et « motivation de l'équipe ».

## Les plateformes web, dans l'ordre

| Rang | Plateforme | Public | Comment on entre | Part pour nous | Paiement |
| --- | --- | --- | --- | --- | --- |
| 1 | CrazyGames | 50 à 60 M de joueurs par mois | Envoi libre, test gratuit de 7 à 21 jours | environ 60 % de la pub | Chaque mois dès 100 €, via Tipalti |
| 2 | Poki | 100 M de joueurs par mois | Sur candidature, tests en plusieurs étapes | 50 % (100 % sur les joueurs qu'on amène) | Non publié |
| 3 | Playgama | 450 M+ annoncés, 100+ sites dont YouTube Playables | Test sous 24 h puis diffusion sur le réseau | 70 %, puis 80 à 90 % au-delà de 1 000 $ par mois | PayPal, Wise, virement |

Écartés : GameDistribution (on ne garde que 33 %), Yandex Games (public russophone, paiement incertain depuis la France), YouTube Playables en direct (passer par Playgama), Discord Activities. itch.io : presque aucun trafic, utile comme vitrine.

**Ce qui fait passer le test CrazyGames (Basic Launch, 7 à 21 jours, 500 parties au moins, aucune pub)** : 10 min de jeu moyen ou plus, 10 à 15 % de retour le lendemain, 80 % des visites qui jouent au moins 1 min (chargement sous 10 s), clic sur la miniature dans le top 20 % de la catégorie. Poki, au premier test : 3 min de jeu moyen et 25 % des parties au-delà de 3 min ; exclusivité web 7 ans, jeu de moins de 8 Mo.

**Piège connu** : un jeu codé avec Claude Code a dû être corrigé 6 fois avant d'être accepté sur CrazyGames (build statique, chemins relatifs, pas de Google Fonts, taille divisée par deux).

## Le circuit conseillé

1. Semaine 1 : Claude code le jeu, le teste dans le navigateur, le garde sous 8 Mo.
2. Semaine 2 : envoi en Basic Launch sur CrazyGames ; l'humain fait la miniature et le titre.
3. Semaines 3 et 4 : lecture des 4 chiffres. Bon jeu : Full Launch CrazyGames (ou candidature Poki si très bon). Jeu moyen : Playgama. Mauvais : abandonné.

Un jeu exclusif sur Poki ou CrazyGames ne peut pas aller aussi sur Playgama : choisir jeu par jeu.

## Règles d'arrêt

| Stratégie | Un jeu est abandonné si… | La stratégie est abandonnée si… |
| --- | --- | --- |
| Web | le Basic Launch finit sans invitation au Full Launch, ou moins de 5 min de jeu moyen à J7 | 8 jeux sans aucun Full Launch |
| Roblox | moins de 100 parties « très engagées » en 21 jours, ou retour J1 sous 15 % | 6 jeux sans sortir du bassin des 16 ans et plus, ou 0 Robux après 3 mois |
| Global | — | moins de 0,3 € par heure au tableau de bord après 3 mois : les heures vont au Bac |

## Roblox, ce qu'il faut savoir

- Un nouveau jeu n'est visible que par les 16 ans et plus vérifiés ; il s'ouvre aux moins de 16 ans après 100 parties de joueurs « très engagés » en 60 jours.
- Publier pour tous les âges : vérification d'identité (estimation faciale avant 18 ans), double authentification, et 1 000 Robux remboursables par jeu ou 2 mois d'abonnement Plus/Premium.
- La plateforme ralentit (T3 2026 : 138 M de joueurs par jour, −9 % sur un an ; payeurs −16 %) et l'outil IA « Build » de Roblox a déjà fait publier plus de 70 000 jeux.
- Ce qui se réutilise d'un jeu web vers Roblox : le concept, l'équilibrage et la boucle (ici, aussi le cœur TypeScript). Un bon J1 sur le web ne garantit rien sur Roblox (public plus jeune, en groupe).
