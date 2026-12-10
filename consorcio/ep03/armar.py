"""Episodio 3 · "El grupo del edificio": tiempos, mensajes del chat y mezcla.
- Usa voces/Nxx.wav si existen (voces_monid.py); si no, estima el tiempo.
- Escribe public/timing.json (líneas, palabras y mensajes del chat) y public/mix.wav.
"""
import json, os, subprocess, sys, wave
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..', 'herramientas'))
from sonidos import SR, pop, tic, bajada, temblor, bombo, whoosh, boing, cumbia, grillos

PUB = os.path.join(AQUI, 'public')
PALABRAS_POR_SEG = 3.0
PAUSA = 0.14
PAUSA_DESPUES = {'N04': 0.35, 'N10': 0.9, 'N11': 0.3}   # suspenso antes y después del mensaje de Concha
INICIO = 0.25
CARTEL_FINAL = 2.2                                         # el cartel de votación queda quieto

lineas = json.load(open(os.path.join(AQUI, 'lineas.json')))

def leer_voz(lid):
    for ext in ('wav', 'mp3', 'm4a', 'ogg', 'opus', 'aac'):
        p = os.path.join(AQUI, 'voces', f'{lid}.{ext}')
        if os.path.exists(p):
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout
            return np.frombuffer(raw, dtype=np.float32).copy()
    return None

t = INICIO; timing = []; voces = {}
for l in lineas:
    v = leer_voz(l['id'])
    dur = len(v) / SR if v is not None else max(0.9, len(l['texto'].split()) / PALABRAS_POR_SEG)
    if v is not None: voces[l['id']] = v
    palabras = l['subs'].split()
    pesos = np.array([max(len(p), 2) for p in palabras], float); pesos /= pesos.sum()
    ini = t + np.concatenate([[0], np.cumsum(pesos)[:-1]]) * dur
    timing.append({**l, 'start': round(t, 3), 'end': round(t + dur, 3),
                   'words': [{'w': p, 't': round(float(s), 3)} for p, s in zip(palabras, ini)]})
    t += dur + PAUSA_DESPUES.get(l['id'], PAUSA)
fin = t
total = fin + CARTEL_FINAL
T = {l['id']: l for l in timing}

def cuando(lid, palabra=None, mas=0.0):
    l = T[lid]
    if palabra is None: return round(l['start'] + mas, 3)
    for w in l['words']:
        if w['w'].strip('¿?.,¡!:…').lower().startswith(palabra.lower()): return round(w['t'] + mas, 3)
    raise ValueError(f'{lid}: no encuentro "{palabra}"')

# ---------------- mensajes del chat (quién, tipo, texto, hora que muestra el celular)
M = [
    dict(t=0.0, de='Paco Gerte', tipo='texto', texto='Mañana pasa el fumigador 🪳 Dejen las llaves', hora='18:02'),
    dict(t=0.0, de='Dolores Delano', tipo='texto', texto='¿a qué hora?', hora='18:05'),
    dict(t=cuando('N02', 'basura'), de='Rosa Melpito', tipo='foto', texto='¿¿Y ESTO QUÉ ES??', hora='23:04'),
    dict(t=cuando('N03', 'audio'), de='Rosa Melpito', tipo='audio', texto='4:12', hora='23:06',
         play=[cuando('N04'), T['N04']['end']]),
    dict(t=cuando('N06', 'Contestó', 0.35), de='Dolores Delano', tipo='texto', texto='¿quién fue?', hora='23:11'),
    dict(t=cuando('N07', 'pulgar'), de='Paco Gerte', tipo='sticker', texto='👍', hora='23:15'),
    dict(t=cuando('N08', 'multa'), de='Jorge Nitales', tipo='texto', hora='23:40',
         texto='Se aplicará MULTA en las expensas de TODOS los propietarios.\nSaludos. La Administración'),
    dict(t=cuando('N09', 'recordó'), de='Elsa Capunta', tipo='texto', texto='Les recuerdo que vivimos en AV. ELSA CAPUNTA. Como yo 🏛️', hora='00:12'),
    dict(t=cuando('N10', 'escribió'), de='Concha Tumadre', tipo='escribiendo', texto='', hora='01:30'),
    dict(t=cuando('N11'), de='Concha Tumadre', tipo='texto', texto='Ya sé quién fue.', hora='01:31'),
    dict(t=cuando('N12', 'grupo'), de='Concha Tumadre', tipo='sistema', texto='Concha Tumadre salió del grupo', hora=''),
]
for k, (de, txt) in enumerate([('Rosa Melpito', '??'), ('Dolores Delano', 'QUIÉN'), ('Jorge Nitales', 'Concha volvé'),
                               ('Paco Gerte', 'yo no fui'), ('Elsa Capunta', '🙄'), ('Rosa Melpito', '🎤 2:40'),
                               ('Dolores Delano', '¿fue el del 7°?'), ('Jorge Nitales', '@Concha Tumadre')]):
    M.append(dict(t=round(cuando('N13', 'grupo') + k * 0.22, 3), de=de, tipo='texto', texto=txt, hora='01:3' + str(2 + k % 7), rafaga=True))
M.sort(key=lambda m: m['t'])

json.dump({'duration': round(total, 3), 'lines': timing, 'mensajes': M, 'voto': cuando('N14'), 'sinLeer': cuando('N13', '180'),
           'etiqueta': '' if voces else 'MAQUETA · SIN VOZ'},
          open(os.path.join(PUB, 'timing.json'), 'w'), ensure_ascii=False, indent=1)

# ---------------- mezcla
mix = np.zeros(int((total + 0.5) * SR), np.float32)
def poner(x, seg, vol=1.0):
    i = max(0, int(seg * SR)); j = min(len(mix), i + len(x)); mix[i:j] += vol * x[: j - i]

poner(cumbia(total), 0, 0.08)
for tl in timing:
    if tl['id'] in voces: poner(voces[tl['id']], tl['start'])
    for nom in tl['nombres']:
        primera = nom.split()[0]
        for w in tl['words']:
            if w['w'].strip('¿?.,¡!:') == primera: poner(bombo(), w['t'], 0.7); break
for m in M:
    if m['t'] <= 0: continue
    if m['tipo'] == 'escribiendo':
        for k in range(int((T['N11']['start'] - m['t']) / 0.13)): poner(tic(), m['t'] + k * 0.13 + 0.03 * np.sin(k), 0.8)
    elif m['tipo'] == 'sistema': poner(bajada(), m['t'], 1.0)
    else: poner(pop(1100 if m.get('rafaga') else 880), m['t'], 0.45 if m.get('rafaga') else 0.7)
poner(temblor(), T['N11']['start'] - 0.05, 0.8)            # mensaje de Concha
poner(whoosh(0.4), cuando('N14') - 0.2, 0.5)               # cartel de votación
poner(grillos(CARTEL_FINAL), fin, 0.9)

pico = np.max(np.abs(mix)) or 1
mix = (mix / pico * 0.89).astype(np.float32)
with wave.open(os.path.join(PUB, 'mix.wav'), 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((mix * 32767).astype('<i2').tobytes())
print(f"duración {total:.1f} s | voces: {len(voces)}/{len(lineas)} | mensajes: {len(M)}")
