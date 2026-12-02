# 3. Dix exercices, du compteur de clics au mini-jeu sauvegardé

Fais-les dans l'ordre : chacun réutilise le précédent. Pour chaque exercice : l'énoncé, un indice caché (clique dessus seulement si tu bloques), puis le corrigé commenté dans [corriges/](corriges/). Le cours : [1-typescript.md](../1-typescript.md), [2-roblox-ts.md](../2-roblox-ts.md), [memo.md](../memo.md).

**Où écrire.** Le cœur de chaque exercice : un fichier dans un dossier à toi (par exemple `essais/coeur/`), avec les mêmes interdits que le vrai cœur (aucun `Math`, `null`, `typeof`, `.length`, `console`, `Date`). Le web : un projet Vite (`npm create vite@latest essais-web -- --template vanilla-ts`), le fichier dans `src/` et les éléments HTML dans `index.html`. Roblox : un projet roblox-ts ([docs/installer-roblox.md](../../installer-roblox.md)), le fichier dans `src/`.

**Vérifier les corrigés** (depuis la racine du dépôt) :

```
npx tsc -p docs/apprendre/3-exercices/corriges          # les types du cœur, du web et des tests
node --test "docs/apprendre/3-exercices/corriges/tests/*.test.ts"   # les tests (exercice 8)
```

Ils sont hors des dossiers que `npm run verifier` regarde. Ils ont été vérifiés une fois avec ces deux commandes, et les fichiers `coeur/` et `roblox/` ont été compilés en Luau avec roblox-ts.

---

## 1. Le compteur de clics

**Énoncé.** Dans le cœur : une interface `Compteur` (`clics`, `record`), `creerCompteur()`, et `cliquer(compteur)` qui ajoute 1, met le record à jour et renvoie le total. Web : un bouton qui affiche le total. Roblox : une pièce avec un `ClickDetector` ; chaque joueur a son propre compteur, gardé par le serveur.

<details><summary>Indice</summary>Le cœur ne touche pas à l'écran : <code>cliquer</code> renvoie un nombre, l'affichage le met dans <code>textContent</code>. Côté Roblox, une <code>Map&lt;Player, Compteur&gt;</code>, et <code>MouseClick.Connect((joueur) =&gt; ...)</code> donne le joueur qui a cliqué.</details>

**Corrigé.** [coeur/ex01-compteur.ts](corriges/coeur/ex01-compteur.ts), [web/ex01.ts](corriges/web/ex01.ts), [roblox/ex01.server.ts](corriges/roblox/ex01.server.ts).

## 2. Un joueur bien typé

**Énoncé.** Une interface `Joueur` (`nom`, `niveau`, `experience`, et un `titre` **facultatif**). `gagnerExperience(joueur, n, seuils, niveauTitre)` ajoute l'expérience, monte d'autant de niveaux que les seuils le permettent, donne le titre `"veteran"` au niveau `niveauTitre`, et renvoie le nombre de niveaux gagnés. Web : affiche le niveau sous le compteur de l'exercice 1, et gagne 3 points par clic.

<details><summary>Indice</summary><code>seuils[joueur.niveau - 1]</code> vaut <code>undefined</code> après le dernier seuil : déclare la variable <code>number | undefined</code> et boucle <code>while (seuil !== undefined &amp;&amp; ...)</code>. Le titre est un id : le texte affiché viendra de <code>textes.fr.json</code>.</details>

**Corrigé.** [coeur/ex02-joueur.ts](corriges/coeur/ex02-joueur.ts).

## 3. Trouver sans se tromper (unions et générique)

**Énoncé.** `trouverParId(liste, id)` qui marche pour **n'importe quelle** liste d'objets qui ont un `id`. `prixAPayer(articles, id)` : le prix soldé s'il existe, sinon le prix, et `undefined` si l'article n'existe pas. `taille(liste)` sans `.length` ni `.size()`.

<details><summary>Indice</summary><code>function trouverParId&lt;T extends { id: string }&gt;(liste: T[], id: string): T | undefined</code>. Pour le prix : <code>article.solde ?? article.prix</code>, après avoir vérifié <code>article !== undefined</code>.</details>

**Corrigé.** [coeur/ex03-trouver.ts](corriges/coeur/ex03-trouver.ts).

## 4. Le temps est un paramètre

**Énoncé.** Une scierie produit `parSeconde` bois par seconde. `tourner(scierie, horloge, secondesReelles)` fait passer le temps avec `avancer()` du cœur commun et ajoute la production. Web : `requestAnimationFrame` donne l'heure, calcule `dt` ; pause quand l'onglet est caché. Roblox : `RunService.Heartbeat` donne `dt` ; montre le bois à tous avec une `NumberValue` dans `ReplicatedStorage`.

<details><summary>Indice</summary>Plafonne <code>dt</code> sur le web (<code>Math.min(dt, 0.25)</code>) : après un onglet caché, la première image arrive des minutes plus tard. <code>Math</code> est permis ici : c'est l'affichage, pas le cœur.</details>

**Corrigé.** [coeur/ex04-production.ts](corriges/coeur/ex04-production.ts), [web/ex04.ts](corriges/web/ex04.ts), [roblox/ex04.server.ts](corriges/roblox/ex04.server.ts).

## 5. Le coffre au hasard rejouable

