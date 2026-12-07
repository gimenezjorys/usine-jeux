"""ATELIER — bande-son originale, entièrement synthétisée (aucun échantillon, aucune licence tierce).
Musique : 80 BPM (une mesure = 3,0 s), ré majeur, piano feutré + nappe + basse + pulsation discrète.
Bruitages : souffles, clics, impacts, placés sur les temps forts de shots.js.
Sortie : audio/soundtrack.wav (48 kHz, stéréo, 15,0 s).
Usage : python3 audio/build_audio.py
"""
import os
import numpy as np
from scipy.signal import butter, sosfilt, sosfilt_zi, fftconvolve
from scipy.io import wavfile

SR = 48000
DUR = 15.0
N = int(SR * DUR)
BEAT = 0.75
rng = np.random.default_rng(1998)
HERE = os.path.dirname(os.path.abspath(__file__))

# Temps forts : les mêmes que video_project/shots.js
CUE = dict(intro=0.0, window=0.5, expand=1.02, heroTitle=1.62, toCollection=3.0, horizontal=4.55,
           hover=6.7, open=7.5, property=8.6, scrollProp=9.65, curtain=11.2, final=12.0)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def stereo(x, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l, x * r], axis=1)


def place(bus, sig, t):
    i = int(t * SR)
    if i >= len(bus):
        return
    n = min(len(sig), len(bus) - i)
    bus[i:i + n] += sig[:n]


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, 'low', fs=SR, output='sos'), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x, axis=0)


def sweep_filter(x, f_start, f_end, kind='band', q=1.2, block=256, curve=1.0):
    """Filtre dont la fréquence glisse dans le temps (traitement par blocs, état conservé)."""
    out = np.zeros_like(x)
    nb = int(np.ceil(len(x) / block))
    zi = None
    for b in range(nb):
        p = (b / max(1, nb - 1)) ** curve
        fc = f_start * (f_end / f_start) ** p
        if kind == 'band':
            bw = fc / q
            sos = butter(2, [max(30, fc - bw / 2), min(SR / 2 - 100, fc + bw / 2)], 'band', fs=SR, output='sos')
        else:
            sos = butter(2, min(fc, SR / 2 - 100), 'low', fs=SR, output='sos')
        if zi is None or zi.shape[0] != sos.shape[0]:
            zi = sosfilt_zi(sos) * 0
        seg = x[b * block:(b + 1) * block]
        y, zi = sosfilt(sos, seg, zi=zi)
        out[b * block:(b + 1) * block] = y
    return out


def reverb_ir(seconds=2.6, damp=4800, pre=0.012):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    env = np.exp(-t * 6.9 / seconds)
    ir = np.stack([rng.standard_normal(n) * env, rng.standard_normal(n) * env], axis=1)
    ir = lp(ir, damp)
    ir[:int(pre * SR)] = 0
    return ir / np.sqrt((ir ** 2).sum())


def reverb(x, wet, ir):
    y = np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], axis=1)
    return x * (1 - wet * 0.35) + y * wet


# ------------------------------------------------------------------ instruments
def piano(f, dur=4.0, vel=0.5, bright=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    B = 0.00035
    for k in range(1, 10):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 12000:
            break
        a = (1 / k ** 1.25) * np.exp(-t * (0.9 + 0.75 * k / bright))
        x += a * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28))
    hammer = lp(rng.standard_normal(n) * np.exp(-t * 90), 2500) * 0.08
    att = 1 - np.exp(-t / 0.0035)
    x = (x + hammer) * att * vel
    rel = np.clip((dur - t) / 0.4, 0, 1)
    return lp(x * rel, 3200 + 2500 * vel)


def pad(freqs, dur, attack=1.1, release=1.4, gain=0.06):
    n = int(dur * SR)
    t = np.arange(n) / SR
    L = np.zeros(n)
    R = np.zeros(n)
    for f in freqs:
        for side, det in ((0, -0.0028), (1, 0.0031)):
            v = np.zeros(n)
            for k in range(1, 7):
                v += np.sin(2 * np.pi * f * (1 + det) * k * t + rng.uniform(0, 6.28)) / k ** 1.7
            v *= 1 + 0.12 * np.sin(2 * np.pi * (0.21 + 0.05 * k) * t)
            (L if side == 0 else R)[:] += v
    env = np.minimum(1, t / attack) * np.clip((dur - t) / release, 0, 1)
    env = env ** 1.6
    x = np.stack([L, R], axis=1) * env[:, None] * gain / max(1, len(freqs))
    return lp(x, 1500)


