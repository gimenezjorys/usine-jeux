# Tester un jeu

- Le cœur se teste seul, sans navigateur : `npm test` (tests `node --test` dans `commun/coeur/tests/` et `jeux/<nom>/coeur/tests/`). Le temps est passé en paramètre : 10 minutes de jeu se testent en une milliseconde.
- Le web se teste une fois par mission, en téléphone : 844 x 390, écran tactile simulé (Playwright : `hasTouch: true, isMobile: true`, `page.tap`), zéro erreur dans la console. Capture à `deviceScaleFactor: 1` pour soi, 2 pour une image montrée.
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
