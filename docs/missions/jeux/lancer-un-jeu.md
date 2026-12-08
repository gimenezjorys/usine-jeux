# Lance le prochain jeu

Voie : Jorys B (idées et sortie), mais **n'importe quel compte peut la faire** : la voie est celle de la mission, pas du compte. Le jeu n°4 est confié à **Romain** (8 déc.) : pour lui, c'est sa prochaine mission. · Opus 5.5 · moyen.

## Jeu fait par une seule personne (le jeu n°4 : Romain)

Quand `docs/missions/README.md` dit qu'un jeu est fait par une seule personne :
- **toutes les zones du jeu lui sont prêtées** par cette mission et par les missions qu'elle écrit : `jeux/<nom>/` en entier (cœur, web, `equilibrage.json`, textes, fiche, promo) ; ce qui manque à `commun/` passe par une DEMANDE, ou par une version `provisoire.ts` dans le jeu ;
- **toutes les missions du jeu sont dans sa voie** (étape 6 : même découpage, mais une seule colonne « Voie ») ; on peut regrouper deux petites missions en une si elle tient dans une session ;
- **elle valide elle-même sa fiche** : la fiche dit « Validée par <prénom> » au lieu de « À valider par Jorys », et ses missions démarrent tout de suite ; c'est aussi elle qui fait les planches ChatGPT, le test et les clics de publication que son âge permet (les comptes qui encaissent restent au nom d'un parent).

Phrase à coller dans une session neuve de Claude Code sur ce dépôt :

```
Je suis <Jorys | Romain | Paulin>. Lance le prochain jeu.
```

## But

Le prochain jeu du top 5 est **prêt à construire** : sa fiche (à valider par Jorys), ses textes d'images ChatGPT et ses missions par voie, rangées comme celles de Zou et de Marlo. **Aucun code de jeu dans cette mission.**

## Ce qui existe déjà

- Trois jeux faits sur le même moule : Tatou (creuser), Zou (jardin), Marlo (pêche). Le cœur commun (`commun/coeur/` : jour, nuit, météo, coffre, album, défis, hors ligne, renaissance, attentes des pubs), le web commun (`commun/web/`), les portails (`commun/portails/`), la découpe d'images (`outils/images/`).
- Le modèle le plus récent et le plus complet : Marlo (`jeux/marlo/fiche.md`, `jeux/marlo/promo/images-chatgpt.md`, `docs/missions/marlo/`).

## À lire

1. `docs/idees/README.md` : l'état des jeux et le prochain à lancer.
2. `docs/idees/grille.md`, puis `docs/idees/audit-3.md` parties 2, 3 et 7.3 (une recherche du titre, puis le morceau).
3. `journal/demandes.md`, sections « À trois » et « Pour Jorys B » : une pause ou un autre choix de Jorys passe avant le top 5.
4. Les titres de `jeux/marlo/fiche.md` (`grep -n '^#'`), puis chaque section au moment de l'écrire. Pareil pour `docs/missions/marlo/README.md` et deux missions de Marlo (une de Paulin, une de Romain) pour la forme.
5. Pour l'angle Roblox, seulement la partie utile de `docs/idees/etude-roblox.md` ou de `docs/idees/30-idees-roblox.md` (par recherche).
6. Le style : `jeux/<un jeu>/promo/style.md` s'il existe, `CLAUDE.md` (« Renaissance »), et la règle des images (`docs/planches.md`, en-tête).

## À faire

