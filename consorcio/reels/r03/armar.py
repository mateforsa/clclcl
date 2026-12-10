"""Reel de prueba 3 · "La administración respondiendo tu reclamo": tiempos, mensajes del chat privado y mezcla."""
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..', '..', 'herramientas'))
from sonidos import pop, whoosh, cumbia, grillos, bombo, caja
from tiempos import calcular, cuando, Mezcla

timing, voces, fin = calcular(AQUI, despues={'N01': 0.3, 'N03': 0.5, 'N04': 0.7, 'N06': 0.5, 'N07': 0.7, 'N08': 0.6, 'N10': 0.5, 'N11': 1.1})
FINAL = 2.6
total = fin + FINAL
T = {l['id']: l for l in timing}
c = lambda *a: cuando(timing, *a)

M = [  # yo=True: Lucas (derecha). sistema: separador de fecha
    dict(t=0.0, de='', tipo='sistema', texto='HOY', hora=''),
    dict(t=T['N02']['start'], de='Lucas Trado', yo=True, tipo='texto', texto='Hola, se rompió el ascensor 😩', hora='09:14'),
    dict(t=c('N02', 'ascensor'), de='Lucas Trado', yo=True, tipo='foto', texto='', hora='09:14'),
    dict(t=T['N03']['start'], de='Jorge Nitales', tipo='texto', texto='Estimado vecino, su reclamo es muy importante para nosotros.', hora='17:52'),
    dict(t=T['N04']['start'], de='', tipo='sistema', texto='3 SEMANAS DESPUÉS', hora=''),
    dict(t=T['N05']['start'], de='Lucas Trado', yo=True, tipo='texto', texto='¿Y el ascensor?', hora='08:30'),
    dict(t=T['N06']['start'], de='Jorge Nitales', tipo='texto', texto='Estamos evaluando presupuestos.', hora='19:03'),
    dict(t=T['N07']['start'], de='', tipo='sistema', texto='2 MESES DESPUÉS', hora=''),
    dict(t=T['N08']['start'], de='Lucas Trado', yo=True, tipo='texto', texto='¿Hola?', hora='07:45'),
    dict(t=T['N09']['start'], de='Jorge Nitales', tipo='texto', texto='Le informo que las expensas aumentan un 15%.\nPor mantenimiento del ascensor.', hora='23:58'),
    dict(t=T['N10']['start'], de='Lucas Trado', yo=True, tipo='texto', texto='¡¡PERO SI NO ANDA!!', hora='23:58'),
    dict(t=T['N11']['start'], de='Jorge Nitales', tipo='texto', texto='Por eso.', hora='23:59'),
]
SALTOS = [T['N04']['start'], T['N07']['start']]
json.dump({'duration': round(total, 3), 'lines': timing, 'mensajes': M, 'saltos': [[SALTOS[0], T['N05']['start']], [SALTOS[1], T['N08']['start']]],
           'sello': c('N09', '15'), 'final': T['N12']['start'], 'etiqueta': '' if voces else 'MAQUETA · SIN VOZ'},
          open(os.path.join(AQUI, 'public', 'timing.json'), 'w'), ensure_ascii=False, indent=1)

mx = Mezcla(total)
mx.poner(cumbia(total), 0, 0.08)
for tl in timing:
    if tl['id'] in voces: mx.poner(voces[tl['id']], tl['start'])
    for nom in tl['nombres']:
        for w in tl['words']:
            if w['w'].strip('¿?.,¡!:') == nom.split()[0]: mx.poner(bombo(), w['t'], 0.7); break
for m in M:
    if m['t'] <= 0: continue
    if m['tipo'] == 'sistema': mx.poner(whoosh(0.6), m['t'] - 0.15, 0.6)
    else: mx.poner(pop(1000 if m.get('yo') else 820), m['t'], 0.7)
mx.poner(caja(), c('N09', '15'), 0.8)
mx.poner(grillos(1.1), T['N11']['end'] + 0.05, 0.8)
mx.poner(whoosh(0.4), T['N12']['start'] - 0.2, 0.5)
mx.poner(grillos(FINAL), fin, 0.6)
mx.guardar(os.path.join(AQUI, 'public', 'mix.wav'))
print(f"duración {total:.1f} s | voces {len(voces)}/{len(timing)} | mensajes {len(M)}")
