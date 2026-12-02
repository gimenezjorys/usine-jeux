"""Atelier d'images : une planche de 4 niveaux d'un bâtiment devient ses 4 images du jeu, d'un coup.

La planche (une seule image demandée à Gemini, ChatGPT ou ElevenLabs, texte « planche » de STYLE.md) montre le même
bâtiment 4 fois, en grille 2 x 2 sur fond blanc :
    en haut à gauche : ruine        en haut à droite : niveau 1
    en bas à gauche : niveau 4      en bas à droite : niveau 10 (le plus beau)

Étapes, toutes automatiques :
1. la planche est coupée en 4 cases, le long de la ligne la plus blanche près du milieu (à égalité, la plus proche du milieu) ;
   chaque colonne a sa propre coupure horizontale ;
2. dans chaque case : fond retiré et bord décontaminé, recadrage serré (les fonctions de preparer.py) ;
3. couleurs accordées à la référence validée, avec le MÊME réglage pour les 4 (calculé sur le niveau 1) : la ruine reste
   plus terne que le niveau 10, comme sur la planche ;
4. les 4 posées dans un carré de 512 px à la MÊME échelle, le pied au même endroit : le bâtiment grandit d'un niveau à
   l'autre comme sur la planche, et une seule echelle sert aux 4 lignes du registre ;
5. export WebP de <id>-ruine, <id>-1, <id>-4 et <id>-10 dans le dossier de sortie, une planche de contrôle
   (<id>-controle.png, à côté de la planche : les 4 sur l'herbe et sur du magenta, pour voir un liseré ou du blanc pris), et un compte rendu
   JSON (avec les alertes : case vide, coupe qui traverse le dessin). Les miettes détachées du sujet sont retirées.

Le niveau 7 n'a pas d'image à lui : sa ligne du registre reprend le fichier du niveau 4 (README, « Les planches »).

Outil de l'atelier, pas du jeu : Python 3 avec Pillow, numpy et scipy (pip install pillow numpy scipy).
Usage : python3 decouper.py PLANCHE.png ID DOSSIER_DE_SORTIE [--carre 512] [--largeur 0.92] [--pied 0.96]
Exemple : python3 decouper.py entree/taverne-planche-gemini.png taverne assets/ville
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
from scipy import ndimage

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer import REFERENCE, moyennes, recadrer, retirer_fond  # noqa: E402

ORDRE = ['ruine', '1', '4', '10']  # haut gauche, haut droite, bas gauche, bas droite
BLANC = 236  # un pixel plus clair que ça sur ses trois couleurs compte comme du fond blanc
ZONE_DU_MILIEU = 0.2  # on cherche la coupure à au plus cette part de la taille autour du milieu
MIETTE = 0.01  # un morceau détaché plus petit que cette part du plus gros est retiré
HERBE = (122, 168, 84, 255)
MAGENTA = (255, 0, 255, 255)


def coupure(dessin, taille):
    """La coupure le long d'un axe : la ligne (ou colonne) qui touche le moins de dessin près du milieu ; à égalité,
    la plus proche du milieu. dessin : la part de pixels non blancs de chaque ligne. Rend aussi si elle est toute blanche."""
    milieu = taille // 2
    debut, fin = int(milieu - taille * ZONE_DU_MILIEU), int(milieu + taille * ZONE_DU_MILIEU)
    position = min(range(debut, fin + 1), key=lambda p: (round(float(dessin[p]), 4), abs(p - milieu)))
    return position, bool(dessin[position] == 0)


def couper_en_quatre(planche):
    """Les 4 cases de la planche (dans l'ordre de ORDRE) et ce qui a servi à couper."""
    rgb = np.asarray(planche.convert('RGB'))
    blanc = rgb.min(axis=2) >= BLANC
    x, bande_x = coupure(1 - blanc.mean(axis=0), rgb.shape[1])
    # Chaque colonne a sa propre coupure horizontale : un toit qui monte haut à droite ne coupe pas la gauche.
    y_gauche, bande_gauche = coupure(1 - blanc[:, :x].mean(axis=1), rgb.shape[0])
    y_droite, bande_droite = coupure(1 - blanc[:, x:].mean(axis=1), rgb.shape[0])
    l, h = planche.size
    boites = [(0, 0, x, y_gauche), (x, 0, l, y_droite), (0, y_gauche, x, h), (x, y_droite, l, h)]
    return [planche.crop(b) for b in boites], {'x': x, 'yGauche': y_gauche, 'yDroite': y_droite, 'bandeBlancheX': bande_x,
                                               'bandeBlancheGauche': bande_gauche, 'bandeBlancheDroite': bande_droite}


def reglage_des_couleurs(image):
    """Le réglage qui accorde une image à la référence validée : (facteur de saturation, gamma), comme preparer.py."""
    if not REFERENCE or not Path(REFERENCE).exists():
        return 1.0, 1.0
    clarte_ref, sat_ref = moyennes(Image.open(REFERENCE))
    clarte, sat = moyennes(image)
    saturation = float(np.clip(sat_ref / max(sat, 1e-3), 0.8, 1.8))
    gamma = float(np.clip(np.log(max(clarte_ref, 1e-3)) / np.log(max(clarte, 1e-3)), 0.6, 1.4))
    return saturation, gamma


def appliquer_les_couleurs(image, reglage):
    saturation, gamma = reglage
    alpha = image.getchannel('A')
    rgb = ImageEnhance.Color(image.convert('RGB')).enhance(saturation)
    arr = np.asarray(rgb).astype(np.float32) / 255
    sortie = Image.fromarray((np.clip(arr ** gamma, 0, 1) * 255).astype(np.uint8)).convert('RGBA')
    sortie.putalpha(alpha)
    return sortie


def sans_miettes(image):
    """Retire les petits morceaux détachés du sujet (moins de MIETTE de son plus gros morceau) : bruit de la planche,
    bout d'un voisin."""
    alpha = np.asarray(image.getchannel('A')) > 24
    etiquettes, nombre = ndimage.label(alpha)
    if nombre <= 1:
        return image
    tailles = ndimage.sum(alpha, etiquettes, range(1, nombre + 1))
    garder = np.isin(etiquettes, 1 + np.nonzero(tailles >= MIETTE * tailles.max())[0])
    garder = ndimage.binary_dilation(garder, iterations=2)
    rgba = np.array(image)
    rgba[..., 3] = np.where(garder, rgba[..., 3], 0)
    return Image.fromarray(rgba, 'RGBA')


def poser(image, echelle, carre, pied):
    """Le sujet à l'échelle commune, centré, son bas posé à `pied` du carré."""
    taille = (max(1, round(image.width * echelle)), max(1, round(image.height * echelle)))
    sujet = image.resize(taille, Image.LANCZOS)
    fond = Image.new('RGBA', (carre, carre), (0, 0, 0, 0))
    fond.alpha_composite(sujet, ((carre - taille[0]) // 2, round(carre * pied) - taille[1]))
    return fond


def planche_de_controle(images, chemin):
    """Les 4 images côte à côte, sur l'herbe (en haut) et sur du magenta (en bas), à la moitié de leur taille."""
    cote = images[0].width // 2
    controle = Image.new('RGBA', (cote * len(images), cote * 2), (0, 0, 0, 255))
    for rang, image in enumerate(images):
        petite = image.resize((cote, cote), Image.LANCZOS)
        for ligne, couleur in enumerate([HERBE, MAGENTA]):
            case = Image.new('RGBA', (cote, cote), couleur)
            case.alpha_composite(petite)
            controle.paste(case, (rang * cote, ligne * cote))
    dessin = ImageDraw.Draw(controle)
    for rang, nom in enumerate(ORDRE):
        dessin.text((rang * cote + 6, 4), nom, fill=(255, 255, 255, 255))
    controle.convert('RGB').save(chemin)


def main():
    lecteur = argparse.ArgumentParser()
    lecteur.add_argument('planche')
    lecteur.add_argument('id')
    lecteur.add_argument('sortie')
    lecteur.add_argument('--carre', type=int, default=512)
    lecteur.add_argument('--largeur', type=float, default=0.92)
    lecteur.add_argument('--pied', type=float, default=0.96)
    options = lecteur.parse_args()
    dossier = Path(options.sortie)
    dossier.mkdir(parents=True, exist_ok=True)

    cases, coupe = couper_en_quatre(Image.open(options.planche))
    alertes = [f'la coupe {nom} traverse le dessin (deux cases se touchent)' for nom, cle in
               [('verticale', 'bandeBlancheX'), ('de gauche', 'bandeBlancheGauche'), ('de droite', 'bandeBlancheDroite')]
               if not coupe[cle]]
    sujets = [recadrer(sans_miettes(retirer_fond(case))) for case in cases]
    alertes += [f'{nom} : case vide' for nom, sujet in zip(ORDRE, sujets) if sujet.getbbox() is None]
    reglage = reglage_des_couleurs(sujets[ORDRE.index('1')])
    sujets = [appliquer_les_couleurs(sujet, reglage) for sujet in sujets]

    plus_large = max(s.width for s in sujets)
    plus_haut = max(s.height for s in sujets)
    echelle = min(options.carre * options.largeur / plus_large, options.carre * options.pied * 0.98 / plus_haut)
    images = [poser(sujet, echelle, options.carre, options.pied) for sujet in sujets]
    fichiers = []
    for nom, image in zip(ORDRE, images):
        chemin = dossier / f'{options.id}-{nom}.webp'
        image.save(chemin, 'WEBP', quality=88, method=6)
        fichiers.append(str(chemin))
    controle = Path(options.planche).with_name(f'{options.id}-controle.png')  # à côté de la planche, jamais dans assets
    planche_de_controle(images, controle)
    print(json.dumps({'planche': options.planche, 'fichiers': fichiers, 'controle': str(controle), 'coupe': coupe,
                      'reglageDesCouleurs': [round(v, 3) for v in reglage], 'alertes': alertes}, ensure_ascii=False))


if __name__ == '__main__':
    main()
