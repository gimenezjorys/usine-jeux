# Tatou T4 : les retours deviennent des retouches

Voie : Jorys B · Opus 5.5, moyen. Après le test à trois (les tableaux de `docs/tests/tatou-test-a-trois.md` remplis, ou collés par la personne dans le message de lancement).

## But
Les retours des trois testeurs sont classés, et chacun devient une petite mission claire dans la bonne voie, prête à coller.

## À lire
`docs/tests/tatou-test-a-trois.md`, `jeux/tatou/fiche.md`, `docs/missions/tatou/README.md`.

## À faire
1. En haut de `docs/tests/tatou-test-a-trois.md`, la synthèse : ce qui revient chez 2 testeurs ou plus d'abord, puis le reste ; la moyenne de chaque question ; les 3 moments « je ne sais pas quoi faire » les plus graves.
2. Trier chaque retour : **bug** (on corrige), **clarté** (on explique mieux), **rythme** (pour T5, Paulin), **envie** (une IDÉE hors fiche : dans `journal/demandes.md`, pas de mission).
3. Au plus **6 retouches**, une par fichier `docs/missions/tatou/retouches/R<n>-<nom>.md`, au format de ce dossier (Voie, modèle, But, À lire, À faire, Fichiers touchés, Fini quand), chacune faisable en une session. Les retours de rythme vont dans T5 (ajoute-les dans `T5-reglage-final.md`, partie « Retours du test »).
4. Les lignes des retouches dans le tableau de `docs/missions/tatou/README.md` (étape 5) et dans `docs/missions/README.md`.

## Points déjà connus (à mettre dans les retouches même si aucun testeur n'en parle)
- **Bannières qui se chevauchent** (Romain) : quand plusieurs fêtes tombent ensemble, « Nouveau minerai » couvre la couche et le record, « +1 Cuivre » couvre le compteur du sac, la bulle du tutoriel s'affiche en même temps que « Défi réussi ! ». Voir la capture `5-argile.png` de `node docs/tests/tatou-au-doigt.ts` et la DEMANDE de la section Romain de `journal/demandes.md`. Attendu : une file d'attente (une fête à la fois, la suivante après la fin de la précédente), le tutoriel jamais en même temps qu'une fête.
- **Les 2 planches ChatGPT refaites** (Romain, retouche « images ») : `3-cases` et `8-couverture`, si Jorys les a envoyées (dans `jeux/tatou/promo/images/recues/`) ; même découpe que la mission G. Pas encore reçues : la retouche le dit et garde le dessin actuel.
- **L'écoute des sons** (B6, cases de la section « Pour Jorys B » de `journal/demandes.md`) : chaque case non cochée ou son jugé trop fort devient une ligne de réglage dans `jeux/tatou/web/apparence.json`, section `sons` (retouche Jorys B).
- **Le vieux script d'audit** `docs/tests/audit-2/partie.ts` (15 ÉCHEC dus aux nouvelles règles, pas des bugs) : le marquer « archive » en tête du fichier et retirer la NOTE des demandes (toi, sans retouche).

## Fichiers touchés
`docs/tests/tatou-test-a-trois.md`, `docs/missions/tatou/**`, `docs/missions/README.md`, `journal/demandes.md`.

## Fini quand
Les retouches fusionnées. Ta réponse finale donne les phrases à coller, une par ligne, avec le compte, le modèle et l'effort. Tu t'arrêtes.
