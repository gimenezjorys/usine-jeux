# Où partent les joueurs

La même idée que l'onglet « Où partent les joueurs » de la page admin du Jeu du Royaume, pour les jeux de l'usine. Chaque jeu note les étapes qu'un joueur atteint et un petit serveur gratuit les compte. Sa page montre, pour chaque jeu, combien de joueurs atteignent chaque étape et **où ils partent** : c'est la partie du jeu à améliorer.

- **Page** : https://usine-jeux.montanepaulin41.workers.dev (une fois le serveur en ligne). Onglet par jeu, filtre par portail et par période (pour comparer avant et après une correction).
- **Rien de personnel** : ni compte, ni pseudo, ni adresse. Le serveur ne garde que des compteurs. Le numéro de partie (tiré au hasard) sert seulement, en mémoire, à ne pas compter deux fois la même étape.
- **Où** : itch.io, Playgama, CrazyGames (`commun/web/reglages.json`, `suivi.portails`). Jamais en local. Si un portail refuse les appels vers un autre site, on le retire de cette liste.

## Les étapes (« jalons »)

| Sorte | Noms | Où |
|---|---|---|
| Automatiques, tous les jeux | `ouvert`, `affiche` (chargement fini), `partie` (après l'écran titre), `jeu-1min` … `jeu-120min` (temps de jeu cumulé, pubs exclues), `session-2` … `session-10` (le joueur revient après 30 min sans jouer) | `commun/web/suivi.ts`, `lancer.ts` |
| Tutoriel | `tuto-1`, `tuto-2`… (une bulle passée, par le geste ou d'un toucher sur la bulle) | `commun/web/bulles.ts`, `jeux/tatou/web/tutoriel.ts` |
| Propres au jeu | Tatou : `vente`, `amelioration`, `sac-plein`, `couche-N`, `fin`, `renaissance`. Zou : `vente`, `hybride`, `jardin-N`, `fin`, `renaissance`. Marlo : `vente`, `eau-<id>`, `fin`, `renaissance` | `jeux/<jeu>/web/scene.ts` |

**Ajouter une étape** : `import { jalon } from "../../../commun/web/suivi.ts"` puis `jalon("nom")` au bon moment (lettres minuscules, chiffres et tirets). Elle ne compte qu'une fois par joueur, l'appeler à chaque fois ne coûte rien. Pour un nom joli sur la page : `nomEtape` dans `serveur/page.ts`. Un jeu neuf : ajoute son nom à `serveur/reglages.json` (`jeux`).

## Le serveur

`serveur/` : un Worker Cloudflare et un Durable Object avec base SQLite (offre gratuite, sans carte bancaire), sur le compte Cloudflare qui porte déjà le serveur du Royaume. Règles testées sans Cloudflare : `serveur/regles.ts`.

- **Mise en ligne automatique** : à chaque fusion qui touche `serveur/`, l'action « Serveur de l'usine » le déploie, si les secrets `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID` existent (sinon elle passe sans erreur). On peut aussi la lancer à la main (onglet Actions).
- **À la main** : `cd serveur && npx wrangler login && npx wrangler deploy`.
- **Essai en local** : `cd serveur && npx wrangler dev`, puis construire un jeu avec `suivi.adresse` pointé sur `http://127.0.0.1:8787` (sans le commiter).
- **Limites gratuites** : environ 100 000 lignes écrites par jour, soit quelques milliers de joueurs par jour. Au-delà, des étapes ne sont plus comptées ce jour-là, le jeu n'en souffre pas.
