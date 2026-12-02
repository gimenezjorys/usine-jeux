"""Atelier d'images : une planche en grille (N colonnes x M lignes d'objets différents) coupée en ses sujets.

Pour les planches qui ne sont pas « 4 niveaux d'un bâtiment » (decouper.py) : postes propres et sales, icônes, repères de
la carte, arbres… Chaque coupure est la colonne (ou la ligne) la plus blanche près de sa place attendue ; chaque colonne a
ses propres coupures horizontales. Dans chaque case : fond retiré, miettes retirées, recadrage serré, puis un seul réglage
de couleurs pour toute la planche (calculé sur la case --reference), comme decouper.py.

Sortie : <prefixe>-<colonne>-<ligne>.png (sujet recadré, transparent), à poser ensuite à sa taille (preparer.py,
poser_dans_un_carre) ; une case vide n'écrit rien. Outil de l'atelier, pas du jeu.
Usage : python3 -I grille.py PLANCHE COLONNES LIGNES DOSSIER PREFIXE [--reference 0] [--sans-couleurs]
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from decouper import BLANC, appliquer_les_couleurs, reglage_des_couleurs, sans_miettes  # noqa: E402
from preparer import recadrer, retirer_fond  # noqa: E402

MARGE = 0.12  # on cherche chaque coupure à au plus cette part de la taille autour de sa place attendue


def coupures(dessin, taille, nombre):
    """Les nombre-1 coupures d'un axe, chacune la ligne la moins dessinée près de k/nombre de la taille."""
    resultat = []
    for k in range(1, nombre):
        attendu = taille * k // nombre
        debut, fin = int(attendu - taille * MARGE), int(attendu + taille * MARGE)
        resultat.append(min(range(debut, fin + 1), key=lambda p: (round(float(dessin[p]), 4), abs(p - attendu))))
    return [0] + resultat + [taille]


def cases(planche, colonnes, lignes):
    """Les cases [(colonne, ligne, image)], colonne par colonne."""
    rgb = np.asarray(planche.convert('RGB'))
    blanc = rgb.min(axis=2) >= BLANC
    xs = coupures(1 - blanc.mean(axis=0), rgb.shape[1], colonnes)
    resultat = []
    for c in range(colonnes):
        bande = blanc[:, xs[c]:xs[c + 1]]
        ys = coupures(1 - bande.mean(axis=1), rgb.shape[0], lignes)
        for l in range(lignes):
            resultat.append((c, l, planche.crop((xs[c], ys[l], xs[c + 1], ys[l + 1]))))
    return resultat


def main():
    lecteur = argparse.ArgumentParser()
    lecteur.add_argument('planche')
    lecteur.add_argument('colonnes', type=int)
    lecteur.add_argument('lignes', type=int)
    lecteur.add_argument('dossier')
    lecteur.add_argument('prefixe')
    lecteur.add_argument('--reference', type=int, default=0, help='rang de la case qui règle les couleurs')
    lecteur.add_argument('--sans-couleurs', action='store_true')
    options = lecteur.parse_args()
    dossier = Path(options.dossier)
    dossier.mkdir(parents=True, exist_ok=True)
    sujets = [(c, l, recadrer(sans_miettes(retirer_fond(image))))
              for c, l, image in cases(Image.open(options.planche), options.colonnes, options.lignes)]
    if not options.sans_couleurs:
        reglage = reglage_des_couleurs(sujets[options.reference][2])
        sujets = [(c, l, appliquer_les_couleurs(s, reglage)) for c, l, s in sujets]
    ecrits = []
    for c, l, sujet in sujets:
        if sujet.getbbox() is None or min(sujet.size) < 8:
            continue
        chemin = dossier / f'{options.prefixe}-{c}-{l}.png'
        sujet.save(chemin)
        ecrits.append({'fichier': str(chemin), 'taille': sujet.size})
    print(json.dumps(ecrits, ensure_ascii=False))


if __name__ == '__main__':
    main()
