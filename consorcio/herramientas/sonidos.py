"""Efectos de sonido sintetizados (sin bancos de sonido) compartidos por los episodios."""
import numpy as np
SR = 48000

def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)

def bombo():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 55 + 90 * np.exp(-t * 25)
    return 0.9 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.16)

def golpe():                       # cartel de piso
    n = int(0.25 * SR); rng = np.random.default_rng(1)
    ruido = rng.standard_normal(n) * env(n, 0.001, 0.03) * 0.5
    t = np.arange(n) / SR
    return ruido + 0.6 * np.sin(2 * np.pi * 120 * t) * env(n, 0.001, 0.06)

def whoosh(dur=0.45):
    n = int(dur * SR); rng = np.random.default_rng(2)
    r = rng.standard_normal(n)
    k = np.ones(40) / 40; r = np.convolve(r, k, 'same')
    w = np.sin(np.pi * np.arange(n) / n) ** 2
    return 0.8 * r * w

def grillos(dur=2.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 30 * t) > 0.3)
    gate = (np.sin(2 * np.pi * 1.6 * t) > 0.2).astype(float)
    return 0.10 * s * gate

def boing():
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 300 + 250 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4)
    return 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.25)

def chirrido(dur=0.9):              # puerta del SUM
    n = int(dur * SR); t = np.arange(n) / SR
    f = 520 + 180 * np.sin(2 * np.pi * 2.2 * t) + 60 * np.sin(2 * np.pi * 37 * t)
    return 0.22 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / dur) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t))

def temblor(dur=1.3):               # entra Concha: retumba
    n = int(dur * SR); t = np.arange(n) / SR; rng = np.random.default_rng(4)
    r = np.convolve(rng.standard_normal(n), np.ones(300) / 300, 'same') * 9
    return (0.7 * np.sin(2 * np.pi * 38 * t) + r) * env(n, 0.01, 0.5)

def caja():                         # +40%
    n = int(0.7 * SR); t = np.arange(n) / SR
    return 0.35 * (np.sin(2 * np.pi * 1975 * t) + 0.6 * np.sin(2 * np.pi * 2637 * t)) * env(n, 0.002, 0.25)

def cumbia(dur, bpm=96):            # base de cumbia muy baja: bajo + güiro
    n = int(dur * SR); out = np.zeros(n); b = 60 / bpm; rng = np.random.default_rng(5)
    notas = [55.0, 73.4, 82.4, 73.4]          # La, Re, Mi, Re
    k = 0; tt = 0.0
    while tt < dur:
        compas = int(tt / (4 * b)) % 4
        for paso, nota in ((0, notas[compas]), (2, notas[compas] * 1.5)):
            i = int((tt + paso * b) * SR); m = int(0.35 * SR)
            if i + m < n:
                t = np.arange(m) / SR
                out[i:i + m] += 0.5 * np.sin(2 * np.pi * nota * t) * env(m, 0.005, 0.18)
        for c in range(8):                    # güiro: corchea larga + dos cortas
            i = int((tt + c * b / 2) * SR); m = int((0.16 if c % 2 == 0 else 0.07) * SR)
            if i + m < n:
                r = rng.standard_normal(m) * (np.sin(2 * np.pi * 70 * np.arange(m) / SR) > 0)
                r = np.diff(np.concatenate([[0], r]))
                out[i:i + m] += 0.12 * r * np.sin(np.pi * np.arange(m) / m)
        tt += 4 * b
    return out


def pop(f=880):                     # mensaje que entra
    n = int(0.12 * SR); t = np.arange(n) / SR
    return 0.5 * np.sin(2 * np.pi * (f + 600 * t / 0.12) * t) * env(n, 0.002, 0.04)

def tic():                          # tecla (alguien escribiendo)
    n = int(0.03 * SR); rng = np.random.default_rng(7)
    return 0.25 * rng.standard_normal(n) * env(n, 0.0005, 0.006)

def bajada():                       # alguien sale del grupo
    n = int(0.6 * SR); t = np.arange(n) / SR
    f = 700 - 450 * t / 0.6
    return 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.005, 0.3)
