# Tatou B3 : les mots de la collection, des défis et des pubs

Voie : Jorys B (compte Pro) · Sonnet 5.5, moyen. Vague 1 : en même temps que B1 (Romain) et B2 (Paulin).

## But
Tous les mots dont B4, B5 et B6 auront besoin existent déjà, en français et en anglais, courts, drôles et clairs pour un enfant de 10 ans. L'anglais sonne anglais (les portails sont surtout anglophones) : pas une traduction mot à mot.

## À lire
Dans `jeux/tatou/fiche.md` : « Collection, défis, coffres et record » et « Les pubs sur les portails » ; `jeux/tatou/textes.fr.json` et `textes.en.json` (courts) ; `commun/web/textes.ts` (comment `{n}` est remplacé, Grep `remplacer` ou `{`).

## À faire
1. Dans les deux fichiers, ces clés exactes (les autres missions les lisent ; `{n}`, `{nom}`, `{m}` sont remplacés par le jeu) :
   - `album` : `titre`, `bouton`, `inconnu` (« ??? »), `trouves` (« Trouvé {n} fois »), `etoile` (« {nom} : {n} étoile(s) ! »), `bonus` (« +{n} % au prix »), `coucheComplete` (« Couche {nom} complète ! +{n} »), `nouveau` (« Nouveau minerai ! »), `pepite` (texte de la carte dorée).
   - `defis` : `titre`, `bouton`, `casser` (« Casse {n} cases »), `rare` (« Trouve {n} {nom} »), `plusProfond` (« Descends à {m} m »), `vendre` (« Vends pour {n} pièces d'un coup »), `dynamites` (« Lance {n} dynamites »), `fait` (« Défi réussi ! »), `reclamer`, `coffreDore` (« Les 3 défis : coffre doré ! »), `demain` (« De nouveaux défis demain »).
   - `coffre` : `trouve` (« Un coffre enterré ! »), `pieces` (« +{n} pièces »), `dynamite` (« Dynamite rechargée ! »), `venteDouble` (« Ta prochaine vente compte double ! »).
   - `record` : `ligne` (« Record : {m} m »), `nouveau` (« Nouveau record ! »), `palier` (« {m} m ! +{n} »).
   - `pubs` (garde les clés existantes, ajoute) : `robotDouble` (« Robot × 2 »), `coffreDouble` (« Coffre × 2 »), `regarder` (« Regarde une vidéo »), `bloquee` (« Vidéo indisponible pour l'instant »), `acheterCharge` (« 1 dynamite : {n} »).
   - `combo` : `texte` (« ×{n} ») ; `effets` : `pepite` (« PÉPITE GÉANTE ! »), `niveau` (« Niveau {n} ! »).
   - `tutoriel` : ajoute à la fin deux bulles (l'album, les défis du jour), une phrase chacune.
2. Relis **tout** `textes.en.json` : chaque bouton tient en 12 caractères au plus, le titre reste « Tatou Digs Deep », pas de faute, ton enjoué. Note dans la pull request chaque phrase changée.
3. Retire de `journal/demandes.md` la DEMANDE (de Romain, joystick) : la fiche décrit déjà le joystick dans « Commandes ».

## Fichiers touchés
`jeux/tatou/textes.fr.json`, `jeux/tatou/textes.en.json`, `journal/demandes.md`.

## Fini quand
`npm run verifier` vert (il vérifie que les deux fichiers ont les mêmes clés, sinon ajoute-le à la pull request comme limite). Tu fusionnes, tu t'arrêtes.
