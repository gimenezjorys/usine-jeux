# Brosso et la ferme aux lucioles : de la fiche à la sortie

Le jeu n°4 (fiche : `jeux/brosso/fiche.md`). **Fait par Romain tout seul** (choix de Jorys, 8 déc.) : de la fiche à la publication, toutes les missions sont dans sa voie, `jeux/brosso/` en entier lui est prêté, et **la fiche est validée par Romain** (8 déc.). Ce qui manque à `commun/` passe par une DEMANDE à Paulin, avec une version dans `jeux/brosso/` en attendant (N1). Chaque mission N se prend avec `Je suis Romain. Fais ma prochaine mission.` (la première case vide de sa voie), une session neuve par mission.

Ce qui se réutilise : le cœur commun (`commun/coeur/` : jour et nuit, coffre, album, défis, hors ligne, attentes des pubs, renaissance), le web commun (`commun/web/` : fenêtre, compteurs, bulles, textes, sauvegarde, son, renaissance, zip), les portails et leurs pubs (`commun/portails/`), la découpe d'images (`outils/images/`), et la forme de Marlo (`jeux/marlo/`) qu'on imite sans l'importer. **Tatou, Zou et Marlo ne sont jamais rebranchés ni modifiés par ces missions.**

> **EN PAUSE (Jorys, 8 déc. 23 h) : ne pas publier Brosso** pour l'instant, ni CrazyGames, ni itch.io, ni aucun portail, tant que Jorys ne l'a pas levé ici. N8 et N9 peuvent se faire ; aucun clic « Publier » ni « Submit ».

## L'ordre

Une mission = une session (environ 1 à 2 heures de Claude, moins de la moitié d'une limite de 5 h).

| Vague | Mission | Après |
|---|---|---|
| 0 | ✅ Fiche validée par Romain (8 déc.) ; **Romain fait les 9 images ChatGPT** ([les textes](../../../jeux/brosso/promo/images-chatgpt.md)) quand il a du quota | — |
| 1 | [N1 : les vagues et la journée en temps de jeu](N1-vagues.md) | tout de suite |
| 1 | [N2 : les mots et le nom](N2-textes.md) | tout de suite |
| 2 | [N3 : le cœur de la ferme et de la nuit](N3-coeur-ferme-nuit.md) | N1 |
| 2 | [N4 : la ferme et la nuit à l'écran](N4-web-ferme-nuit.md) | N3 |
| 2 | [N5 : les sons, et le test préparé](N5-sons.md) | N4 |
| 3 | [N6 : Grignotes spéciales, pleine lune, carnet, défis, pubs et renaissance](N6-coeur-collection.md) | N3 |
| 3 | [N7 : la pleine lune, le carnet, les défis, les pubs et la renaissance à l'écran](N7-web-vie.md) | N6, N4, N2 |
| 3 | [N8 : les images ChatGPT dans le jeu](N8-images.md) | N7, les 9 images |
| 4 | **Test** : Romain (et Jorys, Paulin s'ils veulent) jouent 15 minutes, puis 5 minutes le lendemain | N8 |
| 4 | [N9 : le réglage après le test](N9-reglage.md) | les retours |
| 5 | [N10 : prêt pour les portails](N10-sortie.md) | N9 |
| 5 | **Le parent clique « Publier »** : EN PAUSE, Jorys ne veut pas de publication pour l'instant | N10, et l'accord de Jorys |
| 6 | [N11 : le Marais aux nénuphars](N11-semaine-2.md) | la mise en ligne (fusion à J+7) |
| 6 | [N12 : 7 jours après, la décision](N12-decision.md) | 7 jours en ligne |

## Qui colle quoi, dans l'ordre

Romain ouvre Claude Code sur **usine-jeux**, une **session neuve** par ligne, règle le modèle et l'effort (`/model opus` ou `/model sonnet`, puis `/effort low`, `/effort medium` ou `/effort high`), et colle la phrase. Une ligne ne se lance que quand la colonne « Quand » est vraie.

| Quand | Réglage | À coller |
|---|---|---|
| maintenant, quota ChatGPT (≈ 10 min) | ChatGPT, conversation neuve | Les 9 planches de [images-chatgpt.md](../../../jeux/brosso/promo/images-chatgpt.md), envoyées dans le projet Claude. |
| maintenant | Opus · moyen | `Je suis Romain. Fais ma prochaine mission.` (N1) |
| N1 fusionnée | Sonnet · moyen | `Je suis Romain. Fais ma prochaine mission.` (N2) |
| N2 fusionnée | Opus · élevé | `Je suis Romain. Fais ma prochaine mission.` (N3) |
| N3 fusionnée | Opus · moyen | `Je suis Romain. Fais ma prochaine mission.` (N4) |
| N4 fusionnée | Sonnet · moyen | `Je suis Romain. Fais ma prochaine mission.` (N5) |
| N5 fusionnée | Opus · élevé | `Je suis Romain. Fais ma prochaine mission.` (N6) |
| N6 fusionnée | Opus · moyen | `Je suis Romain. Fais ma prochaine mission.` (N7) |
| N7 fusionnée et les 9 planches reçues | Sonnet · moyen | `Je suis Romain. Fais ma prochaine mission.` (N8) |
| N8 fusionnée | version jouable demandée au projet Claude | Le test de `docs/tests/brosso-test-a-trois.md` : 15 minutes sans aide, 5 minutes le lendemain, notes collées dans le projet. |
| les tests notés | Sonnet · moyen | `Je suis Romain. Fais ma prochaine mission.` (N9) |
| N9 fusionnée | Sonnet · moyen | `Je suis Romain. Fais ma prochaine mission.` (N10) |
| N10 fusionnée **et pause levée par Jorys** (le parent) | — | Les clics « Publier » écrits par N10 dans `journal/demandes.md`. |
| le jeu en ligne | Sonnet · faible | `Je suis Romain. Fais ma prochaine mission.` (N11) |
| 7 jours en ligne, chiffres des portails en main | Sonnet · moyen | `Je suis Romain. Fais ma prochaine mission.` (N12, puis colle les chiffres) |

Total : 12 sessions de Claude pour Romain (environ 5 à 6 soirées), plus les images et le test. Opus pour ce qui invente des règles ou un écran neuf (N1, N3, N4, N6, N7), Sonnet pour ce qui suit une méthode déjà rodée (textes, sons, images, réglage, sortie). Deux petites missions qui tiennent dans une session peuvent se faire ensemble (N2 + N5, N9 + N10). Une mission ratée : session neuve, un cran au-dessus (Sonnet → Opus, moyen → élevé), jamais extra ni max.

## Ce que chaque mission respecte

- La fiche fait foi ; un doute se tranche avec elle et s'écrit dans la pull request, sans question à la personne.
- Contrôle vert (`npm run verifier`), tu fusionnes, tu t'arrêtes. Une action humaine s'écrit clic par clic dans `journal/demandes.md`, section « Pour Romain ».
