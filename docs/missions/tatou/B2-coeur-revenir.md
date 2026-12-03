# Tatou B2 : le cœur de l'envie de revenir

Voie : Paulin · Opus 5.5, élevé. Vague 1 : en même temps que B1 (Romain) et B3 (Jorys B).

## But
Le cœur sait tenir l'**album des minerais**, les **3 défis du jour**, les **coffres enterrés** et les **paliers de record**, comme les décrit la fiche. Le joueur a toujours un petit but à 2 minutes (un défi), un moyen à 2 jours (une étoile, une couche complète) et une surprise sous la pioche (un coffre). Tout est pur, testé, et la sauvegarde passe en version 3 sans rien perdre.

## Ce qui existe déjà
`jeux/tatou/coeur/` : `quotidien.ts` (coffre du jour, filon du jour tiré avec le jour comme graine), `monde.ts` (`butinDeCase` : le minerai d'une case tiré avec la graine du monde), `creuser.ts` (`toucher`, `toucherCase`, `casserCase`, leurs résultats), `sac.ts` (`vendreSac`), `dynamite.ts`, `partie.ts` (sauvegarde version 2, `record` déjà gardé). Les règles du cœur pur : `docs/regles-coeur.md`.

## À lire
`docs/regles-coeur.md` ; dans `jeux/tatou/fiche.md` : « Collection, défis, coffres et record » et « Sauvegarde » ; `jeux/tatou/coeur/quotidien.ts`, `partie.ts`, `index.ts` ; dans `creuser.ts` et `monde.ts` : les fonctions citées plus haut (Grep) ; `jeux/tatou/coeur/tests/` : la liste des fichiers et un test existant comme modèle.

## À faire
1. **Les chiffres** dans `jeux/tatou/equilibrage.json`, section `revenir` (et son type dans `equilibrage.ts`) : paliers d'étoiles `[10, 50, 200]`, bonus par étoile `0.05`, récompense de couche complète `50`, défis (`nombre: 3`, modèles avec leurs cibles : `casser: 60`, `rare: 5`, `plusProfond: 10`, `vendreFacteur: 30`, `dynamites: 3`), récompense d'un défi `40`, coffre doré `150`, coffres enterrés (`chance: 0.006`, `rangeeMin: 8`, tirage `pieces 60 / dynamite 25 / venteDouble 15`, pièces `25` × couche² × 1 à 3), palier de record `25` mètres pour `10` × couches². Rien en dur dans le code.
2. **`jeux/tatou/coeur/revenir.ts`** (neuf), fonctions courtes et commentées :
   - Album : `noterTrouvaille(partie, eq, ressource)` appelée par le cœur à chaque minerai mis au sac ; `albumDe(partie, eq)` renvoie, pour chaque minerai dans l'ordre des couches, `{ ressource, couche, trouves, etoiles, decouvert }` ; `bonusAlbum(partie, eq, ressource)` donne le multiplicateur de prix, pris en compte par `prixDeVente` ; la récompense de couche complète est payée une fois, au moment où le dernier minerai de la couche est découvert.
   - Défis : `defisDuJour(partie, eq, jour)` renvoie les 3 défis `{ id, modele, cible, fait, paye, recompense }` tirés avec `creerHasard(jour)` (seulement des défis faisables : pas de dynamite si elle n'est pas achetée, pas de « plus profond » au fond du monde) ; les compteurs repartent à zéro quand le jour change ; les compteurs avancent tout seuls dans `toucher`, `vendreSac`, `lancerDynamite` (en passant le jour : il entre déjà par `avancerTemps` ou par un paramètre, choisis le plus simple et écris-le dans la pull request) ; `reclamerDefi(partie, eq, jour, id)` paie un défi fait ; `reclamerCoffreDore(partie, eq, jour)`.
   - Coffres : `coffreEnterre(eq, graine, x, y)` dit si la case cache un coffre (même graine que les minerais, jamais sur une dalle, ni avant `rangeeMin`) ; `etatCase` le montre (`coffre: true`) pour que l'écran le fasse briller ; casser la case donne la récompense dans le résultat du coup.
   - Record : quand `partie.record` passe un palier, les pièces sont données une fois par palier (`recordPaye`).
3. **Les résultats** : `ResultatToucher` et `ResultatToucherCase` gagnent des champs facultatifs (jamais `null`) : `decouverte?: string` (minerai vu pour la première fois), `etoile?: { ressource, etoiles }`, `coucheComplete?: { couche, pieces }`, `coffre?: { genre: "pieces" | "dynamite" | "venteDouble", pieces }`, `defiFait?: string`, `nouveauRecord?: boolean`, `palierRecord?: { metres, pieces }`. L'écran (B5) n'a qu'à les lire.
4. **Sauvegarde version 3** : `album` (trouvés par minerai), `couchesCompletes`, `defis` (`jour`, compteurs, payés, coffre doré payé), `recordPaye`. Migration 2 → 3 (et 1 → 3 en passant par 2) : un album vide, aucun défi en cours ; un joueur ancien ne perd rien et ne reçoit pas d'un coup des récompenses non méritées. `VERSION_TATOU = 3`.
5. **Les tests** (`jeux/tatou/coeur/tests/revenir.test.ts`) : étoiles et bonus de prix ; couche complète payée une seule fois ; mêmes défis pour un même jour et une même partie, autres défis le lendemain, compteurs remis à zéro ; un défi impossible n'est jamais tiré ; coffre enterré au même endroit après rechargement, jamais sur une dalle, environ 1 case sur 170 sur 20 000 cases ; palier de record payé une fois ; une sauvegarde de version 2 et une de version 1 s'ouvrent et rejouent 5 minutes. Puis relance `jouer()` et `vieDeJoueur()` (`dix-minutes.test.ts`) et note dans la pull request ce qui a bougé (les récompenses accélèrent le jeu : si le Magma arrive avant le 3e jour, baisse les récompenses de `revenir`, pas les prix des couches, et dis-le).
6. **`index.ts`** exporte tous les noms ci-dessous.

## Noms partagés
`albumDe`, `bonusAlbum`, `defisDuJour`, `reclamerDefi`, `reclamerCoffreDore`, `coffreEnterre`, les types `CarteAlbum`, `Defi`, `RecompenseCoffre`, et les nouveaux champs de `ResultatToucher` / `ResultatToucherCase` / `EtatCase`. B5 (Romain) s'en sert ; B4 (toi, ensuite) part de la version 3.

## Fichiers touchés
`jeux/tatou/coeur/**`, `jeux/tatou/equilibrage.json`.

## Fini quand
`npm run verifier` vert (il compile aussi le cœur pour Roblox) ; les nouveaux tests passent ; une ancienne sauvegarde ouverte une fois. Tu fusionnes, tu t'arrêtes.
