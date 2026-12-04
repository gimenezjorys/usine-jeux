# Zou et le jardin fou : de la fiche à la sortie

Le jeu n°2 (fiche : `jeux/zou/fiche.md`). **Fiche validée par Jorys le 4 décembre.** Ces missions passent **après celles de Tatou** : dans ta voie, une mission Tatou qui peut se faire passe d'abord ; tu ne prends une mission J que si toutes tes missions Tatou restantes attendent quelque chose (le test à trois, T4…). Personne ne lance rien automatiquement : chacun colle sa phrase quand il a du temps.

Ce qui se réutilise de Tatou : le cœur commun (`commun/coeur/`), le web commun (`commun/web/` : bouton, textes, sauvegarde, sons en code, zip), les portails et leurs pubs (`commun/portails/`), la découpe d'images (`outils/images/`), et les idées déjà codées dans `jeux/tatou/` (coffre et filon du jour, album, défis, fenêtres, tutoriel), que J1 et J5 font monter dans le commun pour ce jeu et les suivants. **Tatou n'est jamais rebranché ni modifié par ces missions.**

## L'ordre

Une mission = une session (environ 1 à 2 heures de Claude, moins de la moitié d'une limite de 5 h). Trois vagues ; dans une vague, les trois voies avancent en même temps.

| Vague | Mission | Voie | Après |
|---|---|---|---|
| 0 | **Jorys valide la fiche** et fait les 10 images ChatGPT ([les textes](../../../jeux/zou/promo/images-chatgpt.md)) | humain | — |
| 1 | [J1 : le cœur commun grandit](J1-coeur-commun.md) | Paulin | la fiche validée |
| 1 | [J3 : les mots et le nom](J3-textes.md) | Jorys B | la fiche validée |
| 2 | [J2 : le cœur du jardin](J2-coeur-jardin.md) | Paulin | J1 |
| 2 | [J5 : le jardin à l'écran](J5-web-jardin.md) | Romain | J1 (J2 en `provisoire.ts` s'il n'est pas fusionné) |
| 2 | [J6 : les sons du jardin](J6-sons.md) | Jorys B | J5 |
| 3 | [J4 : croisements, mutations, météo](J4-coeur-mutations.md) | Paulin | J2 |
| 3 | [J7 : la météo, l'album, les défis et les pubs à l'écran](J7-web-vie.md) | Romain | J4, J5, J3 |
| 3 | [J8 : les images ChatGPT dans le jeu](J8-images.md) | Romain | J7, les 10 images |
| 4 | **Vous trois jouez** 15 minutes, puis 5 minutes le lendemain (comme pour Tatou) | humains | J8 |
| 4 | [J9 : le réglage après le test](J9-reglage.md) | Paulin | vos retours |
| 5 | [J10 : prêt pour les portails](J10-sortie.md) | Jorys B | J9, la B7 de Tatou |
| 5 | **Le parent clique « Publier »** | humain | J10 |
| 6 | [J11 : le Jardin des nuages](J11-semaine-2.md) | Paulin | la mise en ligne (fusion à J+7) |
| 6 | [J12 : 7 jours après, la décision](J12-decision.md) | Jorys B | 7 jours en ligne |

## Qui colle quoi, dans l'ordre

Chacun ouvre Claude Code sur **usine-jeux**, une **session neuve** par ligne, règle le modèle et l'effort (`/model opus` ou `/model sonnet`, puis `/effort medium` ou `/effort high`), et colle la phrase. Une ligne ne se lance que quand la colonne « Quand » est vraie.

| Qui | Quand | Réglage | À coller |
|---|---|---|---|
| Jorys | maintenant | — | Lire la fiche, puis dire « fiche de Zou validée » (ou ce qu'il faut changer) dans le projet Claude. |
| Jorys | dès qu'il a du quota ChatGPT (≈ 2 min) | ChatGPT, même conversation | Planches 1 à 9 reçues le 4 déc. **Reste la planche 10** (`10-fonds.png`) de [images-chatgpt.md](../../../jeux/zou/promo/images-chatgpt.md), à envoyer dans le projet Claude. |
| Paulin | fiche validée, et ses missions Tatou attendent | Opus · moyen | `Je suis Paulin. Fais la mission Zou J1 (docs/missions/zou/J1-coeur-commun.md).` |
| Jorys B | fiche validée, et ses missions Tatou attendent | Sonnet · moyen | `Je suis Jorys B. Fais la mission Zou J3 (docs/missions/zou/J3-textes.md).` |
| Paulin | J1 fusionnée | Opus · élevé | `Je suis Paulin. Fais la mission Zou J2 (docs/missions/zou/J2-coeur-jardin.md).` |
| Romain | J1 fusionnée (en même temps que J2) | Opus · moyen | `Je suis Romain. Fais la mission Zou J5 (docs/missions/zou/J5-web-jardin.md).` |
| Paulin | J2 fusionnée | Opus · élevé | `Je suis Paulin. Fais la mission Zou J4 (docs/missions/zou/J4-coeur-mutations.md).` |
| Jorys B | J5 fusionnée | Opus · moyen | `Je suis Jorys B. Fais la mission Zou J6 (docs/missions/zou/J6-sons.md).` |
| Romain | J3, J4 et J5 fusionnées | Opus · moyen | `Je suis Romain. Fais la mission Zou J7 (docs/missions/zou/J7-web-vie.md).` |
| Romain | la planche 10 reçue (le reste de J8 est fait) | Opus · moyen | `Je suis Romain. Fais la mission Zou J8 (docs/missions/zou/J8-images.md).` |
| Vous trois | dès maintenant (images dans le jeu le 4 déc.) | version jouable demandée au projet Claude | Le test de `docs/tests/zou-test-a-trois.md` : 15 minutes sans aide, 5 minutes le lendemain, notes collées dans le projet. |
| Paulin | les trois tests notés | Sonnet · moyen | `Je suis Paulin. Fais la mission Zou J9 (docs/missions/zou/J9-reglage.md).` |
| Jorys B | J9 fusionnée et la B7 de Tatou faite | Sonnet · moyen | `Je suis Jorys B. Fais la mission Zou J10 (docs/missions/zou/J10-sortie.md).` |
| Le parent | J10 fusionnée | — | Les clics « Publier » écrits par J10 dans `journal/demandes.md`. |
| Paulin | le jeu en ligne | Sonnet · faible | `Je suis Paulin. Fais la mission Zou J11 (docs/missions/zou/J11-semaine-2.md).` |
| Jorys B | 7 jours en ligne, chiffres des portails en main | Sonnet · moyen | `Je suis Jorys B. Fais la mission Zou J12 (docs/missions/zou/J12-decision.md).` puis colle les chiffres |

Total : 12 sessions de Claude (Paulin 5, Romain 3, Jorys B 4), environ 2 à 3 soirées par personne, plus les images et le test. Une mission ratée : session neuve, un cran au-dessus (Sonnet → Opus, moyen → élevé), jamais extra ni max.

## Ce que chaque mission respecte

- La fiche fait foi ; un doute se tranche avec elle et s'écrit dans la pull request, sans question à la personne.
- Contrôle vert (`npm run verifier`), tu fusionnes, tu t'arrêtes. Une action humaine s'écrit clic par clic dans `journal/demandes.md`, section « Pour Jorys B ».
