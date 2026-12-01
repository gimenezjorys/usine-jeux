# Envoyer un jeu sur les portails

Décision de Jorys (1er déc. 2026) : chaque jeu sort d'abord sur **itch.io** (tout de suite, sans pub) et **CrazyGames** (avec les pubs de son SDK), puis Poki et Playgama quand on y a un compte. La pub est voulue : c'est ce qui rapporte.

Exemple déjà fait : le Jeu du Royaume, mission `docs/missions/sortie/P-portails.md` du dépôt jeu-du-royaume.

## Partie Claude (seul, jusqu'au bout)

1. main à jour, `npm run verifier` vert, puis `npm run zip` (après la mission U2).
2. Le jeu lancé une fois depuis chaque dossier de `dist/`, en 844 x 390 avec écran tactile simulé : 2 minutes, zéro erreur.
3. Lire les règles **actuelles** sur le web (pas de mémoire) : docs.crazygames.com (exigences, SDK, tailles des images, « Basic » puis « Full launch ») et l'aide d'itch.io pour un jeu HTML.
4. Écrire `jeux/<nom>/promo/crazygames.md` et `itchio.md` : chaque champ du formulaire dans l'ordre de la page, avec la valeur exacte à coller (titre anglais, accroche, descriptions FR et EN, tags, catégorie, contrôles), et les images aux tailles exactes à partir de vraies captures.
5. itch.io : HTML, joué dans le navigateur, cadre 844 x 390, « Mobile friendly », paysage, bouton plein écran, paiement « No payments » (ou « Donations » si le compte est celui d'un parent), contenu fait avec l'IA déclaré honnêtement.
6. Si la session a le navigateur (Claude in Chrome) et que la personne est connectée : remplir les formulaires et téléverser, **et s'arrêter avant le dernier bouton**. Sinon : guider la personne champ par champ.
7. Après la mise en ligne : liens et date dans `jeux/<nom>/fiche.md` (section « En ligne »).

## Partie humaine (une fois par compte, Claude donne chaque clic)

- Créer les comptes itch.io et CrazyGames (developer.crazygames.com).
- Comptes : un parent ouvre, signe et encaisse tout compte qui touche de l'argent (CrazyGames, Poki, Playgama, PayPal, DevEx) ; itch.io gratuit (« No payments ») demande seulement son accord. Détail et sources : [recherche/mineurs.md](recherche/mineurs.md).
- Cliquer « Envoyer » ou « Publier ».
- Coller à Claude les courriels de réponse des portails.
