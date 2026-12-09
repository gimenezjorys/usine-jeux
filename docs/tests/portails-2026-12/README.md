# Tests des jeux en vrai, pour les portails (décembre 2026)

Tout ce qui a été joué et trouvé sur Tatou, Zou et Marlo, en entier (pas un résumé).

| Fichier | Quoi |
|---|---|
| [1-rapport-itch-8-dec.md](1-rapport-itch-8-dec.md) | 8 déc. : premier passage sur les versions itch.io de Tatou et Zou (bulles, textes, pages itch) |
| [2-test-complet-8-dec.md](2-test-complet-8-dec.md) | 8 déc. soir : parties de 10 min et plus, pubs comprises, Tatou et Zou |
| [3-audit-3-jeux-9-dec.md](3-audit-3-jeux-9-dec.md) | **9 déc. : l'audit des 3 jeux**, avec Marlo testé de la même façon ; ce qui est corrigé et ce qui reste, par voie |
| [captures/](captures/) | les écrans qui montrent les défauts (avant / après) |
| [joueurs/](joueurs/) | les joueurs automatiques et le faux SDK de pub |

## Refaire les tests

Playwright est déjà installé dans les sessions Claude Code. Construire le zip, le servir, puis lancer le joueur :

```bash
npm run zip -- tatou                       # ou zou, marlo
mkdir -p /tmp/jeu && cd /tmp/jeu && unzip -o <dépôt>/dist/tatou-crazygames.zip && python3 -m http.server 8765 &
node docs/tests/portails-2026-12/joueurs/tatou-bot.js http://localhost:8765/index.html /tmp/captures-tatou 12   # 12 tours
node docs/tests/portails-2026-12/joueurs/zou-bot.js   http://localhost:8765/index.html /tmp/captures-zou 12
```

- `sdk-pub.js` : faux SDK CrazyGames. Une pub = écran noir de 8 s sans bouton pour passer ; `window.__cg.journal` garde l'ordre des pubs et des `gameplayStop` / `gameplayStart`.
- `tatou-fin.js` : une partie riche posée d'avance, de la Prairie au Magma, puis la renaissance (serveur `npm run dev -- tatou`, `?debug=1`).
- `marlo-bot.js` : Marlo joué en temps réel (lancer, ferrer, combat, seau ou aquarium, vente, boutique, eaux). Il lit la partie, donc il demande la version de développement : `npm run dev -- marlo`, puis `node .../marlo-bot.js "http://localhost:5173/?debug=1" /tmp/captures-marlo 12` (12 minutes).
- `marlo-pubs.js` : les pubs de Marlo sur le vrai zip CrazyGames, avec la partie `marlo-save.json` posée d'avance ; le 3e argument est la liste des touchers, par exemple `'[["coffre",790,290],["ouvrir",580,165]]'` (coordonnées de l'écran 844 x 390).