def sub(f, dur, gain=0.22):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t)
    env = np.minimum(1, t / 0.08) * np.clip((dur - t) / 0.5, 0, 1)
    return x * env * gain


def kick(gain=0.35):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    f = 44 + 70 * np.exp(-t * 22)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 6.5)
    click = lp(rng.standard_normal(n) * np.exp(-t * 400), 3000) * 0.15
    return (x + click) * gain


def hat(gain=0.03):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    x = lp(hp(rng.standard_normal(n), 6500), 11000) * np.exp(-t * 55)
    return x * gain


def whoosh(dur, f0, f1, gain=0.18, curve=1.0, peak=0.55, q=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    x = sweep_filter(noise, f0, f1, 'band', q=q, curve=curve)
    p = t / dur
    env = np.where(p < peak, (p / peak) ** 2, ((1 - p) / (1 - peak)) ** 1.6)
    x = x * env
    x /= np.abs(x).max() + 1e-9
    pan = np.linspace(-0.35, 0.35, n)
    return np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], axis=1) * gain


def ui_click(gain=0.14, f=2400):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 70) + 0.6 * lp(rng.standard_normal(n) * np.exp(-t * 300), 6000)
    return stereo(x * gain, 0.1)


def blip(gain=0.08, f=1320):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 11) * (1 - np.exp(-t / 0.004))
    return stereo(x * gain, -0.15)


def impact(gain=0.5, low=48):
    n = int(3.4 * SR)
    t = np.arange(n) / SR
    f = low + 40 * np.exp(-t * 10)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    body = lp(rng.standard_normal(n) * np.exp(-t * 9), 900) * 0.25
    shimmer = lp(hp(rng.standard_normal(n), 5000), 9500) * np.exp(-t * 7.5) * 0.012
    x = (boom + body + shimmer) * (1 - np.exp(-t / 0.003))
    return stereo(x * gain)


def tick(gain=0.035, f=3200):
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return stereo(np.sin(2 * np.pi * f * t) * np.exp(-t * 260) * gain, rng.uniform(-0.3, 0.3))


# ------------------------------------------------------------------ musique
def build_music():
    mus = np.zeros((N, 2))
    # accords : (début, durée, notes de nappe en midi, basse midi)
    D = 'Dmaj9'
    chords = [
        (0.0, 3.4, [62, 66, 69, 73, 76], 38),      # Dmaj9
        (3.0, 3.4, [59, 62, 66, 69, 76], 35),      # Bm11
        (6.0, 3.4, [55, 62, 66, 71, 73], 31),      # Gmaj9(#11) couleur
        (9.0, 1.9, [52, 59, 62, 66, 67], 40),      # Em9
        (10.5, 1.9, [57, 62, 64, 67, 71], 33),     # A13sus
        (12.0, 3.0, [62, 66, 69, 73, 76, 81], 38), # Dmaj9 : résolution
    ]
    for start, dur, notes, bass in chords:
        p = pad([midi(m) for m in notes], dur + 0.9, gain=0.075 if start < 12 else 0.09)
        place(mus, p, start)
        if start >= 3.0:
            place(mus, stereo(sub(midi(bass), dur + 0.2, gain=0.2 if start < 12 else 0.24)), start)

    # piano : motif sobre, un geste par demi-mesure
    motif = [
        (0.0, 69, 0.42), (0.75, 76, 0.30), (1.62, 73, 0.38), (2.25, 78, 0.26),
        (3.0, 66, 0.40), (3.75, 74, 0.30), (4.55, 71, 0.36), (5.25, 76, 0.24),
        (6.0, 67, 0.40), (6.7, 78, 0.30), (7.5, 74, 0.42), (8.25, 79, 0.28), (8.6, 81, 0.22),
        (9.0, 64, 0.38), (9.65, 71, 0.30), (10.5, 69, 0.36), (11.2, 74, 0.26),
        (12.0, 62, 0.46), (12.0, 69, 0.36), (12.02, 78, 0.34), (12.04, 85, 0.24), (12.75, 81, 0.2), (13.5, 76, 0.16),
    ]
    for t0, m, v in motif:
        pn = piano(midi(m), dur=3.6 if t0 < 12 else 3.0, vel=v)
        pan = np.clip((m - 70) / 18, -0.6, 0.6)
        place(mus, stereo(pn, pan) * 0.55, t0)

    # pulsation : discrète, de 3,0 à 11,2 s
    for b in range(4, 15):
        t0 = b * BEAT
        if t0 >= 11.2:
            break
        if b % 2 == 0:
            place(mus, stereo(kick(0.28)), t0)
        place(mus, stereo(hat(0.022), 0.25 if b % 2 else -0.2), t0 + BEAT / 2)
    # montée avant la composition finale
    place(mus, whoosh(0.95, 300, 5200, gain=0.10, curve=1.6, peak=0.92, q=0.8), 11.05)
    return mus


