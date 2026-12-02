"""Atelier d'images : l'îlot d'herbe d'une image peinte se fond dans le sol du jeu (étape après preparer.py).

Sans cette étape, l'image garde un liseré crème (le blanc du fond retiré, resté dans la couleur des pixels du bord)
et une plaque d'herbe découpée net : un autocollant posé sur le sol. Ici, une fois pour toutes, sur l'image :
0. blanc enfermé (seulement pour une image qui a la clé `blanc` dans fondu.json) : le fond blanc resté pris dans le
   dessin, là où preparer.py ne l'atteint pas depuis le bord (entre deux troncs, derrière une enseigne, entre une corde
   et sa poulie), devient transparent : blanc presque pur, d'un seul tenant, entouré de dessin ; sauf dans les polygones
   `garder` (un tronc de bouleau, blanc lui aussi) ;
1. décontamination : les pixels à `frange` px ou moins du transparent prennent la couleur du pixel opaque intérieur
   le plus proche quand ils sont plus clairs qu'elle, alpha inchangé (toute la silhouette, bâtiment compris ; les
   parties fines, corde, crochet, ferronnerie, pointes d'aiguilles, avec un intérieur plus proche) ;
2. masque du sol de l'îlot (herbe, terre, cailloux) : ce qui n'en est pas, et tient au bâtiment, est le bâtiment ;
3. protection du bâtiment, jamais fondu : ce qui n'est pas du sol et tient à la partie au-dessus de `haut`, tout
   morceau assez gros (caisses, bottes de foin, champ de blé), tout ce qui est au-dessus de `haut`, et les polygones
   `proteger` de fondu.json (un objet aux couleurs du sol, que le masque prendrait pour de l'herbe ou des cailloux) ;
4. fondu de l'alpha de l'îlot (tout ce qui n'est pas protégé) vers le bord, sur `largeur` px, irrégulier (bruit), avec
   des brins clairs qui dépassent ;
5. accord de l'herbe restante sur la teinte du sol du jeu.
Tous les chiffres sont en px du carré de 512 (format du registre des images peintes).

Le fondu part toujours des copies de prepares/ (les images telles que preparer.py les a faites) et écrit dans assets/ :
il ne s'applique jamais deux fois, deux passages donnent le même fichier à l'octet près, et recopier prepares/ vers
assets/ le défait.

Outil de l'atelier, pas du jeu : Python 3 avec Pillow, numpy et scipy (pip install pillow numpy scipy).
Usage :
  python3 fondre.py --tout     (toutes les images de fondu.json ; chemins depuis la racine du dépôt)
  python3 fondre.py SOURCE SORTIE --genre batiment|arbre --haut N|auto [--largeur L] [--frange F] [--proteger JSON]
                   [--blanc JSON]
"""
import argparse
import json
import zlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ICI = Path(__file__).resolve().parent
DEPOT = ICI.parents[2]
REGLAGES = ICI / 'fondu.json'

