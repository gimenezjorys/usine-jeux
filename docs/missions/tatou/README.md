# Tatou : du test à la sortie

La suite après le test de fin de jeu (2 décembre). Le but : un Tatou **beau, amusant et sans bug**, en ligne sur itch.io et CrazyGames, puis la décision Roblox prise sur de vrais chiffres. Pas de nouveau jeu avant la fin de cette phase.

## Ce que chaque mission de cette phase respecte

- **Le rapport du test** : le fichier le plus récent de `docs/tests/` dont le nom contient `test` ou `fin` (par exemple `docs/tests/test-fin-de-jeu-2026-12-02.md`). Tu n'y lis que les problèmes de ta voie (cherche le nom de ta voie ou tes dossiers). S'il n'est pas encore dans main : prends à la place les problèmes de ta voie dans `docs/tests/audit-complet-2026-12-02.md` qui ne sont pas encore corrigés, et note-le dans la pull request.
- **Aucune question à la personne pendant la mission** : tu tranches avec la fiche (`jeux/tatou/fiche.md`) et la planche (`jeux/tatou/promo/style.md`), et tu écris ton choix dans la pull request.
- **Fini** : contrôle vert, tu fusionnes, tu t'arrêtes. Une action humaine s'écrit clic par clic dans `journal/demandes.md`, section « Pour Jorys B ».

## L'ordre

| Étape | Mission | Voie | Après |
|---|---|---|---|
| 0 | Test de fin de jeu (lancé) | — | — |
| 0 | M1 : le web sur le vrai cœur | Romain | — |
| 0 | M5 : la planche de style | Jorys B | — (PR #30) |
| 1 | [T1 : cœur, corrections et fin de partie](T1-coeur-corrections.md) | Paulin | le test |
| 1 | [T2 : web, corrections et premier lancement](T2-web-corrections.md) | Romain | M1, le test |
| 2 | **Jorys fait les 8 images** dans ChatGPT ([les textes](../../../jeux/tatou/promo/images-chatgpt.md)) | humain | — (dès maintenant) |
| 2 | [G : les images ChatGPT dans le jeu](G-images.md) | Romain | T2, les images |
| 2 | M5 : l'habillage | Romain | G |
| 3 | [B1 animation de casse](B1-animation-casse.md), [B2 cœur revenir](B2-coeur-revenir.md), [B3 les mots](B3-textes.md) | Romain, Paulin, Jorys B | — (vague 1, 3 décembre) |
| 3 | [B5 écran revenir](B5-ecran-revenir.md), [B4 pubs](B4-pubs.md), [B6 sons](B6-sons.md) | Romain, Paulin, Jorys B | vague 1 |
| 3 | [T3 : le test à trois, préparé](T3-test-a-trois.md) | Jorys B | l'habillage |
| 3 | **Vous trois jouez** (15 min chacun, puis 5 min le lendemain) | humains | T3, vague 2 |
| 4 | [T4 : les retours deviennent des retouches](T4-retours.md) | Jorys B | vos retours |
| 5 | [R1 : les fêtes une à la fois](retouches/R1-fetes-une-a-la-fois.md) | Romain | T4 |
| 5 | [R2 : les deux planches refaites](retouches/R2-deux-planches.md) | Romain | les 2 planches de Jorys |
| 5 | [T5 : le réglage final](T5-reglage-final.md) | Paulin | T4 |
| 6 | [B7 : prêt pour CrazyGames](B7-crazygames.md) | Romain | T5 |
| 6 | [Tatou sortie](../jeux/tatou-sortie.md) (mise à jour pour cette phase) | Jorys B | toute l'étape 5, B7 |
| 6 | **Le parent clique « Publier »** | humain | la sortie |
| 7 | [T6 : la couche de la semaine 2](T6-semaine-2.md) | Paulin | la sortie |
| 8 | [T7 : 7 jours après, la décision Roblox](T7-decision-roblox.md) | Jorys B | 7 jours en ligne |
| 8 | **Décision à trois** : abandonner, améliorer ou porter | humains | T7 |