# ------------------------------------------------------------------ bruitages
def build_sfx():
    fx = np.zeros((N, 2))
    place(fx, whoosh(1.0, 2400, 700, gain=0.10, peak=0.5), CUE['window'] - 0.15)
    place(fx, whoosh(1.5, 500, 2600, gain=0.16, peak=0.45, curve=0.8), CUE['expand'] - 0.25)
    place(fx, impact(0.20, low=55), CUE['heroTitle'] + 0.05)
    place(fx, whoosh(1.4, 900, 260, gain=0.14, peak=0.42), CUE['toCollection'] - 0.1)
    for i, t0 in enumerate([3.95, 4.1, 5.35, 6.0]):           # révélations des cartes
        place(fx, tick(0.03, 2600 + 300 * i), t0)
    place(fx, whoosh(2.1, 1800, 600, gain=0.08, peak=0.3, q=0.7), CUE['horizontal'])
    place(fx, blip(0.06, 1318), CUE['hover'])
    place(fx, ui_click(0.16), CUE['open'])
    place(fx, whoosh(1.2, 400, 3000, gain=0.17, peak=0.62, curve=0.9), CUE['open'] + 0.02)
    place(fx, impact(0.24, low=50), CUE['property'] - 0.02)
    place(fx, whoosh(1.3, 1100, 300, gain=0.10, peak=0.45), CUE['scrollProp'])
    # compteurs des chiffres clés : de plus en plus espacés
    t0 = 9.92
    for k in range(14):
        place(fx, tick(0.018, 3600 - k * 60), t0)
        t0 += 0.045 * (1.22 ** k)
        if t0 > 11.0:
            break
    place(fx, whoosh(0.85, 350, 2200, gain=0.16, peak=0.8, curve=1.2), CUE['curtain'])
    place(fx, impact(0.55, low=42), CUE['final'])
    place(fx, whoosh(1.1, 2600, 500, gain=0.10, peak=0.35), CUE['final'] + 0.05)
    return fx


def master(x):
    # compression douce (suiveur d'enveloppe) puis limitation
    env = np.abs(x).max(axis=1)
    a = np.exp(-1 / (0.005 * SR))
    r = np.exp(-1 / (0.18 * SR))
    e = np.zeros_like(env)
    g = 0.0
    for i, v in enumerate(env):
        g = a * g + (1 - a) * v if v > g else r * g + (1 - r) * v
        e[i] = g
    thr = 0.35
    gain = np.where(e > thr, (thr + (e - thr) / 2.5) / np.maximum(e, 1e-9), 1.0)
    y = x * gain[:, None]
    y = np.tanh(y * 1.1) / np.tanh(1.1)
    # fondu de sortie et d'entrée
    t = np.arange(N) / SR
    fade = np.clip((DUR - t) / 1.3, 0, 1) ** 1.5 * np.clip(t / 0.02, 0, 1)
    y *= fade[:, None]
    return y / np.abs(y).max() * 0.89


if __name__ == '__main__':
    ir_m = reverb_ir(3.2, 4200)
    ir_f = reverb_ir(1.8, 6000)
    music = reverb(build_music(), 0.55, ir_m)
    sfx = reverb(build_sfx(), 0.32, ir_f)
    mix = lp(hp(music * 1.0 + sfx * 0.95, 28), 15500)
    out = master(mix)
    path = os.path.join(HERE, 'soundtrack.wav')
    wavfile.write(path, SR, (out * 32767).astype(np.int16))
    print('ok', path, out.shape, 'peak', float(np.abs(out).max()))
