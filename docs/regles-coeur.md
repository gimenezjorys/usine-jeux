# Les règles du cœur

Le cœur (`commun/coeur/` et `jeux/<nom>/coeur/`) contient les règles du jeu. Il doit compiler **à la fois** pour le navigateur (TypeScript normal) et pour Roblox (roblox-ts, qui le traduit en Luau). D'où ces interdits.

| Interdit dans le cœur | Pourquoi | À la place |
|---|---|---|
| `document`, `window`, `localStorage`, Phaser, services Roblox | Le cœur ne sait pas où il tourne | L'affichage appelle le cœur et lui passe ce qu'il faut |
| `Date`, `performance`, `setTimeout`, `setInterval` | Le temps n'est pas le même partout, et les tests doivent pouvoir l'accélérer | Le temps écoulé est passé en paramètre (`horloge.ts`) |
| `Math.random` | Hasard non rejouable, différent sur Roblox | `hasard.ts` (hasard avec graine) |
| `Math` (tout : `Math.floor`, `Math.imul`...), `typeof` | Absents de roblox-ts | `nombres.ts` : `plancher`, `puissance`, `minimum`, `maximum`, `estFini` |
| `null` | roblox-ts ne le gère pas (Luau n'a que `nil`) | `undefined` |
| Expressions régulières | Absentes de roblox-ts | Des fonctions de chaînes simples |
| `console` | Absent de Roblox | Rien : le cœur ne parle pas, il renvoie des valeurs |
| `JSON.parse`, `JSON.stringify` | Pas les mêmes sur Roblox | L'affichage lit le JSON et passe un objet au cœur |
| Classes avec héritage, getters, `for...in`, `delete` | Mal ou pas traduits par roblox-ts | Des objets simples et des fonctions |
| Tableaux à trous, `.length` qu'on modifie, index négatifs | Les tableaux Luau commencent à 1 et n'ont pas de trous | `push`, `filter`, `map`, `size()` côté Roblox via les fonctions du cœur |
| Imports de bibliothèques npm | Rien ne garantit qu'elles passent en roblox-ts | Tout est écrit dans le cœur |

Un doute : écris-le dans `docs/pieges.md` et teste avec la compilation roblox-ts (mission U3).

## Ce que le cœur exporte

Rempli par la mission U1 (une ligne par nom : ce qu'il fait). Tout se prend dans `commun/coeur/index.ts`. Les fonctions modifient l'état qu'on leur passe et renvoient ce qui est utile à afficher.

- `creerHorloge()`, `avancer(horloge, secondes)` : fait passer le temps du jeu, renvoie les secondes de jeu écoulées (0 en pause).
- `creerHasard(graine)`, `tirer(hasard)`, `entre(hasard, min, max)` : hasard rejouable.
- `plancher(x)`, `puissance(base, n)`, `minimum(a, b)`, `maximum(a, b)`, `estFini(x)` : les calculs de `Math`, sans `Math`.
- `Stock`, `Gain` : un stock `{ bois: 12 }` et une quantité `{ ressource, quantite }`.
- `creerStock()`, `quantite(stock, id)`, `ajouter(stock, id, n)`, `aAssez(stock, id, n)`, `retirer(stock, id, n)`, `encaisser(stock, gains)` : le stock (retirer refuse si on n'a pas assez).
- `Equilibrage` (et `FormuleCout`, `RessourceEquilibrage`, `ObjetEquilibrage`, `ZoneEquilibrage`) : la forme de `equilibrage.json` ; exemple : `commun/coeur/equilibrage.exemple.json`.
- `Etat`, `Niveaux`, `creerEtat(eq)` : une partie neuve (stock de départ, niveaux de départ, première zone ouverte).
- `niveau(etat, idObjet)`, `zoneOuverte(etat, idZone)`, `gainsParSeconde(etat, eq)` : pour l'affichage.
- `collecter(etat, eq, secondes)` : la production pendant `secondes`.
- `geste(etat, eq, idObjet)` : le joueur touche un objet ; renvoie le gain.
- `vendre(etat, eq, idRessource, combien)`, `vendreTout(etat, eq)` : ressources contre monnaie ; renvoie la monnaie gagnée.
- `coutAmelioration(etat, eq, idObjet)`, `ameliorer(etat, eq, idObjet)` : prix du niveau suivant (`undefined` au maximum) et achat.
- `prochaineZone(etat, eq)`, `peutDebloquer(etat, eq, idZone)`, `debloquer(etat, eq, idZone)` : les zones s'ouvrent dans l'ordre.
- `calculerHorsLigne(etat, eq, secondesAbsence)` : les gains de l'absence, plafonnés ; à encaisser avec `encaisser(etat.stock, gains)`.
- `VERSION_SAUVEGARDE`, `Sauvegarde`, `SauvegardeBrute`, `sauvegarder(etat, eq, instant)`, `migrer(ancien)`, `charger(sauvegarde, eq)` : état vers objet simple versionné et retour ; `migrer` renvoie `undefined` pour une partie neuve.
- `EtatCoffre`, `ReglageCoffre`, `creerCoffre()`, `coffreDuJour(etat, jour, reglage, multiplicateur?)` : le coffre du jour, une fois par jour ; la série monte (plafonnée) ou repart à 1 ; renvoie les pièces (base × multiplicateur × bonus de série).
- `tirageDuJour(liste, jour, sel?)` : un élément tiré avec le jour pour graine, le même pour tout le monde ; `sel` donne un autre tirage le même jour.
- `Album`, `NouveauDansAlbum`, `creerAlbum()`, `noterDansAlbum(album, id, marque?)` : compte une trouvaille et sa marque (« doree »…) ; renvoie ce qui est nouveau.
- `etoilesDe(album, id, paliers)`, `ReglageBonusAlbum`, `bonusAlbum(album, id, reglage)` : étoiles atteintes ; multiplicateur de prix (par étoile, par marque, plafonné).
- `familleComplete(album, famille, ids)` : vrai une seule fois, quand tous les ids sont trouvés ; le jeu paie.
- `ModeleDefi`, `DefiDuJour`, `EtatDefis`, `creerDefis()`, `tirerDefis(modeles, jour, nombre)` : les défis du jour tirés parmi les modèles possibles (passés par le jeu), compteurs à zéro ; à rappeler quand `etat.jour` n'est plus le jour.
- `compterDefi(etat, jour, id, valeur, auMoins?)`, `reclamerDefi(etat, jour, id)` : fait avancer un défi (vrai s'il vient d'être rempli) ; paie sa récompense une fois. Les défis d'un autre jour ne comptent plus.
- `coffreDore(etat, jour)`, `ouvrirCoffreDore(etat, jour)` : prêt quand tous les défis du jour sont remplis ; ouvert une fois (vrai : le jeu paie).
- `ReglageMeteo`, `ScriptMeteo`, `tempsDeTranche(reglage, k)`, `meteoA(reglage, maintenant, scenario?)`, `prochaineMeteo(reglage, maintenant, scenario?)`, `heureValide(heure)` : la météo sur l'heure réelle (le même temps pour tout le monde), avec suites (arc-en-ciel après la pluie) et script de première partie ; rien n'est gardé, tout se recalcule.
- `ReglageJournee`, `momentA(reglage, maintenant, decalage?)`, `placeDansCycle`, `decalagePourNuit(reglage, maintenant, dans)` : le jour et la nuit sur l'heure réelle (annonce avant le changement) ; le décalage avance la première nuit.
- `AttentesPubs`, `ReglagePub`, `creerAttentesPubs()`, `peutPub(attentes, id, maintenant, reglage)`, `notePub(attentes, id, maintenant)`, `attentePub(…)` : l'attente propre à chaque pub, jamais avant `debutSecondes` ; forme sauvegardable.
- `ReglageRenaissance`, `BoostRenaissance`, `EtatRenaissance`, `creerRenaissance()`, `gemmesARecevoir(reglage, pieces)`, `renaitre(etat, reglage, pieces)` : la renaissance de chaque jeu (CLAUDE.md) ; gemmes = base + une par palier de pièces ; renaitre compte la renaissance et ajoute les gemmes, le jeu remet sa partie à zéro.
- `niveauBoost`, `coutBoost`, `peutAcheterBoost`, `acheterBoost`, `effetBoost(etat, reglage, id)`, `multiplicateurRenaissance(etat, reglage, idBoost?)` : les boosts achetés en gemmes ; le multiplicateur = (1 + bonus × renaissances) × (1 + effet du boost).
- `lireRenaissance(reglage, brute)`, `copierRenaissance(etat, reglage)` : relire (abîmée : vierge, niveaux bornés) et copier pour la sauvegarde.
- `ReglageClassement`, `EtatClassement`, `creerClassement(reglage, graine)`, `suivrePieces(etat, reglage, pieces)`, `avancerClassement(etat, reglage, secondes, enLigne)` → `AnnonceClassement[]` (monte, premier, depasse, sprint, proche, finProche, fin, absence) : la ligue des rivaux IA de chaque jeu (CLAUDE.md, [docs/classement.md](classement.md)) ; le jeu paie les annonces « fin » puis appelle `oublierPieces`.
- `placeJoueur`, `tailleLigue`, `rivalDevant`, `rivalDerriere`, `ecartDevant`, `tempsRestant`, `tableauClassement`, `lancerRiposte`, `riposteActive`, `riposteGratuitePossible`, `lireClassement`, `copierClassement` : lire la ligue, la riposte ×2, la sauvegarde.
- `ReglageBonus`, `EtatBonus`, `creerBonus()`, `suivreGains(etat, reglage, pieces)` → pièces à donner en plus (boost actif), `recalerBonus(etat, pieces)`, `avancerBonus(etat, reglage, secondes)`, `rythmeDeGains(etat)` : les bonus de tous les jeux (non sauvegardés), branchés par `commun/web/bonus.ts`.
- `cadeauPret`, `remplissageCadeau`, `valeurCadeau`, `ouvrirCadeau(etat, reglage, avecPub)` : le cadeau qui se remplit (≈ `gainSecondes` de gains toutes les `chargeSecondes` de jeu) ; `boostPossible`, `lancerBoost` : les gains × 2 pendant 5 min contre une pub.
