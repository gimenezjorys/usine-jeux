"""Atelier d'images : une image reçue (ElevenLabs, Gemini, ChatGPT…) devient une image prête pour le jeu.

Étapes, toutes automatiques :
1. fond retiré (fond clair et uni relié aux bords ; une image déjà transparente est gardée telle quelle), puis bord
   décontaminé : le blanc du fond resté dans les pixels du bord est remplacé par la couleur de l'intérieur (la même
   décontamination que fondre.py ; --sans-decontamination pour s'en passer) ;
2. couleurs ravivées et accordées à la référence validée (même éclat pour toutes les images) ;
3. recadrage serré ;
4. pose dans un carré transparent, le pied du bâtiment près du bas (format du registre des images peintes,
   data/socle/rendu clé images : carré de 512 px, comme assets/tycoon/ferme-1.png) ;
5. export WebP et une ligne de compte rendu (JSON).

Outil de l'atelier, pas du jeu : Python 3 avec Pillow, numpy et scipy (pip install pillow numpy scipy).
Usage : python3 preparer.py ENTREE SORTIE.webp [--carre 512] [--largeur 0.92] [--pied 0.96] [--sans-etalonnage]
        [--sans-decontamination]
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance
from scipy import ndimage

# fondre.py est à côté de ce fichier : on le trouve même lancé en mode isolé (python3 -I, d'un autre dossier), sans
# laisser de __pycache__ dans docs/.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from fondre import decontaminer  # noqa: E402

# La référence d'un jeu : sa première image validée, donnée par la variable IMAGE_REFERENCE
# (Tatou : jeux/tatou/web/images/reference.png). Sans référence, les couleurs ne sont pas touchées.
import os  # noqa: E402
REFERENCE = os.environ.get('IMAGE_REFERENCE', '')
FRANGE = 8  # px du carré final : le bord décontaminé (ramené à la taille de l'image reçue)


def retirer_fond(image, seuil=226, doux=40, decontamination=True):
    """Le fond clair relié aux bords devient transparent ; une bande douce garde des bords fondus. Puis le bord est
    décontaminé (sauf decontamination=False)."""
    rgba = np.array(image.convert('RGBA')).astype(np.float32)
    if (rgba[..., 3] < 10).mean() > 0.05:
        return image.convert('RGBA')  # déjà transparente
    rgb = rgba[..., :3]
    clarte = rgb.min(axis=2)
    clair = (clarte >= seuil) & ((rgb.max(axis=2) - clarte) <= 30)
    etiquettes, _ = ndimage.label(clair)
    bords = np.unique(np.concatenate([etiquettes[0], etiquettes[-1], etiquettes[:, 0], etiquettes[:, -1]]))
    fond = np.isin(etiquettes, bords[bords > 0])
    proche = ndimage.binary_dilation(fond, iterations=6) & ~fond
    alpha = np.full(clarte.shape, 255.0)
    alpha[fond] = 0
    adoucie = np.clip((255 - clarte) / max(1, 255 - seuil + doux) * 255, 0, 255)
    alpha[proche] = np.minimum(alpha[proche], adoucie[proche])
    rgba[..., 3] = ndimage.gaussian_filter(alpha, 0.8)
    if decontamination:
        rgba[..., :3] = decontaminer_le_bord(rgba)
    return Image.fromarray(rgba.astype(np.uint8), 'RGBA')


def decontaminer_le_bord(rgba):
    """La décontamination de fondre.py, sur l'image reçue : FRANGE px du carré final, ramenés à la taille du sujet."""
    opaque = rgba[..., 3] > 0.02 * 255
    ys, xs = np.nonzero(rgba[..., 3] > 24)
    if not len(ys):
        return rgba[..., :3]
    frange = max(1, round(FRANGE * max(np.ptp(xs) + 1, np.ptp(ys) + 1) / 512))
    return np.rint(decontaminer(rgba[..., :3] / 255.0, opaque, frange) * 255)


def moyennes(image):
    """Clarté et saturation moyennes des pixels opaques."""
    arr = np.asarray(image.convert('RGBA')).astype(np.float32)
    opaque = arr[..., 3] > 128
    rgb = arr[..., :3][opaque] / 255
    if not len(rgb):
        return 0.5, 0.3
    haut, bas = rgb.max(axis=1), rgb.min(axis=1)
    return float(haut.mean()), float((haut - bas).mean())


def etalonner(image):
    """Accorde l'éclat et la saturation à la référence validée du jeu (IMAGE_REFERENCE), s'il y en a une."""
    if not REFERENCE or not Path(REFERENCE).exists():
        return image
    reference = Image.open(REFERENCE)
    clarte_ref, sat_ref = moyennes(reference)
    clarte, sat = moyennes(image)
    alpha = image.getchannel('A')
    rgb = image.convert('RGB')
    rgb = ImageEnhance.Color(rgb).enhance(float(np.clip(sat_ref / max(sat, 1e-3), 0.8, 1.8)))
    arr = np.asarray(rgb).astype(np.float32) / 255
    gamma = float(np.clip(np.log(max(clarte_ref, 1e-3)) / np.log(max(clarte, 1e-3)), 0.6, 1.4))
    rgb = Image.fromarray((np.clip(arr ** gamma, 0, 1) * 255).astype(np.uint8))
    sortie = rgb.convert('RGBA')
    sortie.putalpha(alpha)
    return sortie


def recadrer(image):
    boite = image.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox()
    return image.crop(boite) if boite else image


def poser_dans_un_carre(image, carre, largeur, pied):
    """Le sujet occupe `largeur` du carré (sans dépasser en hauteur), son bas posé à `pied` du carré."""
    echelle = min(carre * largeur / image.width, carre * pied * 0.98 / image.height)
    taille = (max(1, round(image.width * echelle)), max(1, round(image.height * echelle)))
    sujet = image.resize(taille, Image.LANCZOS)
    fond = Image.new('RGBA', (carre, carre), (0, 0, 0, 0))
    fond.alpha_composite(sujet, ((carre - taille[0]) // 2, round(carre * pied) - taille[1]))
    return fond


def main():
    lecteur = argparse.ArgumentParser()
    lecteur.add_argument('entree')
    lecteur.add_argument('sortie')
    lecteur.add_argument('--carre', type=int, default=512)
    lecteur.add_argument('--largeur', type=float, default=0.92)
    lecteur.add_argument('--pied', type=float, default=0.96)
    lecteur.add_argument('--sans-etalonnage', action='store_true')
    lecteur.add_argument('--sans-decontamination', action='store_true')
    options = lecteur.parse_args()
    image = recadrer(retirer_fond(Image.open(options.entree), decontamination=not options.sans_decontamination))
    if not options.sans_etalonnage:
        image = etalonner(image)
    image = poser_dans_un_carre(image, options.carre, options.largeur, options.pied)
    image.save(options.sortie, 'WEBP', quality=88, method=6)
    print(json.dumps({'entree': options.entree, 'sortie': options.sortie, 'taille': image.size}, ensure_ascii=False))


if __name__ == '__main__':
    main()
