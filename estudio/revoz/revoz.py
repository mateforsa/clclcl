"""Cambia la voz de un video por una voz argentina de Fish Audio (vía Monid), respetando los tiempos originales
para que los subtítulos y las placas sigan sincronizados.

Pasos (carpeta de trabajo = estudio/revoz/trabajo/vN):
  python3 revoz.py frases vN   → arma frases.json desde la transcripción (vN.json) con tiempos originales
  (revisar/corregir frases.json a mano: campo "decir")
  python3 revoz.py voces vN    → genera una voz por frase (cobra ~0,015 USD cada 1.000 caracteres)
  python3 revoz.py mezcla vN   → ajusta cada frase a su lugar, agrega base musical y arma vN_voz_argentina.mp4
"""
import json, os, re, subprocess, sys, urllib.request, wave
from concurrent.futures import ThreadPoolExecutor
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from numeros import texto as num_a_letras

# errores típicos de la transcripción y cómo se pronuncian las siglas en Argentina
CORRECCIONES = [
    (r'\b(NXW|XVW|EXU|XW|EXV|EXW|X Works|ex works)\b', 'ex works'),
    (r'\bFOB\b', 'fob'), (r'\bCIF\b', 'cif'), (r'\bDAP\b', 'dap'),
    (r'o de APR estás', 'o dap restás'),
    (r'\bF\.O\.B\.?', 'fob'), (r'\bC\.I\.F\.?', 'cif'),
    (r'\bvoz,? pausa\b', 'vos, pausá'),
    (r'ientos unidades', 'ientas unidades'),
    (r'\bUVA\b', 'IVA'), (r'\bS&M\b', 'sim'), (r'al[ií]quota', 'alícuota'),
    (r'\bsi respetas\b', 'si respetás'), (r'\bte equivocas\b', 'te equivocás'), (r'\bsuma todo\b', 'sumá todo'), (r'\bY lee bien\b', 'Y leé bien'),
    (r'\bimagina\b', 'imaginá'), (r'\bsabes\b', 'sabés'), (r'\bpausa\.', 'pausá.'), (r'vos pausa\b', 'vos pausá'),
]
def comas_de_miles(t):          # la transcripción a veces escribe 50,000 en vez de 50.000
    return re.sub(r'\b(\d{1,3}),(\d{3})\b(?!,\d)', r'\1.\2', t)

def corregir(t, extra=()):
    for a, b in list(extra) + CORRECCIONES: t = re.sub(a, b, t)
    return t

VOZ = ('9db728ef21cf4784880dbc3c12b51e5c', 1.1)   # "locutor argentino" de la biblioteca pública de Fish Audio
SR = 48000
paso, v = sys.argv[1], sys.argv[2]
W = os.path.join(AQUI, 'trabajo', v)
os.makedirs(os.path.join(W, 'voces'), exist_ok=True)
F = os.path.join(W, 'frases.json')

if paso == 'frases':
    segs = json.load(open(os.path.join(W, f'{v}.json')))
    pc = os.path.join(W, 'correcciones.json')   # correcciones propias de este video: [[buscar, reemplazar], ...]
    extra = json.load(open(pc)) if os.path.exists(pc) else []
    words = [w for s in segs for w in s['words']]
    frases, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        sig = words[i + 1] if i + 1 < len(words) else None
        hueco = (sig['s'] - w['e']) if sig else 9
        dur = w['e'] - cur[0]['s']
        fin_oracion = w['w'].strip()[-1:] in '.?!:'
        if sig is None or hueco > 0.5 or (fin_oracion and dur > 2.5) or (dur > 12 and hueco > 0.15):
            txt = ''.join(x['w'] for x in cur).strip()
            frases.append({'n': len(frases) + 1, 'ini': round(cur[0]['s'], 2), 'fin': round(w['e'], 2), 'texto': txt, 'decir': corregir(num_a_letras(corregir(comas_de_miles(txt), extra)))})
            cur = []
    pd = os.path.join(W, 'decir.json')   # frases reescritas a mano (números tomados de las placas del video): {"n": "texto"}
    if os.path.exists(pd):
        for k, txt in json.load(open(pd)).items(): frases[int(k) - 1]['decir'] = corregir(num_a_letras(txt))
    frases = [f for f in frases if f['decir'].strip()]   # "" en decir.json = frase que no se dice (error de transcripción)
    json.dump(frases, open(F, 'w'), ensure_ascii=False, indent=1)
    print(f'{len(frases)} frases, {sum(len(f["decir"]) for f in frases)} caracteres')

