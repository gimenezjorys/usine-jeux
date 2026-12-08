# Brosso N1 : les vagues et la journée en temps de jeu

Voie : Romain (jeu n°4 fait seul) · Opus 5.5, moyen. Vague 1 : tout de suite (fiche validée par Romain le 8 déc.).

## But
Le cœur de Brosso sait préparer une **vague** (qui arrive, quand, avec quelle solidité) et connaît le moment du cycle jour et nuit en **temps de jeu** (Brosso n'a aucune nuit jeu fermé). C'est écrit dans `jeux/brosso/coeur/` sous une forme qui ne connaît pas Brosso, pour que Paulin puisse le monter plus tard dans `commun/coeur/` (le jeu n°5 en aura besoin). **`commun/` n'est pas touché** (zone de Paulin) ; Tatou, Zou et Marlo non plus.

## Ce qui existe déjà
`commun/coeur/journee.ts` (`momentA`, `placeDansCycle` sur l'heure réelle, avec un décalage), `hasard.ts` (`creerHasard`, `tirer`, `entre`), `defis.ts` (tirage pondéré par le numéro du jour).

## À lire
`docs/regles-coeur.md` ; `commun/coeur/index.ts` ; `commun/coeur/journee.ts` ; dans `jeux/brosso/fiche.md` : « La nuit, en chiffres » et « Les Grignotes ».

## À faire
Chaque étape : un fichier, ses tests dans `jeux/brosso/coeur/tests/`, un commit. Les sortes, les poids et les durées arrivent en paramètre.
1. `jeux/brosso/coeur/vagues.ts` : `preparerVague(reglage, numero, graine)` rend la liste des arrivées `{ sorte, temps, solidite }`, triées par temps : nombre = base + pas × numéro (plafonné), sortes tirées parmi celles permises à ce numéro (champ `des`) avec leur poids, rares à part (« 1 sur N »), solidité × facteur^numéro, arrivées étalées sur la durée, un « chef » en dernier tous les K numéros. Même graine, même vague (tests).
2. `jeux/brosso/coeur/cycle.ts` : `momentDeJeu(reglage, tempsDeJeu)` (secondes de jeu depuis le début, pas une date) : jour, crépuscule, nuit ; réutilise `momentA` du commun s'il convient tel quel.
3. Une DEMANDE pour Paulin dans `journal/demandes.md` : monter `vagues.ts` et `momentDeJeu` dans `commun/coeur/` quand il aura le temps (rien ne presse, Brosso marche sans).

## Noms partagés
`preparerVague`, `momentDeJeu`, et les types `ReglageVague`, `Arrivee`. N3 les utilise.

## Fichiers touchés
`jeux/brosso/coeur/**`, `journal/demandes.md`.

## Fini quand
`npm run verifier` vert (il compile aussi le cœur pour Roblox), une fois.
