# Pièges

Une ligne par erreur déjà faite, la plus récente en haut. Lu avant de lancer un jeu.

1. roblox-ts ne connaît pas `Math` (ni `Math.floor`, ni `Math.imul`) : le cœur s'en passe (voir `commun/coeur/nombres.ts` et `commun/coeur/hasard.ts`), sinon il ne compile pas pour Roblox.
2. Un jeu de portail est montré dans un cadre (iframe) : le plein écran et le son ne démarrent qu'après un premier toucher du joueur.
3. Playwright : le navigateur est déjà installé dans les sessions Claude Code en ligne, ne pas relancer `playwright install`.
4. Le Jeu du Royaume a saturé la mémoire des iPhone avec un seul fichier de 40 Mo : un jeu de portail se livre en fichiers séparés, petits.

## Appris au Royaume (repris le 2 décembre 2026)

5. Une session n'entend rien : un son ne se vérifie pas à l'oreille. Vérifier dans le code qu'il est lancé (volume, fichier chargé), et demander à une personne de l'écouter.
6. En ligne, `gh` ne marche qu'en REST : `gh api …`. `gh pr`, `gh issue` et GraphQL sont refusés.
7. Tester avec de vrais événements tactiles (Playwright avec écran tactile, `tap`), pas des clics de souris : ce qui répond à un clic peut rester sourd à un doigt.
8. Un bouton qu'on ne veut plus voir se cache (`setVisible(false)`), on ne le retire pas : le retirer casse ce qui le retrouve ensuite.
9. Aucune sauvegarde ne contient `Infinity`, `Map` ni `Set` : le JSON les écrit `null` ou `{}`, et la valeur est perdue à la recharge. Tableaux et objets simples seulement.
10. Jamais d'image plus grande que l'écran du jeu : elle est décodée en mémoire à pleine taille, et les téléphones d'entrée de gamme ferment le jeu.
11. Une session neuve fait `npm ci` d'abord : sans `node_modules/`, `tsc`, `vite` et les tests sont introuvables.
12. Pas de longue commande avec heredoc (`cat <<EOF`) : elle est refusée en ligne. Écrire le fichier avec l'outil d'écriture, puis le lancer.
13. Les quotas gratuits d'images sont minuscules (environ 4 images par mois chez ElevenLabs, 5 générations chez Canva) : ne pas en dépenser pour un essai.