# Par genre : largeur du fondu et frange décontaminée (px), et de combien de px au-dessus de `haut` l'accord commence.
GENRES = {
    'batiment': {'largeur': 34, 'frange': 6, 'accord_au_dessus': 40},
    'arbre': {'largeur': 28, 'frange': 8, 'accord_au_dessus': 0},
}
CIBLE = (68.0, 0.77, 0.62)  # teinte (degrés), saturation, valeur médianes de l'herbe du sol du jeu
FORCE = 1.0  # part du chemin vers la cible que fait l'herbe de l'îlot (0.6 laissait des taches jaunes et vives)
RAMPE_ACCORD = 30  # px sur lesquels l'accord s'installe
RAMPE_HAUT = 12  # px sous `haut` sur lesquels le fondu s'installe (pas de trait net)
MARGE = 5  # px de marge autour du bâtiment protégé
INTERIEURS_FINS = (4, 2, 1)  # px : l'intérieur cherché ensuite pour les parties trop fines pour `frange`
PLUS_CLAIR = (0.05, 0.15)  # un pixel du bord est repris s'il est plus clair que sa source : seuil, pente
GROS_MORCEAU = 900  # px : un objet plus gros est protégé même s'il ne tient pas au bâtiment
LUMINANCE = np.array([0.2126, 0.7152, 0.0722])
# Le blanc enfermé (clé `blanc` d'une image dans fondu.json, qui peut changer chacun de ces réglages) : un pixel est du
# blanc presque pur au-dessus de `seuil` sur ses trois canaux, à moins de `ecart` entre eux ; un morceau d'au moins
# `taille` px, qui touche le transparent sur moins de `ouvert` de son tour, est un trou ; il gagne `pousse` px sur le
# blanc plus doux qui l'entoure (au-dessus de `lache`, à moins de `ecart_lache`) et son bord s'adoucit de `doux` px.
BLANC = {'seuil': 0.92, 'ecart': 0.06, 'taille': 3, 'ouvert': 0.2, 'pousse': 2, 'lache': 0.86, 'ecart_lache': 0.12,
         'doux': 0.7}


def hsv(rgb):
    """Teinte (degrés), saturation et valeur de chaque pixel (rgb entre 0 et 1)."""
    haut, bas = rgb.max(-1), rgb.min(-1)
    ecart = haut - bas
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    teinte = np.zeros(haut.shape)
    couleur = ecart > 1e-6
    rouge = couleur & (haut == r)
    vert = couleur & (haut == g) & ~rouge
    bleu = couleur & ~rouge & ~vert
    teinte[rouge] = (60 * (g - b)[rouge] / ecart[rouge]) % 360
    teinte[vert] = 60 * (b - r)[vert] / ecart[vert] + 120
    teinte[bleu] = 60 * (r - g)[bleu] / ecart[bleu] + 240
    return teinte, np.where(haut > 0, ecart / np.maximum(haut, 1e-6), 0), haut


def rgb_depuis_hsv(teinte, sat, val):
    """L'inverse de hsv(), pixel par pixel."""
    secteur = np.floor(teinte / 60) % 6
    f = teinte / 60 - np.floor(teinte / 60)
    p, q, t = val * (1 - sat), val * (1 - f * sat), val * (1 - (1 - f) * sat)
    choix = [(val, t, p), (q, val, p), (p, val, t), (p, q, val), (t, p, val), (val, p, q)]
    sortie = np.zeros(teinte.shape + (3,))
    for k, canaux in enumerate(choix):
        m = secteur == k
        sortie[m] = np.stack([c[m] for c in canaux], -1)
    return sortie


def masque_d_herbe(rgb):
    """L'herbe : du jaune-vert au vert franc, assez saturée."""
    teinte, sat, val = hsv(rgb)
    return (teinte >= 50) & (teinte <= 150) & (sat > 0.22) & (val > 0.18)


def masque_de_sol(rgb):
    """Le sol de l'îlot : l'herbe, la terre et le sable clairs peu saturés, les cailloux gris clairs. Ce qui n'en est
    pas (bois sombre, tuiles, murs de couleur) et tient au bâtiment est le bâtiment."""
    teinte, sat, val = hsv(rgb)
    terre = (teinte >= 20) & (teinte < 60) & (sat > 0.12) & (sat < 0.72) & (val > 0.40)
    cailloux = (sat < 0.18) & (val > 0.45) & (val < 0.92)
    return masque_d_herbe(rgb) | terre | cailloux


