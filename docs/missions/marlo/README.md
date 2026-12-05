# Marlo et la pêche miraculeuse : de la fiche à la sortie

Le jeu n°3 (fiche : `jeux/marlo/fiche.md`). **Fiche validée par Jorys le 5 décembre 2026. P1, P2, P3 et P4 faites le même soir en une session (la base jouable, formes simples) : la suite commence à P5 et P6.** Ensuite, ces missions passent **après celles de Tatou et de Zou** : dans ta voie, tu ne prends une mission P que si tes missions Tatou et Zou restantes attendent quelque chose. Personne ne lance rien automatiquement : chacun colle sa phrase quand il a du temps.

Ce qui se réutilise : le cœur commun (`commun/coeur/` : jour, coffre, album, défis, hors ligne ; P1 y monte la météo de Zou, le jour et la nuit, les attentes des pubs), le web commun (`commun/web/` : fenêtre, compteurs, bulles, textes, sauvegarde, son, zip), les portails et leurs pubs (`commun/portails/`), la découpe d'images (`outils/images/`), et la forme de Zou (`jeux/zou/`) qu'on imite sans l'importer. **Tatou et Zou ne sont jamais rebranchés ni modifiés par ces missions.**

## L'ordre

Une mission = une session (environ 1 à 2 heures de Claude, moins de la moitié d'une limite de 5 h).

| Vague | Mission | Voie | Après |
|---|---|---|---|
| 0 | **Jorys valide la fiche**, puis fait les 9 images ChatGPT ([les textes](../../../jeux/marlo/promo/images-chatgpt.md)) | humain | — |
| 1 | ✅ [P1 : le cœur commun grandit](P1-coeur-commun.md) | Paulin | la fiche validée |
| 1 | ✅ [P2 : les mots et le nom](P2-textes.md) | Jorys B | la fiche validée |
| 2 | ✅ [P3 : le cœur de la pêche](P3-coeur-peche.md) | Paulin | P1 |
| 2 | ✅ [P4 : la pêche à l'écran](P4-web-peche.md) | Romain | P1 (P3 en `provisoire.ts` s'il n'est pas fusionné) |
| 2 | [P5 : les sons, et le test préparé](P5-sons.md) | Jorys B | P4 |
| 3 | [P6 : légendaires, variantes, carnet, défis et pubs](P6-coeur-collection.md) | Paulin | P3 |
| 3 | [P7 : le temps, le carnet, les défis et les pubs à l'écran](P7-web-vie.md) | Romain | P6, P4, P2 |
| 3 | [P8 : les images ChatGPT dans le jeu](P8-images.md) | Romain | P7, les 9 images |
| 4 | **Vous trois jouez** 15 minutes, puis 5 minutes le lendemain | humains | P8 |
| 4 | [P9 : le réglage après le test](P9-reglage.md) | Paulin | vos retours |
| 5 | [P10 : prêt pour les portails](P10-sortie.md) | Jorys B | P9, la J10 de Zou (publication en pause) |
| 5 | **Le parent clique « Publier »** | humain | P10 |
| 6 | [P11 : la Grotte de cristal](P11-semaine-2.md) | Paulin | la mise en ligne (fusion à J+7) |
| 6 | [P12 : 7 jours après, la décision](P12-decision.md) | Jorys B | 7 jours en ligne |

## Qui colle quoi, dans l'ordre

Chacun ouvre Claude Code sur **usine-jeux**, une **session neuve** par ligne, règle le modèle et l'effort (`/model opus` ou `/model sonnet`, puis `/effort low`, `/effort medium` ou `/effort high`), et colle la phrase. Une ligne ne se lance que quand la colonne « Quand » est vraie.

| Qui | Quand | Réglage | À coller |
|---|---|---|---|
| Jorys | maintenant | — | Lire `jeux/marlo/fiche.md`, puis dire « fiche de Marlo validée » (ou ce qu'il faut changer) dans le projet Claude. |
| Jorys | fiche validée, quota ChatGPT (≈ 10 min) | ChatGPT, conversation neuve | Les 9 planches de [images-chatgpt.md](../../../jeux/marlo/promo/images-chatgpt.md), envoyées dans le projet Claude. |
| Paulin | fiche validée, ses missions Tatou et Zou attendent | Opus · moyen | `Je suis Paulin. Fais la mission Marlo P1 (docs/missions/marlo/P1-coeur-commun.md).` |
| Jorys B | fiche validée | Sonnet · moyen | `Je suis Jorys B. Fais la mission Marlo P2 (docs/missions/marlo/P2-textes.md).` |
| Paulin | P1 fusionnée | Opus · élevé | `Je suis Paulin. Fais la mission Marlo P3 (docs/missions/marlo/P3-coeur-peche.md).` |
| Romain | P1 fusionnée (en même temps que P3) | Opus · moyen | `Je suis Romain. Fais la mission Marlo P4 (docs/missions/marlo/P4-web-peche.md).` |
| Jorys B | P4 fusionnée | Sonnet · moyen | `Je suis Jorys B. Fais la mission Marlo P5 (docs/missions/marlo/P5-sons.md).` |
| Paulin | P3 fusionnée | Opus · élevé | `Je suis Paulin. Fais la mission Marlo P6 (docs/missions/marlo/P6-coeur-collection.md).` |
| Romain | P2, P4 et P6 fusionnées | Opus · moyen | `Je suis Romain. Fais la mission Marlo P7 (docs/missions/marlo/P7-web-vie.md).` |
| Romain | P7 fusionnée et les 9 planches reçues | Sonnet · moyen | `Je suis Romain. Fais la mission Marlo P8 (docs/missions/marlo/P8-images.md).` |
| Vous trois | P8 fusionnée | version jouable demandée au projet Claude | Le test de `docs/tests/marlo-test-a-trois.md` : 15 minutes sans aide, 5 minutes le lendemain, notes collées dans le projet. |
| Paulin | les trois tests notés | Sonnet · moyen | `Je suis Paulin. Fais la mission Marlo P9 (docs/missions/marlo/P9-reglage.md).` |
| Jorys B | P9 fusionnée, et Jorys rouvre les sorties | Sonnet · moyen | `Je suis Jorys B. Fais la mission Marlo P10 (docs/missions/marlo/P10-sortie.md).` |
| Le parent | P10 fusionnée | — | Les clics « Publier » écrits par P10 dans `journal/demandes.md`. |
| Paulin | le jeu en ligne | Sonnet · faible | `Je suis Paulin. Fais la mission Marlo P11 (docs/missions/marlo/P11-semaine-2.md).` |
| Jorys B | 7 jours en ligne, chiffres des portails en main | Sonnet · moyen | `Je suis Jorys B. Fais la mission Marlo P12 (docs/missions/marlo/P12-decision.md).` puis colle les chiffres |

Total : 12 sessions de Claude (Paulin 5, Romain 3, Jorys B 4), environ 2 à 3 soirées par personne, plus les images et le test. Opus pour ce qui invente des règles ou un écran neuf (P1, P3, P4, P6, P7), Sonnet pour ce qui suit une méthode déjà rodée (textes, sons, images, réglage, sortie). Une mission ratée : session neuve, un cran au-dessus (Sonnet → Opus, moyen → élevé), jamais extra ni max.

## Ce que chaque mission respecte

- La fiche fait foi ; un doute se tranche avec elle et s'écrit dans la pull request, sans question à la personne.
- Contrôle vert (`npm run verifier`), tu fusionnes, tu t'arrêtes. Une action humaine s'écrit clic par clic dans `journal/demandes.md`, section « Pour Jorys B ».
