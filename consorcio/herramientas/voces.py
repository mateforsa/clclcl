"""Genera las voces de un video con Fish Audio (vía Monid) y las deja en <carpeta>/voces/Lxx.wav.
Uso: python3 consorcio/herramientas/voces.py consorcio/reels/r01 [N03 N05 ...]
Cuesta 0,015 USD cada 1.000 caracteres. Necesita `monid` con clave y los hosts api.monid.ai y sfs.monid.ai.
"""
import json, os, subprocess, sys, tempfile, urllib.request

# Voces de la biblioteca pública de Fish Audio (genéricas, no copias de famosos)
VOCES = {
    'narrador': ('9db728ef21cf4784880dbc3c12b51e5c', 0, 1.1),    # "locutor argentino"
    'lucas':    ('eb0d6a8031af48e6b419def7f9ac5662', 0, 1.0),    # "Argentino" (chico)
    'dolores':  ('f7ffe935b3ca41598cc31dd39dcd6bc6', 0, 1.0),    # "Argentina porteña" (elegida por el dueño)
    'rosa':     ('8430c634564043c4a97e3828f5079baa', -1, 1.0),   # "argentina" (mujer mediana edad)
    'elorto':   ('f7ffe935b3ca41598cc31dd39dcd6bc6', -1.5, 1.05),
    'nitales':  ('f2a8c8e905d242859e8a3de2db575bef', 0, 1.0),    # "argentino" (profesional, claro)
    'paco':     ('4f6621dbaf634ea793db2b24a0dae80f', -1, 1.0),   # "Momo" (relajado)
    'concha':   ('55589185654d4d5abc1035280611fb65', -2.5, 0.95),# "Profesora Argentina", más grave
}
carpeta = os.path.abspath(sys.argv[1]); pedidas = set(sys.argv[2:])
env = dict(os.environ, NO_COLOR='1', NODE_USE_ENV_PROXY='1')
lineas = json.load(open(os.path.join(carpeta, 'lineas.json')))
os.makedirs(os.path.join(carpeta, 'voces'), exist_ok=True)
tmp = tempfile.mkdtemp(); total = 0
for l in lineas:
    if pedidas and l['id'] not in pedidas: continue
    vid, semi, vel = VOCES[l['quien']]
    cuerpo = {'text': l['texto'], 'voice_id': vid, 'model': 's3-pro'}
    if vel != 1.0: cuerpo['prosody'] = {'speed': vel}
    fin, fout, mp3 = (os.path.join(tmp, l['id'] + x) for x in ('.in.json', '.out.json', '.mp3'))
    json.dump(cuerpo, open(fin, 'w'), ensure_ascii=False)
    r = subprocess.run(['monid', 'run', '-p', 'fishaudio', '-e', '/text-to-speech', '-f', fin, '-w', '90', '-o', fout], env=env, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(fout):
        print(l['id'], 'FALLÓ:', (r.stdout + r.stderr)[-300:]); continue
    salida = json.load(open(fout)); total += salida.get('billed_bytes', 0)
    urllib.request.urlretrieve(salida['audio']['download_link'], mp3)
    filtro = f'rubberband=pitch={2 ** (semi / 12):.5f}:formant=preserved,' if semi else ''
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-af', filtro +
                    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
                    'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '1', os.path.join(carpeta, 'voces', l['id'] + '.wav')], check=True)
    print(l['id'], l['quien'], 'ok')
print(f'caracteres cobrados: {total} → ~{total / 1000 * 0.015:.4f} USD')