def decontaminer(rgb, opaque, frange):
    """Le blanc du fond retiré, resté dans le bord, disparaît : un pixel à frange px ou moins du transparent prend la
    couleur du pixel opaque intérieur le plus proche, s'il est plus clair qu'elle (un trait sombre du dessin reste) ;
    son alpha ne change pas. Seulement là où la forme est assez épaisse pour que cet intérieur soit tout près (critère
    d'ouverture) ; les parties plus fines (corde, crochet, ferronnerie, pointes) sont reprises avec un intérieur plus
    proche (INTERIEURS_FINS), donc avec leurs propres couleurs."""
    dist = ndimage.distance_transform_edt(opaque)
    blancheur = rgb.min(-1)
    sortie = rgb.copy()
    fait = ~opaque
    for profondeur in [frange] + [k for k in INTERIEURS_FINS if k < frange]:
        interieur = dist > profondeur
        if not interieur.any():
            continue
        ecart, (iy, ix) = ndimage.distance_transform_edt(~interieur, return_indices=True)
        bord = ~fait & ~interieur & (ecart <= dist[iy, ix] + 1)
        source = sortie[iy, ix]
        poids = np.clip((blancheur - source.min(-1) - PLUS_CLAIR[0]) / PLUS_CLAIR[1], 0, 1) * bord
        sortie += poids[..., None] * (source - sortie)
        fait |= bord
    return sortie


def blanc_enferme(rgb, opaque, reglage):
    """Le fond blanc pris dans le dessin (0 à 1, 1 dans le trou) : voir BLANC. Les polygones `garder` n'en ont jamais."""
    r = {**BLANC, **reglage}
    garder = dans_les_polygones(opaque.shape, r.get('garder', ()))
    pur = (rgb.min(-1) > r['seuil']) & (np.ptp(rgb, -1) < r['ecart']) & opaque & ~garder
    etiquettes, nombre = ndimage.label(pur, structure=np.ones((3, 3)))
    trou = np.zeros_like(pur)
    for k in range(1, nombre + 1):
        morceau = etiquettes == k
        if morceau.sum() < r['taille']:
            continue
        tour = ndimage.binary_dilation(morceau, iterations=2) & ~morceau
        if (~opaque[tour]).mean() < r['ouvert']:
            trou |= morceau
    pale = (rgb.min(-1) > r['lache']) & (np.ptp(rgb, -1) < r['ecart_lache']) & opaque & ~garder
    if r['pousse'] and trou.any():
        trou |= ndimage.binary_dilation(trou, iterations=r['pousse'], mask=pale)
    return np.maximum(trou, ndimage.gaussian_filter(trou.astype(np.float64), r['doux']) if r['doux'] else 0)


def rampe_verticale(forme, debut, longueur):
    """0 au-dessus de la ligne `debut`, puis monte jusqu'à 1 sur `longueur` px vers le bas."""
    lignes = np.arange(forme[0], dtype=np.float64)[:, None]
    return np.broadcast_to(np.clip((lignes - debut) / longueur, 0, 1), forme)


def protection(opaque, sol, haut, objets):
    """Le bâtiment (0 à 1) : le non-sol relié à ce qui est au-dessus de `haut`, les gros morceaux, tout ce qui est
    au-dessus de `haut`, et les `objets` donnés à la main (aux couleurs du sol : soubassement de pierres claires,
    tonneau, buisson) ; avec une marge, adoucie."""
    dur = opaque & ~sol
    etiquettes, nombre = ndimage.label(dur, structure=np.ones((3, 3)))
    batiment = np.zeros_like(opaque)
    if nombre:
        rangs = range(1, nombre + 1)
        hauts = np.asarray(ndimage.minimum(np.indices(dur.shape)[0], etiquettes, rangs))
        tailles = np.asarray(ndimage.sum(dur, etiquettes, rangs))
        batiment = np.isin(etiquettes, 1 + np.nonzero((hauts < haut) | (tailles > GROS_MORCEAU))[0])
    batiment[:haut] |= opaque[:haut]
    batiment |= objets
    batiment = ndimage.binary_dilation(batiment, iterations=MARGE)
    return ndimage.gaussian_filter(batiment.astype(np.float64), 2.0)


