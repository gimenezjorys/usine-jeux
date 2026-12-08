---
name: publier-un-jeu-usine
description: Quand il faut sortir un jeu de l'usine-jeux sur les portails web (itch.io, CrazyGames, Playgama, Poki) : préparer, remplir, et ne laisser à l'humain que le clic final.
---

# Publier un jeu de l'usine sur les portails

Le guide qui fait foi : `docs/publication/README.md`. Lis seulement la partie du portail visé (Grep sur son titre). Cette compétence se tient à jour : après chaque vraie publication, corrige-la dans la même pull request (champ qui a changé de nom, piège rencontré).

## Étapes (Claude seul)
1. main à jour, `npm run verifier` vert, puis `npm run zip -- <jeu>` : `dist/<jeu>-crazygames.zip`, `-itch.zip`, `-playgama.zip`.
2. Lancer le jeu une fois depuis `dist/<jeu>/<portail>` en 844 x 390 tactile : zéro erreur de page.
3. Relire sur le web la page d'exigences du portail (pas de mémoire). Si elle a changé : corriger le guide dans la même pull request.
4. Vérifier `jeux/<jeu>/promo/` : `crazygames.md`, `itchio.md`, couvertures (1920x1080, 800x1200, 800x800, 630x500), 5 captures toutes différentes (moments forts), vidéo 15-20 s paysage et portrait. Regarder chaque capture : bandes noires ou images identiques = script d'avant le plein écran (#118) à corriger. Ce qui manque : le faire (modèle : `jeux/tatou/promo/images.ts`).
5. Mettre zips et images sur l'ordinateur de la personne (accès au dossier `Téléchargements`, puis `<jeu>-itch\` etc.) : elle n'a plus qu'à les choisir dans la fenêtre « Ouvrir ».
6. Navigateur : itch.io bloque le navigateur de l'appli Claude (Cloudflare) ; prendre l'extension Claude in Chrome. Menus déroulants : cliquer puis choisir l'option (une valeur posée par programme ne tient pas). Si la personne est connectée au portail : remplir chaque champ avec les valeurs de `promo/*.md`, téléverser, puis S'ARRÊTER avant « Submit », « Public » ou l'envoi.
7. Après l'envoi par la personne : lien et date dans `jeux/<jeu>/fiche.md` (« En ligne »), courriels du portail rangés dans `promo/retours.md`.

## Pièges itch.io
Courriel validé avant tout envoi. « Uploads » = le zip seul + « played in the browser » ; couverture et captures dans la colonne de droite. Fenêtre 960 x 540, Mobile friendly + Landscape, Fullscreen button, à régler APRÈS l'envoi du zip (sinon perdues : pas de plein écran sur téléphone) ; relire ces cases sur la page d'édition à la fin.

## Mise à jour d'un jeu déjà en ligne (itch.io : automatique)
- Un bug vu en test = une issue « Bug trouvé en test » (jeu, étapes, résultat). Le Claude de la voie concernée le corrige : branche, PR, fusion si `verifier` est vert, et `Corrige #<numéro>` dans la PR.
- À la fusion, l'action `.github/workflows/itch.yml` reconstruit le zip itch des jeux touchés et l'envoie avec butler (canal `html5`). Rien à télécharger ni à cliquer. Page, textes et réglages ne bougent pas.
- Nouvelle page itch : ajouter la ligne `<jeu> <compte>/<page>` dans `PAGES` du fichier de l'action. Premier envoi par butler : sur la page d'édition, cocher « played in the browser » sur le nouveau fichier `html5`, supprimer l'ancien zip envoyé à la main, enregistrer, puis relire Mobile friendly, Landscape et Fullscreen.
- Renvoyer tout à la main : onglet Actions > « Envoi sur itch.io » > Run workflow (case « tous »).
- La clé est le secret `BUTLER_API_KEY` du dépôt (itch.io > Settings > API keys). Jamais dans un fichier.

## Jamais
- Créer un compte, taper un mot de passe, remplir un paiement, cliquer l'envoi final.
- Envoyer à Poki sans décision à trois (exclusivité).

## Ce que l'humain fait
Comptes (un parent pour ce qui paie), connexion une fois dans le navigateur de l'appli Claude, relire puis cliquer l'envoi, coller les courriels de réponse.

## Fin
Une pull request, fusion seule si le contrôle `verifier` est vert. Compte rendu en 5 lignes, en français simple : ce qui est en ligne, ce qui attend un clic.
