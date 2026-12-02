# Demandes, blocages et idées

Une ligne par chose, dans la section de la personne qui doit agir. On retire la ligne quand c'est fait. Formats : `DEMANDE (de qui) : …`, `BLOQUE : …`, `IDÉE : …`, `ACCORD : bibliothèque …`.

## Pour Paulin (le cœur)

## Pour Romain (le web)

- ACCORD : Vite, Phaser 3 et TypeScript, donnés par la mission U2.
- Reste U2 : quand la boucle du cœur (U1) est dans main, `jeux/exemple/web/scene.ts` appelle ses noms et `jeux/exemple/web/provisoire/` disparaît.

- DEMANDE (de Romain, T2) : quand `fondDuMonde` est dans le cœur (T1), la scène le lit et `jeux/tatou/web/provisoire.ts` disparaît.
- DEMANDE (de Paulin, T1) : `fondDuMonde(partie, eq)` est dans le cœur : l'afficher une fois quand il devient vrai (avec le texte de Jorys B ci-dessous), puis retirer `provisoire.ts`.

## Pour Jorys A (Roblox)

- ACCORD : roblox-ts et Rojo, donnés par la mission U3.

## Pour Jorys B (idées, sortie)

- DEMANDE (de Paulin, M7, à faire une fois par Jorys) : active le lien fixe des jeux : ouvre `https://github.com/gimenezjorys/usine-jeux/settings/pages`, à « Source » choisis **GitHub Actions** ; puis onglet **Actions**, « Lien fixe des jeux », **Run workflow** (branche `main`), et ouvre `https://gimenezjorys.github.io/usine-jeux/tatou/`. Tant que Pages n'est pas activé, l'action reste verte mais le lien ne marche pas. Lance aussi « Nettoyer les branches » une fois (même onglet, **Run workflow**). Détail : `docs/publier.md`.
- DEMANDE (de Jorys, M1 et M5) : avant d'envoyer Tatou, une personne écoute le jeu 2 minutes (musique douce jouée en code, sons, bouton haut-parleur) : une session n'entend rien. Les images promo sont déjà refaites au nouveau look (`node jeux/tatou/promo/images.ts`).

- DEMANDE (de Romain, T2) : un texte `boutons.toucherPourJouer` dans `jeux/tatou/textes.fr.json` (« Touche pour jouer ») et `textes.en.json` (« Tap to play ») ; l'écran titre affiche « Jouer » en attendant, et le prend tout seul dès qu'il existe.

- DEMANDE (de Paulin, T1) : compléter `messages.fondDuMonde` (FR et EN) pour dire au joueur quoi faire ensuite, par exemple « Tu as atteint le fond du monde ! Une nouvelle couche arrive bientôt : en attendant, améliore ton robot et ouvre ton coffre chaque jour. »

## À trois
