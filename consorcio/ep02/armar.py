"""Arma los tiempos y el audio del episodio 1.

Uso:  python3 consorcio/ep01/armar.py
- Si existe consorcio/ep02/voces/L01.wav (o .mp3/.m4a/.ogg/.opus), usa esa grabación
  y su duración real. Si no, estima la duración (maqueta sin voz).
- Escribe public/timing.json y public/mix.wav (voces + efectos).
"""
import json, os, subprocess, wave, glob
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(AQUI, 'public')
SR = 48000
PALABRAS_POR_SEG = 3.0          # ritmo de los virales con diálogo (patterns.txt: 2,4-3,6); humor rioplatense rápido
PAUSA = 0.12
PAUSA_DESPUES = {'N07': 0.9, 'N10': 0.55, 'N12': 0.2, 'N13': 0.25}   # grillos tras 'Como siempre', suspenso antes de Concha
INICIO = 0.25
CARTEL_FINAL = 0.35   # sin cartel: corta en 'Torre Molla...' para que vuelva al principio (loop)

lineas = json.load(open(os.path.join(AQUI, 'lineas.json')))

# ---------------- efectos sintetizados (sin bancos de sonido: todo propio)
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

# ---------------- voces
def leer_voz(lid):
    for ext in ('wav', 'mp3', 'm4a', 'ogg', 'opus', 'aac'):
        p = os.path.join(AQUI, 'voces', f'{lid}.{ext}')
        if os.path.exists(p):
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout
            return np.frombuffer(raw, dtype=np.float32).copy()
    return None

t = INICIO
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

timing = []
voces = {}
for l in lineas:
    v = leer_voz(l['id'])
    if v is not None:
        voces[l['id']] = v; dur = len(v) / SR
    else:
        dur = max(0.9, len(l['texto'].split()) / PALABRAS_POR_SEG)
    palabras = l['subs'].split()
    # tiempo de cada palabra (proporcional a su largo) para subtítulos de a una
    pesos = np.array([max(len(p), 2) for p in palabras], float); pesos /= pesos.sum()
    ini = t + np.concatenate([[0], np.cumsum(pesos)[:-1]]) * dur
    timing.append({**l, 'start': round(t, 3), 'end': round(t + dur, 3),
                   'words': [{'w': p, 't': round(float(s), 3)} for p, s in zip(palabras, ini)],
                   'tieneVoz': v is not None})
    t += dur + PAUSA_DESPUES.get(l['id'], PAUSA)
fin_dialogo = t
total = fin_dialogo + CARTEL_FINAL
json.dump({'duration': round(total, 3), 'lines': timing, 'maqueta': len(voces) == 0, 'etiqueta': ('MAQUETA · SIN VOZ' if not voces else ('VOZ ROBOT DE PRUEBA' if os.path.exists(os.path.join(AQUI, 'voces', 'ROBOT')) else ''))},
          open(os.path.join(PUB, 'timing.json'), 'w'), ensure_ascii=False, indent=1)

# ---------------- mezcla
mix = np.zeros(int((total + 0.5) * SR), np.float32)
def poner(x, seg, vol=1.0):
    i = int(seg * SR); j = min(len(mix), i + len(x)); mix[i:j] += vol * x[: j - i]

for tl in timing:
    if tl['id'] in voces: poner(voces[tl['id']], tl['start'])
    # bombo en cada nombre de doble sentido (regla de la serie)
    for nom in tl['nombres']:
        primera = nom.split()[0]
        for w in tl['words']:
            if w['w'].strip('¿?.,¡!') == primera: poner(bombo(), w['t'], 0.8); break
    if tl['id'] in ('N02', 'N03', 'N08', 'N09', 'N12', 'N13', 'N15'): poner(whoosh(0.35), tl['start'] - 0.18, 0.35)
    if tl['id'] in ('N04', 'N05', 'N06'): poner(golpe(), tl['words'][-2]['t'], 0.9)          # cartel que se levanta
    if tl['id'] == 'N07': poner(grillos(1.4), tl['end'] + 0.05, 1.0)
    if tl['id'] == 'N10': poner(chirrido(), tl['words'][-3]['t'], 1.0)
    if tl['id'] == 'N11': poner(temblor(), tl['start'] - 0.1, 0.9)
    if tl['id'] == 'N13':
        w40 = next(w for w in tl['words'] if w['w'].startswith('40'))
        poner(caja(), w40['t'], 1.0)
    if tl['id'] == 'N14': poner(boing(), tl['words'][-1]['t'], 0.5)
poner(cumbia(total), 0, 0.10)
pico = np.max(np.abs(mix)) or 1
mix = (mix / pico * 0.89).astype(np.float32)
with wave.open(os.path.join(PUB, 'mix.wav'), 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((mix * 32767).astype('<i2').tobytes())
print(f"duración {total:.1f} s | voces grabadas: {len(voces)}/{len(lineas)} | {'MAQUETA SIN VOZ' if not voces else 'con voces'}")
