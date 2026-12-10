# Suivi des missions

Le tableau de bord. Les règles : [CLAUDE.md](../../CLAUDE.md). Choisir un jeu : [idees/grille.md](../idees/grille.md).

## Lancer une mission

1. Ouvre une **session neuve** (une mission = une session).
2. Règle le modèle et l'effort de la ligne : `/model sonnet` ou `/model opus`, puis `/effort low`, `/effort medium` ou `/effort high`.
3. Colle : `Je suis <Jorys A | Jorys B | Romain | Paulin>. Fais ma prochaine mission.`

Chaque voie prend ses missions de haut en bas. Les voies avancent en même temps : un nom qui n'est pas encore dans main se remplace par un `provisoire.ts`. L'auteur coche sa case dans la pull request de sa mission.

## Qui colle quoi maintenant (5 décembre 2026)

**Tatou et Zou sont construits** : toutes les missions de construction sont fusionnées (Tatou R1, R2, T5 ; Zou J8, J9 ; planches 3, 8 et 10 dans le jeu). Vérifié le 5 déc. : `verifier` vert (195 tests), `tatou-au-doigt` et `zou-au-doigt` OK. **5 déc. : B7 et J10 faits, les deux jeux sont prêts à envoyer** (fiches, zips, images, contrôle CrazyGames). Reste le clic humain (comptes tenus par un parent, « Publier » et « Submit » : `journal/demandes.md`, section Jorys B), puis, une fois en ligne : Tatou sortie (liens dans la fiche), T6, T7, J11, J12.

| Qui | À faire |
|---|---|
| Romain | `Je suis Romain. Fais ma prochaine mission.` : le jeu n°4, **Brosso et la ferme aux lucioles**, qu'il fait **tout seul** ; **publication en pause (Jorys, 8 déc.) : ne pas publier** ; fiche validée par lui le 8 déc. ; ses missions N1 à N12, une par session : [brosso/README.md](brosso/README.md). En parallèle, quand il a du quota ChatGPT : les 9 planches de [images-chatgpt.md](../../jeux/brosso/promo/images-chatgpt.md). |
| Jorys (humain) | Écouter Tatou et Zou 2 minutes chacun (cases dans `journal/demandes.md`, section Jorys B). Le test à trois n'est pas fait (choix du 4 déc.). |
| Jorys (humain) | Marlo (jeu n°3) : fiche validée et base jouable faite le 5 déc. (P1 à P4). Faire les 9 planches de [images-chatgpt.md](../../jeux/marlo/promo/images-chatgpt.md) ; ensuite P5 (Jorys B) et P6 (Paulin) : [marlo/README.md](marlo/README.md). |

Les fournées 1 et 2 (2 décembre) sont finies : leur détail est dans l'historique de ce fichier.

## Socle : l'usine (à faire une fois)

| Fait | Voie | Mission | En une phrase | Modèle · effort |
|---|---|---|---|---|
| [x] | Jorys B | Mise en place | Ce dépôt, ses règles, le cœur de départ et le contrôle GitHub. | — |
| [x] | Paulin | [U1 : le cœur partagé](socle/U1-coeur.md) | La boucle « collecter, vendre, améliorer, débloquer » complète dans `commun/coeur/`, avec sauvegarde versionnée et tests. | Opus 5.5 · moyen |
| [x] | Romain | [U2 : le web et les portails](socle/U2-web-portails.md) | Vite + Phaser qui affichent un cœur, une interface Portail (CrazyGames, itch.io, local) avec les pubs, et `npm run zip`. | Opus 5.5 · élevé |
| [x] | Jorys A | [U3 : la base Roblox](socle/U3-roblox.md) | Un projet roblox-ts + Rojo qui compile `commun/coeur/` tel quel et sauvegarde le joueur. | Opus 5.5 · élevé |
| [x] | Jorys B | [U4 : la fiche du premier jeu](socle/U4-premiere-fiche.md) | La fiche du jeu n°1 (le premier du top 5), notée avec la grille, et ses fichiers de données. | Sonnet 5.5 · moyen |

## Recherche et apprentissage

