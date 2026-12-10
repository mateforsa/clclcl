"""Reel de prueba 1 · "Tipos de vecinos en el grupo del edificio": tiempos, mensajes del chat y mezcla."""
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..', '..', 'herramientas'))
from sonidos import pop, tic, bajada, temblor, bombo, whoosh, cumbia, grillos
from tiempos import calcular, cuando, Mezcla

timing, voces, fin = calcular(AQUI, despues={'N01': 0.3, 'N03': 0.3, 'N05': 0.3, 'N07': 0.5, 'N09': 0.3, 'N10': 0.6, 'N11': 0.5, 'N12': 0.3})
FINAL = 2.4
total = fin + FINAL
T = {l['id']: l for l in timing}
c = lambda *a: cuando(timing, *a)

M = [
    dict(t=0.0, de='Jorge Nitales', tipo='texto', texto='📌 FUMIGACIÓN: jueves 10 hs.\nDejen las llaves en portería.', hora='09:00'),
    dict(t=0.0, de='Paco Gerte', tipo='sticker', texto='👍', hora='09:12'),
    dict(t=c('N02', 'audios'), de='Rosa Melpito', tipo='audio', texto='4:12', hora='10:31', play=[T['N03']['start'], T['N03']['end']]),
    dict(t=T['N05']['start'], de='Dolores Delano', tipo='texto', texto='Perdón, ¿a qué hora viene el fumigador?', hora='10:44'),
    dict(t=c('N07', 'olor'), de='Rosa Melpito', tipo='texto', texto='HAY OLOR A GAS EN EL 3° 🚨', hora='13:02'),
    dict(t=c('N07', 'gas', 0.45), de='Paco Gerte', tipo='sticker', texto='👍', hora='13:02'),
    dict(t=T['N09']['start'], de='Jorge Nitales', tipo='texto', texto='Les recuerdo que las expensas vencen el día 10 💸', hora='18:00'),
    dict(t=c('N10', 'Hasta'), de='Concha Tumadre', tipo='escribiendo', texto='', hora=''),
    dict(t=T['N11']['start'], de='Concha Tumadre', tipo='texto', texto='Ya vi quién estacionó en mi cochera.', hora='03:12'),
]
for k in range(11):
    M.append(dict(t=round(T['N12']['start'] + 0.1 + k * 0.17, 3), de='', tipo='sistema', texto=f'{["1°A","2°C","3°B","4°D","5°A","6°B","7°C","PB","2°A","5°D","1°B"][k]} salió del grupo', hora=''))
M.sort(key=lambda m: m['t'])

# carteles de "tipo": número, texto, desde cuándo
TIPOS = [(1, 'LA DE LOS AUDIOS DE 4 MIN', T['N02']['start']), (2, 'LA QUE PREGUNTA LO QUE YA SE DIJO', T['N04']['start']),
         (3, 'EL DEL PULGAR 👍', T['N06']['start']), (4, 'EL QUE SOLO APARECE PARA COBRAR', T['N08']['start']),
         (5, 'LA QUE NUNCA ESCRIBE', T['N10']['start'])]
json.dump({'duration': round(total, 3), 'lines': timing, 'mensajes': M, 'tipos': TIPOS, 'final': T['N13']['start'],
           'concha': [T['N10']['start'], T['N12']['start']], 'etiqueta': '' if voces else 'MAQUETA · SIN VOZ'},
          open(os.path.join(AQUI, 'public', 'timing.json'), 'w'), ensure_ascii=False, indent=1)

mx = Mezcla(total)
mx.poner(cumbia(total), 0, 0.08)
for tl in timing:
    if tl['id'] in voces: mx.poner(voces[tl['id']], tl['start'])
    for nom in tl['nombres']:
        for w in tl['words']:
            if w['w'].strip('¿?.,¡!:') == nom.split()[0]: mx.poner(bombo(), w['t'], 0.7); break
for _, _, t0 in TIPOS: mx.poner(whoosh(0.35), t0 - 0.1, 0.45)
for m in M:
    if m['t'] <= 0: continue
    if m['tipo'] == 'escribiendo':
        for k in range(int((T['N11']['start'] - m['t']) / 0.13)): mx.poner(tic(), m['t'] + k * 0.13, 0.8)
    elif m['tipo'] == 'sistema': mx.poner(bajada(), m['t'], 0.55)
    else: mx.poner(pop(), m['t'], 0.7)
mx.poner(temblor(), T['N11']['start'] - 0.05, 0.8)
mx.poner(whoosh(0.4), T['N13']['start'] - 0.2, 0.5)
mx.poner(grillos(FINAL), fin, 0.7)
mx.guardar(os.path.join(AQUI, 'public', 'mix.wav'))
print(f"duración {total:.1f} s | voces {len(voces)}/{len(timing)} | mensajes {len(M)}")