1. **Choisir.** Le premier jeu du top 5 dont l'état n'est pas « construit » ou « en préparation » dans `docs/idees/README.md` (le 8 déc. : n°4 Brosso fait par Romain ; le suivant, **n°5, œufs à créatures**), sauf avis contraire de Jorys dans `journal/demandes.md`. Si un jeu est déjà « en préparation », ne relance rien : dis-le et arrête.
2. **Trouver notre angle.** Regarder en 2 ou 3 recherches web ce qui marche dans ce genre (Roblox et CrazyGames) sans rien copier ; trouver **une idée à nous** qui fait le « moment à filmer ». Un personnage animal original (comme Tatou, Zou, Marlo) et un nom français + un nom anglais : vérifier par une recherche que le nom anglais n'est pas déjà un jeu (noter les noms écartés).
3. **La fiche** `jeux/<nom>/fiche.md`, mêmes sections que Marlo : en une phrase, pourquoi ce jeu et notre angle, le personnage, la boucle en 3 lignes, commandes (au doigt, 844 x 390), le mini-jeu en chiffres, zones et objets (environ 10), améliorations, le moment à filmer, la miniature, 10 minutes de jeu, revenir le lendemain (repris du cœur commun), les pubs (récompensée choisie, pause à un moment calme), **la fin et la renaissance** (ce que garde la renaissance, ce que chaque boost accélère), sur Roblox ce qu'on vendrait (prix en Robux, rien de trompeur ; partie 7.3 de l'audit), **la note avec la grille** (chaque note appuyée sur un hit réel de la partie 7.1), ce que le jeu n'a pas, style des images, sauvegarde (version 1), contenu chaque semaine, chiffres du portail (vide), en ligne (vide). En tête : « **À valider par Jorys.** » Les chiffres de départ vont aussi dans `jeux/<nom>/equilibrage.json` seulement si une mission le demande : ici, ils restent dans la fiche.
4. **Le style.** Le jeu garde la même famille que les trois autres : cartoon coloré et lisible, **pas réaliste** ; police Fredoka (`commun/web/reglages.json`) ; fenêtres du web commun avec une icône par ligne ; images faites dans ChatGPT puis découpées par `outils/images/`, chaque planche tracée dans `docs/planches.md` quand elle arrive. Écrire la direction visuelle du jeu (palette, matière, contour) dans la section « Style des images » de la fiche.
5. **Les images.** `jeux/<nom>/promo/images-chatgpt.md` comme celui de Marlo : 8 à 10 planches, chacune avec le texte complet à coller, la grille et le fond attendus pour la découpe.
6. **Les missions.** Dans `docs/missions/<nom>/` : un `README.md` (l'ordre par vagues, « qui colle quoi », la phrase exacte de chaque mission) et une mission par fichier, au format de `docs/missions/README.md` (« Comment ce dossier vit »), sur le découpage de Marlo : cœur commun (seulement ce qui manque à `commun/coeur/`), mots et nom, cœur du jeu, le jeu à l'écran, sons et test préparé, cœur de la collection et de la vie (défis, pubs, renaissance), web de la vie, images dans le jeu, réglage après le test, prêt pour les portails, contenu de la semaine 2, décision à 7 jours. Une **lettre de code nouvelle** (déjà prises : A, B, G, J, M, N, P, R, T, U). Chaque mission dit son modèle et son effort (tableau « Modèle et effort »).
7. **Les tableaux.** (Jeu fait seul : pas de ligne « Pour Jorys B » ; la ligne de la personne dans sa propre section.) Une section du jeu dans `docs/missions/README.md` (comme Marlo : fiche à valider, missions après celles des jeux précédents de la même voie). L'état du jeu passe à « en préparation, fiche à valider » dans `docs/idees/README.md`. Une ligne dans `journal/demandes.md`, « Pour Jorys B » : valider la fiche, puis faire les planches ChatGPT.
8. Coche la case du tableau « Lancer un nouveau jeu » de `docs/missions/README.md` s'il y en a une, journal (`journal/<prénom>.md` de qui lance), pull request avec le modèle, contrôle vert, fusion (règles de `CLAUDE.md`).

## Noms partagés

Aucun code. Les missions écrites nomment les fichiers et les noms que le cœur exportera (`jeux/<nom>/coeur/index.ts`), sur le modèle de Marlo.

## Fichiers touchés

`jeux/<nom>/fiche.md`, `jeux/<nom>/promo/images-chatgpt.md`, `docs/missions/<nom>/**`, `docs/missions/README.md`, `docs/idees/README.md`, `journal/<prénom>.md`, `journal/demandes.md`.

## Fini quand

La pull request est fusionnée, la fiche dit « À valider par Jorys », et le compte rendu de fin (5 lignes) donne : le jeu choisi et son angle en une phrase, son score à la grille, le lien de la fiche, et les deux actions humaines (valider la fiche, faire les planches). **Personne ne lance les missions du jeu avant la validation de la fiche.**
