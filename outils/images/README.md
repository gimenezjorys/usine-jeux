# Outils d'images (repris de l'atelier du Jeu du Royaume)

La technique du Royaume : une personne colle un texte complet dans **ChatGPT** (gratuit) avec une image de référence, télécharge l'image sans la retoucher, et la dépose dans le dépôt. Claude la découpe, retire le fond, accorde les couleurs et la range dans le jeu. Une seule « main » pour toutes les images : même texte de style, même référence jointe.

Python 3 avec Pillow, numpy et scipy (`pip install pillow numpy scipy`). Ces outils ne sont pas dans le jeu.

| Outil | Ce qu'il fait |
|---|---|
| `preparer.py ENTREE SORTIE.webp [--carre 512]` | Une image seule : fond blanc retiré, bord décontaminé (plus de liseré blanc), couleurs accordées à la référence, recadrage, carré transparent, WebP. |
| `grille.py PLANCHE COLONNES LIGNES DOSSIER PREFIXE [--reference 0] [--sans-couleurs]` | Une planche en grille (plusieurs sujets séparés par de larges bandes blanches) coupée en ses sujets : `<prefixe>-<colonne>-<ligne>.png`, colonnes de gauche à droite et lignes de haut en bas, comptées depuis 0. Un seul réglage de couleurs pour toute la planche. |
| `decouper.py` | Une planche de 4 niveaux d'un même objet (utilisé par `grille.py`). |
| `fondre.py` | Le bord décontaminé (utilisé par `preparer.py`). |

Lancer toujours en mode isolé, depuis la racine du dépôt : `python3 -I outils/images/grille.py …`.

**La référence de couleurs** : `IMAGE_REFERENCE=<chemin>` devant la commande. Pour Tatou : `jeux/tatou/web/images/reference.png` (la première planche de Tatou validée). Sans elle, les couleurs ne sont pas touchées.

**Licence** : ChatGPT gratuit, l'image appartient à celui qui l'a demandée (conditions d'OpenAI, lues le 21 nov. 2026). Une ligne par planche dans `CREDITS.md` : « Image générée avec ChatGPT, demandée par <prénom>, <date> ». Gemini aussi, sauf une image avec filigrane visible.
