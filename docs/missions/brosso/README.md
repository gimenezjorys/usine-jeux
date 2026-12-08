# Brosso et la ferme aux lucioles : de la fiche à la sortie

Le jeu n°4 (fiche : `jeux/brosso/fiche.md`). **Fiche à valider par Jorys : personne ne lance une mission N avant.** Ensuite, ces missions passent **après celles de Tatou, de Zou et de Marlo** : dans ta voie, tu ne prends une mission N que si tes missions des jeux précédents attendent quelque chose. Personne ne lance rien automatiquement : chacun colle sa phrase quand il a du temps.

Ce qui se réutilise : le cœur commun (`commun/coeur/` : jour et nuit, coffre, album, défis, hors ligne, attentes des pubs, renaissance ; N1 y ajoute les vagues), le web commun (`commun/web/` : fenêtre, compteurs, bulles, textes, sauvegarde, son, renaissance, zip), les portails et leurs pubs (`commun/portails/`), la découpe d'images (`outils/images/`), et la forme de Marlo (`jeux/marlo/`) qu'on imite sans l'importer. **Tatou, Zou et Marlo ne sont jamais rebranchés ni modifiés par ces missions.**

## L'ordre

Une mission = une session (environ 1 à 2 heures de Claude, moins de la moitié d'une limite de 5 h).

| Vague | Mission | Voie | Après |
|---|---|---|---|
| 0 | **Jorys valide la fiche**, puis fait les 9 images ChatGPT ([les textes](../../../jeux/brosso/promo/images-chatgpt.md)) | humain | — |
| 1 | [N1 : le cœur commun grandit (les vagues)](N1-coeur-commun.md) | Paulin | la fiche validée |
| 1 | [N2 : les mots et le nom](N2-textes.md) | Jorys B | la fiche validée |
| 2 | [N3 : le cœur de la ferme et de la nuit](N3-coeur-ferme-nuit.md) | Paulin | N1 |
| 2 | [N4 : la ferme et la nuit à l'écran](N4-web-ferme-nuit.md) | Romain | N1 (N3 en `provisoire.ts` s'il n'est pas fusionné) |
| 2 | [N5 : les sons, et le test préparé](N5-sons.md) | Jorys B | N4 |
| 3 | [N6 : Grignotes spéciales, pleine lune, carnet, défis, pubs et renaissance](N6-coeur-collection.md) | Paulin | N3 |
| 3 | [N7 : la pleine lune, le carnet, les défis, les pubs et la renaissance à l'écran](N7-web-vie.md) | Romain | N6, N4, N2 |
| 3 | [N8 : les images ChatGPT dans le jeu](N8-images.md) | Romain | N7, les 9 images |
| 4 | **Vous trois jouez** 15 minutes, puis 5 minutes le lendemain | humains | N8 |
| 4 | [N9 : le réglage après le test](N9-reglage.md) | Paulin | vos retours |
| 5 | [N10 : prêt pour les portails](N10-sortie.md) | Jorys B | N9, la P10 de Marlo |
| 5 | **Le parent clique « Publier »** | humain | N10 |
| 6 | [N11 : le Marais aux nénuphars](N11-semaine-2.md) | Paulin | la mise en ligne (fusion à J+7) |
| 6 | [N12 : 7 jours après, la décision](N12-decision.md) | Jorys B | 7 jours en ligne |

## Qui colle quoi, dans l'ordre

Chacun ouvre Claude Code sur **usine-jeux**, une **session neuve** par ligne, règle le modèle et l'effort (`/model opus` ou `/model sonnet`, puis `/effort low`, `/effort medium` ou `/effort high`), et colle la phrase. Une ligne ne se lance que quand la colonne « Quand » est vraie.

| Qui | Quand | Réglage | À coller |
|---|---|---|---|
| Jorys | maintenant | lire la fiche (10 min) | Valider `jeux/brosso/fiche.md` : dans une session, « Je suis Jorys B. La fiche de Brosso est validée » (ou les changements voulus). |
| Jorys | la fiche validée, quota ChatGPT (≈ 10 min) | ChatGPT, conversation neuve | Les 9 planches de [images-chatgpt.md](../../../jeux/brosso/promo/images-chatgpt.md), envoyées dans le projet Claude. |
| Paulin | la fiche validée | Opus · moyen | `Je suis Paulin. Fais la mission Brosso N1 (docs/missions/brosso/N1-coeur-commun.md).` |
| Jorys B | la fiche validée | Sonnet · moyen | `Je suis Jorys B. Fais la mission Brosso N2 (docs/missions/brosso/N2-textes.md).` |
| Paulin | N1 fusionnée | Opus · élevé | `Je suis Paulin. Fais la mission Brosso N3 (docs/missions/brosso/N3-coeur-ferme-nuit.md).` |
| Romain | N1 fusionnée | Opus · moyen | `Je suis Romain. Fais la mission Brosso N4 (docs/missions/brosso/N4-web-ferme-nuit.md).` |
| Jorys B | N4 fusionnée | Sonnet · moyen | `Je suis Jorys B. Fais la mission Brosso N5 (docs/missions/brosso/N5-sons.md).` |
| Paulin | N3 fusionnée | Opus · élevé | `Je suis Paulin. Fais la mission Brosso N6 (docs/missions/brosso/N6-coeur-collection.md).` |
| Romain | N2, N4 et N6 fusionnées | Opus · moyen | `Je suis Romain. Fais la mission Brosso N7 (docs/missions/brosso/N7-web-vie.md).` |
| Romain | N7 fusionnée et les 9 planches reçues | Sonnet · moyen | `Je suis Romain. Fais la mission Brosso N8 (docs/missions/brosso/N8-images.md).` |
| Vous trois | N8 fusionnée | version jouable demandée au projet Claude | Le test de `docs/tests/brosso-test-a-trois.md` : 15 minutes sans aide, 5 minutes le lendemain, notes collées dans le projet. |
| Paulin | les trois tests notés | Sonnet · moyen | `Je suis Paulin. Fais la mission Brosso N9 (docs/missions/brosso/N9-reglage.md).` |
| Jorys B | N9 et la P10 de Marlo fusionnées | Sonnet · moyen | `Je suis Jorys B. Fais la mission Brosso N10 (docs/missions/brosso/N10-sortie.md).` |
| Le parent | N10 fusionnée | — | Les clics « Publier » écrits par N10 dans `journal/demandes.md`. |
| Paulin | le jeu en ligne | Sonnet · faible | `Je suis Paulin. Fais la mission Brosso N11 (docs/missions/brosso/N11-semaine-2.md).` |
| Jorys B | 7 jours en ligne, chiffres des portails en main | Sonnet · moyen | `Je suis Jorys B. Fais la mission Brosso N12 (docs/missions/brosso/N12-decision.md).` puis colle les chiffres |

Total : 12 sessions de Claude (Paulin 5, Romain 3, Jorys B 4), environ 2 à 3 soirées par personne, plus la validation, les images et le test. Opus pour ce qui invente des règles ou un écran neuf (N1, N3, N4, N6, N7), Sonnet pour ce qui suit une méthode déjà rodée (textes, sons, images, réglage, sortie). Une mission ratée : session neuve, un cran au-dessus (Sonnet → Opus, moyen → élevé), jamais extra ni max.

## Ce que chaque mission respecte

- La fiche fait foi ; un doute se tranche avec elle et s'écrit dans la pull request, sans question à la personne.
- Contrôle vert (`npm run verifier`), tu fusionnes, tu t'arrêtes. Une action humaine s'écrit clic par clic dans `journal/demandes.md`, section « Pour Jorys B ».