def dans_les_polygones(forme, polygones):
    """Les pixels à l'intérieur des polygones (listes de points [x, y], px du carré)."""
    calque = Image.new('L', (forme[1], forme[0]), 0)
    for points in polygones:
        ImageDraw.Draw(calque).polygon([tuple(p) for p in points], fill=255)
    return np.asarray(calque) > 0


def bruit(forme, graine):
    """Bruit gaussien doux (σ 5), d'écart 1, toujours le même pour la même graine."""
    tirage = ndimage.gaussian_filter(np.random.default_rng(graine).standard_normal(forme), 5)
    return tirage / (tirage.std() + 1e-9)


def avancement(alpha, rgb, largeur, graine):
    """0 au bord, 1 au cœur : où en est le fondu. Bord irrégulier (bruit) ; les brins d'herbe clairs le retardent (pas
    les cailloux clairs, qui laisseraient leurs taches au bord)."""
    dist = ndimage.distance_transform_edt(alpha > 0.02)
    lum = rgb @ LUMINANCE
    brins = (lum - ndimage.gaussian_filter(lum, 3)) * masque_d_herbe(rgb)
    t = (dist - 2.0) / largeur + 0.16 * bruit(alpha.shape, graine) + 2.2 * brins
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def accorder(rgb, alpha, poids):
    """Rapproche l'herbe restante (médianes de teinte, saturation et valeur) de l'herbe du sol, de FORCE, pixel par
    pixel selon `poids` (0 sur le bâtiment)."""
    herbe = masque_d_herbe(rgb) & (poids > 0)
    reste = herbe & (poids > 0.5) & (alpha > 0.5)
    if reste.sum() < 50:
        return rgb
    teinte, sat, val = hsv(rgb)
    mt, ms, mv = np.median(teinte[reste]), np.median(sat[reste]), np.median(val[reste])
    w = FORCE * poids
    teinte2 = (teinte + w * (CIBLE[0] - mt)) % 360
    sat2 = np.clip(sat * (1 + w * (CIBLE[1] / ms - 1)), 0, 1)
    val2 = np.clip(val * (1 + w * (CIBLE[2] / mv - 1)), 0, 1)
    sortie = rgb.copy()
    sortie[herbe] = rgb_depuis_hsv(teinte2[herbe], sat2[herbe], val2[herbe])
    return sortie


def fondre(image, genre, haut, largeur, frange, graine, proteger=(), blanc=None):
    """L'image (RGBA) avec son îlot fondu ; le bâtiment est intact. blanc : le réglage du blanc enfermé (None : rien)."""
    reglage = GENRES[genre]
    arr = np.asarray(image.convert('RGBA')).astype(np.float64) / 255
    rgb, alpha = arr[..., :3], arr[..., 3]
    opaque = alpha > 0.02
    trou = np.zeros(alpha.shape) if blanc is None else blanc_enferme(rgb, opaque, blanc)
    # le bord d'un trou est décontaminé comme celui de la silhouette ; le fondu de l'îlot ne voit pas les trous
    rgb = decontaminer(rgb, opaque & (trou < 0.5), frange)
    sol = masque_de_sol(rgb) & opaque
    objets = dans_les_polygones(alpha.shape, proteger) & opaque
    # tout ce qui n'est pas protégé fond, pas seulement le sol : sinon le liseré sombre de l'îlot, ses cailloux blancs
    # et les contours des touffes restent seuls, posés sur le sol du jeu
    fond = rampe_verticale(alpha.shape, haut, RAMPE_HAUT) * (1 - protection(opaque, sol, haut, objets))
    alpha2 = alpha * (1 - fond * (1 - avancement(alpha, rgb, largeur, graine))) * (1 - trou)
    dur = ndimage.binary_dilation((opaque & ~sol) | objets, iterations=3)
    poids = rampe_verticale(alpha.shape, haut - reglage['accord_au_dessus'], RAMPE_ACCORD)
    rgb = accorder(rgb, alpha2, poids * ndimage.gaussian_filter((~dur).astype(np.float64), 1.5))
    sortie = np.rint(np.clip(np.dstack([rgb, alpha2]), 0, 1) * 255).astype(np.uint8)
    return Image.fromarray(sortie, 'RGBA')


