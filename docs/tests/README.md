# Tester un jeu

- Le cœur se teste seul, sans navigateur : `npm test` (tests `node --test` dans `commun/coeur/tests/` et `jeux/<nom>/coeur/tests/`). Le temps est passé en paramètre : 10 minutes de jeu se testent en une milliseconde.
- Le web se teste une fois par mission, en téléphone : 844 x 390, écran tactile simulé (Playwright : `hasTouch: true, isMobile: true`, `page.tap`), zéro erreur dans la console. Capture à `deviceScaleFactor: 1` pour soi, 2 pour une image montrée.
- Test rapide d'un jeu web : `npm run dev -- <jeu>` puis `?debug=1` à la fin de l'adresse, en local seulement (jamais dans un zip). Le bouton « Test » (en haut à gauche) ouvre un panneau : temps × 1, × 10, × 60 et l'absence de 2 h ou 24 h (la sauvegarde est reculée, puis la page se recharge) ; chaque bouton a un `data-vitesse` ou `data-absence-heures` pour un script.
- Dans cette page, `window.__usine` donne en lecture seule `partie` (une copie de l'état du jeu), `horloge` (`secondes`, `vitesse`, `enPause`) et `portail` : un script lit l'état sans le deviner (`page.evaluate(() => window.__usine.partie)`). Un jeu s'y branche avec `contexte(this).debug?.relier(...)` dans `create`.
- Tatou en une commande : `node docs/tests/tatou-au-doigt.ts` lance Vite, joue au doigt en 844 x 390 (creuser, ancienne sauvegarde, pub, vente, boutique fermée d'un toucher, dalle de l'Argile, dynamite, portrait) et dit OK ou FAUX par ligne ; captures dans `dist/captures-tatou/`.
- Après la sortie, les vrais tests sont les chiffres des portails (voir `docs/idees/grille.md`, « Passer sur Roblox »).

## Format d'un rapport de test : `docs/tests/<nom>-<date>.md`

```markdown
# Test de <jeu> (<prénom>, <date>)

## Résumé
Trois lignes : ce qui a été joué, ce qui marche, ce qui inquiète.

## Bugs
| N° | Ce qu'on voit, ce qu'on attendait | Étapes | Gravité (bloquant, gênant, mineur) | Fichier | État (corrigé, commit … / à corriger) |
|---|---|---|---|---|---|
```
