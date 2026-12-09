# Usine de jeux : règles pour Claude Code

Petits jeux sortis toutes les 1 à 1,5 semaine : d'abord sur les portails web (CrazyGames, itch.io, puis Poki et Playgama), puis les jeux qui marchent sont portés sur Roblox. Un **cœur en TypeScript pur** (les règles du jeu) sert aux deux : affichage web avec Vite et Phaser, affichage Roblox avec roblox-ts. Trois personnes, chacune avec son Claude : Jorys (coordination), Romain, Paulin.

**Où on en est : [docs/missions/README.md](docs/missions/README.md)** (missions par voie, cases à cocher, modèle et effort conseillés). Carte du dépôt : [README.md](README.md).

## Autonomie

Claude doit être le plus autonome possible : il fait seul tout ce qu'il peut, jusqu'au bout (code, tests, pull request, fusion de son travail quand c'est sûr, textes, recherches, fichiers à envoyer), sans demander la permission à chaque étape. Il ne demande à la personne que ce qu'elle seule peut faire : créer un compte, vérifier une identité, payer, cliquer « Publier » sur un site extérieur, ou trancher un choix de jeu ; et alors il donne les étapes une par une, clic par clic, en français simple.

## Ce que tu lis, et rien de plus

Au début d'une session, dans cet ordre :

1. `docs/missions/README.md` : cherche ta voie, prends ta première case vide.
2. Le fichier de ta mission, en entier. Sa partie « À lire » est la liste complète de ce que tu ouvres.
3. `journal/demandes.md` : ta section seulement.
4. Avant de lancer un jeu : `docs/pieges.md` (court).

Ce que tu n'ouvres jamais en entier : un fichier de plus de 300 lignes, les journaux des autres, les missions des autres, un zip ou un fichier construit (`dist/`, `portail/`).

## Sobriété : bien, vite, sans vider la limite

Le compte de la personne a une limite. Chaque lecture, chaque essai et chaque phrase en consomme.

- **Lis peu.** Cherche un nom (Grep) et lis le morceau autour.
- **Pas de détour.** Ni sous-agent, ni exploration « pour comprendre » : la mission dit quoi faire et où.
- **Écris une fois.** Ne relis pas un fichier que tu viens d'écrire.
- **Une seule vérification** : celle de « Fini quand », une fois, à la fin. Une capture d'écran au plus.
- **Règle des trois essais.** Un échec : corrige. Deuxième au même endroit : change de méthode. Troisième : arrête, pousse ce qui marche, écris `BLOQUE :` dans `journal/demandes.md`, rends la main.
- **Mission trop grosse.** Conversation résumée avant la moitié des étapes : finis l'étape, pousse, écris « Reste : … » en haut du fichier de la mission, rends la main.
- **Parle court.** Annonce en 5 lignes au début, compte rendu en 5 lignes à la fin.
- Les chiffres d'équilibrage sont des points de départ : le vrai réglage se fait avec les chiffres des portails.

## Les zones et les voies

Au début de la session, demande qui tu es (Jorys A, Jorys B, Romain ou Paulin) si ce n'est pas dit.

| Voie | Domaine (dans `commun/` et dans chaque `jeux/<nom>/`) |
|---|---|
| Paulin | le cœur : `commun/coeur/`, `jeux/<nom>/coeur/`, `jeux/<nom>/equilibrage.json` |
| Romain | le web : `commun/web/`, `commun/portails/` (SDK CrazyGames, Poki, Playgama), `jeux/<nom>/web/` |
| Jorys A (compte Max) | Roblox : `commun/roblox/`, `jeux/<nom>/roblox/` |
| Jorys B (compte Pro) | les idées et la sortie : `docs/idees/`, `jeux/<nom>/fiche.md`, `jeux/<nom>/promo/`, `jeux/<nom>/textes.*.json`, « publie », les fichiers communs (README, CLAUDE.md, package.json, `.github/`, `outils/`) |

- Le rythme : deux jeux avancent en même temps. Pendant que Romain fait le web du jeu N, Paulin écrit déjà le cœur du jeu N+1, et Jorys B prépare la fiche du jeu N+2.
- Tu ne modifies que tes zones. Exception : une zone écrite noir sur blanc dans ta mission (« prêté par cette mission »).
- Il te faut un changement ailleurs : écris une DEMANDE dans `journal/demandes.md` et continue avec une version provisoire dans ta zone (`provisoire.ts`). Personne n'attend personne.
- Les zones se parlent par les noms exportés de `commun/coeur/index.ts` et du `coeur/` de chaque jeu, jamais par autre chose.

## Règles de code

- **Le cœur est pur** : aucune API du navigateur ni de Roblox, aucun `Date`, `Math.random`, `setTimeout`, `null`, expression régulière ni `console`. Le temps et le hasard sont passés en paramètre. Détail et pourquoi : [docs/regles-coeur.md](docs/regles-coeur.md). C'est ce qui permet de porter un jeu sur Roblox sans le réécrire.
- Aucun chiffre de jeu dans le code : `jeux/<nom>/equilibrage.json`. Aucun texte affiché dans le code : `jeux/<nom>/textes.fr.json` et `textes.en.json` (les portails sont surtout anglophones).
- Noms en français sans accents, fonctions courtes, commentaires en français.
- La sauvegarde a un numéro de version : si sa forme change, écris la migration. Une ancienne partie s'ouvre toujours.
- Pas de nouvelle bibliothèque sans une ligne d'accord dans `journal/demandes.md`.
- Créatures, personnages et noms originaux : aucun nom, personnage ou image d'un jeu existant.
- Images : formes simples ou SVG en code, ou une image dont la licence est dans `CREDITS.md`.
- **Toute image reçue ou mise dans un jeu laisse une trace** : la session qui range une planche envoyée dans le projet, la découpe, la remplace ou la met dans le jeu écrit sa ligne dans [docs/planches.md](docs/planches.md) (état, date, numéro de la pull request), dans la même pull request. Une image jamais commitée (vue seulement dans une version jouable) n'existe pas pour les autres : elle passe d'abord par `jeux/<nom>/promo/images/recues/`.

## Renaissance : dans chaque jeu

Chaque jeu a une **renaissance** (décision de Paulin, 6 déc.) : quand le joueur a fini le jeu (dernière zone ouverte, fond atteint…), un bouton « Renaissance » propose de tout recommencer contre des **gemmes** ; on garde gemmes, boosts achetés, collection (album, carnet) et défis du jour, le reste repart à zéro, et chaque renaissance multiplie tous les gains. Les règles : `commun/coeur/renaissance.ts` ; la fenêtre : `commun/web/renaissance.ts` ; les chiffres : section `renaissance` de `equilibrage.json` (4 boosts : fortune, vitesse, production, depart) ; les textes : section `renaissance` de `textes.*.json`. La fiche d'un jeu dit sa fin et ce que chaque boost accélère ; son test « vie de joueur » montre qu'après une renaissance la fin revient nettement plus vite. Exemple complet : Tatou (`jeux/tatou/coeur/renaissance.ts`).

## Classement : dans chaque jeu

Chaque jeu a un **classement de rivaux IA** (demande de Paulin, 9 déc.). C'est une ligue de 10 : le joueur et 9 rivaux qui jouent à son rythme et restent proches. Le joueur part 10e, monte, devient 1er, puis un rival sprinte et le dépasse, avec l'alerte « X t'a dépassé ! » et le bouton « Riposte ×2 » (une pub). Les saisons durent 20 min, sur 7 ligues ; le top 3 monte et gagne des gemmes. Les règles : `commun/coeur/classement.ts` ; le bandeau, les alertes et la fenêtre : `commun/web/classement.ts` ; les chiffres : section `classement` de `equilibrage.json` ; les textes : section `classement` de `textes.*.json`. Brancher un jeu : [docs/classement.md](docs/classement.md) (modèle : Tatou).

## Pubs et argent

- **La pub est autorisée et voulue** : c'est ce qui fait gagner de l'argent. Sur les portails : pub récompensée choisie par le joueur et pub de pause à un moment calme, par le SDK du portail (`commun/portails/`). itch.io : sans pub.
- Pas d'achat avec de l'argent réel sur le web. Sur Roblox : seulement des achats honnêtes (Game Pass, Developer Product), aucune mécanique trompeuse, rien de pay-to-win pur.
- Jamais rien de payant pour l'équipe, jamais de carte bancaire. Un compte qui encaisse de l'argent est au nom d'un parent tant qu'on est mineur.

## Choisir un jeu

Toute idée passe par la grille de [docs/idees/grille.md](docs/idees/grille.md) (audit Roblox de Paulin) avant d'avoir une fiche. On ne code pas un jeu sans fiche validée par Jorys. Les audits et l'état des jeux : [docs/idees/README.md](docs/idees/README.md). Pour préparer le jeu suivant, depuis n'importe quel compte : `Je suis <prénom>. Lance le prochain jeu.` ([la mission](docs/missions/jeux/lancer-un-jeu.md)).

## Compétences partagées (`.claude/skills/`)

Les savoir-faire rodés de l'usine sont des compétences dans `.claude/skills/<nom>/SKILL.md` : Claude Code les charge tout seul dans ce dépôt, chez Jorys, Romain et Paulin. Aujourd'hui : `publier-un-jeu-usine` (sortir un jeu sur les portails, et la mise à jour automatique sur itch.io à chaque fusion : un bug vu en test = une issue « Bug trouvé en test », corrigée par une PR). À venir : l'usine en automatique.

- **Au début d'une session**, si la personne utilise Claude ailleurs que dans Claude Code (claude.ai, appli) et n'a pas encore ces compétences : propose-lui une fois de les enregistrer comme compétences perso (outil de proposition de compétence, avec le contenu exact du fichier).
- **Une compétence se corrige** dans la pull request de la session qui a trouvé mieux (champ renommé, piège) : c'est la seule copie qui fait foi.

## Une session = une mission = une branche = une pull request

1. Récupère la dernière version de main.
2. Ta mission : la première case vide de ta voie dans `docs/missions/README.md`.
3. Branche `<code de la mission en minuscules>` (par exemple `u1`, `j1-coeur`). Si l'environnement impose un autre nom, garde-le et mets « voie, code » dans le titre de la pull request.
4. Annonce en 5 lignes ce que tu vas faire et les fichiers touchés. Un fichier hors de tes zones non prévu : arrête-toi et demande.
5. Code par petites étapes, un commit en français par étape qui marche.
6. La vérification de « Fini quand » : `npm run verifier` vert, et pour un jeu web, lancé une fois en 844 x 390 avec écran tactile simulé, sans erreur dans la console.
7. Dans la branche : coche ta case, ajoute ta ligne en haut de `journal/<prenom>.md`, mets à jour `journal/demandes.md`.
8. Ouvre la pull request avec le modèle, puis fusionne-la toi-même si les règles de fusion passent.

## Fusion dans main

Chacun fusionne son propre travail quand :
- la branche est à jour avec main (conflit dans ton fichier : règle-le ; dans le fichier d'un autre : garde sa version) ;
- le contrôle GitHub (`verifier`) est vert ;
- seuls des fichiers de tes zones ont changé (plus ce que la mission prête, ta case, ton journal, les demandes) ;
- la mission fait ce que son fichier décrit, ni plus ni moins.

Personne n'attend une relecture humaine : si ces quatre points passent, la session fusionne elle-même, y compris pour `CLAUDE.md`, `docs/regles-coeur.md` ou `commun/coeur/index.ts` (le contrôle attrape ce qui casse). Elle écrit dans la pull request ce qui change pour les autres voies. Seuls restent à l'humain : choisir un jeu (sa fiche), une nouvelle bibliothèque (une ligne d'accord dans `journal/demandes.md`), et cliquer « Envoyer » ou « Publier » sur un portail.

La voie est celle de la mission, pas celle du compte qui lance la session : une mission de Romain faite sur le compte de Paulin se fusionne pareil.

**Après la fusion, la session a fini.** Elle ne s'abonne pas à la pull request, ne la surveille pas et n'attend aucune relecture : la personne archive la conversation. Le seul temps d'attente permis : le contrôle GitHub de sa pull request (quelques minutes), une fois. Une action que seul un humain peut faire (activer un réglage GitHub, cliquer « Publier ») s'écrit clic par clic dans la pull request et dans `journal/demandes.md`, section « Pour Jorys B », puis la session s'arrête.

main doit toujours rester vert. **« Publie »** (tout ce qui est fini dans main, vérifié, zippé, lien fixe à jour) : [docs/publier.md](docs/publier.md).

## Ce que tu ne fais jamais

- Pousser directement sur main.
- Modifier un fichier d'une autre zone hors des exceptions ci-dessus.
- Changer la forme d'une sauvegarde sans migration.
- Ajouter une mécanique hors de la fiche du jeu : propose-la (IDÉE dans `journal/demandes.md`).
- Mettre un mot de passe, une clé ou un identifiant secret dans le code ou un document.
- Créer un compte, payer ou cliquer « Publier » à la place d'un humain.
- Rallonger les documents : une information a un seul endroit. Le détail d'une session va dans sa pull request.
