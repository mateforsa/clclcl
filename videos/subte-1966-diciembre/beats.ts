import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto (no es serie). Look propio: Buenos Aires de noche (andén de subte, calle con colectivos, plaza de peaje).
// Imagen que abre y cierra: el andén con la formación y la pila de monedas de $79 (planos 1 y 13).
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px). Sin carteles 3D, sin logos.
// Barras a escala: 0,0011 u por peso ($2.000 = 2,2 u). Escala de la gente: 1 u = 4 m.
// Nada aparece con `pop`: todo crece o se funde (animación interna del prop, enter 'none').
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo).
const PANEL = 'rgba(10,14,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 65.5, color: PANEL, size: Math.max(20, fit(text, 46)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 69.6, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });
const SMALL = (text: string, y: number, at: any = 0, size = 22) => ({ type: 'tag' as const, text, at, x: 50, y, color: 'rgba(10,14,24,.8)', size });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const i = B.findIndex((x) => x.id === id); const e = B[i + 1] ? B[i + 1].start : (timing as any).duration; return e - B[i].start; };
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};

const PI = Math.PI;
const PY = 0.25; // alto del andén
const SUBTE = { type: 'world', p: { mode: 'subte' } };
const CALLE = { type: 'world', p: { mode: 'calle' } };
const PEAJE = { type: 'world', p: { mode: 'peaje' } };
const MESA = { type: 'world', p: { mode: 'mesa' } };
const K = 0.0011;
const N = 'none' as const;