elif paso == 'voces':
    frases = json.load(open(F))
    env = dict(os.environ, NO_COLOR='1', NODE_USE_ENV_PROXY='1')
    def una(f):
        dst = os.path.join(W, 'voces', f"{f['n']:03d}.wav")
        if os.path.exists(dst): return 0
        fin, fout, mp3 = (os.path.join(W, 'voces', f"{f['n']:03d}{x}") for x in ('.in.json', '.out.json', '.mp3'))
        cuerpo = {'text': f['decir'], 'voice_id': VOZ[0], 'model': 's3-pro'}
        if VOZ[1] != 1.0: cuerpo['prosody'] = {'speed': VOZ[1]}
        json.dump(cuerpo, open(fin, 'w'), ensure_ascii=False)
        for intento in range(3):
            r = subprocess.run(['monid', 'run', '-p', 'fishaudio', '-e', '/text-to-speech', '-f', fin, '-w', '120', '-o', fout], env=env, capture_output=True, text=True)
            if os.path.exists(fout): break
        if not os.path.exists(fout): print(f['n'], 'FALLÓ', r.stdout[-200:], r.stderr[-200:]); return 0
        out = json.load(open(fout))
        urllib.request.urlretrieve(out['audio']['download_link'], mp3)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-af',
                        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11',
                        '-ar', str(SR), '-ac', '1', dst], check=True)
        for x in (fin, mp3): os.remove(x)
        return out.get('billed_bytes', 0)
    with ThreadPoolExecutor(4) as ex: total = sum(ex.map(una, frases))
    print(f'caracteres cobrados: {total} → ~{total / 1000 * 0.015:.3f} USD')

elif paso == 'mezcla':
    frases = json.load(open(F))
    video = open(os.path.join(W, 'origen.txt')).read().strip()
    dur_total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout)
    mix = np.zeros(int((dur_total + 1) * SR), np.float32)
    def leer(p, filtro=None):
        cmd = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', filtro] if filtro else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
        return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32)
    informe = []
    for i, f in enumerate(frases):
        p = os.path.join(W, 'voces', f"{f['n']:03d}.wav")
        x = leer(p); d = len(x) / SR
        hasta = frases[i + 1]['ini'] - 0.08 if i + 1 < len(frases) else dur_total - 0.3
        hueco = max(0.3, hasta - f['ini'])
        objetivo = f['fin'] - f['ini']
        tempo = d / objetivo
        tempo = min(max(tempo, 0.9), 1.0 if d <= hueco else max(1.0, d / hueco))   # no estirar de más; acelerar solo si no entra
        tempo = min(tempo, 1.45)
        if abs(tempo - 1) > 0.02: x = leer(p, f'rubberband=tempo={tempo:.4f}')
        a = int(f['ini'] * SR); b = min(len(mix), a + len(x)); mix[a:b] += x[: b - a]
        informe.append((f['n'], round(objetivo, 2), round(d, 2), round(tempo, 2), round(f['ini'] + len(x) / SR - hasta, 2)))
    # base musical nueva, suave (la original venía mezclada con la voz y no se puede separar)
    t = np.arange(len(mix)) / SR
    acordes = [[110, 164.81, 220, 261.63], [87.31, 130.81, 174.61, 220], [98, 146.83, 196, 246.94], [82.41, 123.47, 164.81, 207.65]]
    base = np.zeros_like(mix)
    for k, ac in enumerate(acordes * int(dur_total / 32 + 2)):
        a = int(k * 8 * SR); b = min(len(mix), a + int(9 * SR))
        if a >= len(mix): break
        tt = t[a:b] - t[a]
        env = np.minimum(1, tt / 1.5) * np.minimum(1, (9 - tt) / 1.5)
        base[a:b] += env * sum(np.sin(2 * np.pi * fr * tt) * (0.5 if j else 1) for j, fr in enumerate(ac)) * 0.25
    base *= 0.85 + 0.15 * np.sin(2 * np.pi * 0.1 * t)
    voz_rms = np.sqrt(np.mean(mix[mix != 0] ** 2)); base_rms = np.sqrt(np.mean(base ** 2))
    mix += base * (voz_rms / base_rms) * 10 ** (-22 / 20)
    mix = (mix / np.max(np.abs(mix)) * 0.89).astype(np.float32)
    wav = os.path.join(W, 'mezcla.wav')
    with wave.open(wav, 'wb') as fw:
        fw.setnchannels(1); fw.setsampwidth(2); fw.setframerate(SR); fw.writeframes((mix * 32767).astype('<i2').tobytes())
    salida = os.path.join(AQUI, 'salida', f'{v}_voz_argentina.mp4'); os.makedirs(os.path.dirname(salida), exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
                    '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-shortest', salida], check=True)
    json.dump(informe, open(os.path.join(W, 'informe.json'), 'w'))
    pasadas = [r for r in informe if r[4] > 0.05]
    print(f'{salida} | frases {len(informe)} | tempo medio {np.mean([r[3] for r in informe]):.2f} | se pisan con la siguiente: {len(pasadas)} {pasadas[:5]}')
