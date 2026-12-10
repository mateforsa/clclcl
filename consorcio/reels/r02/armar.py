"""Reel de prueba 2 · "Los vecinos no se ponen de acuerdo: ¿de qué color pintamos el hall?": tiempos y mezcla."""
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..', '..', 'herramientas'))
from sonidos import bombo, whoosh, cumbia, grillos, temblor, golpe, boing
from tiempos import calcular, cuando, Mezcla

timing, voces, fin = calcular(AQUI, despues={'N02': 0.25, 'N04': 0.25, 'N06': 0.25, 'N09': 0.25, 'N10': 0.35, 'N11': 0.3, 'N12': 0.6, 'N13': 0.4})
FINAL = 2.4
total = fin + FINAL
T = {l['id']: l for l in timing}
c = lambda *a: cuando(timing, *a)

# quién está en el centro y desde cuándo
ESCENA = [[0.0, 'nitales'], [T['N03']['start'], 'rosa'], [T['N05']['start'], 'elorto'], [T['N07']['start'], 'dolores'],
          [T['N08']['start'], 'paco'], [T['N10']['start'], 'lapija'], [c('N11', 'habló'), 'concha'], [T['N13']['start'], 'todos']]
# votos en la cartelera: [cuándo, fila]
VOTOS = [[c('N03', 'blanco'), 0], [c('N05', 'gris'), 1], [c('N07', 'barato'), 3], [c('N08', 'verde'), 2],
         [c('N10', 'tres'), 0], [c('N10', 'tres', 0.15), 1], [c('N10', 'tres', 0.3), 2]]
NARANJA = c('N12', 'Naranja')
json.dump({'duration': round(total, 3), 'lines': timing, 'escena': ESCENA, 'votos': VOTOS, 'naranja': NARANJA,
           'pared': [NARANJA, T['N13']['start'] + 0.3], 'concha': [T['N11']['start'], T['N14']['start']], 'final': T['N14']['start'],
           'etiqueta': '' if voces else 'MAQUETA · SIN VOZ'},
          open(os.path.join(AQUI, 'public', 'timing.json'), 'w'), ensure_ascii=False, indent=1)

mx = Mezcla(total)
mx.poner(cumbia(total), 0, 0.08)
for tl in timing:
    if tl['id'] in voces: mx.poner(voces[tl['id']], tl['start'])
    for nom in tl['nombres']:
        for w in tl['words']:
            if w['w'].strip('¿?.,¡!:') == nom.split()[0]: mx.poner(bombo(), w['t'], 0.7); break
for t0, _ in VOTOS: mx.poner(golpe(), t0, 0.35)
mx.poner(boing(), c('N10', 'levantó'), 0.5)
mx.poner(temblor(), c('N11', 'Concha') - 0.05, 0.8)
mx.poner(whoosh(0.8), NARANJA, 0.6)
mx.poner(grillos(1.6), T['N13']['start'], 0.6)
mx.poner(whoosh(0.4), T['N14']['start'] - 0.2, 0.5)
mx.poner(grillos(FINAL), fin, 0.6)
mx.guardar(os.path.join(AQUI, 'public', 'mix.wav'))
print(f"duración {total:.1f} s | voces {len(voces)}/{len(timing)}")
