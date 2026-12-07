"""BRAISE — bande-son originale, entièrement synthétisée (aucun échantillon, aucune licence tierce).
Musique : 80 BPM (une mesure = 3,0 s), ré mineur, basse grave, nappe sombre, piano rare, pulsation feutrée.
Feu : crépitement de braises (bruit filtré + petites éclatements), du début à la fin.
Bruitages : souffles, clics, impacts, placés sur les temps forts de shots.js.
Sortie : audio/soundtrack.wav (48 kHz, stéréo, 20,0 s).
Usage : python3 audio/build_audio.py
"""
import os
import numpy as np
from scipy.signal import butter, sosfilt, sosfilt_zi, fftconvolve
from scipy.io import wavfile

SR = 48000
DUR = 20.0
N = int(SR * DUR)
BEAT = 0.75
rng = np.random.default_rng(2019)
HERE = os.path.dirname(os.path.abspath(__file__))

# Temps forts : les mêmes que video_project/shots.js
CUE = dict(intro=0.0, toStatement=3.1, toMenu=4.9, hover1=6.85, hover2=7.9, open=9.0, res=12.0,
           guests=12.85, day=13.4, time=13.95, confirm=14.6, curtain=16.85, final=17.63)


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
def crackle():
    """Feu de bois : souffle grave filtré + éclats brefs à intervalles irréguliers."""
    out = np.zeros((N, 2))
    roar = lp(hp(rng.standard_normal(N), 90), 700) * 0.018
    t = np.arange(N) / SR
    roar *= (0.75 + 0.25 * np.sin(2 * np.pi * 0.37 * t) * np.sin(2 * np.pi * 0.11 * t + 1))[:]
    out += np.stack([roar, np.roll(roar, 400)], axis=1)
    k = 0.0
    while k < DUR:
        k += rng.exponential(0.09)
        n = int(SR * rng.uniform(0.002, 0.012))
        pop = rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n)) * rng.uniform(0.02, 0.12)
        pop = hp(pop, rng.uniform(1200, 3500))
        place(out, stereo(pop, rng.uniform(-0.7, 0.7)), k)
    return out


def build_music():
    mus = np.zeros((N, 2))
    chords = [
        (0.0, 3.4, [50, 57, 60, 65, 69], 38),       # Dm9
        (3.0, 3.4, [46, 53, 57, 62, 65], 34),       # Bbmaj7
        (6.0, 3.4, [43, 50, 55, 58, 62], 31),       # Gm9
        (9.0, 3.4, [45, 52, 57, 60, 64], 33),       # Am7
        (12.0, 3.4, [46, 53, 58, 62, 69], 34),      # Bbmaj9
        (15.0, 2.9, [45, 52, 55, 61, 64], 33),      # A7(b9 couleur)
        (17.63, 2.4, [50, 57, 62, 65, 69, 74], 38)  # Dm : résolution
    ]
    for start, dur, notes, bass in chords:
        last = start > 17
        place(mus, lp(pad([midi(m) for m in notes], dur + 0.9, gain=0.07 if not last else 0.09), 2600), start)
        place(mus, stereo(sub(midi(bass), dur + 0.2, gain=0.2 if not last else 0.26)), start)
    motif = [(0.0, 74, .34), (1.05, 69, .26), (2.25, 77, .22),
             (3.1, 72, .30), (4.9, 74, .28), (5.6, 81, .18),
             (6.85, 74, .30), (7.9, 79, .30), (9.0, 70, .38), (9.75, 77, .22), (10.5, 82, .18),
             (12.0, 69, .30), (12.85, 74, .22), (13.4, 77, .22), (13.95, 81, .24), (14.6, 82, .34), (15.35, 76, .2),
             (17.63, 62, .44), (17.63, 69, .34), (17.65, 77, .3), (17.67, 86, .2), (18.4, 81, .16), (19.1, 74, .12)]
    for t0, m, v in motif:
        pn = piano(midi(m), dur=3.6 if t0 < 17 else 2.4, vel=v)
        place(mus, stereo(lp(pn, 5200), float(np.clip((m - 74) / 16, -0.6, 0.6))) * 0.55, t0)
    for b in range(8, 23):  # pulsation feutrée, de 6,0 à 16,85 s
        t0 = b * BEAT
        if t0 >= 16.85:
            break
        if b % 2 == 0:
            place(mus, stereo(kick(0.3)), t0)
        place(mus, stereo(hat(0.014), 0.25 if b % 2 else -0.2), t0 + BEAT / 2)
    place(mus, whoosh(0.9, 250, 4200, gain=0.1, curve=1.6, peak=0.92, q=0.8), 16.75)
    return mus


def build_sfx():
    fx = np.zeros((N, 2))
    place(fx, whoosh(1.6, 180, 1800, gain=0.16, peak=0.42, curve=0.8), 0.05)   # la fente s'ouvre : souffle de flamme
    place(fx, impact(0.22, low=46), 1.15)
    place(fx, whoosh(1.8, 1100, 260, gain=0.11, peak=0.45), CUE['toStatement'])
    place(fx, whoosh(1.5, 900, 240, gain=0.11, peak=0.45), CUE['toMenu'])
    for i, t0 in enumerate([5.6, 5.67, 5.74, 5.81, 5.88, 5.95, 6.02]):       # les lignes du menu
        place(fx, tick(0.016, 2600 + 120 * i), t0)
    for k in ('hover1', 'hover2'):
        place(fx, blip(0.05, 1046 if k == 'hover1' else 1175), CUE[k])
        place(fx, whoosh(0.7, 1600, 600, gain=0.07, peak=0.3), CUE[k] + 0.02)
    place(fx, ui_click(0.15), CUE['open'])
    place(fx, whoosh(1.2, 300, 2600, gain=0.16, peak=0.62, curve=0.9), CUE['open'] + 0.02)
    place(fx, impact(0.24, low=44), CUE['open'] + 1.05)
    place(fx, ui_click(0.13), CUE['res'])
    place(fx, whoosh(1.0, 700, 2400, gain=0.11, peak=0.5), CUE['res'] + 0.03)
    for k in ('guests', 'day', 'time'):
        place(fx, ui_click(0.1, 2000), CUE[k]); place(fx, blip(0.05, 880 if k != 'time' else 1046), CUE[k] + 0.02)
    place(fx, ui_click(0.15), CUE['confirm'])
    place(fx, whoosh(0.9, 500, 2000, gain=0.1, peak=0.6), CUE['confirm'] + 0.5)
    t0 = CUE['confirm'] + 1.0                                                   # le numéro du ticket défile
    for k in range(12):
        place(fx, tick(0.014, 3400 - k * 70), t0)
        t0 += 0.03 * (1.22 ** k)
        if t0 > CUE['confirm'] + 1.9:
            break
    place(fx, impact(0.14, low=60), CUE['confirm'] + 1.1)
    place(fx, whoosh(0.85, 200, 1800, gain=0.18, peak=0.8, curve=1.2), CUE['curtain'])
    place(fx, impact(0.58, low=38), CUE['final'])
    place(fx, whoosh(1.2, 2200, 400, gain=0.09, peak=0.35), CUE['final'] + 0.05)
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
    sfx = reverb(build_sfx(), 0.32, ir_f) + crackle() * 1.0
    mix = lp(hp(music * 1.0 + sfx * 0.95, 28), 15500)
    out = master(mix)
    path = os.path.join(HERE, 'soundtrack.wav')
    wavfile.write(path, SR, (out * 32767).astype(np.int16))
    print('ok', path, out.shape, 'peak', float(np.abs(out).max()))
