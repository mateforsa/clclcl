# Revisa si un guion copia frases de los Reels investigados.
# Uso: python3 revisar_copia.py guiones/01_xxx.txt
# Marca cualquier secuencia de 5 palabras seguidas que ya exista en una transcripción o caption de datos/.
import json, re, sys, unicodedata, glob
N = 5
def norm(s):
    s = unicodedata.normalize('NFKD', s.lower())
    s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9ñ ]', ' ', s).split()
fuentes = {}
for f in glob.glob('datos/*.json'):
    for x in json.load(open(f)):
        if not isinstance(x, dict): continue
        for campo in ('transcript', 'caption'):
            t = x.get(campo)
            if t: fuentes.setdefault(' '.join(norm(t)), f"@{x.get('ownerUsername')} {x.get('shortCode')} ({campo})")
grams = {}
for texto, origen in fuentes.items():
    w = texto.split()
    for i in range(len(w) - N + 1):
        grams.setdefault(' '.join(w[i:i + N]), origen)
for archivo in sys.argv[1:]:
    w = norm(open(archivo).read())
    hits = {}
    for i in range(len(w) - N + 1):
        g = ' '.join(w[i:i + N])
        if g in grams: hits[g] = grams[g]
    print(f"{archivo}: {'APROBADO - ninguna frase copiada' if not hits else 'FALLA - frases copiadas:'}")
    for g, o in hits.items(): print(f"   \"{g}\"  ← {o}")