| Fait | Voie | Mission | En une phrase | Modèle · effort |
|---|---|---|---|---|
| [x] | Jorys B | [R1 : les règles pour des mineurs](recherche/R1-mineurs.md) | Qui peut ouvrir quel compte et toucher l'argent, sur chaque portail et sur Roblox, et comment le déclarer en France. | Opus 5.5 · élevé |
| [x] | Jorys B | [R2 : installer Roblox avec Claude](recherche/R2-installer-roblox.md) | Le guide d'installation de Roblox Studio, roblox-ts, Rojo et Claude, pas à pas. | Sonnet 5.5 · moyen |
| [x] | Romain | [R3 : le devlog de 30 jours](recherche/R3-devlog.md) | 30 vidéos courtes prêtes à tourner pour faire connaître l'équipe. | Sonnet 5.5 · moyen |
| [x] | Paulin | [R4 : TypeScript et roblox-ts en accéléré](recherche/R4-apprendre-ts.md) | Un cours d'un week-end avec exercices corrigés, à partir du cœur de ce dépôt. | Sonnet 5.5 · moyen |

## Audit

| Fait | Voie | Mission | En une phrase | Modèle · effort |
|---|---|---|---|---|
| [x] | Jorys B | [A1 : audit de la base](audit/A1-audit-de-la-base.md) | Tout vérifier (socle, Tatou, Roblox, outils, doc) et rendre un rapport classé par gravité avec les missions de correction, sans toucher au code. | Opus 5.5 · élevé |
| [x] | Jorys B | [A2 : audit complet, deuxième passe](audit/A2-audit-complet.md) | Faire tourner chaque mécanisme (partie scriptée, navigateur, pubs, Roblox), comparer la structure au Royaume, noter chaque partie sur 10 : prêt ou pas. | Opus 5.5 · élevé |

## Jeux

Un jeu = 3 missions, une par voie, plus la sortie. Le modèle : [jeux/MODELE.md](jeux/MODELE.md). Jorys B ajoute les lignes d'un jeu quand sa fiche est validée.

| Fait | Voie | Mission | En une phrase | Modèle · effort |
|---|---|---|---|---|
| [x] | Paulin | [Tatou creuse : le cœur](jeux/tatou-coeur.md) | Les règles du jeu n°1 (creuser, vendre, améliorer, dynamite, couches, robot, coffre du jour), testées. | Opus 5.5 · moyen |
| [x] | Romain | [Tatou creuse : le web](jeux/tatou-web.md) | Tatou jouable au doigt en 844 x 390, avec les pubs du portail, en zip. | Sonnet 5.5 · moyen |
| — | Jorys B | [Tatou creuse : la sortie](jeux/tatou-sortie.md) | Pas ici : se fait à son tour dans « Tatou : du test à la sortie », plus bas. | Sonnet 5.5 · moyen |
| — | Jorys A | Tatou creuse : Roblox (compte Max : en pause) | Seulement si Tatou passe le test des portails (7 jours) : T7 l'écrit alors. | Opus 5.5 · élevé |

## Corrections de l'audit (2 décembre)

Les fichiers sont dans `docs/tests/audit-2/missions/`. À coller : `Je suis <voie>. Fais la mission <code> (docs/tests/audit-2/missions/<fichier>).`

| Fait | Voie | Mission | En une phrase | Modèle · effort |
|---|---|---|---|---|
| [x] | Romain | [M1 : le web sur le vrai cœur](../tests/audit-2/missions/M1-tatou-web-vrai-coeur.md) | Le web joue `jeux/tatou/coeur/`, l'ancienne sauvegarde ne plante plus, la boutique se ferme, écran « Tourne ton téléphone ». | Sonnet 5.5 · moyen |
| [x] | Paulin | [M2 : équilibrage et sauvegarde v2](../tests/audit-2/missions/M2-tatou-equilibrage-sauvegarde.md) | Réglage I appliqué, sauvegarde version 2 avec migration. | Sonnet 5.5 · moyen |
| [x] | Jorys B | [M3 : un contrôle qui attrape tout](../tests/audit-2/missions/M3-controle.md) | `verifier` lit le cœur avec TypeScript, compile pour Roblox, construit et zippe chaque jeu. | Opus 5.5 · moyen |
| [x] | Jorys A | [M4 : Roblox fiable](../tests/audit-2/missions/M4-roblox-fiable.md) | Rojo, classement, verrou de 3 min, achats. | Opus 5.5 · moyen |
| [x] | Jorys B, puis Romain | [M5 : planche de style, puis habillage](../tests/audit-2/missions/M5-tatou-habillage.md) | Le nouveau look de Tatou (après M1). | Sonnet 5.5 · moyen, puis Opus 5.5 · moyen |
| [x] | Romain | [M6 : un jeu qui se teste vite](../tests/audit-2/missions/M6-web-se-teste-vite.md) | 10 minutes de jeu vérifiées en une minute (après M1). | Sonnet 5.5 · moyen |
| [x] | Jorys B | [M7 : publier et ranger](../tests/audit-2/missions/M7-publier-et-ranger.md) | « Publie », lien fixe par jeu, branches nettoyées, pièges du Royaume. | Sonnet 5.5 · moyen |

