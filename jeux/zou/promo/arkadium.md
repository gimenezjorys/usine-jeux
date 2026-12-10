# Zou's Wild Garden sur Arkadium

Pourquoi Zou : Arkadium vise les adultes qui jouent tranquillement (mahjong, solitaire, mots, jardinage). Un jardin calme, sans combat, qui se joue à la souris comme au doigt, colle mieux à ce public que Tatou (creuser, plus « Roblox ») ; Marlo irait aussi, mais il n'a pas encore de page jouable en ligne ni toutes ses images. Zou a déjà son lien jouable (itch.io) : c'est tout ce qu'Arkadium demande au départ.

Les règles et l'argent : [docs/publication/README.md](../../../docs/publication/README.md), partie 7 bis. Formulaire relu le 10 déc. 2026 ; si la page dit autre chose, suis la page et garde les valeurs ci-dessous.

## Pour le parent : le guide clic par clic (10 minutes)

Il n'y a **pas de compte à créer** : c'est un formulaire de candidature. Si Arkadium dit oui, il enverra un contrat à signer.

1. Ouvrir **https://developers.arkadium.com/submitgame** sur un ordinateur.
2. **How do you want to work with us?** : cliquer sur **License** (« Make your existing game playable on our network »). Ne pas choisir « Publish » : il impose l'exclusivité.
3. **What kind of company or individual are you?** : cliquer sur **Developer**.
4. **Your full name** : votre prénom et votre nom (le parent, qui signera le contrat).
5. **Email address** : l'adresse courriel de l'équipe (celle des autres portails).
6. **Company or portfolio website** : coller `https://paulinmtan.itch.io`
7. **Game name** : coller `Zou's Wild Garden`
8. **Playable link for your game** : coller `https://paulinmtan.itch.io/zous-wild-garden`
9. **What's the genre of the game?** : ouvrir la liste, cliquer sur **Simulation**.
10. **What platform is your game currently available on?** : cliquer sur **Browser**.
11. **Short description of your game** : coller le texte de la partie « Description » ci-dessous.
12. **Send a pitch document** : cliquer, puis choisir le fichier `zou-pitch-arkadium.pdf` (dans les fichiers du projet Claude, dossier `jeux/zou/arkadium/` ; le télécharger d'abord sur l'ordinateur).
13. Cliquer les liens « Developer's Terms and Conditions » et « Game Submission Disclaimers », les lire, puis cocher **« I have read and agree »**.
14. Relire, puis cliquer **« Submit game »**. Le message « Your submission has been received » doit s'afficher. (Si la page affiche « Oops! Something went wrong », cliquer le lien « Microsoft Forms » qu'elle propose et remplir les mêmes valeurs.)
15. Arkadium répond en général **sous deux semaines**, par courriel. Copier sa réponse dans le projet Claude : Claude dit la suite (contrat, branchement du SDK avec leur « Game Producer »).

## Les valeurs à coller

**Description** (anglais) :

> Zou's Wild Garden is a cozy garden game. Zou, a little bee gardener, plants seeds, harvests ripe crops and sells her basket at the market stall. The twist: two ripe plants side by side make a brand-new hybrid seed, and rain, storms and rainbows turn crops into rare mutations worth up to 50 times more. Five gardens to unlock (Orchard, Greenhouse, Moon Garden, Volcano Garden), an album to complete, daily goals and a gentle league of rival gardeners. Plays with mouse or touch, saves automatically, short sessions or long ones. Made with Phaser (HTML5), English and French.

**Genre** : Simulation (deuxième choix si on le demande : Casual).

**Plateforme** : Browser (le jeu marche sur ordinateur, téléphone et tablette).

## Ce qui est prêt pour la suite (si Arkadium dit oui)

| Quoi | Où (fichiers du projet, `jeux/zou/arkadium/`) |
|---|---|
| Le jeu avec le SDK Arkadium branché | `zou-arkadium.zip` (refait par `npm run zip -- zou` sur main) |
| Dossier de présentation (pitch) | `zou-pitch-arkadium.pdf` (source : `arkadium-pitch.html`, à côté de cette fiche) |
| Couvertures | `couverture-paysage-1920x1080.png`, `couverture-carree-800x800.png`, `couverture-portrait-1080x1920.png` |
| Captures | `capture-1.png` à `capture-4.png` |
| Bande-annonce | `bande-annonce-15s-1920x1080.mp4` |

Le Game Producer demandera sans doute d'essayer le zip dans leur « Sandbox » : Claude s'en charge, le parent n'a qu'à transmettre les accès qu'ils envoient.
