# Socle : « publie », le lien fixe, et ce que le Royaume a appris

Voie : Jorys B · Sonnet 5.5, moyen.

## But
« Publie » a une procédure, chaque jeu a un lien fixe pour les testeurs, les branches finies disparaissent, et les leçons du Royaume sont dans `docs/pieges.md`.

## Ce qui existe déjà
`CLAUDE.md` cite « publie » sans le définir ; 7 branches GitHub restent après fusion. Le Royaume a `docs/publier.md`, l'action « Nettoyer les branches » (`.github/workflows/nettoyer-branches.yml`) et 69 pièges. Rapport : `docs/tests/audit-complet-2026-12-02.md`, « La structure comparée au Royaume ».

## À lire
Cette section du rapport ; `CLAUDE.md` ; `docs/publier-portails.md` ; `docs/missions/README.md` (« Modèle et effort »). Problèmes 16 et 32.

## À faire
1. `docs/publier.md` : ce que fait « publie » (toutes les branches GitHub dans main, `npm run verifier`, `npm run zip` pour chaque jeu, mise en ligne du lien fixe), une ligne dans `CLAUDE.md` qui y renvoie.
2. Le lien fixe : une action `.github/workflows/pages.yml` qui publie sur GitHub Pages la version itch.io (sans pub) de chaque jeu, par exemple `https://gimenezjorys.github.io/usine-jeux/tatou/` ; Jorys active Pages (étapes clic par clic).
3. `.github/workflows/nettoyer-branches.yml`, repris du Royaume (une session ne peut pas supprimer de branche).
4. `docs/pieges.md` : les leçons du Royaume qui valent ici, une ligne chacune (sons inaudibles pour une session ; `gh` en REST seulement ; vrais événements tactiles ; on cache un bouton, on ne le retire pas ; pas d'`Infinity`, de `Map` ni de `Set` dans une sauvegarde ; jamais d'image plus grande que l'écran ; une session neuve fait `npm ci` d'abord ; pas de longue commande avec heredoc ; quotas gratuits d'images).
5. `docs/missions/README.md`, « Modèle et effort » : Haiku 5.5 (faible) pour cocher une case ou corriger un texte ; débrancher les connecteurs inutiles ; limites partagées entre Claude et Claude Code.
6. `docs/missions/jeux/MODELE.md` : la mission de sortie crée `jeux/<nom>/promo/retours.md` (retours des joueurs et chiffres des portails, une ligne par jour).

## Fichiers touchés
`docs/publier.md`, `CLAUDE.md` (une ligne, Jorys valide), `.github/workflows/**`, `docs/pieges.md`, `docs/missions/README.md`, `docs/missions/jeux/MODELE.md`, `README.md` (carte).

## Fini quand
Le contrôle GitHub est vert ; l'action Pages tourne une fois sur la branche (ou ses étapes sont écrites pour Jorys).
