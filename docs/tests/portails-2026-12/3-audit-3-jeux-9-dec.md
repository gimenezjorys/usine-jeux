# Audit complet des 3 jeux : Tatou, Zou, Marlo (9 déc. 2026)

Pour Paulin (et Romain) : tout ce qui a été trouvé en jouant, jeu par jeu, avec ce qui est déjà corrigé et ce qui reste. Les deux rapports d'avant sont dans ce dossier, en entier : [1-rapport-itch-8-dec.md](1-rapport-itch-8-dec.md) (premier passage sur les versions itch.io) et [2-test-complet-8-dec.md](2-test-complet-8-dec.md) (parties de 10 min et pubs). Les captures sont dans [captures/](captures/), les joueurs automatiques dans [joueurs/](joueurs/).

Brosso (jeu n°4) n'est pas dans cet audit : c'est le jeu de Romain, sa publication est en pause (Jorys, 8 déc.), et il n'est pas fini.

## Comment les jeux ont été testés

- **Les vraies versions des portails** : les zips faits par `npm run zip -- <jeu>` depuis main (itch.io est bloqué depuis les sessions Claude, mais ce sont les mêmes fichiers), servis en local et ouverts sur un **téléphone simulé en paysage, 844 x 390, au doigt** (Playwright, `hasTouch`).
- **De vraies parties, pas une lecture du code** : un joueur automatique joue comme une personne pendant 6 à 12 minutes (Tatou : creuser, remonter, vendre, acheter, dalles ; Zou : planter, récolter, vendre, croiser ; Marlo : lancer, ferrer, combattre, garder ou vendre, boutique). Une capture à chaque étape, chaque achat et chaque pub.
- **Des fausses pubs qui se comportent comme les vraies** (faux SDK CrazyGames, `joueurs/sdk-pub.js`) : écran noir plein écran de 8 s, **sans bouton pour passer**. Pendant la pub, le joueur automatique touche le jeu et le bouton du son, pour voir si ça traverse.
- Marlo en plus : la version de développement (`npm run dev -- marlo`, `?debug=1`) pour lire la partie pendant le jeu (rareté, aiguille, seau), et le test au doigt du dépôt (`node docs/tests/marlo-au-doigt.ts`) : 32 lignes OK.
- **Aucune erreur dans la console** pendant toutes les parties des trois jeux.

## Les pubs des trois jeux

