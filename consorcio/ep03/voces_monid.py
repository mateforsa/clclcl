"""Genera las voces del episodio con Fish Audio (vía Monid) y las deja en voces/Lxx.wav.

Uso:
    python3 consorcio/ep03/voces_monid.py            # todas las líneas
    python3 consorcio/ep03/voces_monid.py L05 L12    # solo esas líneas

Cuesta 0,015 USD cada 1.000 caracteres (este episodio: ~0,011 USD).
Necesita: el programa `monid` con una clave, y los hosts api.monid.ai y sfs.monid.ai habilitados.
"""
import json, os, subprocess, sys, tempfile, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))

# Voces de la biblioteca pública de Fish Audio (genéricas, no copias de famosos).
VOCES = {
    'narrador': '9db728ef21cf4784880dbc3c12b51e5c',  # "locutor argentino": grave, de radio
    'lucas':    'eb0d6a8031af48e6b419def7f9ac5662',  # "Argentino": pibe joven, cálido
    'dolores':  'f7ffe935b3ca41598cc31dd39dcd6bc6',
    'rosa':     '8430c634564043c4a97e3828f5079baa',  # "argentina": mujer de mediana edad (Rosa Melpito, presidenta)  # "Argentina porteña": rioplatense (elegida por el usuario)
}
# Ajuste posterior con ffmpeg (semitonos).
TONO = {'narrador': 0, 'lucas': 0, 'dolores': 0, 'rosa': -1}
VELOCIDAD = {'narrador': 1.1}  # 130 palabras: un poco más rápido para quedar cerca de 50 s

env = dict(os.environ, NO_COLOR='1', NODE_USE_ENV_PROXY='1')
lineas = json.load(open(os.path.join(AQUI, 'lineas.json')))
lineas = lineas if isinstance(lineas, list) else lineas['lineas']
pedidas = set(sys.argv[1:])
os.makedirs(os.path.join(AQUI, 'voces'), exist_ok=True)
tmp = tempfile.mkdtemp()

total = 0
for l in lineas:
    if pedidas and l['id'] not in pedidas:
        continue
    quien = l['quien']
    cuerpo = {'text': l['texto'], 'voice_id': VOCES[quien], 'model': 's3-pro'}
    if quien in VELOCIDAD:
        cuerpo['prosody'] = {'speed': VELOCIDAD[quien]}
    fin, fout = os.path.join(tmp, l['id'] + '.in.json'), os.path.join(tmp, l['id'] + '.out.json')
    json.dump(cuerpo, open(fin, 'w'), ensure_ascii=False)
    r = subprocess.run(['monid', 'run', '-p', 'fishaudio', '-e', '/text-to-speech', '-f', fin,
                        '-w', '90', '-o', fout], env=env, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(fout):
        print(l['id'], 'FALLÓ:', (r.stdout + r.stderr)[-400:]); continue
    salida = json.load(open(fout))
    total += salida.get('billed_bytes', 0)
    mp3 = os.path.join(tmp, l['id'] + '.mp3')
    urllib.request.urlretrieve(salida['audio']['download_link'], mp3)
    semi = TONO.get(quien, 0)
    filtro = f'rubberband=pitch={2 ** (semi / 12):.5f}:formant=preserved,' if semi else ''
    wav = os.path.join(AQUI, 'voces', l['id'] + '.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-af',
                    filtro + 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
                    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
                    'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '1', wav], check=True)
    print(l['id'], quien, 'ok')

print(f'caracteres cobrados: {total} → ~{total / 1000 * 0.015:.4f} USD')