export const BEATS: BeatSpec[] = [
  // 1. 79 pesos. Parece poco.
  { id: 'b01', set: 'room', cam: { from: [1.05,1.88,6.82], to: [0.39,1.69,5.87], look: [0.1,0.55,-0.4], fov: 44, shift: -0.13 }, keywords: ['79'],
    actors: [SUBTE,
      { type: 'train', p: { n: 3, x: 2.6 } },
      { type: 'person', pos: [-0.85, PY, 0.15], p: { face: PI * 0.85, shirt: '#3a7bd5' } },
      { type: 'coins', pos: [0.15, PY, 0.55], p: { n: 7, at: 0.05, dur: 0.9 } },
    ],
    overlays: [P1('$79', 0.05)] },

  // 2. Es lo que sube cada viaje en subte desde el 1 de diciembre.
  { id: 'b02', set: 'room', cam: { from: [-0.87,1.96,6.69], to: [-0.22,1.8,5.88], look: [0.1,0.5,-0.6], fov: 44, shift: -0.12 }, keywords: ['subte', 'diciembre.'],
    actors: [SUBTE,
      { type: 'train', p: { n: 3, kf: [[0, -7.5], [W('b02', 'subte') + 0.6, 1.9]] } },
      { type: 'person', pos: [0.55, PY, 0.25], p: { face: PI * 0.9, shirt: '#d9533a' } },
      { type: 'person', pos: [-0.9, PY, 0.5], p: { face: PI * 0.8, shirt: '#3fae6a', hair: '#5a3b22' } },
    ],
    overlays: [P1('SUBTE · DESDE EL 1 DE DICIEMBRE', W('b02', 'desde'))] },

  // 3. El pasaje pasa de 1.887 a 1.966 pesos.
  { id: 'b03', set: 'room', cam: { from: [1.06,2.22,9.75], to: [0.42,2,8.69], look: [0,1.05,0], fov: 44, shift: -0.06 }, keywords: ['1.887', '1.966'],
    actors: [MESA,
      { type: 'bars', p: { k: K, bars: [{ x: -0.5, v: 1887, c: '#8d96a1', grow: 0.1, dur: W('b03', '1.887') + 0.4 }, { x: 0.5, v: 1966, c: '#ffb52e', grow: W('b03', '1.966'), dur: 0.9 }] } },
    ],
    overlays: [P1('$1.887 → $1.966', W('b03', '1.887'))] },

  // 4. Queda a 34 pesos de los 2.000.
  { id: 'b04', set: 'room', cam: { from: [-0.9,2.4,9.2], to: [-0.4,2.2,8.4], look: [0,1.1,0], fov: 44, shift: -0.06 }, keywords: ['34', '2.000.'],
    actors: [MESA,
      { type: 'bars', p: { k: K, target: 2000, targetAt: W('b04', '34'), bars: [{ x: -0.5, v: 1887, c: '#8d96a1' }, { x: 0.5, v: 1966, c: '#ffb52e' }] } },
    ],
    overlays: [P1('A $34 DE LOS $2.000', W('b04', '34')), SMALL('CUENTA PROPIA', 69.4, W('b04', '34'))] },

  // 5. El Gobierno porteño aplica una suba del 4,2 por ciento.
  { id: 'b05', set: 'room', cam: { from: [1.31,2.41,9.59], to: [0.65,2.19,8.5], look: [0,1.1,0], fov: 44, shift: -0.07 }, keywords: ['Gobierno', '4,2'],
    actors: [MESA,
      { type: 'bars', p: { k: K, bars: [{ x: -0.3, v: 1887, c: '#8d96a1', cap: { v: 79, at: W('b05', 'suba'), c: '#3ee07a' } }] } },
      { type: 'up', pos: [0.55, 0, 0], at: W('b05', '4,2'), enter: N, p: { len: 1.4, r: 0.07 } },
    ],
    overlays: [P1('+4,2%', W('b05', '4,2')), SMALL('GOBIERNO PORTEÑO', 69.4, W('b05', 'Gobierno'))] },

  // 6. Alcanza al subte y a los colectivos que circulan solo dentro de la Ciudad.
  { id: 'b06', set: 'room', cam: { from: [1.15,2.43,8.06], to: [0.47,2.26,7.02], look: [-0.05,0.45,-0.2], fov: 44, shift: -0.16 }, keywords: ['subte', 'colectivos', 'Ciudad.'],
    actors: [CALLE,
      { type: 'entrance', pos: [-0.85, 0.08, 1.05] },
      { type: 'person', pos: [0.7, 0.08, 1.2], p: { kf: [[0, 0.9], [DUR('b06'), -0.3]], turn: [[0, -PI / 2]] } },
      { type: 'bus', pos: [0, 0, -0.55], p: { kf: [[0, -5.2], [DUR('b06'), 3.4]] } },
    ],
    overlays: [P1('SUBTE + COLECTIVOS PORTEÑOS', W('b06', 'subte'))] },

  // 7. Son 27 líneas.
  { id: 'b07', set: 'room', cam: { from: [0.66,4.8,7.03], to: [0.1,4.42,6.09], look: [0.1,0.1,-0.3], fov: 44, shift: -0.17 }, keywords: ['27'],
    actors: [CALLE,
      { type: 'fleet', pos: [0, 0.002, -0.4], p: { n: 27, cols: 9, gx: 0.3, at: 0, step: W('b07', '27') / 27 + 0.01 } },
    ],
    overlays: [P1('27 LÍNEAS', W('b07', '27'))] },

  // 8. Con la SUBE, el boleto mínimo, de 0 a 3 kilómetros, pasa de 956,69 a 996,60 pesos.
  { id: 'b08', set: 'room', cam: { from: [-0.66,2.14,8.06], to: [-0.08,1.95,7.1], look: [0.3,0.8,0], fov: 44, shift: -0.16 }, keywords: ['SUBE,', '956,69', '996,60'],
    actors: [CALLE,
      { type: 'bus', pos: [0.4, 0, -0.55], p: { c: '#2f9bd6', c2: '#e8e2d0' } },
      { type: 'reader', pos: [-0.75, 0.08, 0.9], p: { tap: W('b08', 'SUBE,') + 0.5 } },
      { type: 'bars', pos: [0, 0.08, 0.9], p: { k: K, w: 0.4, bars: [{ x: 0.15, v: 956.69, c: '#8d96a1', grow: W('b08', '956,69'), dur: 0.9 }, { x: 0.75, v: 996.6, c: '#ffb52e', grow: W('b08', '996,60'), dur: 0.9 }] } },
    ],
    overlays: [P1('SUBE · 0 A 3 KM', W('b08', 'SUBE,')), P2('$956,69 → $996,60', W('b08', '956,69'))] },

  // 9. De 3 a 6 kilómetros, 1.107,39.
  { id: 'b09', set: 'room', cam: { from: [0.05,2.62,9.09], to: [0.66,2.42,8.08], look: [0.05,0.4,-0.2], fov: 44, shift: -0.21 }, keywords: ['kilómetros,', '1.107,39.'],
    actors: [CALLE,
      { type: 'post', pos: [-1.3, 0.08, 0.75], p: { c: '#8d96a1' } },
      { type: 'post', pos: [0.0, 0.08, 0.75], p: { c: '#27e0d8' } },
      { type: 'post', pos: [1.3, 0.08, 0.75], p: { c: '#3ee07a' } },
      { type: 'bus', pos: [0, 0, -0.55], s: 0.5, p: { c: '#e2513a', c2: '#e8e2d0', kf: [[0, -1.3], [W('b09', '3'), -1.3], [W('b09', 'kilómetros,') + 0.4, 1.3]] } },
    ],
    overlays: [P1('3 A 6 KM · $1.107,39', W('b09', '1.107,39.'))] },

  // 10. Las líneas de jurisdicción nacional mantienen sus valores.
  { id: 'b10', set: 'room', cam: { from: [-1.3,2.63,9.27], to: [-0.57,2.43,8.23], look: [-0.05,0.45,-0.3], fov: 44, shift: -0.19 }, keywords: ['jurisdicción', 'valores.'],
    actors: [CALLE,
      { type: 'bus', pos: [-0.2, 0, -0.05], p: { c: '#8d96a1', c2: '#5b606c' } },
      { type: 'bus', pos: [0, 0, -0.9], p: { dir: -1, c: '#e8e2d0', c2: '#2f6bff', kf: [[0, 5.5], [DUR('b10'), -4.5]] } },
      { type: 'person', pos: [1.0, 0.08, 0.95], p: { face: 0.3, shirt: '#8e5bd6' } },
      { type: 'ring', pos: [-0.2, 0.01, -0.05], at: W('b10', 'mantienen'), enter: N, p: { r: 1.7, color: '#c9cdd3' } },
    ],
    overlays: [P1('LÍNEAS NACIONALES: SIN CAMBIOS', W('b10', 'nacional'))] },

  // 11. Los peajes de la Ciudad también suben, según la inflación.
  { id: 'b11', set: 'room', cam: { from: [-1.43,2.36,7.24], to: [-0.76,2.19,6.41], look: [-0.1,0.45,-0.4], fov: 44, shift: -0.08 }, keywords: ['peajes', 'inflación.'],
    actors: [PEAJE,
      { type: 'toll', p: { lanes: [-0.45], up: [[1.5, 0], [1.9, 1]] } },
      { type: 'car', pos: [0, 0, -0.45], p: { kf: [[0, -3.0], [1.3, -0.8], [2.0, -0.8], [DUR('b11'), 2.6]] } },
      { type: 'up', pos: [0.9, 0.08, -1.45], at: W('b11', 'suben,'), enter: N, p: { len: 0.9 } },
    ],
    overlays: [P1('PEAJES · SEGÚN INFLACIÓN', W('b11', 'peajes'))] },

  // 12. En hora pico, un auto paga 7.066,19 pesos en la Perito Moreno y la 25 de Mayo.
  { id: 'b12', set: 'room', cam: { from: [1.97,3.48,9.6], to: [0.96,3.08,8.39], look: [0.15,0.35,-0.3], fov: 44, shift: -0.12 }, keywords: ['7.066,19', 'Perito', 'Mayo.'],
    actors: [PEAJE,
      { type: 'toll', p: { lanes: [-0.75, 0.3], up: [[0, 1]] } },
      ...[0, 1, 2, 3, 4].map((i) => ({ type: 'car', pos: [0, 0, -0.75] as any, p: { c: ['#c8482f', '#e8e2d0', '#2f6bff', '#3fae6a', '#f2c230'][i], kf: [[0, 0.9 - i * 1.4], [DUR('b12'), 2.3 - i * 1.4]] } })),
      ...[0, 1, 2, 3, 4].map((i) => ({ type: 'car', pos: [0, 0, 0.3] as any, p: { c: ['#8e5bd6', '#d7dbe0', '#e2513a', '#2f9bd6', '#5b606c'][i], kf: [[0, 0.3 - i * 1.4], [DUR('b12'), 1.5 - i * 1.4]] } })),
    ],
    overlays: [P1('HORA PICO · AUTOS', W('b12', 'hora')), P2('$7.066,19', W('b12', '7.066,19')), SMALL('PERITO MORENO Y 25 DE MAYO', 73.3, W('b12', 'Perito'))] },

  // 13. Volvamos al subte: si vas y volvés todos los días, son 158 pesos más por día.
  { id: 'b13', set: 'room', cam: { from: [-0.62,1.99,7.43], to: [0.21,1.79,6.4], look: [0,0.55,-0.4], fov: 44, shift: -0.14 }, keywords: ['subte:', '158'],
    actors: [SUBTE,
      { type: 'train', p: { n: 3, x: 2.6 } },
      { type: 'person', pos: [0, PY, 0.15], p: { kf: [[0, -1.0], [W('b13', 'vas') + 0.5, 0.8], [W('b13', 'volvés'), 0.8], [W('b13', 'días,') + 0.6, -1.0]], turn: [[0, PI / 2], [W('b13', 'vas') + 0.5, PI / 2], [W('b13', 'volvés'), -PI / 2]] } },
      { type: 'coins', pos: [-0.3, PY, 0.65], p: { n: 7, at: W('b13', 'vas'), dur: 0.7 } },
      { type: 'coins', pos: [0.3, PY, 0.65], p: { n: 7, at: W('b13', 'volvés'), dur: 0.7 } },
    ],
    overlays: [P1('IDA Y VUELTA: +$158 POR DÍA', W('b13', '158')), SMALL('CUENTA PROPIA', 69.4, W('b13', '158'))] },

  // 14. ¿Cuánto gastás por semana entre subte y colectivo? Dejá el número en los comentarios.
  { id: 'b14', set: 'room', cam: { from: [0.79,2.24,8.19], to: [0.16,2.03,7.14], look: [-0.05,0.45,0], fov: 44, shift: -0.16 }, keywords: ['semana', 'comentarios.'],
    actors: [CALLE,
      { type: 'entrance', pos: [-0.9, 0.08, 0.9] },
      { type: 'bus', pos: [0, 0, -0.55], p: { dir: -1, kf: [[0, 4.5], [DUR('b14'), 0.6]] } },
      { type: 'person', pos: [0.35, 0.08, 1.0], p: { face: 0.15, shirt: '#3a7bd5' } },
    ],
    overlays: [P1('¿CUÁNTO GASTÁS POR SEMANA?', 0.1)] },
];
