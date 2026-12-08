# Choisir un jeu : la grille

Source : l'audit Roblox de Paulin, repris dans l'audit n°3 (parties 2 et 7), copié ici : [audit-3.md](audit-3.md). Tous les documents d'idées et l'état des jeux : [README.md](README.md).

## La grille

Chaque idée reçoit cinq notes sur 10, chacune appuyée sur un exemple réel (un jeu qui marche, des chiffres publics) :

| Critère | Question | Poids |
|---|---|---|
| Cash | Combien un jeu comme ça rapporte-t-il sur Roblox (achats, pubs) ? | × 2 |
| Rapidité | Peut-on le sortir en 5 à 7 jours à 1 ou 2 ? | × 1 |
| Viralité | Est-ce qu'un moment se filme et se partage en 15 secondes ? | × 1 |
| Extensibilité | Peut-on ajouter du contenu chaque semaine sans tout refaire ? | × 1 |
| Faible risque | Peu copié, rien de trompeur, rien qu'un portail refuserait ? | × 1 |

**Score = (2 × cash + rapidité + viralité + extensibilité + faible risque) / 6.** La note « web » (attrait sur CrazyGames) ne compte pas : elle départage deux jeux à égalité.

## Le top 5 (dans l'ordre de sortie)

1. **Creuser vers le bas** : on creuse, on remonte vendre, on améliore la pioche, on débloque une couche.
2. **Jardin à mutations** : on plante, des plantes rares apparaissent par croisement.
3. **Pêche à collection** : on pêche, on complète un carnet, on débloque des eaux.
4. **Jour et nuit** : récolte le jour, défense la nuit.
5. **Œufs à créatures** : on fait éclore, on collectionne, on fait évoluer.

Faits : 1 (Tatou), 2 (Zou), 3 (Marlo). Le suivant : 4. L'état à jour est dans [README.md](README.md) ; pour le lancer : [la mission « Lance le prochain jeu »](../missions/jeux/lancer-un-jeu.md).

Les cinq partagent la même boucle (collecter, améliorer, débloquer) : un seul cœur commun sert aux cinq, sur le web comme sur Roblox. En réserve si l'un échoue : fuir la vague, vol de base (très viraux mais très copiés).

## Passer sur Roblox

Chaque jeu sort d'abord sur les portails web (test gratuit). Au bout de 7 jours en ligne, Jorys B relève les chiffres du portail (joueurs, temps de jeu moyen, retour le lendemain) dans `jeux/<nom>/fiche.md` et propose : abandonner, améliorer, ou porter sur Roblox. La décision se prend à trois. Seul un jeu porté reçoit sa mission Roblox.
