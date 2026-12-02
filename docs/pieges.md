# Pièges

Une ligne par erreur déjà faite, la plus récente en haut. Lu avant de lancer un jeu.

1. roblox-ts ne connaît pas `Math` (ni `Math.floor`, ni `Math.imul`) : le cœur s'en passe (voir `commun/coeur/nombres.ts` et `commun/coeur/hasard.ts`), sinon il ne compile pas pour Roblox.
2. Un jeu de portail est montré dans un cadre (iframe) : le plein écran et le son ne démarrent qu'après un premier toucher du joueur.
3. Playwright : le navigateur est déjà installé dans les sessions Claude Code en ligne, ne pas relancer `playwright install`.
4. Le Jeu du Royaume a saturé la mémoire des iPhone avec un seul fichier de 40 Mo : un jeu de portail se livre en fichiers séparés, petits.
