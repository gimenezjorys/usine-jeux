"""OLEA — bande-son originale, entièrement synthétisée (aucun échantillon, aucune licence tierce).
Musique : 80 BPM (une mesure = 3,0 s), fa majeur lydien, piano clair + nappe + basse + pulsation très douce.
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
rng = np.random.default_rng(1931)
HERE = os.path.dirname(os.path.abspath(__file__))

# Temps forts : les mêmes que video_project/shots.js
CUE = dict(intro=0.0, archOpen=3.0, caption=5.4, toRooms=5.9, next1=8.45, next2=9.25, open=10.1, book=13.0,
           date1=13.95, date2=14.5, guest=15.05, confirm=15.6, curtain=16.8, final=17.62)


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
    # fa majeur lydien, lumineux : (début, durée, nappe midi, basse midi)
    chords = [
        (0.0, 3.4, [65, 69, 72, 76, 79], 41),      # Fmaj9
        (3.0, 3.4, [67, 71, 74, 76, 81], 43),      # G6/9 (couleur lydienne)
        (6.0, 3.4, [62, 65, 69, 72, 76], 38),      # Dm9
        (9.0, 3.4, [58, 62, 65, 69, 72], 34),      # Bbmaj9
        (12.0, 3.4, [57, 60, 64, 67, 71], 33),     # Am9
        (15.0, 2.9, [60, 64, 67, 70, 74], 36),     # C9sus
        (17.62, 2.4, [65, 69, 72, 76, 79, 84], 41) # Fmaj9 : résolution
    ]
    for start, dur, notes, bass in chords:
        last = start > 17
        place(mus, pad([midi(m) for m in notes], dur + 0.9, gain=0.07 if not last else 0.09), start)
        if start >= 3.0:
            place(mus, stereo(sub(midi(bass), dur + 0.2, gain=0.17 if not last else 0.22)), start)
    # piano : arpèges clairs, comme de l'eau
    motif = [(0.0, 72, .40), (0.75, 79, .28), (1.5, 76, .32), (2.25, 84, .22),
             (3.0, 74, .38), (3.75, 81, .26), (4.5, 79, .30), (5.4, 86, .24),
             (6.0, 69, .38), (6.75, 77, .26), (7.5, 72, .30), (8.45, 81, .30), (9.25, 84, .28),
             (9.0, 65, .34), (10.1, 77, .40), (10.85, 84, .22), (11.6, 81, .20),
             (12.0, 64, .34), (13.0, 76, .34), (13.95, 83, .22), (14.5, 86, .22),
             (15.0, 67, .32), (15.6, 79, .34), (16.35, 82, .22),
             (17.62, 65, .44), (17.62, 72, .34), (17.64, 79, .32), (17.66, 88, .22), (18.37, 84, .18), (19.1, 81, .13)]
    for t0, m, v in motif:
        pn = piano(midi(m), dur=3.6 if t0 < 17 else 2.4, vel=v)
        place(mus, stereo(pn, float(np.clip((m - 76) / 16, -0.6, 0.6))) * 0.55, t0)
    # pulsation très douce, de 6,0 à 16,8 s
    for b in range(8, 23):
        t0 = b * BEAT
        if t0 >= 16.8:
            break
        if b % 2 == 0:
            place(mus, stereo(kick(0.2)), t0)
        place(mus, stereo(hat(0.016), 0.25 if b % 2 else -0.2), t0 + BEAT / 2)
    place(mus, whoosh(0.9, 300, 5200, gain=0.09, curve=1.6, peak=0.92, q=0.8), 16.7)
    return mus


def build_sfx():
    fx = np.zeros((N, 2))
    place(fx, whoosh(1.4, 2000, 600, gain=0.09, peak=0.45), 0.05)        # l'arche se dessine
    place(fx, impact(0.14, low=58), 0.9)
    place(fx, whoosh(2.4, 400, 2400, gain=0.13, peak=0.55, curve=0.8), CUE['archOpen'])
    place(fx, impact(0.18, low=55), CUE['caption'])
    place(fx, whoosh(1.6, 1000, 280, gain=0.12, peak=0.42), CUE['toRooms'])
    for k in (0, 1):
        t0 = CUE['next1'] if k == 0 else CUE['next2']
        place(fx, ui_click(0.13), t0)
        place(fx, whoosh(0.8, 1800, 700, gain=0.08, peak=0.3), t0 + 0.02)
        place(fx, tick(0.022, 3000 + 300 * k), t0 + 0.32)
    place(fx, ui_click(0.15), CUE['open'])
    place(fx, whoosh(1.2, 400, 3000, gain=0.15, peak=0.62, curve=0.9), CUE['open'] + 0.02)
    place(fx, impact(0.2, low=50), CUE['open'] + 1.0)
    place(fx, ui_click(0.13), CUE['book'])
    place(fx, whoosh(0.9, 900, 2600, gain=0.11, peak=0.5), CUE['book'] + 0.03)
    for k in ('date1', 'date2', 'guest'):
        place(fx, blip(0.06, 1320 if k != 'date2' else 1568), CUE[k])
    t0 = CUE['date2'] + 0.1                                               # le total compte
    for k in range(12):
        place(fx, tick(0.014, 3600 - k * 70), t0)
        t0 += 0.035 * (1.2 ** k)
        if t0 > CUE['confirm'] - 0.1:
            break
    place(fx, ui_click(0.15), CUE['confirm'])
    place(fx, blip(0.07, 1760), CUE['confirm'] + 0.45)
    place(fx, whoosh(0.85, 350, 2200, gain=0.15, peak=0.8, curve=1.2), CUE['curtain'])
    place(fx, impact(0.5, low=44), CUE['final'])
    place(fx, whoosh(1.1, 2600, 500, gain=0.09, peak=0.35), CUE['final'] + 0.05)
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
