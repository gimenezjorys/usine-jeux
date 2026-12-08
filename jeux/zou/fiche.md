# Zou et le jardin fou (Zou's Wild Garden) : la fiche du jeu n°2

**Statut : validée par Jorys le 4 décembre 2026.** Deuxième jeu du top 5 (« Jardin à mutations », `docs/idees/grille.md`). Les missions démarrent quand celles de Tatou de la même voie attendent (le test à trois). Chiffres : `equilibrage.json` (écrit par J2 à partir des tableaux ci-dessous). Textes : `textes.fr.json`, `textes.en.json` (J3). Le nom anglais **Zou's Wild Garden** a été vérifié par J3 le 4 décembre : aucun jeu de ce nom sur Roblox ni sur itch.io (CrazyGames et Poki : aucune page trouvée, mais pas de liste complète à interroger ; à revérifier à la sortie, J10). Seul « Wild Garden » nu existe sur itch.io (petits jeux d'étudiants) ; en réserve, si besoin : Zou's Buzzy Garden, Zou's Crazy Garden, Zou and the Wild Garden. Les noms de plantes en anglais sont dans `textes.en.json` (Moonshroom, Moonberry et Candy Pumpkin, déjà des titres de jeux sur itch.io, n'ont pas été gardés).

## En une phrase

Zou, une petite abeille jardinière, plante des graines, regarde pousser, récolte et vend ; en butinant entre deux plantes voisines elle fait naître des **hybrides**, et la pluie, l'orage ou l'arc-en-ciel font **muter** les récoltes en versions mouillées, électriques, dorées ou arc-en-ciel qui valent 2 à 50 fois plus.

## Pourquoi ce jeu, et notre angle

- C'est le n°2 de la grille, et le genre qui a fait le plus gros pic de Roblox (Grow a Garden, 22 millions de joueurs en même temps en 2025, audit n°3).
- Mais les deux premiers jeux d'un sous-genre prennent l'essentiel des revenus : on n'y va pas en copie. **Notre angle : les croisements.** Deux plantes voisines + Zou qui butine = une graine hybride (tomate + carotte = tomarotte). Le joueur cherche les bons voisins : c'est un puzzle de placement, ce que les jardins à mutations n'ont pas, et ça remplit un album.
- Il se fait plus vite que Tatou : pas de personnage à piloter, pas de physique, tout se joue au toucher. Il réutilise le cœur commun, le hors ligne, le coffre et le « filon » du jour, l'album, les défis du jour, les pubs, les sons en code et la découpe d'images de Tatou.

## Le personnage

**Zou** : une abeille ronde et cubique, rayures jaunes et brunes, deux petites ailes transparentes, un chapeau de paille et un petit arrosoir. Elle vole vers chaque endroit touché. Personnage, nom et monde originaux. Le **hérisson cueilleur** (une amélioration) fait gagner des pièces tout seul, même jeu fermé.

## La boucle en 3 lignes

1. **Planter** : on choisit une graine dans la barre du bas, on touche une parcelle vide. La plante pousse en temps réel (graine, pousse, mûre), même quand le jeu est fermé.
2. **Récolter et vendre** : on touche une plante mûre, la récolte va dans le panier ; certaines plantes donnent plusieurs récoltes avant de faner. Panier plein (ou bouton « Vendre »), Zou vole à l'étal et vend tout.
3. **Améliorer et débloquer** : les pièces achètent des graines (boutique qui se remplit toutes les 5 minutes), des améliorations et les jardins suivants, plus grands, avec des graines plus chères et plus rentables.

## Commandes

Tout au doigt (ou à la souris), paysage, jouable dès 844 x 390. Toucher une parcelle vide : planter la graine choisie. Toucher une plante mûre : récolter. Un jardin par écran, centré ; glisser ou aller à droite avec Zou : le jardin suivant (côte à côte, de gauche à droite), la caméra se cale dessus. **Joystick** (pouce gauche, comme Tatou ; flèches, ZQSD ou manette) : Zou vole où on la guide, plante la graine choisie et récolte en passant sur les parcelles, vend en passant sur l'étal ; la caméra la suit d'un jardin à l'autre. Un toucher bref dans la zone du pouce reste un toucher de parcelle. Barre des graines en bas, compteurs en haut, boutons d'action (Vendre, Boutique, Améliorer, Album, Défis) à droite. Clavier : 1 à 9 choisissent la graine, Espace vend.

## Les jardins, les graines et les améliorations

Chaque jardin ajoute 12 parcelles (4 x 3) à droite du précédent. Le premier est ouvert ; on commence avec 0 pièce, 3 carottes et 1 tomate en poche.

| Jardin | Prix | Sol | Graines vendues à la boutique |
|---|---|---|---|
| **Potager** | ouvert | terre brune | carotte, tomate, fraise |
| **Verger** | 300 | herbe et terre | pomme, myrtille |
| **Serre** | 2 500 | dalles sous verre | piment, courge |
| **Jardin lunaire** | 60 000 | sol bleu étoilé | champilune, fleur-étoile |
| **Jardin volcan** | 1 000 000 | cendre et braises | fruit-braise, cactus-dragon |

| Plante | Graine | Pousse | Récoltes | Prix de vente | Présente à la boutique |
|---|---|---|---|---|---|
| Carotte | 2 | 20 s | 1 | 5 | toujours, sans limite |
| Tomate | 10 | 40 s | 3 (une toutes les 20 s) | 7 | toujours, 3 à 6 |
| Fraise | 25 | 60 s | 4 | 12 | 80 %, 2 à 4 |
| Pomme | 30 | 60 s | 5 | 25 | toujours, sans limite |
| Myrtille | 90 | 75 s | 4 | 30 | 60 %, 1 à 3 |
| Piment | 250 | 120 s | 4 | 80 | toujours, sans limite |
| Courge | 400 | 150 s | 1 | 560 | 40 %, 1 à 2 |
| Champilune | 600 | 180 s | 3 | 280 | toujours, sans limite |
| Fleur-étoile | 1 200 | 240 s | 1 | 1 800 | 20 %, 1 |
| Fruit-braise | 2 400 | 300 s | 3 | 1 100 | toujours, sans limite |
| Cactus-dragon | 5 000 | 360 s | 1 | 8 000 | 8 %, 1 |

Une plante à plusieurs récoltes redonne une récolte toutes les « pousse / 2 » secondes, puis fane et libère la parcelle.

**La première graine de chaque jardin ne manque jamais** (sans limite à la boutique) : sinon le stock du réassort bloque l'argent et le Verger ne s'ouvrirait qu'après 10 minutes. Les autres graines restent rares : ce sont elles qu'on guette au réassort.

| Amélioration | Effet | Prix |
|---|---|---|
| **Arrosoir** | Les plantes poussent 8 % plus vite par niveau (au plus 20 niveaux) | 20 × 1,25^niveau |
| **Panier** | 15 places, +5 par niveau | 25 × 1,25^niveau |
| **Ruche** | Chance de croisement : 10 % au départ, +3 points par niveau | 100 × 1,4^niveau |
| **Engrais doré** | Chance de mutation dorée : 1 % au départ, +0,2 point par niveau | 150 × 1,35^niveau |
| **Hérisson cueilleur** | 0,5 pièce par seconde et par niveau, même hors ligne (1 h au plus, à moitié) : l'objet `robot` du cœur commun | 120 × 1,30^niveau |

## Les croisements (notre angle)

Toutes les 10 secondes, Zou butine : pour chaque paire de plantes **mûres, côte à côte** (gauche-droite ou haut-bas), qui forme une recette, elle tente un croisement (chance de la ruche). Réussi : une **graine hybride** tombe dans la barre (on la plante comme une autre ; un hybride ne se vend jamais en boutique). Une récolte d'hybride rend sa graine une fois sur deux. Une recette jamais faite montre « ? + ? » dans l'album ; la trouver la révèle.

| Hybride | Recette | Pousse | Prix de vente |
|---|---|---|---|
| Tomarotte | carotte + tomate | 50 s | 30 |
| Fraisetille | fraise + myrtille | 80 s | 70 |
| Pomme-piment | pomme + piment | 130 s | 220 |
| Citrouille-bonbon | courge + fraise | 160 s | 900 |
| Myrtille de lune | myrtille + champilune | 200 s | 1 300 |
| Champi-étoile | champilune + fleur-étoile | 260 s | 5 000 |
| Pomme-braise | pomme + fruit-braise | 320 s | 7 500 |
| Fleur-dragon | cactus-dragon + fleur-étoile | 400 s | 26 000 |

## Les mutations et la météo

Une plante tire sa mutation quand elle mûrit (une fois par récolte). Elle a au plus **une couleur** (on garde la meilleure) et peut en plus être **géante** ; les multiplicateurs se multiplient.

| Mutation | Prix | Quand |
|---|---|---|
| Géante | × 3 | 5 % toujours |
| Mouillée | × 2 | 25 % pendant la pluie |
| Électrique | × 10 | pendant l'orage, un éclair frappe une plante mûre toutes les 5 s |
| Dorée | × 20 | 1 % toujours (engrais doré) |
| Arc-en-ciel | × 50 | 0,2 % toujours, 3 % pendant l'arc-en-ciel |

**La météo** : toutes les 4 minutes, un temps de 60 secondes, tiré avec le numéro de la tranche de 4 minutes de l'**heure réelle** comme graine (le même pour tout le monde au même moment ; jamais pendant que le jeu est fermé) : pluie (50 % ; les plantes poussent 1,5 fois plus vite), orage (25 %), soleil sans rien (25 %). Après une pluie, une fois sur trois, 30 secondes d'arc-en-ciel. Un bandeau annonce le temps 10 secondes avant. **Première partie** : pour que le joueur voie tout dans ses 10 premières minutes, la 1re météo est toujours une pluie (vers la minute 3) et la 2e un orage (vers la minute 7) ; ensuite, le tirage commun.

Un éclair donne la mutation électrique à la plante mûre frappée (à sa prochaine récolte), en plus de son tirage.

## La boutique de graines

Elle se remplit toutes les 5 minutes (compte à rebours visible) : chaque graine des jardins ouverts a sa chance d'être présente et sa quantité (tableau des plantes), tirées avec le numéro du réassort comme graine. Ce qui n'est pas acheté disparaît au réassort suivant.

## Le moment à filmer (15 secondes)

Un orage gronde sur le Jardin volcan. Un éclair frappe une Fleur-dragon **géante** : elle grésille, devient électrique, le prix s'affiche au-dessus : 26 000 × 3 × 10 = **780 000**. Zou la porte à l'étal en zigzaguant, pluie de pièces. Variante : deux plantes voisines, Zou butine, « ? + ? » se retourne : **nouvel hybride !**

## La miniature

Paysage 16:9 (et une version carrée). Au centre, Zou, chapeau de paille, qui porte une citrouille-bonbon arc-en-ciel géante et brillante ; autour, un jardin en parcelles avec une tomate dorée, un piment électrique, des gouttes de pluie. En haut à droite, le titre **ZOU'S WILD GARDEN** (ajouté ensuite). Faite à partir de la planche 9 de `promo/images-chatgpt.md`.

## 10 minutes de jeu (cible du réglage)

| Minute | Ce qui se passe |
|---|---|
| 0 à 1 | Premières carottes, première vente, première tomate (plusieurs récoltes) |
| 1 à 3 | Arrosoir et panier, premier croisement (tomarotte) ; le Verger (300) s'ouvre |
| 3 à 5 | Première pluie, premières mutations mouillées ; premier réassort guetté |
| 5 à 8 | Ruche et hérisson ; première mutation dorée ou électrique |
| 8 à 10 | La Serre (2 500) s'ouvre (pub de pause à ce moment calme) |

Ensuite : le Jardin lunaire (60 000) au 2e jour, le Jardin volcan (1 000 000) au 4e ou 5e jour avec 2 parties de 10 minutes par jour (le hors ligne, le coffre et les plantes qui poussent la nuit aident). Vérifié en J9 par `tests/dix-minutes.test.ts` et `tests/vie-de-joueur.test.ts` (joueur simulé croiseur) ; le vrai réglage se fait avec les chiffres du portail.

## Revenir le lendemain (repris de Tatou)

- **Le jardin pousse la nuit** : les plantes continuent de pousser hors ligne (sans mutation de météo) ; le hérisson rapporte 1 heure au plus, à moitié.
- **Le coffre du jour** : 100 pièces × (jardins ouverts)², +10 % par jour de série, jusqu'à 7 jours.
- **La graine du jour** (le filon de Tatou) : une plante se vend 2 fois plus cher toute la journée, la même pour tout le monde.
- **L'album** : une carte par plante et par hybride, en silhouette tant qu'elle n'a jamais été récoltée ; chaque mutation déjà obtenue sur cette plante allume une petite pastille (mouillée, électrique, dorée, arc-en-ciel, géante). Chaque pastille ajoute 2 % au prix de cette plante (10 % au plus). Tout un jardin trouvé, avec ses hybrides : 50 × (numéro du jardin)² pièces, une fois.
- **Les 3 défis du jour** (tirés avec le numéro du jour) parmi : récolter 40 plantes ; obtenir 3 mutations ; réussir 1 croisement ; vendre pour 30 × (jardins ouverts)² pièces d'un coup ; récolter 2 plantes géantes. Chaque défi : 40 × (jardins ouverts)² pièces ; les trois : le coffre doré, 150 × (jardins ouverts)².

## Les pubs sur les portails

Par le SDK du portail (`commun/portails/`), jamais ailleurs ; itch.io : aucune pub, aucun bouton de pub. Règles de CrazyGames : une pub récompensée est toujours choisie, son bouton porte une icône vidéo, jamais deux propositions de suite, aucune récompense si la pub échoue (le bouton disparaît, une ligne discrète le dit). Ici le joueur ne fait jamais d'action continue : une pub ne s'ouvre jamais sur un toucher de parcelle, seulement depuis un bouton ou une fenêtre.

- **Récompensées** :
  - « Pluie magique » : la pluie tombe tout de suite pendant 90 s (pousse × 1,5, mutations mouillées). Au plus toutes les 4 minutes, seulement s'il n'y a pas déjà un temps en cours.
  - « Réassort » : la boutique se remplit tout de suite, avec au moins une graine du jardin le plus récent ouvert. Au plus toutes les 5 minutes.
  - « Vente × 2 » : la prochaine vente compte double (au plus toutes les 3 minutes ; proposée quand le panier est aux trois quarts plein).
  - « Hérisson × 2 » : dans la fenêtre du retour, double le gain hors ligne (une fois par retour, s'il dépasse 50 pièces).
  - « Coffre × 3 » : dans la fenêtre du coffre du jour, triple le coffre (une fois par jour).
  - Chaque bouton montre le vrai gain (« +1 240 pièces », « pousse rapide 90 s ») : c'est ce qui donne envie de regarder.
- **De pause** : quand un jardin s'ouvre ; et après une vente à l'étal, au plus toutes les 5 minutes et jamais dans les 3 premières minutes. Le portail limite de toute façon à une toutes les 3 minutes.

## Sur Roblox : ce qu'on vendrait

Seulement si le jeu passe le test des portails. Achats honnêtes : prix affiché avant, **aucun tirage au hasard payant**, rien qui bloque la progression sans payer, achats donnés une seule fois (`achats.ts` de U3).

| Achat | Type | Prix |
|---|---|---|
| Ruche royale (chance de croisement × 2) | Game Pass | 199 R$ |
| Panier géant (× 2) | Game Pass | 149 R$ |
| Pièces × 2 | Game Pass | 249 R$ |
| Chapeau de fleurs pour Zou (cosmétique) | Game Pass | 99 R$ |
| Pluie magique pour tout le serveur | Developer Product | 25 R$ |
| Graine choisie (la graine visible dans la boutique, sans attendre le réassort) | Developer Product | 15 à 49 R$ |

Repères (audit n°3) : graines rares en boutique tournante de 5 à 50 R$, arrosage rapide 99 R$, deuxième jardin 149 R$ dans les jeux du genre. Sur Roblox, la pluie achetée profite à tout le serveur : c'est ce qui rend ces achats populaires sans gêner les autres.

## La note avec la grille

| Critère | Note | Appuyée sur |
|---|---|---|
| Cash (× 2) | 9 | Grow a Garden : 22 millions de joueurs en même temps en 2025 (audit n°3 ; [Wikipédia](https://en.wikipedia.org/wiki/Grow_a_Garden)) ; boutiques de graines et achats de météo très vendus. |
| Rapidité | 7 | Boucle du cœur commun + une grille de parcelles et des minuteurs, sans physique ni joystick ; mais plus de données que Tatou (19 plantes, 5 mutations, 3 temps). |
| Viralité | 8 | La mutation qui tombe (éclair, arc-en-ciel) et l'hybride révélé se filment en 15 s. |
| Extensibilité | 9 | Une graine, un hybride ou un temps de plus par semaine = quelques lignes de `equilibrage.json` et de textes. |
| Faible risque | 5 | Genre très copié (sur CrazyGames : [Grow a Garden : Growden.io](https://www.crazygames.com/game/grow-a-garden---growden-io), [Garden Idle](https://crazygames.com/game/garden-idle)) : d'où l'angle des croisements et nos noms. Rien de trompeur, rien de violent. |

**Score = (2 × 9 + 7 + 8 + 9 + 5) / 6 = 7,8** (Tatou : 7,3). Note web (départage) : 7.

## Ce que le jeu n'a pas (pour rester en quelques sessions)

Pas de multijoueur, pas de vol entre joueurs, pas d'échange, pas de chat, pas de compte, pas d'achat avec de l'argent réel sur le web, pas d'animal de compagnie à tirer au hasard. Toute idée en plus : une IDÉE dans `journal/demandes.md`.

## Sauvegarde (version 1)

Écrite en entier dès J2 (les champs des croisements, de la météo, de l'album, des défis et des pubs vides) ; J4 les remplit sans changer de version, puisqu'aucune partie n'est publiée entre les deux. Contenu : pièces, panier (plante, mutations), graines en poche (dont hybrides), niveaux des améliorations et du hérisson, jardins ouverts, chaque parcelle (plante, heure de plantation, récoltes restantes, mutations tirées), numéro du dernier réassort et ce qu'il reste dans la boutique, attentes des pubs, album (récoltes et pastilles par plante, recettes trouvées, jardins complets payés), défis du jour, dernier jour du coffre et série, heure de la dernière sauvegarde.

## Contenu chaque semaine

Semaine 2 : un 6e jardin (Jardin des nuages) avec 2 graines et 2 hybrides. Semaine 3 : un nouveau temps (neige : mutation gelée × 5). Semaine 4 : un événement du week-end (croisements × 2). Chaque ajout : `equilibrage.json` et les deux fichiers de textes.

## Chiffres du portail (rempli par Jorys B, 7 jours après la sortie)

| Portail | Joueurs | Temps moyen | Retour le lendemain | Décision |
|---|---|---|---|---|
| CrazyGames | | | | |
| itch.io | https://paulinmtan.itch.io/zous-wild-garden | 8 déc. 2026 | Public | |

## En ligne

Prêt le 5 déc. 2026 (J10) : fiches `promo/crazygames.md` et `promo/itchio.md`, contrôle `promo/crazygames-controle.md`, suivi des 7 jours `promo/retours.md`. À remplir après le clic « Publier » :

| Portail | Lien | Mis en ligne le | Statut (Draft, Public, Basic launch, Full launch) |
|---|---|---|---|
| itch.io | | | |
| CrazyGames | | | |
