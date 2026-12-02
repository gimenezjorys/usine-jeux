# Journal de Paulin

Zones : voir le tableau de CLAUDE.md.

- Une ligne par session, la plus récente en haut. Trois phrases au plus par case ; le détail est dans la pull request (mets son numéro).
- Une case vide s'écrit « rien ». Les demandes, blocages et idées vont dans [demandes.md](demandes.md).
- Ce fichier garde les 10 dernières lignes : la onzième part dans `journal/archives/paulin.md`.

| Date | Mission | Fait | Reste à faire |
|------|---------|------|---------------|
| 2026-12-02 | Retour de jeu Tatou (hors liste) | Creuser refait : Tatou s'accroche aux parois (il ne tombe plus au fond d'un puits déjà creusé), on touche directement la case à creuser et il y va par les galeries (`toucherCase`). Cœur, web, textes du tutoriel et fiche. | Romain : relire le ressenti du chemin animé (`placerTatou`). |
| 2026-12-02 | T1 | `fondDuMonde(partie, eq)` exporté (toutes les couches ouvertes et la dalle finale atteinte, lu dans le record : rien ne change dans la sauvegarde) ; 9 tests (fin du monde, sac plein au fond, dynamite au bord et sur la dalle, hors ligne plus d'1 h, horloge reculée, deux onglets). Pas de rapport de test : les problèmes cœur de l'audit étaient déjà réglés par M2. | Fond du monde au 5e jour (partie 10, 9 avec les pubs) : dans la fenêtre 4 à 7 jours, rien pour T5. |
| 2026-12-02 | M7 (voie de Jorys B, faite par Paulin) | `docs/publier.md` (« publie » en 5 étapes, activation de Pages clic par clic), actions `pages.yml` (lien fixe `…github.io/usine-jeux/<jeu>/`, version itch) et `nettoyer-branches.yml` (branches dont la PR est fusionnée), 9 pièges du Royaume, conseils Haiku, connecteurs et limite partagée, `retours.md` dans le modèle de sortie. | Jorys B active Pages avant la fusion (voir demandes.md). |
| 2026-12-02 | M2 | Réglage I de l'audit dans `equilibrage.json` (Cristal 4 500, Magma 40 000, robot × 1,30, hors ligne 1 h), filon du jour fixe pour tous, sauvegarde version 2 (recharge, vente doublée, attente de pub ; migration 1 → 2 ; version plus récente refusée ; charges plafonnées), tests « Cristal » et « vie de joueur », fiche à jour. Magma à la 8e partie (4e jour), pas au 5e comme l'audit. | Problème 23 (cases creusées gardées) : pas demandé par Jorys, pas fait. Script d'audit à mettre à jour (demande Jorys B). |
| 2026-12-02 | R4 | Cours d'un week-end dans `docs/apprendre/` : TypeScript, roblox-ts (noms réservés `table` et `type`), mémo et 10 exercices corrigés côté cœur, web et Roblox, avec 9 tests. Les corrigés compilent en roblox-ts. | rien |
| 2026-12-02 | Tatou cœur | Règles de Tatou dans `jeux/tatou/coeur/` (monde à graine, creuser, sac, améliorations, dynamite, quotidien, sauvegarde v1), 28 tests dont 10 minutes simulées ; compile en roblox-ts. `chanceMinerai` 0,35 -> 0,4 (Prairie) et 0,55 (couches suivantes). | Le Cristal n'est pas atteignable vers 13 min comme le dit la fiche (IDÉE à Jorys B). |
| 2026-12-01 | U1 | Cœur partagé : stock, boucle (collecter, vendre, améliorer, débloquer), hors ligne, sauvegarde versionnée, exemple d'équilibrage, 28 tests dont 10 minutes simulées. `hasard.ts` sans `Math` : le cœur compile en roblox-ts. | Jorys relit la pull request (index.ts, regles-coeur.md). |
