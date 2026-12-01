# Installer Roblox Studio, roblox-ts, Rojo et Claude

Mission R2, vérifié le 1er décembre 2026. Un poste qui fait des jeux Roblox en TypeScript avec l'aide de Claude, sans rien payer de plus (Claude Code demande l'abonnement Claude qu'on a déjà). **Windows d'abord**, les différences pour Mac sont à la fin.

Chaque étape : une commande à copier dans le terminal, puis une vérification. Les sources sont les pages officielles ; « (à vérifier) » signale ce qui ne vient que d'un guide non officiel. Comment le code passe du cœur à Roblox : [porter-sur-roblox.md](porter-sur-roblox.md).

## 0. Avant de commencer

1. Un compte Roblox (avant 18 ans, un parent accepte les conditions : [recherche/mineurs.md](recherche/mineurs.md)), un compte GitHub ajouté au dépôt par Jorys, un compte Claude.
2. Le terminal : touche Windows, tape `PowerShell`, Entrée. Toutes les commandes Windows ci-dessous se collent là (clic droit = coller).
3. Après chaque installation, **ferme et rouvre PowerShell** : sinon la nouvelle commande « n'existe pas ».

## 1. Roblox Studio

1. Va sur [create.roblox.com](https://create.roblox.com), connecte-toi, clique « Start Creating » : Studio se télécharge. Lance le fichier, Studio s'installe et s'ouvre. Connecte-toi.
2. Ouvre une place « Baseplate ». Menu « View » (Affichage) : affiche « Explorer », « Properties » et « Output ». La fenêtre Output montre les erreurs, garde-la ouverte.
3. Pour la sauvegarde (DataStore) dans Studio : publie la place une fois en privé (« File », « Publish to Roblox »), puis « File », « Experience Settings », « Security », active **« Enable Studio Access to API Services »**. Sans ça : erreur `StudioAccessToApisNotAllowed` (forum : [devforum](https://devforum.roblox.com/t/how-do-i-fix-datastoreservice-studioaccesstoapisnotallowed-studio-access-to-apis-is-not-allowed-api-getasync-data-store-cash-error/2747019)).
4. **« Allow HTTP Requests »** (même onglet Security) reste **désactivé** : nos jeux n'appellent pas Internet. Il est désactivé par défaut ([doc HttpService](https://create.roblox.com/docs/cloud-services/http-service)).

## 2. Les outils (Windows)

`winget` est déjà dans Windows 10 et 11 : il installe un logiciel en une ligne.

1. **Git** :
   ```
   winget install --id Git.Git -e
   ```
   Rouvre PowerShell, puis donne ton nom (il apparaît dans les commits) :
   ```
   git config --global user.name "Ton prénom"
   git config --global user.email "le-courriel-de-ton-compte-github"
   ```
   Vérifie : `git --version`.
2. **Node.js** (version LTS ; roblox-ts demande au moins la 18, le contrôle GitHub utilise la 22 : [roblox-ts, installation](https://roblox-ts.com/docs/setup-guide/)) :
   ```
   winget install OpenJS.NodeJS.LTS
   ```
   Vérifie : `node -v` affiche `v22` ou plus.
3. **Autoriser les scripts npm** dans PowerShell (une fois) :
   ```
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```
4. **Le dépôt** (dans le dossier où tu ranges tes projets) :
   ```
   git clone https://github.com/gimenezjorys/usine-jeux.git
   cd usine-jeux
   npm ci
   ```
   La première fois que Git demande un mot de passe GitHub, une page du navigateur s'ouvre : connecte-toi là. Ne colle jamais de mot de passe ni de jeton dans un fichier.
5. **Rokit** (il installe Rojo à la bonne version) : [github.com/rojo-rbx/rokit](https://github.com/rojo-rbx/rokit)
   ```
   Invoke-RestMethod https://raw.githubusercontent.com/rojo-rbx/rokit/main/scripts/install.ps1 | Invoke-Expression
   ```
   Rouvre PowerShell. Vérifie : `rokit --version`.
6. **Rojo** (la ligne de commande) : [rojo.space, installation](https://rojo.space/docs/v7/getting-started/installation/)
   ```
   cd usine-jeux\commun\roblox
   rokit add rojo-rbx/rojo
   ```
   Si le dossier contient déjà un fichier `rokit.toml`, tape plutôt `rokit install` (même version pour tous). Vérifie : `rojo --version` affiche `7.` quelque chose.
7. **Le plugin Rojo dans Studio** :
   ```
   rojo plugin install
   ```
   Redémarre Studio : onglet « Plugins », un bouton « Rojo » apparaît. Il faut un plugin par version majeure de Rojo : refais cette commande après chaque mise à jour de Rojo (même source).
8. **roblox-ts** (il s'installe dans le projet, rien de global) :
   ```
   npm ci
   npm run compiler
   ```
   (toujours dans `commun\roblox`). Un dossier `out` apparaît.
9. **VS Code** :
   ```
   winget install Microsoft.VisualStudioCode
   ```
   Rouvre PowerShell, puis les extensions roblox-ts et Rojo, conseillées par [roblox-ts](https://roblox-ts.com/docs/setup-guide/) :
   ```
   code --install-extension roblox-ts.vscode-roblox-ts
   code --install-extension evaera.vscode-rojo
   ```
   (Si une commande échoue : onglet « Extensions » de VS Code, cherche « roblox-ts » puis « Rojo ».) L'extension Rojo **ne remplace pas** l'étape 6 : elle n'ajoute pas `rojo` au terminal ([rojo.space](https://rojo.space/docs/v7/getting-started/installation/)).
10. **Ouvrir le dépôt** : `cd` jusqu'à `usine-jeux`, puis `code .`.

### Travailler (à chaque séance)

1. `git pull` dans `usine-jeux`.
2. Terminal 1, dans `commun\roblox` (ou `jeux\<nom>\roblox`) : `npm run surveiller` (recompile à chaque enregistrement).
3. Terminal 2, même dossier : `rojo serve`.
4. Studio : place « Baseplate », onglet « Plugins », « Rojo », « Connect ». Le code arrive dans `ServerScriptService` et `ReplicatedStorage`.
5. « Play » pour essayer, et lis la fenêtre Output.

Le flux officiel est le même : `npm init roblox-ts` crée un projet neuf, `npx rbxtsc -w` compile, `rojo serve` envoie à Studio ([roblox-ts, démarrage](https://roblox-ts.com/docs/quick-start/)). Chez nous le projet existe déjà : on ne lance jamais `npm init roblox-ts`.

## 3. Laisser Claude voir et modifier la scène

### Installer Claude
1. **Claude Code** ([code.claude.com, installation](https://code.claude.com/docs/en/setup)) :
   ```
   irm https://claude.ai/install.ps1 | iex
   ```
   Rouvre PowerShell, tape `claude`, connecte-toi avec ton compte. Sur Windows, Git (étape 2.1) n'est plus obligatoire mais Claude s'en sert pour ses commandes : garde-le.
2. **Claude Desktop** (si tu préfères une fenêtre) : télécharge-le sur [claude.ai/download](https://claude.ai/download).

### Le serveur MCP de Roblox Studio (officiel, intégré à Studio)
Roblox a mis un serveur MCP **dans Studio** : c'est le moyen officiel. L'ancien projet séparé (`studio-rust-mcp-server`) est archivé : ne l'installe pas. Source : [create.roblox.com/docs/studio/mcp](https://create.roblox.com/docs/studio/mcp), [ancien dépôt archivé](https://github.com/Roblox/studio-rust-mcp-server).

1. Studio ouvert, ouvre le panneau **Assistant**.
2. Clique « … », puis **« Manage MCP Servers »** (le nom peut être « Settings », « MCP Servers » selon la version).
3. Active **« Enable Studio as MCP server »**.
4. Dans **« Quick connect »**, active **Claude Code** et/ou **Claude Desktop**. Un voyant vert indique le nombre de clients connectés.
5. Vérifie : dans un terminal, `claude mcp list`, ou tape `/mcp` dans Claude Code.

Si « Quick connect » n'existe pas, la commande à la main (guide non officiel, à vérifier) :
```
claude mcp add --transport stdio Roblox_Studio -- cmd.exe /c "%LOCALAPPDATA%\Roblox\mcp.bat"
```

**Ce que ça permet** (doc officielle) : lire la structure du jeu, modifier des scripts, insérer des modèles, exécuter du code, lancer et arrêter le mode Play. Toutes les actions partent de Claude et agissent dans la session Studio ouverte.

**Limites** : Studio doit être ouvert, sur le même ordinateur que Claude (une session Claude Code « en ligne » sur claude.ai ne voit pas ton Studio) ; Claude n'agit que sur la place ouverte ; la liste exacte des outils change avec les versions de Studio.

**Précautions (nos règles)**
- **Le code vit dans le dépôt.** Claude modifie les fichiers `.ts`, jamais les scripts que Rojo synchronise dans Studio : Rojo écrase ces scripts à la synchro suivante, et le travail serait perdu. Le MCP sert à lire la scène, construire le décor, lancer Play et lire l'Output.
- Commence par une demande qui ne fait que lire (« liste les enfants de ServerScriptService »), puis seulement des modifications.
- Avant de laisser Claude modifier la scène : « File », « Save to Roblox » (Studio garde l'historique des versions), et travaille sur une place de test, jamais sur le jeu publié.
- N'installe aucun serveur MCP Roblox non officiel : il pourrait lire et modifier ta place.
- Si le serveur n'apparaît pas : redémarre Studio et Claude (doc officielle).

## 4. Travailler à plusieurs sans s'écraser

- **Le code** : Rojo et Git, c'est-à-dire ce dépôt, ses branches et ses pull requests ([CLAUDE.md](../CLAUDE.md)). Roblox conseille ce mode « Rojo entièrement géré » : personne ne modifie à deux une même place, on collabore par branches et pull requests ([doc Rojo de Roblox](https://create.roblox.com/docs/projects/rojo/fully-managed)).
- **Le décor** (pièces, terrain, interface faite à la souris) : dans Studio. **Team Create** sert à ça : on construit à plusieurs en direct. Mais deux personnes qui synchronisent les mêmes scripts dans une même session Team Create **s'écrasent leur travail** ([flux par fichiers](https://create.roblox.com/docs/projects/file-based-workflows)). Plus tard, le décor peut devenir des « Packages » pour que chacun travaille sans écraser les autres ([Rojo partiellement géré](https://create.roblox.com/docs/projects/rojo/partially-managed)).
- **Qui fait quoi** : Jorys A tient la place publiée et `jeux/<nom>/roblox/` ; Paulin écrit le cœur (le contrôle GitHub vérifie qu'il compile pour Roblox) ; les autres n'ont besoin de Studio que pour essayer.
- **Les 4 règles pour ne rien écraser**
  1. `git pull` avant de commencer, une branche par mission.
  2. Chacun connecte Rojo à **sa propre place de test**, jamais à la place publiée partagée.
  3. Un seul `rojo serve` par place, une seule personne connectée à la fois.
  4. Jamais de modification de script dans Studio dans un dossier synchronisé par Rojo : on modifie le `.ts`.

## 5. Dix tests « tout marche » (une minute chacun)

| # | Fais | Tu dois voir |
|---|---|---|
| 1 | `node -v` | `v22` ou plus |
| 2 | `git --version` | un numéro de version |
| 3 | `rokit --version` puis `rojo --version` | deux numéros, Rojo en `7.` |
| 4 | dans `usine-jeux` : `npm run verifier` | « Règles du cœur respectées. » |
| 5 | dans `commun\roblox` : `npm run compiler` | aucune ligne rouge, un dossier `out` (tant que la DEMANDE `Math` de Paulin n'est pas fusionnée, une erreur sur `Math` est normale) |
| 6 | dans `commun\roblox` : `rojo serve` | une ligne qui dit que Rojo écoute sur un port (34872 par défaut) |
| 7 | Studio, « Plugins », « Rojo », « Connect » | « Connected », et `usine` dans `ServerScriptService` |
| 8 | « Play » dans Studio | aucune erreur rouge dans Output |
| 9 | VS Code : dans un `.ts`, écris `const x: number = "a"` | un trait rouge ; efface la ligne |
| 10 | `claude mcp list`, puis demande à Claude « liste les enfants de ServerScriptService » | Roblox Studio connecté, et la réponse cite `usine` |

## 6. Les dix erreurs les plus fréquentes

| Message ou symptôme | Solution |
|---|---|
| `npm.ps1 cannot be loaded because running scripts is disabled` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, puis rouvre PowerShell |
| `rojo` / `rokit` / `claude` / `code` « n'est pas reconnu » | Ferme et rouvre le terminal ; pour Rojo, refais l'étape 2.6 (l'extension VS Code ne suffit pas) |
| `rojo plugin install` : « Couldn't find registry keys » | Ouvre Studio une fois et connecte-toi, ferme-le, relance la commande ; sinon installe le plugin Rojo depuis la boutique de Roblox ([rojo.space](https://rojo.space/docs/v7/getting-started/installation/)) |
| Le plugin refuse de se connecter (versions différentes) | `rojo plugin install` à nouveau, puis redémarre Studio |
| « Connect » ne répond pas, ou port déjà utilisé | Un seul `rojo serve` à la fois ; ferme l'autre terminal. Sinon `rojo serve --port 34873` et mets 34873 dans le plugin |
| `StudioAccessToApisNotAllowed` | Publie la place une fois, puis « Enable Studio Access to API Services » (partie 1, étape 3) |
| `HttpService is not allowed to access…` / `Http requests are not enabled` | Normal : nos jeux n'utilisent pas HTTP. Si un module en a vraiment besoin : « Allow HTTP Requests », après accord de Jorys A |
| roblox-ts : `Math` ou un nom « introuvable » dans le cœur | Le cœur ne doit pas utiliser `Math` : [pieges.md](pieges.md), n° 1 |
| roblox-ts refuse un fichier importé | Le fichier doit être dans un `rootDirs` du `tsconfig.json` et sous un `$path` du `default.project.json` ([porter-sur-roblox.md](porter-sur-roblox.md)) |
| Le serveur MCP n'apparaît pas dans Claude | Redémarre Studio puis Claude ; vérifie que « Enable Studio as MCP server » est actif ; `claude mcp list` |

## 7. Sur Mac : ce qui change

- **Terminal** : application « Terminal ». Pas d'étape `Set-ExecutionPolicy`.
- **Studio** : le fichier téléchargé s'ouvre, Studio s'installe dans « Applications ». Les réglages sont dans le menu « Roblox Studio », « Settings ».
- **Git** : `xcode-select --install` (installe Git avec les outils d'Apple). Vérifie : `git --version`.
- **Node.js** : télécharge l'installeur « LTS » (fichier `.pkg`) sur [nodejs.org](https://nodejs.org) et lance-le.
- **Rokit** ([github.com/rojo-rbx/rokit](https://github.com/rojo-rbx/rokit)) :
  ```
  curl -sSf https://raw.githubusercontent.com/rojo-rbx/rokit/main/scripts/install.sh | bash
  ```
- **Chemins** : `/` au lieu de `\` (`cd usine-jeux/commun/roblox`).
- **VS Code** : télécharge-le sur [code.visualstudio.com](https://code.visualstudio.com), glisse-le dans « Applications », puis dans VS Code : Cmd+Maj+P, « Shell Command: Install 'code' command in PATH ».
- **Claude Code** ([code.claude.com](https://code.claude.com/docs/en/setup)) :
  ```
  curl -fsSL https://claude.ai/install.sh | bash
  ```
- **MCP à la main** (si « Quick connect » manque ; guide non officiel, à vérifier) :
  ```
  claude mcp add --transport stdio Roblox_Studio -- /Applications/RobloxStudio.app/Contents/MacOS/StudioMCP
  ```