## Tatou : casse, collection, sons et pubs (à partir du 3 décembre)

Validé par Jorys le 3 décembre. Trois comptes seulement : **Paulin**, **Romain** et **Jorys B** (compte Pro ; le compte Max, Jorys A, est en pause). Chacun colle comme d'habitude `Je suis <prénom>. Fais ma prochaine mission.` : la première case vide de sa voie, ci-dessous puis dans « Tatou : du test à la sortie ». Les trois missions d'une même vague se font en même temps ; si un nom attendu n'est pas encore dans main, `provisoire.ts`. Les déplacements de Tatou ne se touchent pas (réglés par Jorys, PR #44 à #49).

| Fait | Voie | Mission | Vague, après | Modèle · effort |
|---|---|---|---|---|
| [x] | Romain | [B1 : l'animation de casse](tatou/B1-animation-casse.md) : fissures, cases qui éclatent, minerais qui jaillissent, pépite au ralenti, combos, pluie de pièces | 1, tout de suite | Opus 5.5 · élevé |
| [x] | Paulin | [B2 : le cœur de l'envie de revenir](tatou/B2-coeur-revenir.md) : album des minerais, 3 défis du jour, coffres enterrés, paliers de record, sauvegarde v3 | 1, tout de suite | Opus 5.5 · élevé |
| [x] | Jorys B | [B3 : les mots](tatou/B3-textes.md) : textes FR et EN de l'album, des défis, des coffres et des pubs | 1, tout de suite | Sonnet 5.5 · moyen |
| [x] | Romain | [B5 : l'album, les défis et les coffres à l'écran](tatou/B5-ecran-revenir.md) | 2, après B1, B2, B3 | Opus 5.5 · moyen |
| [x] | Paulin | [B4 : des pubs qui rapportent sans gêner](tatou/B4-pubs.md) : Robot × 2, Coffre × 2, dynamite en pièces, pub de pause à la surface, sauvegarde v4 | 2, après B2 | Opus 5.5 · moyen |
| [x] | Jorys B | [B6 : des sons qu'on a envie d'entendre](tatou/B6-sons.md) : sons par matière, combo qui monte, musique par couche | 2, après B1 | Opus 5.5 · moyen |

Ensuite : le test à trois (vous jouez, voir « Pour Jorys B » dans `journal/demandes.md`), puis la suite du tableau plus bas : T4 (Jorys B), T5 (Paulin), B7 CrazyGames (Romain), la sortie (Jorys B).

## Tatou : du test à la sortie (à partir du 2 décembre)

L'ordre complet et les dépendances : [tatou/README.md](tatou/README.md). Une session neuve par ligne ; chacune fusionne seule et s'arrête.

| Fait | Voie | Mission | Après | Modèle · effort |
|---|---|---|---|---|
| [x] | Paulin | [T1 : cœur, corrections et fin de partie](tatou/T1-coeur-corrections.md) | le test de fin de jeu | Opus 5.5 · moyen |
| [x] | Romain | [T2 : web, corrections et premier lancement](tatou/T2-web-corrections.md) | M1 | Sonnet 5.5 · moyen |
| [x] | Romain | [G : les images ChatGPT dans le jeu](tatou/G-images.md) | T2, les 8 images | Opus 5.5 · moyen |
| [x] | Romain | M5 : l'habillage (plus haut), fait en SVG avec M1 (PR #31) ; G le reprendra avec les images | G | Opus 5.5 · moyen |
| [x] | Jorys B | [T3 : le test à trois, préparé](tatou/T3-test-a-trois.md) | l'habillage | Sonnet 5.5 · moyen |
| [x] | Jorys B | [T4 : les retours deviennent des retouches](tatou/T4-retours.md) | vos trois tests (fait sans test, choix de Jorys le 4 déc.) | Opus 5.5 · moyen |
| [x] | Romain | [R1 : les fêtes une à la fois](tatou/retouches/R1-fetes-une-a-la-fois.md) | T4 | Opus 5.5 · moyen |
| [x] | Romain | [R2 : les deux planches refaites](tatou/retouches/R2-deux-planches.md) | les 2 planches de Jorys | Sonnet 5.5 · moyen |
| [x] | Paulin | [T5 : le réglage final](tatou/T5-reglage-final.md) | T4 | Sonnet 5.5 · moyen |
| [x] | Romain | [B7 : prêt pour CrazyGames](tatou/B7-crazygames.md) | T5 | Opus 5.5 · moyen |
| [ ] | Jorys B | [Tatou sortie](jeux/tatou-sortie.md) | les retouches, T5, B7 | Sonnet 5.5 · moyen |
| [ ] | Paulin | [T6 : la couche de la semaine 2](tatou/T6-semaine-2.md) | la sortie | Sonnet 5.5 · faible |
| [ ] | Jorys B | [T7 : 7 jours après, la décision Roblox](tatou/T7-decision-roblox.md) | 7 jours en ligne | Sonnet 5.5 · moyen |

## Zou et le jardin fou : le jeu n°2 (préparé le 3 décembre)

Fiche : [jeux/zou/fiche.md](../../jeux/zou/fiche.md) ; l'ordre : [zou/README.md](zou/README.md). **Fiche validée le 4 décembre.** Ces missions passent **après celles de Tatou** : tu ne prends une mission J que si toutes tes missions Tatou restantes attendent quelque chose (le test à trois, T4…). Même phrase qu'avant : `Je suis <prénom>. Fais ma prochaine mission.` (ou la phrase exacte de chaque mission : « Qui colle quoi » dans [zou/README.md](zou/README.md)).

| Fait | Voie | Mission | Vague, après | Modèle · effort |
|---|---|---|---|---|
| [x] | Paulin | [J1 : le cœur commun grandit](zou/J1-coeur-commun.md) : jour, coffre, album, défis pour tous les jeux | 1, la fiche validée | Opus 5.5 · moyen |
| [x] | Jorys B | [J3 : les mots et le nom](zou/J3-textes.md) | 1, la fiche validée | Sonnet 5.5 · moyen |
| [x] | Paulin | [J2 : le cœur du jardin](zou/J2-coeur-jardin.md) | 2, après J1 | Opus 5.5 · élevé |
| [x] | Romain | [J5 : le jardin à l'écran](zou/J5-web-jardin.md) | 2, après J1 | Opus 5.5 · moyen |
| [x] | Jorys B | [J6 : les sons, et le test préparé](zou/J6-sons.md) | 2, après J5 | Opus 5.5 · moyen |
| [x] | Paulin | [J4 : croisements, mutations, météo](zou/J4-coeur-mutations.md) | 3, après J2 | Opus 5.5 · élevé |
| [x] | Romain | [J7 : météo, album, défis et pubs à l'écran](zou/J7-web-vie.md) | 3, après J4, J5, J3 | Opus 5.5 · moyen |
| [x] | Romain | [J8 : les images ChatGPT dans le jeu](zou/J8-images.md) | 3, fait | Opus 5.5 · moyen |
| [x] | Paulin | [J9 : le réglage après le test](zou/J9-reglage.md) | 4, après votre test à trois | Sonnet 5.5 · moyen |
| [x] | Jorys B | [J10 : prêt pour les portails](zou/J10-sortie.md) | 5, après J9 et la B7 de Tatou | Sonnet 5.5 · moyen |
| [ ] | Paulin | [J11 : le Jardin des nuages](zou/J11-semaine-2.md) | 6, la mise en ligne (fusion à J+7) | Sonnet 5.5 · faible |
| [ ] | Jorys B | [J12 : 7 jours après, la décision](zou/J12-decision.md) | 6, 7 jours en ligne | Sonnet 5.5 · moyen |

## Marlo et la pêche miraculeuse : le jeu n°3 (préparé le 5 décembre)

Fiche : [jeux/marlo/fiche.md](../../jeux/marlo/fiche.md) ; l'ordre et les phrases : [marlo/README.md](marlo/README.md). **Fiche validée par Jorys ; P1 à P4 faites le 5 déc. (#103), le jeu se joue au doigt en formes simples.** Ensuite, elles passent après celles de Tatou et de Zou de la même voie.

| Fait | Voie | Mission | Vague, après | Modèle · effort |
|---|---|---|---|---|
| [x] | Paulin | [P1 : le cœur commun grandit](marlo/P1-coeur-commun.md) : météo, jour et nuit, attentes des pubs pour tous les jeux | 1, la fiche validée | Opus 5.5 · moyen |
| [x] | Jorys B | [P2 : les mots et le nom](marlo/P2-textes.md) | 1, la fiche validée | Sonnet 5.5 · moyen |
| [x] | Paulin | [P3 : le cœur de la pêche](marlo/P3-coeur-peche.md) : ligne, combat, tirage, seau, aquarium | 2, après P1 | Opus 5.5 · élevé |
| [x] | Romain | [P4 : la pêche à l'écran](marlo/P4-web-peche.md) | 2, après P1 | Opus 5.5 · moyen |
| [x] | Jorys B | [P5 : les sons, et le test préparé](marlo/P5-sons.md) | 2, après P4 | Sonnet 5.5 · moyen |
| [x] | Paulin | [P6 : légendaires, variantes, carnet, défis et pubs](marlo/P6-coeur-collection.md) | 3, après P3 | Opus 5.5 · élevé |
| [x] | Romain | [P7 : le temps, le carnet, les défis et les pubs à l'écran](marlo/P7-web-vie.md) | 3, après P6, P4, P2 | Opus 5.5 · moyen |
| [x] | Romain | [P8 : les images ChatGPT dans le jeu](marlo/P8-images.md) | 3, après P7 et les 9 images | Sonnet 5.5 · moyen |
| [ ] | Paulin | [P9 : le réglage après le test](marlo/P9-reglage.md) | 4, après votre test à trois | Sonnet 5.5 · moyen |
| [ ] | Jorys B | [P10 : prêt pour les portails](marlo/P10-sortie.md) | 5, après P9 et la J10 de Zou (publication en pause) | Sonnet 5.5 · moyen |
| [ ] | Paulin | [P11 : la Grotte de cristal](marlo/P11-semaine-2.md) | 6, la mise en ligne (fusion à J+7) | Sonnet 5.5 · faible |
| [ ] | Jorys B | [P12 : 7 jours après, la décision](marlo/P12-decision.md) | 6, 7 jours en ligne | Sonnet 5.5 · moyen |

## Brosso et la ferme aux lucioles : le jeu n°4 (préparé le 8 décembre)

Fiche : [jeux/brosso/fiche.md](../../jeux/brosso/fiche.md) ; l'ordre et les phrases : [brosso/README.md](brosso/README.md). **Fait par Romain tout seul, fiche validée par Romain le 8 déc.** : toutes les missions sont dans sa voie, de haut en bas.

| Fait | Voie | Mission | Vague, après | Modèle · effort |
|---|---|---|---|---|
| [x] | Romain | [N1 : les vagues et la journée en temps de jeu](brosso/N1-vagues.md) | 1, tout de suite | Opus 5.5 · moyen |
| [x] | Romain | [N2 : les mots et le nom](brosso/N2-textes.md) | 1, après N1 | Sonnet 5.5 · moyen |
| [x] | Romain | [N3 : le cœur de la ferme et de la nuit](brosso/N3-coeur-ferme-nuit.md) : cueillir, vendre, Grignotes, lanternes, lucioles | 2, après N1 | Opus 5.5 · élevé |
| [x] | Romain | [N4 : la ferme et la nuit à l'écran](brosso/N4-web-ferme-nuit.md) | 2, après N3 | Opus 5.5 · moyen |
| [x] | Romain | [N5 : les sons, et le test préparé](brosso/N5-sons.md) | 2, après N4 | Sonnet 5.5 · moyen |
| [x] | Romain | [N6 : Grignotes spéciales, pleine lune, carnet, défis, pubs, renaissance](brosso/N6-coeur-collection.md) | 3, après N3 | Opus 5.5 · élevé |
| [x] | Romain | [N7 : la pleine lune, le carnet, les défis, les pubs et la renaissance à l'écran](brosso/N7-web-vie.md) | 3, après N6, N4, N2 | Opus 5.5 · moyen |
| [x] | Romain | [N8 : les images ChatGPT dans le jeu](brosso/N8-images.md) | 3, après N7 et les 9 images | Sonnet 5.5 · moyen |
| [ ] | Romain | [N9 : le réglage après le test](brosso/N9-reglage.md) | 4, après votre test à trois | Sonnet 5.5 · moyen |
| [x] | Romain | [N10 : prêt pour les portails](brosso/N10-sortie.md) | 5, après N9 | Sonnet 5.5 · moyen |
| [ ] | Romain | [N11 : le Marais aux nénuphars](brosso/N11-semaine-2.md) | 6, la mise en ligne (fusion à J+7) | Sonnet 5.5 · faible |
| [ ] | Romain | [N12 : 7 jours après, la décision](brosso/N12-decision.md) | 6, 7 jours en ligne | Sonnet 5.5 · moyen |

## Lancer un nouveau jeu (n'importe quel compte)

Le jeu suivant du top 5 (le 8 déc. : n°4 Brosso fait par Romain ; le suivant, **n°5, œufs à créatures**) se prépare avec une seule phrase, dans une session neuve (Opus 5.5 · moyen) :

```
Je suis <Jorys | Romain | Paulin>. Lance le prochain jeu.
```

La mission : [jeux/lancer-un-jeu.md](jeux/lancer-un-jeu.md). Elle écrit la fiche (à valider par Jorys), les textes des images et les missions du jeu, sans code. Les idées et l'état des jeux : [docs/idees/README.md](../idees/README.md).

**Le jeu n°4 est fait par Romain tout seul** (choix de Jorys, 8 déc.) : de la fiche à la publication (cœur, web, images, textes, promo), sans missions pour Paulin ni Jorys, et c'est Romain qui valide sa fiche. C'est sa prochaine mission, donc `Je suis Romain. Fais ma prochaine mission.` la démarre ; ensuite, la même phrase prend ses missions du jeu n°4 une par une.

| Fait | Voie | Mission | Après | Modèle · effort |
|---|---|---|---|---|
| [x] | Romain | [Lancer le jeu n°4 : jour et nuit](jeux/lancer-un-jeu.md) : fiche, textes des images, missions | tout de suite | Opus 5.5 · moyen |

## Modèle et effort : comment choisir

| Travail | Modèle | Effort |
|---|---|---|
| Mission bornée dans une zone (la plupart) | Sonnet 5.5 | moyen |
| Cocher une case, corriger un texte | Haiku 5.5 | faible |
| Textes, données, petites corrections | Sonnet 5.5 | faible |
| Socle (U1 à U3), cœur d'un nouveau jeu | Opus 5.5 | moyen ou élevé |

- **Jamais** effort extra ou max, ni plusieurs agents à la fois : ça vide la limite sans rien apporter à une mission déjà décrite.
- Une mission qui échoue : session neuve, un cran au-dessus.
- **Débranche les connecteurs inutiles** (Canva, ElevenLabs, bases de données…) : chacun ajoute ses outils au début de chaque session et mange de la limite. Garde ceux que la mission utilise.
- **La limite est partagée** entre Claude (claude.ai, appli) et Claude Code d'un même compte : une longue conversation de chat réduit ce qui reste pour les missions.

## Comment ce dossier vit

Une mission = un fichier, toujours dans le même ordre : But, Ce qui existe déjà, À lire, À faire, Noms partagés, Fichiers touchés, Fini quand. Il se suffit à lui-même et tient dans une session.