def haut_automatique(image):
    """Le haut de l'îlot : sa ligne la plus large (là où il touche ses extrêmes gauche et droit, dans les 45 % du bas
    de la silhouette), moins 0.33 x (pied - cette ligne). Bon pour un bâtiment ; pour un arbre, le donner à la main."""
    opaque = np.asarray(image.convert('RGBA'))[..., 3] > 127
    etiquettes, nombre = ndimage.label(opaque)
    tailles = np.asarray(ndimage.sum(opaque, etiquettes, range(1, nombre + 1)))
    opaque = np.isin(etiquettes, 1 + np.nonzero(tailles >= 300)[0])  # sans les poussières du détourage
    lignes = np.nonzero(opaque.any(1))[0]
    pied = int(np.nonzero(opaque.sum(1) > 0.02 * opaque.shape[1])[0].max())
    bas = opaque.copy()
    bas[: int(lignes.min() + 0.55 * (lignes.max() - lignes.min()))] = False
    ys, xs = np.nonzero(bas)
    ligne = int((np.median(ys[xs <= xs.min() + 2]) + np.median(ys[xs >= xs.max() - 2])) / 2)
    return int(ligne - 0.33 * (pied - ligne))


def enregistrer(image, chemin):
    """WebP RGBA, qualité 88 (alpha sans perte), comme preparer.py."""
    image.save(chemin, 'WEBP', quality=88, method=6)


def traiter(source, sortie, genre, haut, largeur=None, frange=None, proteger=(), blanc=None):
    image = Image.open(source)
    reglage = GENRES[genre]
    haut = haut_automatique(image) if haut == 'auto' else int(haut)
    largeur = reglage['largeur'] if largeur is None else largeur
    frange = reglage['frange'] if frange is None else frange
    graine = zlib.crc32(Path(source).name.encode('utf-8'))
    enregistrer(fondre(image, genre, haut, largeur, frange, graine, proteger, blanc), sortie)
    print(json.dumps({'source': str(source), 'sortie': str(sortie), 'genre': genre, 'haut': haut,
                      'largeur': largeur, 'frange': frange, 'blanc': blanc is not None}, ensure_ascii=False))


def tout():
    for fiche in json.loads(REGLAGES.read_text(encoding='utf-8'))['images']:
        traiter(DEPOT / fiche['source'], DEPOT / fiche['sortie'], fiche['genre'], fiche['haut'],
                fiche.get('largeur'), fiche.get('frange'), fiche.get('proteger', ()), fiche.get('blanc'))


def main():
    lecteur = argparse.ArgumentParser()
    lecteur.add_argument('source', nargs='?')
    lecteur.add_argument('sortie', nargs='?')
    lecteur.add_argument('--tout', action='store_true', help='toutes les images de fondu.json')
    lecteur.add_argument('--genre', choices=sorted(GENRES))
    lecteur.add_argument('--haut', help='px du carré de 512, ou auto')
    lecteur.add_argument('--largeur', type=float)
    lecteur.add_argument('--frange', type=int)
    lecteur.add_argument('--proteger', type=json.loads, default=(), help='polygones en JSON : [[[x, y], ...], ...]')
    lecteur.add_argument('--blanc', type=json.loads, default=None, help='blanc enfermé en JSON ({} : réglages BLANC)')
    options = lecteur.parse_args()
    if options.tout:
        return tout()
    if not (options.source and options.sortie and options.genre and options.haut):
        lecteur.error('SOURCE SORTIE --genre --haut, ou --tout')
    traiter(options.source, options.sortie, options.genre, options.haut, options.largeur, options.frange,
            options.proteger, options.blanc)


if __name__ == '__main__':
    main()