**Énoncé.** Une liste de lots avec des poids (bois 6, pierre 3, gemme 1). `ouvrirCoffre(hasard, lots)` tire un lot selon les poids avec `tirer()` du cœur commun. Même graine, mêmes lots. Web : un bouton. Roblox : un coffre avec un `ProximityPrompt`.

<details><summary>Indice</summary>Additionne les poids, tire un nombre entre 0 et ce total, puis retire le poids de chaque lot jusqu'à tomber dedans. N'appelle pas ta variable <code>table</code> : roblox-ts refuse ce nom.</details>

**Corrigé.** [coeur/ex05-coffre.ts](corriges/coeur/ex05-coffre.ts), [web/ex05.ts](corriges/web/ex05.ts), [roblox/ex05.server.ts](corriges/roblox/ex05.server.ts).

## 6. La boutique

**Énoncé.** Avec le stock du cœur commun (`Stock`, `retirer`, `ajouter`) : `acheter(stock, article, monnaie)` paie le prix et donne l'article ; si on n'a pas assez, **rien ne change** et la fonction renvoie `false`.

<details><summary>Indice</summary><code>retirer</code> renvoie déjà <code>false</code> sans rien toucher quand on n'a pas assez : commence par lui.</details>

**Corrigé.** [coeur/ex06-boutique.ts](corriges/coeur/ex06-boutique.ts).

## 7. Un prix qui monte, lu dans l'équilibrage

**Énoncé.** `prixNiveau(formule, niveau)` = `plancher(base × facteur^niveau + ajout × niveau)`, la formule de `FormuleCout`. Puis `niveauxAchetables(formule, niveau, budget, niveauMax)` pour un bouton « acheter le maximum ». Aucun chiffre dans le code : la formule vient de `commun/coeur/equilibrage.exemple.json` (le web et Roblox importent le JSON et passent l'objet).

<details><summary>Indice</summary><code>plancher</code> et <code>puissance</code> sont dans le cœur commun. Pour le maximum : une boucle qui paie niveau après niveau tant que le budget suffit.</details>

**Corrigé.** [coeur/ex07-prix.ts](corriges/coeur/ex07-prix.ts).

## 8. Tester le cœur

**Énoncé.** Écris les tests des exercices 1 à 7 avec `node:test` : un cas normal et un cas limite par fonction (zéro, négatif, liste vide, pas assez d'argent). Pour le hasard : même graine, mêmes résultats, et environ 1 gemme sur 10. Pour le prix : compare avec `coutAmelioration` du cœur commun.

<details><summary>Indice</summary>Copie la forme de <code>commun/coeur/tests/boucle.test.ts</code>. Lance avec <code>node --test "chemin/*.test.ts"</code>.</details>

**Corrigé.** [tests/corriges.test.ts](corriges/tests/corriges.test.ts) (il teste aussi les exercices 9 et 10).

## 9. Le client demande, le serveur décide

**Énoncé.** Une union à étiquette `Intention` (`geste`, `ameliorer`, `vendreTout`) et `traiter(etat, eq, intention)` qui appelle le cœur commun. Un `Limiteur` : pas plus de `max` intentions par seconde, l'heure passée en paramètre. Web : des boutons qui créent des intentions. Roblox : un `RemoteEvent` ; le client envoie des intentions au clavier ; le serveur vérifie chaque champ avec `typeIs`, limite le rythme, garde l'état de chaque joueur et montre ses pièces avec un attribut.

<details><summary>Indice</summary>Dans <code>traiter</code>, après <code>if (intention.type === "geste")</code>, TypeScript sait que <code>intention.objet</code> existe. Côté serveur, ce qui arrive est <code>unknown</code> : <code>typeIs(brut, "table")</code>, puis chaque champ.</details>

**Corrigé.** [coeur/ex09-intentions.ts](corriges/coeur/ex09-intentions.ts), [web/ex09.ts](corriges/web/ex09.ts), [roblox/ex09.server.ts](corriges/roblox/ex09.server.ts), [roblox/ex09.client.ts](corriges/roblox/ex09.client.ts).

## 10. Le mini-jeu avec sauvegarde

**Énoncé.** Le jeu d'exemple du cœur commun (hache, scierie, vendre) qui se sauvegarde. Dans le cœur : `ouvrir(brute, eq, maintenant)` (partie neuve ou relue avec `migrer` et `charger`, plus les gains d'absence) et `fermer(etat, eq, maintenant)`. Web : `localStorage` toutes les 5 secondes et en fermant l'onglet, dans `try/catch`. Roblox : un `DataStore`, lu à l'arrivée du joueur, écrit à son départ et à l'arrêt du serveur, chaque appel dans `pcall`.

<details><summary>Indice</summary><code>maintenant</code> est en secondes des deux côtés : <code>Date.now() / 1000</code> sur le web, <code>os.time()</code> sur Roblox. Si la lecture du DataStore échoue, ne charge pas et n'écris rien : tu écraserais la vraie partie du joueur.</details>

**Corrigé.** [coeur/ex10-minijeu.ts](corriges/coeur/ex10-minijeu.ts), [web/ex10.ts](corriges/web/ex10.ts), [roblox/ex10.server.ts](corriges/roblox/ex10.server.ts).

Fini : tu sais tout ce qu'il faut pour écrire le cœur d'un vrai jeu, comme `jeux/tatou/coeur/`.
