"""Video 01 «El que riega hielo»: tiempos de planos y subtítulos + mezcla de sonido.
Uso: python3 mildly/01_helada/armar.py   (lee voz/voz.wav, voz/palabras.json, planos.json, elegidas.json)"""
import json, os, re, shutil, subprocess, sys, wave
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); os.chdir(AQUI)
SR = 48000; COLA = 1.8; INI = 0.3          # silencio antes de la voz / plano final después
guion = open('guion.txt').read().split()
W = json.load(open('voz/palabras.json')); assert len(W) == len(guion), 'whisper y guion no tienen las mismas palabras'
pal = [{'w': g, 's': round(x['s'] + INI, 3), 'e': round(x['e'] + INI, 3)} for g, x in zip(guion, W)]
voz_fin = pal[-1]['e']; total = round(voz_fin + COLA, 3)
planos = json.load(open('planos.json')); eleg = json.load(open('elegidas.json')) if os.path.exists('elegidas.json') else {}
os.makedirs('public/img', exist_ok=True)
MOV = ['in', 'izq', 'arriba', 'der', 'out', 'giro']
cortes = [0] + [pal[idx]['s'] - 0.12 for idx, _ in planos[1:]] + [total]
for i in range(1, len(cortes) - 1):           # ningún plano dura menos de 1,4 s: se adelanta el corte
    if cortes[i + 1] - cortes[i] < 1.4: cortes[i] = max(cortes[i - 1] + 1.4, cortes[i + 1] - 1.4)
shots = []
for i, (idx, _) in enumerate(planos):
    a, b = cortes[i], cortes[i + 1]
    img = f"p{i:02d}.png"; shutil.copy(f"imgs/p{i:02d}_s{eleg.get(str(i), 1)}.png", f"public/img/{img}")
    partes = 2 if (b - a) > 3.8 and i != len(planos) - 1 else 1     # plano largo: mismo lugar, otro ángulo
    for k in range(partes):
        shots.append({'img': img, 'a': round(a + (b - a) * k / partes, 3), 'b': round(a + (b - a) * (k + 1) / partes, 3),
                      'mov': MOV[(len(shots)) % len(MOV)], 'zoom': 1.0 + 0.18 * k, 'final': i == len(planos) - 1})
# subtítulos: bloques de hasta 7 palabras, cortados en fin de frase, en 2 líneas
frases, cur = [], []
for j, p in enumerate(pal):
    cur.append(j)
    if re.search(r'[.?!]["”]?,?$', p['w']): frases.append(cur); cur = []
if cur: frases.append(cur)
bloques = []
for f in frases:                               # cada frase en bloques parejos de hasta 6 palabras
    k = -(-len(f) // 6); tam = -(-len(f) // k)
    bloques += [f[x:x + tam] for x in range(0, len(f), tam)]
subs = []
for bi, b in enumerate(bloques):
    ws = [pal[j]['w'].replace('",', '"') for j in b]; corte = (len(ws) + 1) // 2 if len(ws) > 3 else len(ws)
    a = pal[b[0]]['s']; fin = pal[bloques[bi + 1][0]]['s'] if bi + 1 < len(bloques) else voz_fin + 0.4
    subs.append({'a': round(a, 3), 'b': round(min(fin, pal[b[-1]]['e'] + 0.9), 3), 'l1': ' '.join(ws[:corte]), 'l2': ' '.join(ws[corte:])})
json.dump({'duration': total, 'shots': shots, 'subs': subs}, open('public/timing.json', 'w'), ensure_ascii=False, indent=1)

# ---- sonido: voz + colchón continuo (viento suave + acorde grave) + whoosh en cada barrido
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'voz/voz.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
voz = np.frombuffer(raw, np.float32)
n = int((total + 0.2) * SR); t = np.arange(n) / SR; rng = np.random.default_rng(7)
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
viento = lp(lp(rng.standard_normal(n), 400), 400); viento /= np.max(np.abs(viento))
viento *= 0.6 + 0.4 * np.sin(2 * np.pi * t / 9.0) ** 2
pad = sum(np.sin(2 * np.pi * f * t) * (0.5 + 0.5 * np.sin(2 * np.pi * t / p + f)) for f, p in [(55, 11), (82.4, 13), (110, 7), (164.8, 17)]) / 4
cama = 0.55 * viento + 0.45 * pad
cama *= np.clip(t / 1.5, 0, 1) * np.clip((total + 0.2 - t) / 1.5, 0, 1) * 0.6 + 0.4 * np.clip(t / 0.5, 0, 1)
def whoosh(dur=0.35):
    m = int(dur * SR); r = lp(np.random.default_rng(2).standard_normal(m), 30); return r * np.sin(np.pi * np.arange(m) / m) ** 2
mix = np.zeros(n, np.float32)
i0 = int(INI * SR); mix[i0:i0 + len(voz)] += voz[:n - i0]
mix += (0.06 * cama).astype(np.float32)
for s in shots[1:]:
    i = int((s['a'] - 0.17) * SR); w = whoosh(); mix[i:i + len(w)] += 0.18 * w[: n - i]
mix = mix / (np.max(np.abs(mix)) or 1) * 0.89
with wave.open('voz/mix_crudo.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'voz/mix_crudo.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'public/mix.wav'], check=True)
print(f'duración {total:.1f} s | planos {len(shots)} | subtítulos {len(subs)} | plano promedio {total / len(shots):.2f} s')
