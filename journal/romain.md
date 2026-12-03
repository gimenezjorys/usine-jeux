# Journal de Romain

Zones : voir le tableau de CLAUDE.md.

- Une ligne par session, la plus récente en haut. Trois phrases au plus par case ; le détail est dans la pull request (mets son numéro).
- Une case vide s'écrit « rien ». Les demandes, blocages et idées vont dans [demandes.md](demandes.md).
- Ce fichier garde les 10 dernières lignes : la onzième part dans `journal/archives/romain.md`.

| Date | Mission | Fait | Reste à faire |
|------|---------|------|---------------|
| 2026-12-03 | B1 | `jeux/tatou/web/effets.ts` : fissures en 3 stades, case qui éclate (arrêt sur image, flash, 8 éclats, poussière, onde), minerai en arc vers le sac, pépite au ralenti, combos, pluie de pièces et compteur qui roule, achat, dynamite et dalle ; particules en réserve (80 au plus), chiffres dans `apparence.json` (`effets`). Panneau Test : boutons `pepite` et `dynamite`. | Régler `effets` après le test à trois ; B6 branche `quandSon`. |
| 2026-12-03 | Refonte des commandes et de l'écran (demandée par Jorys) | Direction tenue = avancer et creuser en continu (plus de chemin automatique), coups, éclats, chutes animés ; puits zoomé plein écran ; barre du haut et boutons bonbon en bas à droite à la place des panneaux de bois ; boutique avec images. | Régler `apparence.mouvement` après le test à trois. |
| 2026-12-03 | G (session de Jorys) | Planches 1, 2, 4, 5, 6, 7 découpées en 42 WebP (268 Ko) dans `jeux/tatou/web/public/images/`, chargées à côté des dessins SVG qui restent en repli ; Tatou a 7 poses (creuser bas, pépite, roche dure, dynamite), surface et marchand en image. | Planches 3 (dalles) et 8 (couverture) à refaire par Jorys, puis les brancher. |
| 2026-12-03 | Joystick (demandé par Jorys) | Joystick de Fort Boutique refait sur celui de Roblox dans `commun/web/joystick.ts` (calculs testés à part, réglages dans `reglages.json`), branché dans Tatou : pouce sur le panneau de gauche, creuser en continu, grimper, remonter en tenant vers le haut. | Le régler avec les chiffres des portails ; s'en servir dans les prochains jeux à personnage. |
| 2026-12-02 | T2 (session de Paulin) | Écran titre « Toucher pour jouer » (partie et gameplayStart seulement après), aide de 3 bulles, onglet caché : son coupé et horloge arrêtée, gameplayStop boutique ouverte, plus de menu au toucher long ni de zoom. Pas de rapport de test dans main : les problèmes web de l'audit étaient déjà tous réglés par M1, M5, M6. | G ; quand T1 exporte `fondDuMonde`, retirer `jeux/tatou/web/provisoire.ts`. |
| 2026-12-02 | M6 (session de Paulin) | Panneau de test `?debug=1` (temps × 10 et × 60, absence de 2 h et 24 h) et `window.__usine` en lecture, local seulement et jamais dans un zip ; pub sans réponse finie en 120 s ; pas de délai de pub pour CrazyGames ; écran de chargement ; pub de pause de Tatou au début de la dalle (PR à venir). | M1 : brancher le vrai cœur en gardant les ajouts de M6 (voir demandes). |
| 2026-12-02 | Tatou web | Tatou jouable au doigt en 844 x 390 : puits, surface, boutique, dalle, pubs, tutoriel, sauvegarde, zips ; sur un cœur provisoire (PR #11). | Brancher sur `jeux/tatou/coeur/` quand il est fusionné, puis supprimer `provisoire.ts`. |
| 2026-12-01 | R3 | Plan devlog de 30 jours dans `docs/recherche/devlog.md` : nom, calendrier, formats, tournage en 20 min, règles mineurs sourcées, chiffres (PR #9). | Choisir le nom, un parent ouvre les comptes ; régler les seuils après un mois. |
| 2026-12-01 | U2 | Vite et Phaser, l'interface Portail (local, CrazyGames, itch) avec les pubs, le jeu d'exemple et `npm run zip` (PR #6). | Brancher l'exemple sur la boucle du cœur après U1 ; relire le SDK sur docs.crazygames.com au premier envoi. |
