"""Tiempos de un video: lee lineas.json y voces/, calcula inicio y fin de cada línea y palabra."""
import json, os, subprocess
import numpy as np
from sonidos import SR

def leer_voz(carpeta, lid):
    p = os.path.join(carpeta, 'voces', f'{lid}.wav')
    if not os.path.exists(p): return None
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def calcular(carpeta, pausa=0.14, despues=None, inicio=0.25):
    despues = despues or {}
    lineas = json.load(open(os.path.join(carpeta, 'lineas.json')))
    t = inicio; timing = []; voces = {}
    for l in lineas:
        v = leer_voz(carpeta, l['id'])
        dur = len(v) / SR if v is not None else max(0.9, len(l['texto'].split()) / 3.0)
        if v is not None: voces[l['id']] = v
        palabras = l['subs'].split()
        pesos = np.array([max(len(p), 2) for p in palabras], float); pesos /= pesos.sum()
        ini = t + np.concatenate([[0], np.cumsum(pesos)[:-1]]) * dur
        timing.append({**l, 'start': round(t, 3), 'end': round(t + dur, 3), 'words': [{'w': p, 't': round(float(s), 3)} for p, s in zip(palabras, ini)]})
        t += dur + despues.get(l['id'], pausa)
    return timing, voces, t

def cuando(timing, lid, palabra=None, mas=0.0):
    l = next(x for x in timing if x['id'] == lid)
    if palabra is None: return round(l['start'] + mas, 3)
    for w in l['words']:
        if w['w'].strip('¿?.,¡!:…').lower().startswith(palabra.lower()): return round(w['t'] + mas, 3)
    raise ValueError(f'{lid}: no encuentro "{palabra}"')

class Mezcla:
    def __init__(self, total):
        self.total = total; self.mix = np.zeros(int((total + 0.5) * SR), np.float32)
    def poner(self, x, seg, vol=1.0):
        i = max(0, int(seg * SR)); j = min(len(self.mix), i + len(x)); self.mix[i:j] += vol * x[: j - i]
    def guardar(self, ruta):
        import wave
        m = (self.mix / (np.max(np.abs(self.mix)) or 1) * 0.89).astype(np.float32)
        with wave.open(ruta, 'wb') as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((m * 32767).astype('<i2').tobytes())
