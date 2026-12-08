"""Arma los tiempos y el audio del episodio 1.

Uso:  python3 consorcio/ep01/armar.py
- Si existe consorcio/ep01/voces/L01.wav (o .mp3/.m4a/.ogg/.opus), usa esa grabación
  y su duración real. Si no, estima la duración (maqueta sin voz).
- Escribe public/timing.json y public/mix.wav (voces + efectos).
"""
import json, os, subprocess, wave, glob
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(AQUI, 'public')
SR = 48000
PALABRAS_POR_SEG = 3.0          # ritmo de los virales con diálogo (patterns.txt: 2,4-3,6); humor rioplatense rápido
PAUSA = 0.22
INICIO = 0.25
CARTEL_FINAL = 3.2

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
    t += dur + PAUSA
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
    if tl['id'] in ('L06', 'L08', 'L11'): poner(golpe(), tl['start'] - 0.05, 0.9)
    if tl['id'] in ('L05', 'L07'): poner(whoosh(), tl['start'] - 0.2, 0.5)
    if tl['id'] == 'L01': poner(boing(), tl['words'][-1]['t'] + 0.35, 0.8)   # Lucas salta al oír su nombre
    if tl['id'] == 'L13': poner(whoosh(0.35), tl['start'] - 0.25, 0.6)        # Lucas se escapa
poner(grillos(CARTEL_FINAL), fin_dialogo, 1.0)

pico = np.max(np.abs(mix)) or 1
mix = (mix / pico * 0.89).astype(np.float32)
with wave.open(os.path.join(PUB, 'mix.wav'), 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((mix * 32767).astype('<i2').tobytes())
print(f"duración {total:.1f} s | voces grabadas: {len(voces)}/{len(lineas)} | {'MAQUETA SIN VOZ' if not voces else 'con voces'}")
