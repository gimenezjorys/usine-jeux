# Test des jeux de Paulin sur itch.io (8 déc. 2026)

Jeux : **Tatou Digs Deep** (paulinmtan.itch.io/tatou-digs-deep) et **Zou's Wild Garden** (paulinmtan.itch.io/zous-wild-garden, peut-être encore en brouillon).

Comment j'ai testé : itch.io est bloqué depuis mon environnement (et son anti-robot refuse les outils de lecture de pages), donc je n'ai pas pu ouvrir les pages en ligne. J'ai joué aux **mêmes versions itch** refaites depuis le code d'aujourd'hui, sur un téléphone simulé (844 x 390, doigt simulé) et dans un cadre d'ordinateur 960 x 540 comme sur la page. Aucune erreur dans la console. Les sons ne s'entendent pas d'ici. La version itch n'a pas de pub (c'est voulu : les pubs sont pour CrazyGames et Playgama).

## Les plus importants (à corriger d'abord)

1. **Zou : la bulle d'aide cache le bouton « Sell » (Vendre)** sur téléphone, pendant tout le début. Or c'est justement le bouton que la bulle demande de toucher.
2. **Tatou : la bulle d'aide cache les boutons Album et Défis** en haut à droite. En voulant les toucher, on touche la bulle, ce qui saute une étape du tutoriel sans le vouloir.
3. **Tatou : Tatou sort de l'écran à droite.** Après avoir creusé vers la droite, ou en revenant en surface, il est à moitié coupé sous le bouton « Go up » ; après un rechargement aussi.
4. **Tatou : vendre n'est pas clair.** On revient en surface avec le sac plein, la bulle répète « Tap Go up and sell » alors qu'on est déjà en haut ; le bouton « Sell all » n'apparaît que si on marche jusqu'au marchand, et rien ne le dit.
5. **Les deux : la bulle dit « Sac plein ? » alors que le sac est presque vide** (Tatou 0/8, Zou 3/15). Elle devrait dire « Quand ton sac est plein… ».
6. **Les deux : « Silver × 2 » / « Tomato × 2 » en haut de l'écran sans explication.** C'est le minerai ou la graine du jour qui rapporte double, mais le joueur ne peut pas le deviner. Ajouter « du jour » ou une petite info au toucher.
7. **Zou : la bulle d'aide reste affichée dans une autre fenêtre** : la phrase des défis du jour s'affiche encore au-dessus des Réglages, et celle de l'album cache une rangée de cartes de l'album.

## Petits défauts (micro-erreurs)

**Tatou**
- Écran titre : le grand panneau du titre cache Tatou et le marchand.
- Le tatou est dessiné par-dessus le marchand quand il vend (les deux se superposent).
- Boutique : la ligne « Headlamp » déborde (« nugget. » est coupé en bas).
- Boutique : un achat trop cher a presque le même vert qu'un achat possible ; on ne voit pas bien ce qu'on peut acheter.
- Album : la 5e couche (Magma) est cachée plus bas, mais rien n'indique qu'on peut faire défiler (pas de flèche ni de barre) ; et le bouton Close touche la rangée Crystal.
- Le bouton FR sur l'écran titre lance la partie au lieu de changer la langue (en jeu, il marche).
- Sur ordinateur, la bulle dit « Hold the joystick » alors qu'il n'y a pas de joystick, seulement les flèches du clavier.
- Textes avec « (s) » : « Streak: 1 day(s) », « 1 star(s)! ». Mieux : « 1 day », « 2 days ».

**Zou**
- Pas d'écran titre (Tatou en a un) : le jeu commence d'un coup, sans nom ni « Touche pour jouer ».
- Textes avec « (s) » : « Make 1 hybrid(s) », « Streak: 1 day(s) », « 1 harvest(s) left », et en français « croisement(s) », « jour(s) », « plante(s) géante(s) ».
- « Sell 30 coins' worth at once » est maladroit : « Earn 30 coins in one sale ».
- Fenêtre « Daily chest » : très grande et presque vide (deux lignes de texte, pas d'image du coffre).
- Fenêtre « Seed shop » : grand vide sous les 3 graines ; le titre vert déborde sur la barre du haut.
- Réglages : le bouton de langue affiche « Français » alors que le jeu est en anglais ; on ne sait pas si c'est la langue actuelle ou celle qu'on va choisir. Mieux : « Language: English → Français ».
- Les petites pastilles orange sous « 3/15 » n'ont pas d'explication.
- Le nom « Veggie Patch » apparaît en flottant au-dessus des parcelles après une vente, sans cadre.
- Le style des fenêtres (crème, plat) ne ressemble pas aux boutons du jeu (bois et couleurs vives) ; Tatou a été harmonisé, Zou pas encore.
- À vérifier : un joueur qui a 0 pièce, 0 graine et rien qui pousse peut-il rester bloqué ? (le coffre du jour et le hérisson le sauvent peut-être, mais seulement une fois par jour).

## Les pages itch (d'après les textes préparés, pas vues en ligne)

- Titres, accroches, descriptions anglais + français, tags et mention de l'IA : bons.
- Tatou : ajouter le tag `idle` (le robot gagne même hors ligne), comme Zou.
- Zou : la page doit encore passer en **Public** si ce n'est pas fait (dans le dépôt, elle est notée « en cours »).
- Une vidéo courte existe déjà pour les deux (fichiers du projet) : l'ajouter comme « Trailer » sur itch (il faut la mettre sur YouTube d'abord, c'est le seul format qu'itch accepte pour le trailer).

## Ce qui marche bien

Chargement rapide, aucune erreur, gros boutons faciles au doigt, sauvegarde gardée après rechargement, bascule anglais/français complète, plein écran présent, boucle « creuser/planter → vendre → améliorer » comprise en moins d'une minute.

## Mise à jour du soir : corrigé et pubs testées

- Corrigé dans la PR #151 (fusionnée) : les 7 gros défauts, et parmi les micro-erreurs : les « (s) », le texte coupé de la boutique, les boutons trop chers en gris, la flèche de l'album, le bouton FR de l'écran titre, le bouton de langue de Zou, la bulle de l'album de Zou. Pour Tatou caché à droite : les boutons deviennent transparents quand il passe dessous.
- Pas encore fait : un écran titre pour Zou, Tatou dessiné par-dessus le marchand, la fenêtre du coffre de Zou trop vide, le texte du coffre de Tatou sans fond.
- Pubs (versions CrazyGames, faux SDK) : la pub récompensée se lance seulement quand on la choisit, le jeu se met en pause pendant la pub (son coupé, horloge arrêtée) puis reprend, et le gain est exact (Zou : +200 pièces annoncées, +200 reçues ; Tatou : vente doublée). La version itch n'a aucun bouton de pub, comme prévu. La pub de pause n'arrive qu'après 3 minutes de jeu : vérifiée dans le code seulement.
- Nouveaux zips (itch, CrazyGames, Playgama) dans `jeux/tatou/` et `jeux/zou/`. Il faut renvoyer les zips itch sur itch.io.
