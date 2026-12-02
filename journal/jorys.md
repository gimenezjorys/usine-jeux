# Journal de Jorys A et Jorys B

Zones : voir le tableau de CLAUDE.md.

- Une ligne par session, la plus récente en haut. Trois phrases au plus par case ; le détail est dans la pull request (mets son numéro).
- Une case vide s'écrit « rien ». Les demandes, blocages et idées vont dans [demandes.md](demandes.md).
- Ce fichier garde les 10 dernières lignes : la onzième part dans `journal/archives/jorys.md`.

| Date | Mission | Fait | Reste à faire |
|------|---------|------|---------------|
| 2026-12-02 | M3 contrôle (Jorys B, fait par Paulin) | `npm run verifier` lit le cœur avec l'API de TypeScript (les 9 trous de l'audit refusés, test dans `outils/tests/`), compile chaque `jeux/*/coeur` avec roblox-ts, construit et zippe chaque jeu web, lance les tests et types des corrigés ; `npm run dev -- <jeu>` marche sous Windows. Essai rouge avec `/ab+c/` dans Tatou : refusé deux fois. | M3 n'était pas au tableau des missions (M1 à M7 attendent Jorys). |
| 2026-12-02 | A2 audit complet (Jorys B) | Rapport combiné `docs/tests/audit-complet-2026-12-02.md` (A1 + A2) : chaque mécanisme joué en vrai (65 800 gestes du cœur, 10 min au doigt, pubs avec un faux SDK, Rojo), structure comparée au Royaume, notes sur 10 (globale 6) ; 37 problèmes dont 3 bloquants (nouveau : l'ancienne sauvegarde du web fait planter le vrai cœur) ; 7 missions prêtes dans `docs/tests/audit-2/missions/`. | Jorys : protéger `main`, choisir l'équilibrage (I conseillé) et le filon, puis les missions. |
| 2026-12-02 | A1 audit (Jorys B) | Rapport `docs/tests/audit-2026-12-02.md` : 21 problèmes avec preuves (2 bloquants : web sur `provisoire.ts`, bulle sur « Close »), équilibrage resimulé, direction visuelle, 5 missions prêtes ; 3 corrections de doc. | Jorys : protéger `main` (6 clics dans le rapport), choisir l'équilibrage et les missions M1 à M5. |
| 2026-12-02 | Demandes (Jorys B) | `npm run verifier` compile aussi Roblox (`npm run roblox`), étape en double retirée du contrôle GitHub ; IDÉE d'équilibrage de Paulin tranchée : Cristal 4 500, Magma 18 000 (mesuré avec le vrai cœur), fiche à jour. | Paulin : appliquer les deux prix (DEMANDE). Tatou sortie : attend que le web passe au vrai cœur (DEMANDE de Paulin à Romain). |
| 2026-12-02 | Reste U3 (Jorys A) | PR #3 (U1) fusionnée à la demande de Jorys ; le cœur compile en roblox-ts, l'étape Roblox du contrôle GitHub devient bloquante. | rien |
| 2026-12-02 | Tatou sortie (Jorys B) | Zip testé 2 min en 844 x 390 tactile sans erreur ; `promo/crazygames.md` et `promo/itchio.md` champ par champ ; 3 couvertures CrazyGames, couverture itch.io, 4 vraies captures, vidéo de 20 s. | La partie humaine : comptes du parent, « Submit » sur CrazyGames, page itch.io rendue publique ; puis la section « En ligne » et la case. |
| 2026-12-01 | U4 (Jorys B) | Jeu n°1 « Tatou creuse » : fiche notée 7,3 avec la grille, `equilibrage.json` calé par simulation, textes FR et EN, 3 missions et 4 lignes au tableau. | rien (fiche validée par Jorys) ; ensuite : Tatou cœur (Paulin), Tatou web (Romain). |
| 2026-12-01 | DEMANDE R2 (Jorys A) | `commun/roblox/rokit.toml` épingle Rojo 7.7.1 (`rokit install`) ; l'installation de `porter-sur-roblox.md` renvoie vers `installer-roblox.md`. | Rendre l'étape Roblox du contrôle bloquante quand le `Math` du cœur est corrigé. |
| 2026-12-01 | R2 (Jorys B) | `docs/installer-roblox.md` : Studio, Git, Node, Rokit, Rojo, roblox-ts, VS Code, Claude Code et le serveur MCP intégré à Studio, travail à plusieurs, 10 tests et 10 erreurs ; Windows puis Mac. | rien (la DEMANDE à Jorys A est faite). |
| 2026-12-01 | R1 (Jorys B) | `docs/recherche/mineurs.md` : tableau par plateforme avec sources, impôts en France, partage à trois, données des joueurs. Tout compte qui touche de l'argent est au nom d'un parent. | Un parent relit les points « à vérifier » avant de signer (âge exact CrazyGames, Poki, Playgama). |
| 2026-12-01 | U3 (Jorys A) | Base roblox-ts + Rojo dans `commun/roblox/` : sauvegarde à verrou et migrations, récompense du jour, classement, achats idempotents ; guide `docs/porter-sur-roblox.md`. | Le cœur ne compile pas encore en roblox-ts (`Math`, DEMANDE à Paulin) : ensuite rendre l'étape CI bloquante. |
