# Brosso N1 : le cœur commun grandit (les vagues)

Voie : Paulin · Opus 5.5, moyen. Vague 1 : après la validation de la fiche (et seulement si tes missions Tatou, Zou et Marlo attendent).

## But
Le cœur commun sait préparer une **vague** (qui arrive, quand) pour tous les jeux : Brosso s'en sert pour ses nuits, le jeu n°5 pourra s'en servir. Et le cycle jour et nuit de P1 marche aussi en **temps de jeu** (Brosso n'a aucune nuit jeu fermé). **Tatou, Zou et Marlo ne sont ni rebranchés ni modifiés.**

## Ce qui existe déjà
`commun/coeur/journee.ts` (`momentA`, `placeDansCycle` sur l'heure réelle, avec un décalage), `hasard.ts` (`creerHasard`, `tirer`, `entre`), `defis.ts` (tirage pondéré par le numéro du jour).

## À lire
`docs/regles-coeur.md` ; `commun/coeur/index.ts` ; `commun/coeur/journee.ts` ; dans `jeux/brosso/fiche.md` : « La nuit, en chiffres » et « Les Grignotes ».

## À faire
Chaque étape : un fichier dans `commun/coeur/`, ses tests dans `commun/coeur/tests/`, un commit. Rien ne connaît un jeu : les sortes, les poids et les durées arrivent en paramètre.
1. `vagues.ts` : `preparerVague(reglage, numero, graine)` rend la liste des arrivées `{ sorte, temps, solidite }`, triées par temps : nombre = base + pas × numéro (plafonné), sortes tirées parmi celles permises à ce numéro (champ `des`) avec leur poids, rares à part (« 1 sur N »), solidité × facteur^numéro, arrivées étalées sur la durée, un « chef » en dernier tous les K numéros. Même graine, même vague (tests).
2. `journee.ts` : vérifie que `momentA` marche avec un temps de jeu (secondes depuis le début de la partie, pas une date) ; sinon, ajoute `momentDeJeu(reglage, tempsDeJeu)` sans toucher à `momentA`.
3. `index.ts` exporte ces noms ; une ligne pour chacun dans `docs/regles-coeur.md` (prêté pour cette liste).

## Noms partagés
`preparerVague`, `momentDeJeu` (s'il faut), et les types `ReglageVague`, `Arrivee`. N3 les attend.

## Fichiers touchés
`commun/coeur/**`, la liste de `docs/regles-coeur.md`. Pas `jeux/**`.

## Fini quand
`npm run verifier` vert (il compile aussi le cœur commun pour Roblox), une fois.
