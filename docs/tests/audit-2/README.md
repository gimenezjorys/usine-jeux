# Les preuves de l'audit A2

Le rapport : [../audit-complet-2026-12-02.md](../audit-complet-2026-12-02.md). Ici, de quoi tout rejouer. Rien n'est branché sur `npm run verifier`. Depuis la racine, après `npm ci` :

| Script | Ce qu'il prouve | Commande | Sortie gardée |
|---|---|---|---|
| `partie.ts` | Le cœur de Tatou joué sans écran jusqu'au fond du monde (63 contrôles, chaque geste vérifié), le robot hors ligne, les sauvegardes abîmées ou anciennes | `node docs/tests/audit-2/partie.ts` | `sorties/partie.txt` |
| `equilibrage.ts` | Les minutes d'ouverture des couches (une partie de 90 min, puis 2 parties de 10 min par jour), d'où viennent les pièces, ce que vaut chaque couche | `node docs/tests/audit-2/equilibrage.ts` | `sorties/equilibrage.txt` |
| `roblox-tatou.ts` | Le cœur de Tatou compile avec roblox-ts (copie temporaire) ; les commandes Rojo à lancer | `npm run roblox`, puis `node docs/tests/audit-2/roblox-tatou.ts` | `sorties/roblox.txt` |
| `navigateur.ts` | Tatou au doigt en 844 x 390 : 10 minutes de jeu, les pubs (faux SDK CrazyGames), itch.io, chargement, images par seconde, portrait | `JEU=tatou npx vite build && npm run zip -- tatou`, puis `PLAYWRIGHT=/opt/npm-tools/node_modules/playwright/index.mjs node docs/tests/audit-2/navigateur.ts <partie, pubs, pause, itch ou mesures>` | `sorties/navigateur-*.txt`, `captures/` |

- `ancienne-sauvegarde.json` : une sauvegarde telle que le web l'écrit aujourd'hui (`provisoire.ts`), pour vérifier qu'une ancienne partie ne fait rien planter.
- `navigateur.ts` est la preuve de l'audit sur l'ancien web : il importe `provisoire.ts`, supprimé par M1, et ne tourne plus. Ses sorties et captures restent ici ; pour essayer Tatou aujourd'hui : `node docs/tests/tatou-au-doigt.ts`.
- `sorties/controle.txt` : `npm ci`, `npm run verifier`, la compilation Roblox du dépôt, les tests des corrigés de R4, les zips.
- `captures/` : une capture par écran vérifié, à `deviceScaleFactor: 1`.
- `missions/` : les missions proposées, prêtes à copier dans `docs/missions/` (Jorys choisit).
- Playwright et Rojo ne sont pas des dépendances du dépôt : Playwright est déjà installé dans les sessions Claude Code ; Rojo 7.7.1 vient de `rokit install` dans `commun/roblox`.
