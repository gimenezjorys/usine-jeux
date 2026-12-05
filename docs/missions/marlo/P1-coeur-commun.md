# Marlo P1 : le cœur commun grandit (météo, jour et nuit, attentes des pubs)

Voie : Paulin · Opus 5.5, moyen. Vague 1 : après la validation de la fiche (et seulement si tes missions Tatou et Zou attendent).

## But
La météo de Zou, un cycle jour et nuit et les attentes des pubs existent dans `commun/coeur/` sous une forme qui sert à tous les jeux : Marlo s'en sert, les jeux 4 et 5 aussi. **Zou et Tatou ne sont ni rebranchés ni modifiés.**

## Ce qui existe déjà
`jeux/zou/coeur/meteo.ts` (tranches de 4 minutes tirées sur l'heure réelle, annonce 10 s avant, arc-en-ciel après une pluie, première partie scriptée, `heureValide`) et `jeux/zou/coeur/pubs.ts` (attentes entre deux pubs). Le cœur commun : `creerHasard`, `tirer`, `entre`, `tirageDuJour`.

## À lire
`docs/regles-coeur.md` ; `commun/coeur/index.ts` ; `jeux/zou/coeur/meteo.ts` ; `jeux/zou/coeur/pubs.ts` ; dans `jeux/marlo/fiche.md` : « Le temps : jour, nuit et météo » et « Les pubs sur les portails ».

## À faire
Chaque étape : un fichier dans `commun/coeur/`, ses tests dans `commun/coeur/tests/`, un commit. Rien ne connaît un jeu : les temps, les durées et les chances arrivent en paramètre.
1. `meteo.ts` : la météo de Zou **en copie** généralisée : `tempsDeTranche(reglage, k)`, `meteoA(reglage, maintenant, script?)` (temps, reste), `prochaineMeteo` (annonce), le temps qui suit un autre (arc-en-ciel après pluie), le script de la première partie passé par le jeu, `heureValide`.
2. `journee.ts` : le cycle jour et nuit sur l'heure réelle (`momentA(reglage, maintenant)` : jour ou nuit, reste, annonce 10 s avant), avec un décalage passé par le jeu pour la première partie.
3. `pubs.ts` : `peutPub(attentes, id, maintenant, reglage)` et `notePub(attentes, id, maintenant)` (attente propre à chaque pub, jamais dans les N premières secondes, une fois par jour ou par retour), forme sauvegardable simple.
4. `index.ts` exporte ces noms ; une ligne pour chacun dans `docs/regles-coeur.md` (prêté pour cette liste).

## Noms partagés
`tempsDeTranche`, `meteoA`, `prochaineMeteo`, `momentA`, `peutPub`, `notePub`, et les types `ReglageMeteo`, `ReglageJournee`, `AttentesPubs`. P3, P4, P6 et P7 les attendent.

## Fichiers touchés
`commun/coeur/**`, la liste de `docs/regles-coeur.md`. Pas `jeux/zou/**` ni `jeux/tatou/**`.

## Fini quand
`npm run verifier` vert (il compile aussi le cœur commun pour Roblox), une fois.