| Vérifié | Tatou | Zou | Marlo |
|---|---|---|---|
| Pub de pause : quand | 5 min 44, à la surface, jamais en creusant | à l'ouverture d'un jardin | après une vente, à partir de 3 min (vue à 3 min 29 et 4 min 54), puis toutes les 5 min ; et à l'ouverture d'une eau |
| Impossible de la passer | oui (8 s, aucun bouton) | oui | oui |
| Le jeu s'arrête (`gameplayStop`) puis repart (`gameplayStart`) | oui | oui | oui |
| Touchers pendant la pub | bloqués depuis la PR #155 | bloqués | bloqués (touchers essayés sur le jeu, le son et Vendre : rien ne bouge) |
| Pubs récompensées, seulement si le joueur les choisit | Vente × 2, +3 dynamites, coffre × 2 | Pluie magique, Vente × 2, Réassort, coffre × 3 | Pluie magique, Coup de chance, Vente × 2, Aquarium × 2, Coffre × 2, « Le rattraper » |
| Gain annoncé = gain reçu | coffre +100 / +100 | coffre +200 / +200 | coffre × 2 : +100 annoncés, +100 reçus ; Pluie magique : la pluie arrive tout de suite |
| Pub lancée sans le vouloir | non | « Réassort », corrigé (#155) | **« Coffre × 2 », corrigé ce jour** (voir Marlo) |
| itch.io | aucun bouton de pub | aucun | aucun |

## Tatou

**Corrigé** (PR #151, #155, #156)
- Les bulles d'aide qui cachaient Album et Défis ; « Sac plein ? » avec un sac vide ; les « (s) » (« 1 day(s) ») ; le texte coupé de la Lampe ; les boutons trop chers en gris ; la flèche de l'album ; le bouton FR de l'écran titre.
- « Remonter » ne menait qu'en haut du puits (il fallait le toucher deux fois) : Tatou va maintenant droit chez le marchand.
- Tatou dessiné par-dessus le marchand : il se tient à côté.
- Le bouton « Ouvrir le coffre » sur 3 lignes, qui touchait « Vente × 2 » : « Coffre ! ».
- **Le rythme du début** (#156, demande de Jorys : « faut que ça soit addictif ») : première dalle 150 → 50 pièces, galet 1 → 2, plus de minerai en Prairie (50 %), sac moins cher. En jouant : un achat à chaque remontée, l'Argile ouverte vers 2 min (avant : pas ouverte en 9 min, moins de 80 pièces). La suite du jeu n'a pas bougé (Cristal vers 28 min, Magma et fond aux mêmes jours).

**Reste à faire**
| N° | Ce qu'on voit | Ce qu'il faudrait | Gravité | Voie |
|---|---|---|---|---|
| T1 | Sac plein, Tatou continue de creuser : chaque case dit « Sac plein ! Remonte vendre » et on casse des blocs pour rien | Bloquer le creusage, ou faire clignoter « Remonter » | gênant | Paulin (cœur) + Romain |
| T2 | Le « bonus du jour » (Argent × 2) porte sur un minerai absent de la 1re couche : inutile pour un nouveau joueur | Tirer le minerai du jour dans les couches ouvertes | gênant | Paulin |
| T3 | « Coffre du jour : 100 pièces · Série : 1 jour » flotte sur le ciel sans fond, difficile à lire | Un cadre comme les bulles | mineur | Romain |
| T4 | L'écran titre : le grand panneau cache Tatou et le marchand | Panneau plus petit ou plus haut | mineur | Romain |
| T5 | Tatou caché à droite sous les boutons : les boutons deviennent transparents (#151), mais Tatou reste dessous | Garder une marge à droite du puits | mineur | Romain |
| T6 | Page itch : pas de tag `idle` ; pas de vidéo « Trailer » (il faut d'abord la mettre sur YouTube) | Ajouter sur la page | mineur | Jorys B / Paulin (compte) |

## Zou

**Corrigé** (PR #151, #155)
- La bulle qui cachait « Vendre » ; la bulle des défis restée au-dessus des Réglages ; celle de l'album qui cachait des cartes ; les « (s) » ; « Sell 30 coins' worth » → « Earn 30 coins in one sale » ; le bouton de langue (« EN → FR »).
- La pub « Réassort » qui se lançait en touchant « Acheter » (le bouton de pub remontait sous le doigt) : il garde sa place.
- « Pas encore mûre : 27 s » écrit par-dessus « Il pleut : tout pousse plus vite ! ».

**Reste à faire**
| N° | Ce qu'on voit | Ce qu'il faudrait | Gravité | Voie |
|---|---|---|---|---|
| Z1 | Pas d'écran titre (Tatou en a un) : le jeu commence d'un coup | Écran « Zou's Wild Garden, touche pour jouer » comme Tatou | gênant | Romain |
| Z2 | Les petits points sous « 12/20 » (le panier) : expliqués nulle part, ils débordent quand le panier se remplit | Les retirer, ou une jauge | mineur | Romain |
| Z3 | La bulle « Pluie magique, pousse rapide 90 s » : 3 lignes serrées qui touchent le panier | Texte plus court ou bulle plus large | mineur | Romain / Jorys B (texte) |
| Z4 | Après une pub de pause, l'explication de l'orage a disparu : le joueur ne l'a jamais lue | La remontrer après la pub | mineur | Romain |
| Z5 | Le nom du jardin (« Potager », « Verger ») flotte sans fond au-dessus des parcelles | Un petit cadre | mineur | Romain |
| Z6 | « La boutique s'est remplie ! » s'écrit sur le bouton « Fermer » | Monter le message | mineur | Romain |
| Z7 | Fenêtre du coffre très grande et presque vide ; boutique avec un grand vide sous 3 graines | Fenêtres à la taille du contenu | mineur | Romain |
| Z8 | Le style des fenêtres (crème, plat) ne suit pas les boutons (bois, couleurs vives) | Même harmonisation que Tatou (#129) | mineur | Romain |
| Z9 | À vérifier : 0 pièce, 0 graine, rien qui pousse : le joueur peut-il rester bloqué ? | Une graine gratuite si tout est vide | à vérifier | Paulin |

Rythme : bon. Premiers achats vers 2 min 30, le Verger vers 6 min, 1 000 pièces vers 7 min.

## Marlo (testé le 9 déc.)

**La partie** : 12 minutes au doigt, à l'Étang. 44 poissons pris (gardons, perchettes, carpes rondes, moustachus, une carpe koï couronnée légendaire sous la pluie), 1 seul échappé, 6 ventes, un achat après chaque vente, une pub de pause, aucune erreur. Puis les pubs sur la vraie version CrazyGames, avec une partie avancée posée d'avance.

**Ce qui marche bien** : on comprend tout seul en 10 secondes (« Touche l'eau », « ! », la barre verte) ; le combat est court et agréable ; la carte de la prise (nom, taille, « 1 sur 10 », prix) donne envie de continuer ; la pluie et la nuit changent l'eau et annoncent les légendaires ; la boutique grise ce qu'on ne peut pas acheter ; le carnet et les défis ont leur point rouge.

**Corrigé ce jour** (PR de ce dossier)
| N° | Ce qu'on voyait | Ce qui change | Fichier |
|---|---|---|---|
| M1 | **Pub lancée sans le vouloir** : dans le coffre du jour, après « Ouvrir », le bouton de pub « Coffre × 2 » prenait **exactement la place** de « Ouvrir ». Un deuxième toucher (doigt qui insiste, double toucher) lançait une pub. | La pub passe sur la 2e ligne, jamais sous le doigt qui vient d'ouvrir (comme le Réassort de Zou). | `web/scene.ts` |
| M2 | Coffre : la ligne d'« Ouvrir » était vide (un grand rectangle sans texte). | « Des pièces t'attendent ! » | `web/scene.ts`, `web/fenetres.ts`, textes |
| M3 | « Série : 1 jours ». | « Série : 1 jour », « 2 jours » ; « Streak: 1 day ». | textes |
| M4 | **L'aquarium affichait « 0 pièces par seconde »** partout (le vrai gain, 0,03 pièce par seconde, était arrondi à 0) : l'idée centrale du jeu avait l'air de ne rien rapporter. | En pièces par minute : « 5,2 pièces par minute », « 1,7 pièce par minute ». | `web/fenetres.ts`, textes |
| M5 | Une grande fenêtre « Bon retour ! » pour **2,6 pièces** après une minute d'absence. | La fenêtre seulement à partir de 20 pièces (`retourFenetreMin`) ; en dessous, un petit message. | `web/scene.ts`, `apparence.json` |
| M6 | Les deux dernières bulles du tutoriel **restaient au milieu de l'eau toute la partie** : « Le Carnet garde tes poissons… » (vue à 3 min et encore à 10 min) tant qu'on n'ouvrait pas le carnet ; et « Mets-la dans l'aquarium » ne partait **jamais** si l'aquarium était déjà plein (on ne pouvait plus faire l'étape). | Chacune part seule après 20 s (`tutoFinSecondes`). Vérifié en rejouant : plus de bulle à 2 min 30. | `web/scene.ts`, `apparence.json` |
| M6b | Le compteur de pièces affichait des virgules sous 10 pièces (« 5,9 »). | Nombre entier dans le compteur (la carte de la prise garde « 7,2 »). | `web/scene.ts` |
| M7 | « Nouveau ! » et le record de taille s'écrivaient dans une autre police que le reste du jeu. | La police du jeu (Fredoka). | `web/dessin.ts` |

**Reste à faire**
| N° | Ce qu'on voit | Ce qu'il faudrait | Gravité | Voie |
|---|---|---|---|---|
| M8 | **L'aquarium rapporte trop peu pour se sentir** : prix ÷ 600 par seconde, une carpe de 17 pièces rapporte 1,7 pièce par minute et rembourse sa vente en 10 minutes. Un joueur de portail ne le verra jamais. | Passer à ÷ 300 (5 min) ou ÷ 200. Essayé ÷ 300 : 5 tests du cœur (vie de joueur, pubs, sauvegarde) sont à recaler, donc laissé à Paulin. | **important** | Paulin |
| M9 | **La Rivière (150 pièces) ne s'est jamais ouverte en 12 min** : mon joueur dépensait tout en boutique, et rien à l'écran ne montre la Rivière ni son prix avant de toucher la flèche ▶. | Écrire « Rivière : 150 » sur la flèche, ou une bulle « Tu peux ouvrir la Rivière ! » dès qu'on a 150 pièces. | **important** | Romain |
| M10 | Le gain par poisson au début est minuscule (3 à 7 pièces), puis une koï légendaire rapporte 494 d'un coup (× 80). | Lisser : moins d'écart, ou une bulle « Jackpot ! » qui explique. | gênant | Paulin |
| M11 | L'icône du temps (nuage, lune) est posée **sur l'aquarium** en haut à gauche et touche le compteur de pièces ; la nuit, une lune est aussi dessinée dans le ciel (deux lunes). | Mettre l'icône à côté de « Pluie ! », sous les compteurs. | gênant | Romain |
| M12 | « Pluie ! » flotte sans fond sous les compteurs ; la Pluie magique (60 s) n'a pas de compte à rebours. | Un cadre et « Pluie magique : 42 s ». | mineur | Romain |
| M13 | Les icônes des boutons de droite (seau, aquarium, carnet, coffre) débordent sur le bouton du dessus ; l'icône de « Vendre » touche « Défis ». | Les poser à l'intérieur du bouton, ou plus d'écart. | mineur | Romain |
| M14 | « Coup de chance » grisé : texte sur 2 lignes tassées. « Crevette lumineuse 0 » sur 2 lignes dans la barre des appâts. | Texte plus court (« Chance », « Crevette »). | mineur | Jorys B (textes) |
| M15 | Coffre du jour : le bouton du bas dit « Super ! » avant même d'avoir ouvert. | « Fermer » tant que le coffre n'est pas ouvert. | mineur | Romain |
| M16 | Vendre pendant que la ligne est à l'eau : « Trop tard, il est parti » sans prévenir. | Griser « Vendre » pendant la pêche, ou rentrer la ligne d'abord. | mineur | Romain |
| M17 | Les poissons de l'aquarium (en haut à gauche) sont petits et ternes (marron sur bleu). | Plus grands, avec leur halo. | mineur | Romain |
| M18 | Le nom de l'eau (« Étang ») flotte en bas sans cadre. | Un cadre comme les boutons. | mineur | Romain |
| M19 | Pas d'écran titre (voulu dans la fiche, mais Tatou en a un). | À décider à trois. | à décider | Jorys |
| M21 | « Nouveau record : 18 cm ! » monte sur les boutons « Pluie magique » et « Défis » en haut à droite. | Le faire partir du coin de la carte vers la gauche, ou plus bas. | mineur | Romain |
| M20 | Après la pub du coffre, le jeu envoie `gameplayStart` alors que la fenêtre du coffre est encore ouverte (ailleurs, une fenêtre ouverte = jeu en pause). | Renvoyer `gameplayStop` si une fenêtre est ouverte à la fin de la pub. | mineur | Romain |

**Rythme du début (Marlo)** : premier poisson à 15-20 s, un poisson toutes les 10 à 15 s, première vente vers 1 min 40 (28 pièces), **premier achat vers 1 min 50** (canne, 25 pièces), puis un achat à chaque vente (toutes les 1 min 30 à 2 min). C'est le bon rythme pour un portail. Ce qui manque pour être « addictif » : M8 (l'aquarium qui rapporte vraiment) et M9 (montrer la Rivière).

## Par où commencer (Paulin)

1. **M8** : l'aquarium (÷ 300) et recaler les 5 tests « vie de joueur ».
2. **T1** et **T2** (Tatou : sac plein, minerai du jour).
3. **Z9** : vérifier qu'on ne peut pas rester bloqué à Zou.
4. **M10** : l'écart entre poissons communs et légendaires.

Pour Romain : M9, M11, Z1, puis les petits défauts d'affichage (M12 à M18, Z2 à Z8, T3 à T5).

## Refaire ces tests

Voir [README.md](README.md) : chaque joueur automatique se lance en une commande.
