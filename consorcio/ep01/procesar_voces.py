"""Convierte UNA grabación del celular en las 13 líneas del episodio, con una voz distinta por personaje.

Uso:  python3 consorcio/ep01/procesar_voces.py grabacion.m4a [--voz mujer]
Cómo grabar: leé las 13 líneas de GRABAR_VOCES.txt en orden, dejando 2 segundos de silencio entre línea y línea.
Qué hace:
 1. corta la grabación en los silencios (tiene que dar 13 partes)
 2. limpia ruido, saca graves de fondo y nivela el volumen
 3. cambia el tono según el personaje (sin efecto ardilla: conserva los formantes)
 4. guarda voces/L01.wav ... L13.wav  → después correr armar.py y renderizar
"""
import json, os, subprocess, sys, re

AQUI = os.path.dirname(os.path.abspath(__file__))
lineas = json.load(open(os.path.join(AQUI, 'lineas.json')))

# semitonos por personaje. Grabación con voz de hombre por defecto.
TONO = {'hombre': {'narrador': 0.0, 'lucas': 2.0, 'dolores': 5.0},
        'mujer':  {'narrador': -5.0, 'lucas': -3.0, 'dolores': 0.0}}
EXTRA = {'dolores': ',vibrato=f=5:d=0.12',  # temblor de jubilada
         'lucas': ',atempo=1.06',           # habla apurado
         'narrador': ',bass=g=3'}           # más cuerpo, voz de documental

def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    src = sys.argv[1]
    voz = 'mujer' if '--voz' in sys.argv and sys.argv[sys.argv.index('--voz') + 1] == 'mujer' else 'hombre'
    out = os.path.join(AQUI, 'voces'); os.makedirs(out, exist_ok=True)
    # 1) detectar silencios de 1,2 s o más
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'highpass=f=80,silencedetect=noise=-38dB:d=1.2', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
    fin = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    dur = float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', log).groups()[2]) + 60 * float(re.search(r'Duration: (\d+):(\d+)', log).groups()[1])
    # tramos con voz = entre el fin de un silencio y el inicio del siguiente
    bordes_ini = [0.0] + fin
    bordes_fin = ini + [dur]
    tramos = [(a, b) for a, b in zip(bordes_ini, bordes_fin) if b - a > 0.35]
    print(f'encontré {len(tramos)} partes con voz (se esperan {len(lineas)})')
    if len(tramos) != len(lineas):
        for i, (a, b) in enumerate(tramos, 1): print(f'  parte {i}: {a:.1f}s → {b:.1f}s')
        print('No coincide. Volvé a grabar dejando 2 segundos de silencio entre líneas (y nada de silencio largo dentro de una línea).')
        sys.exit(2)
    for l, (a, b) in zip(lineas, tramos):
        semi = TONO[voz][l['quien']]
        filtros = (f"highpass=f=80,afftdn=nf=-25,"
                   f"rubberband=pitch={2 ** (semi / 12):.4f}:formant=preserved"
                   f"{EXTRA[l['quien']]},"
                   f"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                   f"loudnorm=I=-16:TP=-1.5:LRA=11")
        dst = os.path.join(out, f"{l['id']}.wav")
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{max(0, a - 0.08):.3f}', '-to', f'{b + 0.12:.3f}', '-i', src,
                        '-af', filtros, '-ac', '1', '-ar', '48000', dst], check=True)
        print(f"  {l['id']} ({l['quien']}, {semi:+.0f} semitonos) → {dst}")
    print('Listo. Ahora: python3 consorcio/ep01/armar.py y renderizar.')

if __name__ == '__main__':
    main()
