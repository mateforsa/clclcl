import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto. Tono sobrio: oficina low-poly de Omaha con una pila de papeles (abre y cierra), la textil vieja que se transforma
// en edificios, la pila de monedas a escala y las monedas que pasan a cuatro fundaciones. Figuras sin rasgos, sin logos, sin texto 3D.
// Textos 2D = solo los de "## Placas por plano" (tags, borde inferior <= 1450 px, fuente >= 20 px). Nada entra con pop: los actores
// están desde el cuadro 0 o crecen ('grow') / se apilan dentro de su propio componente.
// Anclas: W() = palabra EXACTA del timing.
const PI = Math.PI;
const PANEL = 'rgba(12,14,20,.9)';
const fit = (text: string, max: number, px = 800) => Math.max(22, Math.min(max, Math.floor(px / (text.length * 0.68))));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 66, color: PANEL, size: fit(text, 46), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 70.6, color: 'rgba(12,14,20,.8)', size: fit(text, 32), ...o });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
/** medio segundo antes del inicio del plano: la placa ya está entera en el cuadro 0 */
const PRE = (id: string) => -(DUR(id) + 0.5);
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};

const OFFICE = { type: 'world', p: { kind: 'office' } };
const YARD = { type: 'world', p: { kind: 'yard' } };
const K = 0.0095; // metros por cada mil millones de dólares (157.500 M = 1,50 m)
const CAM = (from: [number, number, number], to: [number, number, number], look: [number, number, number], o: any = {}) => ({ from, to, look, fov: 44, shift: -0.1, ...o });

export const BEATS: BeatSpec[] = [
  // 1. 96 años. Murió Warren Buffett.
  { id: 'b01', set: 'room', cam: CAM([0.5, 2.0, 5.6], [0.1, 1.9, 5.0], [0, 0.85, 0]), keywords: ['96', 'Warren'],
    actors: [OFFICE,
      { type: 'desk', pos: [0, 0, -0.3], p: { pile: 14, lamp: 1, pileX: -0.4 } },
      { type: 'chair', pos: [0.15, 0, -1.05], rot: [0, 0, 0] },
    ],
    overlays: [P1('96 AÑOS · MURIÓ WARREN BUFFETT', PRE('b01'), { size: 44 })] },

  // 2. Su empresa, Berkshire Hathaway, lo anunció el martes 1 de diciembre de 2026.
  { id: 'b02', set: 'room', cam: CAM([-0.6, 1.4, 6.6], [-0.2, 1.7, 6.0], [0, 1.05, -0.8]), keywords: ['Berkshire', 'martes'],
    actors: [YARD,
      { type: 'tower', pos: [0, 0, -0.9], p: { w: 1.5, h: 1.6, d: 1.0, floors: 6, cols: 5, lit: W('b02', 'anunció') } },
      { type: 'tower', pos: [-1.55, 0, -1.6], p: { w: 0.9, h: 1.05, d: 0.8, floors: 4, cols: 3, c: '#8f8a80' } },
      { type: 'tower', pos: [1.5, 0, -1.7], p: { w: 0.9, h: 1.15, d: 0.8, floors: 4, cols: 3, c: '#9b968b' } },
    ],
    overlays: [P1('BERKSHIRE HATHAWAY', PRE('b02')), P2('MARTES 1/12/2026', W('b02', 'martes'))] },

  // 3. Según el comunicado, falleció en paz.
  { id: 'b03', set: 'room', cam: CAM([1.2, 1.9, 5.4], [0.8, 1.85, 5.0], [0, 0.75, -0.4]), keywords: ['paz.'],
    actors: [OFFICE,
      { type: 'desk', pos: [0, 0, -0.4], p: { pile: 14, lamp: 1, lampTo: { at: W('b03', 'falleció'), v: 0.35 }, pileX: -0.4 } },
      { type: 'chair', pos: [0.15, 0, -1.15] },
    ],
    overlays: [P1('FALLECIÓ EN PAZ', W('b03', 'falleció')), P2('COMUNICADO DE BERKSHIRE HATHAWAY', PRE('b03'))] },

  // 4. Según La Nación, todo empezó con una fábrica textil en declive.
  { id: 'b04', set: 'room', cam: CAM([-0.8, 1.6, 5.8], [-0.3, 1.5, 5.2], [0, 0.6, -0.4]), keywords: ['textil'],
    actors: [YARD,
      { type: 'mill', pos: [0, 0, -0.4] },
    ],
    overlays: [P1('UNA FÁBRICA TEXTIL EN DECLIVE', W('b04', 'fábrica')), P2('FUENTE: LA NACIÓN', PRE('b04'))] },

  // 5. Más de seis décadas después, es un conglomerado valuado en más de un billón de dólares.
  { id: 'b05', set: 'room', cam: CAM([0.3, 1.8, 6.6], [0.0, 2.0, 6.3], [0, 1.1, -0.6]), keywords: ['décadas', 'billón'],
    actors: [YARD,
      { type: 'mill', pos: [0, 0, -0.5], p: { up: { at: 0.2, dur: W('b05', 'conglomerado'), n: 4 } } },
      { type: 'tower', pos: [-1.6, 0, -1.4], p: { w: 0.8, h: 1.5, d: 0.7, floors: 6, cols: 3, grow: W('b05', 'conglomerado'), c: '#9d988d' } },
      { type: 'tower', pos: [1.6, 0, -1.5], p: { w: 0.8, h: 1.7, d: 0.7, floors: 7, cols: 3, grow: W('b05', 'valuado'), c: '#a8a397' } },
      { type: 'tower', pos: [-0.9, 0, -2.4], p: { w: 0.7, h: 1.9, d: 0.6, floors: 8, cols: 3, grow: W('b05', 'billón'), c: '#8f8a80' } },
      { type: 'tower', pos: [0.95, 0, -2.5], p: { w: 0.7, h: 1.6, d: 0.6, floors: 7, cols: 3, grow: W('b05', 'billón') + 0.3, c: '#96918a' } },
    ],
    overlays: [P1('MÁS DE 1 BILLÓN DE DÓLARES', W('b05', 'billón')), P2('FUENTE: LA NACIÓN', PRE('b05'))] },

  // 6. Forbes estimó su fortuna en 157.500 millones de dólares.
  { id: 'b06', set: 'room', cam: CAM([0.6, 1.7, 5.6], [0.2, 1.85, 5.2], [0, 0.85, 0]), keywords: ['Forbes', '157.500'],
    actors: [OFFICE,
      { type: 'stack', pos: [0, 0, 0], p: { v: 157.5, k: K, at: 0, from: 0.12, dur: W('b06', '157.500 millones') + 0.6, r: 0.34 } },
    ],
    overlays: [P1('US$ 157.500 MILLONES', W('b06', '157.500 millones')), P2('ESTIMACIÓN: FORBES', PRE('b06'))] },

  // 7. Pero no la quería guardar.  (sin placa: pila de billetes)
  { id: 'b07', set: 'room', cam: CAM([-0.5, 1.75, 4.6], [-0.2, 1.7, 4.2], [0, 0.75, 0]), keywords: ['guardar.'],
    actors: [OFFICE,
      { type: 'bills', pos: [0, 0, 0], p: { n: 36, cols: 4, rows: 3 } },
      { type: 'fig', pos: [0.85, 0, -1.1], rot: [0, -0.5, 0], s: 0.85, p: { pose: 'look' } },
    ] },

  // 8. Según Ámbito, en 2006 se comprometió a donar más del 99 por ciento.
  { id: 'b08', set: 'room', cam: CAM([0.0, 2.5, 4.9], [0.3, 2.4, 4.5], [0, 0.35, -0.1]), keywords: ['2006', '99'],
    actors: [OFFICE,
      { type: 'grid100', pos: [0, 0, 0], p: { at: W('b08', 'donar'), dur: W('b08', 'ciento.') - W('b08', 'donar') + 0.3, on: 99, gap: 0.17 } },
    ],
    overlays: [P1('2006: DONAR MÁS DEL 99%', W('b08', '2006')), P2('FUENTE: ÁMBITO', PRE('b08'))] },

  // 9. Hasta fines de 2025 ya había entregado 68.300 millones de dólares.
  { id: 'b09', set: 'room', cam: CAM([0.7, 1.75, 5.4], [0.3, 1.8, 5.0], [0, 0.85, -0.2]), keywords: ['entregado', '68.300'],
    actors: [OFFICE,
      { type: 'stack', pos: [-0.75, 0, -0.2], p: { v: 157.5, k: K, r: 0.3, drain: { at: W('b09', 'entregado'), dur: 2.2, to: 1 - 68.3 / 157.5 } } },
      { type: 'stack', pos: [0.75, 0, -0.2], p: { v: 68.3, k: K, r: 0.3, at: W('b09', 'entregado'), from: 0.02, dur: 2.2 } },
      { type: 'flow', pos: [0, 0, -0.2], p: { a: [-0.75, 0.9, 0], b: [0.75, 0.35, 0], at: W('b09', 'entregado'), n: 12, gap: 0.16, dur: 0.8, h: 0.25 } },
    ],
    overlays: [P1('US$ 68.300 MILLONES DONADOS', W('b09', '68.300 millones')), P2('HASTA FINES DE 2025', PRE('b09'))] },

  // 10. Lo que queda va a cuatro fundaciones familiares antes del 31 de diciembre de 2034, bajo la mirada de sus tres hijos.
  { id: 'b10', set: 'room', cam: CAM([-0.4, 1.9, 6.0], [0.2, 1.8, 5.5], [0, 0.65, -0.5]), keywords: ['fundaciones', '2034,'],
    actors: [YARD,
      { type: 'stack', pos: [0, 0, 0.35], p: { v: 89.2, k: K * 0.7, r: 0.26, drain: { at: W('b10', 'cuatro'), dur: 3.5, to: 0.25 } } },
      ...[-1.2, -0.4, 0.4, 1.2].map((x, i) => ({ type: 'fund', pos: [x, 0, -0.9] as [number, number, number], p: { glow: W('b10', 'cuatro') + 0.9 + i * 0.35 } })),
      ...[-1.2, -0.4, 0.4, 1.2].map((x, i) => ({ type: 'flow', pos: [0, 0, 0] as [number, number, number], p: { a: [0, 0.55, 0.35], b: [x, 0.2, -0.65], at: W('b10', 'cuatro') + i * 0.35, n: 5, gap: 0.5, dur: 1.0, h: 0.3 } })),
      { type: 'fig', s: 0.8, pos: [-0.65, 0, -2.0], enter: 'grow', at: W('b10', 'mirada'), p: { c: '#3d4a3c', hair: '#6b5a48', ph: 1 } },
      { type: 'fig', s: 0.8, pos: [0.0, 0, -2.15], enter: 'grow', at: W('b10', 'mirada') + 0.2, p: { c: '#4a3d3c', hair: '#8a7a68', ph: 2 } },
      { type: 'fig', s: 0.8, pos: [0.65, 0, -2.0], enter: 'grow', at: W('b10', 'mirada') + 0.4, p: { c: '#3c4150', hair: '#5a4a3a', ph: 3 } },
    ],
    overlays: [P1('4 FUNDACIONES FAMILIARES', W('b10', 'cuatro')), P2('ANTES DEL 31/12/2034', W('b10', 'antes'))] },

  // 11. Greg Abel ya era director ejecutivo desde enero de 2026.
  { id: 'b11', set: 'room', cam: CAM([-0.7, 1.75, 5.0], [-0.3, 1.7, 4.6], [0, 0.7, -0.3]), keywords: ['Greg', 'director'],
    actors: [OFFICE,
      { type: 'desk', pos: [0, 0, -0.1], p: { pile: 5, lamp: 1, pileX: 0.3 } },
      { type: 'chair', pos: [0, 0, -0.8] },
      { type: 'fig', pos: [0, 0, -0.75], rot: [0, 0, 0], p: { pose: 'write', c: '#28303c', hair: '#9a9a96' } },
    ],
    overlays: [P1('GREG ABEL', PRE('b11')), P2('DIRECTOR EJECUTIVO DESDE ENERO DE 2026', W('b11', 'director'))] },

  // 12. Y su hijo Howard preside el directorio desde septiembre.
  { id: 'b12', set: 'room', cam: CAM([1.7, 2.4, 5.6], [1.2, 2.3, 5.3], [0, 0.7, -0.6]), keywords: ['Howard', 'directorio'],
    actors: [OFFICE,
      { type: 'board', pos: [0, 0, -0.6], p: { L: 2.2 } },
      { type: 'chair', pos: [0, 0, -2.3] },
      { type: 'fig', pos: [0, 0, -2.25], p: { pose: 'sit', c: '#3a3430', hair: '#c9c4ba' } },
    ],
    overlays: [P1('HOWARD BUFFETT', W('b12', 'Howard')), P2('PRESIDENTE DEL DIRECTORIO', W('b12', 'preside'))] },

  // 13. Días antes de morir, según La Nación, escribió sobre la bondad.
  { id: 'b13', set: 'room', cam: CAM([0.3, 2.3, 4.5], [0.1, 2.2, 4.2], [0, 0.72, -0.2]), keywords: ['escribió', 'bondad.'],
    actors: [OFFICE,
      { type: 'desk', pos: [0, 0, -0.2], p: { pile: 8, lamp: 0.8, pileX: -0.45 } },
      { type: 'letter', pos: [0.15, 0.775, -0.12], rot: [0, -0.1, 0], p: { at: W('b13', 'escribió') - 0.6, dur: 2.6 } },
    ],
    overlays: [P1('CARTA DE ACCIÓN DE GRACIAS', W('b13', 'escribió')), P2('FUENTE: LA NACIÓN', PRE('b13'))] },

  // 14. Dijo que se acumula mejor que cualquier cosa que compró con su socio, Charlie Munger.
  { id: 'b14', set: 'room', cam: CAM([-0.5, 1.9, 5.2], [0.0, 1.85, 4.8], [0, 0.8, -0.4]), keywords: ['acumula', 'Charlie'],
    actors: [OFFICE,
      { type: 'chair', pos: [-0.6, 0, -0.75], rot: [0, 0.25, 0] },
      { type: 'chair', pos: [0.6, 0, -0.75], rot: [0, -0.25, 0] },
      { type: 'fig', pos: [-0.6, 0, -0.7], rot: [0, 0.25, 0], p: { pose: 'sit', c: '#2f3a4a' } },
      { type: 'fig', pos: [0.6, 0, -0.7], rot: [0, -0.25, 0], p: { pose: 'sit', c: '#3b3a36', ph: 2 } },
      { type: 'kind', pos: [0, 0, 0.1], p: { at: 0.2, n: 12, per: (W('b14', 'socio,') - 0.2) / 12 } },
    ],
    overlays: [P1('CHARLIE MUNGER · SU SOCIO', W('b14', 'socio,'))] },

  // 15. ¿Qué te dejó a vos Buffett? Contalo en los comentarios.
  { id: 'b15', set: 'room', cam: CAM([-0.3, 2.0, 5.2], [0.3, 1.95, 4.8], [0, 0.75, -0.3]), keywords: ['Buffett?', 'comentarios.'],
    actors: [OFFICE,
      { type: 'desk', pos: [0, 0, -0.3], p: { pile: 14, lamp: 0.6, lampTo: { at: 0.3, v: 1 }, pileX: -0.4 } },
      { type: 'chair', pos: [0.15, 0, -1.05] },
    ],
    overlays: [P1('¿QUÉ TE DEJÓ BUFFETT?', PRE('b15'))] },
];
