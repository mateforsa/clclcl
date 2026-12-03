import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto. Look propio: tambo de burras en el campo cordobés (pasto, lomas, galpón abierto). Burras, vacas y personas sin cara.
// Textos 2D = solo los de "## Placas por plano" (tags, borde inferior <= 1450 px, fuente >= 22 px). Sin carteles 3D ni logos.
// Entradas con 'grow' (nunca pop). Todo lo 3D queda entre y ~420 y ~1240 px: la franja 1240-1460 es pasto vacío bajo las placas.
// Anclas: todas con W() = palabra EXACTA del timing.
const PANEL = 'rgba(10,16,12,.9)';
const fit = (text: string, max: number, px = 860) => Math.max(22, Math.min(max, Math.floor(px / (text.length * 0.72))));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 67, color: PANEL, size: fit(text, 46), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 71.4, color: PANEL, size: fit(text, 40), ...o });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const WORLD = { type: 'world', p: {} };
const G = 'grow' as const;
const CAM = (from: [number, number, number], to: [number, number, number], look: [number, number, number] = [0, 0.75, 0]) => ({ from: [from[0], from[1] + 0.3, from[2] * 1.3] as [number, number, number], to: [to[0], to[1] + 0.3, to[2] * 1.3] as [number, number, number], look: [look[0], look[1] - 0.35, look[2]] as [number, number, number], fov: 44, shift: -0.035 });

export const BEATS: BeatSpec[] = [
  // 1. Un tambo de 200 burras en Córdoba, según La Nación.
  { id: 'b01', set: 'room', cam: CAM([0.5, 2.0, 6.2], [0.1, 1.9, 5.6], [0, 0.65, -0.3]), keywords: ['tambo', '200', 'burras'],
    actors: [WORLD,
      { type: 'shed', pos: [0, 0, -1.2], p: { w: 3.0, d: 1.2 } },
      { type: 'donkey', pos: [-0.75, 0, 0.0], rot: [0, 0.2, 0], s: 0.65, p: { graze: true } },
      { type: 'donkey', pos: [0.6, 0, 0.05], rot: [0, 0.2, 0], s: 0.65, p: { ph: 1 } },
      { type: 'donkey', pos: [-0.1, 0, -0.75], rot: [0, 0.2, 0], s: 0.6, at: W('b01', '200'), enter: G, p: { graze: true, ph: 2, c: '#9a928a' } },
      { type: 'donkey', pos: [1.15, 0, -0.8], rot: [0, 0.2, 0], s: 0.6, at: W('b01', 'burras'), enter: G, p: { ph: 3, c: '#7d766f' } },
      { type: 'donkey', pos: [-1.35, 0, -0.75], rot: [0, 0.2, 0], s: 0.6, at: W('b01', 'Córdoba,'), enter: G, p: { ph: 4, c: '#6f6862' } },
    ],
    overlays: [P1('200 BURRAS · CÓRDOBA', W('b01', '200'))] },

  // 2. Ahí no ordeñan vacas: ordeñan burras.
  { id: 'b02', set: 'room', cam: CAM([-0.6, 1.7, 5.0], [-0.2, 1.65, 4.5], [0, 0.6, 0]), keywords: ['vacas:', 'burras.'],
    actors: [WORLD,
      { type: 'fence', pos: [0, 0, -1.0], p: { len: 3.4, n: 9 } },
      { type: 'cow', pos: [-0.85, 0, -0.2], rot: [0, 0.4, 0], s: 0.7 },
      { type: 'cross', pos: [-0.85, 1.1, -0.2], s: 0.3, at: W('b02', 'vacas:'), enter: G },
      { type: 'donkey', pos: [0.85, 0, -0.2], rot: [0, 2.7, 0], s: 0.8 },
      { type: 'pail', pos: [0.75, 0, 0.25], p: { at: W('b02', 'ordeñan', 2), dur: 1.2 } },
      { type: 'check', pos: [0.85, 1.1, -0.2], s: 0.3, at: W('b02', 'burras.'), enter: G },
    ],
    overlays: [P1('TAMBO DE BURRAS', 0.1)] },

  // 3. Y esa leche ya la toman unos 70 chicos, según la misma nota.
  { id: 'b03', set: 'room', cam: CAM([0.4, 1.9, 5.6], [0.0, 1.8, 5.0], [0, 0.55, -0.3]), keywords: ['leche', '70', 'chicos,'],
    actors: [WORLD,
      { type: 'bottle', pos: [0, 0, 0.3], s: 1.4 },
      { type: 'kids', pos: [0, 0, -0.3], p: { rows: 3, cols: 7, gap: 0.42, at: W('b03', '70') - 0.3, step: 0.04 } },
    ],
    overlays: [P1('~70 CHICOS YA LA TOMAN', W('b03', '70')), P2('(SEGÚN LA NACIÓN)', W('b03', 'según'))] },

  // 4. La empresa se llama Equslac.
  { id: 'b04', set: 'room', cam: CAM([0.7, 1.6, 4.4], [0.3, 1.5, 3.9], [0, 0.55, 0]), keywords: ['empresa', 'Equslac.'],
    actors: [WORLD,
      { type: 'fence', pos: [0, 0, -1.0], p: { len: 3.4, n: 9 } },
      { type: 'can', pos: [-0.35, 0, 0.1], s: 1.3 },
      { type: 'can', pos: [0.35, 0, -0.1], s: 1.1, at: W('b04', 'Equslac.') - 0.2, enter: G, p: { band: '#ff9ac1' } },
    ],
    overlays: [P1('EQUSLAC', W('b04', 'Equslac.'))] },

  // 5. La fundaron Pablo Talano, Jorge Muract y Luis Losinno.
  { id: 'b05', set: 'room', cam: CAM([-0.4, 1.6, 4.8], [0.1, 1.55, 4.3], [0, 0.75, 0]), keywords: ['Talano,', 'Muract', 'Losinno.'],
    actors: [WORLD,
      { type: 'fence', pos: [0, 0, -1.2], p: { len: 3.4, n: 9 } },
      { type: 'folk', pos: [-0.8, 0, 0], s: 0.85, p: { shirt: '#2f6bff', seq: [[0, 'idle'], [W('b05', 'Pablo'), 'wave'], [W('b05', 'Jorge'), 'idle']] } },
      { type: 'folk', pos: [0, 0, -0.1], s: 0.85, at: W('b05', 'Jorge') - 0.15, enter: G, p: { shirt: '#3ea86b', hair: '#6b6b6b', seq: [[0.6, 'wave'], [1.4, 'idle']] } },
      { type: 'folk', pos: [0.8, 0, 0], s: 0.85, at: W('b05', 'Luis') - 0.15, enter: G, p: { shirt: '#e0663a', hair: '#cfcfcf', seq: [[0.6, 'wave'], [1.4, 'idle']] } },
    ],
    overlays: [P1('PABLO TALANO · JORGE MURACT', W('b05', 'Pablo')), P2('LUIS LOSINNO', W('b05', 'Luis'))] },

  // 6. Todo empezó con un viaje a China, donde vieron que se usaba leche de burra.
  { id: 'b06', set: 'room', cam: CAM([0.0, 2.6, 4.6], [0.0, 2.4, 4.1], [0, 0.2, -0.4]), keywords: ['viaje', 'China,', 'burra.'],
    actors: [WORLD,
      { type: 'trip', pos: [0, 0, -0.4], p: { at: W('b06', 'viaje'), dur: W('b06', 'China,') - W('b06', 'viaje') + 0.4 } },
      { type: 'plane', pos: [-0.05, 0.5, -0.9], s: 0.45, p: { at: W('b06', 'viaje') - 0.2, dur: W('b06', 'China,') - W('b06', 'viaje') + 0.6, x0: -1.8, x1: 4.5, hgt: 0.6 } },
      { type: 'donkey', pos: [0.95, 0.03, -0.55], rot: [0, -0.4, 0], s: 0.45, at: W('b06', 'leche'), enter: G, p: { graze: true } },
    ],
    overlays: [P1('VIAJE A CHINA', W('b06', 'viaje'))] },

  // 7. Sirve para chicos alérgicos a la proteína de la leche de vaca.
  { id: 'b07', set: 'room', cam: CAM([0.5, 1.6, 4.6], [0.1, 1.55, 4.1], [0, 0.6, 0]), keywords: ['alérgicos', 'proteína', 'vaca.'],
    actors: [WORLD,
      { type: 'folk', pos: [0, 0, 0.1], s: 1.1, p: { kid: true, shirt: '#ff7ab8', seq: [[0, 'idle'], [W('b07', 'alérgicos'), 'hold']] } },
      { type: 'bottle', pos: [0, 0.62, 0.42], s: 0.6, at: W('b07', 'alérgicos'), enter: G },
      { type: 'cow', pos: [-1.0, 0, -0.6], rot: [0, 0.5, 0], s: 0.55 },
      { type: 'protein', pos: [1.0, 0.1, -0.3], s: 1.0, at: W('b07', 'proteína'), enter: G },
      { type: 'cross', pos: [-0.95, 1.15, -0.6], s: 0.3, at: W('b07', 'vaca.'), enter: G },
    ],
    overlays: [P1('ALERGIA A LA PROTEÍNA', W('b07', 'alérgicos')), P2('DE LA LECHE DE VACA', W('b07', 'leche'))] },

  // 8. Volvieron y se pusieron a investigar con la Universidad de Río Cuarto y la de Villa María.
  { id: 'b08', set: 'room', cam: CAM([-0.5, 1.8, 5.2], [0.0, 1.7, 4.7], [0, 0.6, -0.3]), keywords: ['investigar', 'Universidad', 'Cuarto', 'María.'],
    actors: [WORLD,
      { type: 'flask', pos: [0, 0, 0.4], s: 1.2 },
      { type: 'uni', pos: [-0.85, 0, -0.5], s: 0.9, at: W('b08', 'Universidad'), enter: G },
      { type: 'uni', pos: [0.85, 0, -0.5], s: 0.9, at: W('b08', 'Villa'), enter: G, p: { c: '#d9e2e8', roof: '#3b5f8a' } },
    ],
    overlays: [P1('UNIV. DE RÍO CUARTO', W('b08', 'Universidad')), P2('UNIV. DE VILLA MARÍA', W('b08', 'Villa'))] },

  // 9. La secan en frío y la hacen polvo, para no romper las proteínas.
  { id: 'b09', set: 'room', cam: CAM([0.6, 1.6, 4.4], [0.2, 1.55, 3.9], [0, 0.55, 0]), keywords: ['frío', 'polvo,', 'proteínas.'],
    actors: [WORLD,
      { type: 'dryer', pos: [-0.45, 0, -0.3], s: 0.95, p: { frost: W('b09', 'frío') } },
      { type: 'can', pos: [0.65, 0, 0.0], s: 1.0, p: { at: W('b09', 'polvo,') } },
      { type: 'protein', pos: [0.75, 0.5, -0.6], s: 0.8, at: W('b09', 'proteínas.'), enter: G },
    ],
    overlays: [P1('SECADA EN FRÍO · EN POLVO', W('b09', 'frío'))] },

  // 10. Pero acá viene el salto.
  { id: 'b10', set: 'room', cam: CAM([-0.5, 1.5, 4.6], [0.0, 1.5, 4.0], [0, 0.6, 0]), keywords: ['salto.'],
    actors: [WORLD,
      { type: 'step', pos: [0.55, 0, -0.1], p: { h: 0.3 } },
      { type: 'hop', pos: [0, 0, -0.1], s: 0.6, p: { at: W('b10', 'salto.') - 0.2, x0: -0.9, x1: 0.55 / 0.6, h: 0.3 / 0.6 } },
    ],
    overlays: [P1('EL SALTO', W('b10', 'salto.'))] },

  // 11. Según La Nación, quedaron entre 12 finalistas, de más de 130 emprendimientos del Cono Sur.
  { id: 'b11', set: 'room', cam: CAM([0.0, 2.6, 4.4], [0.0, 2.4, 3.9], [0, 0.0, -0.6]), keywords: ['12', 'finalistas,', '130'],
    actors: [WORLD,
      { type: 'field', pos: [0, 0, -0.6], p: { at: W('b11', '12'), grow: 0, from: 40 } },
    ],
    overlays: [P1('12 FINALISTAS DE MÁS DE 130', W('b11', '12')), P2('(SEGÚN LA NACIÓN)', 0.1)] },

  // 12. Según la nota, el programa les puede dar una inversión de US$100.000.
  { id: 'b12', set: 'room', cam: CAM([0.5, 1.6, 4.4], [0.1, 1.6, 3.9], [0, 0.6, 0]), keywords: ['inversión', 'US$100.000.'],
    actors: [WORLD,
      { type: 'donkey', pos: [-0.75, 0, -0.3], rot: [0, 0.4, 0], s: 0.8, p: { graze: true } },
      { type: 'stack', pos: [0.3, 0, 0], p: { n: 10, at: W('b12', 'inversión') - 0.2, dur: 1.4 } },
      { type: 'stack', pos: [0.8, 0, -0.2], p: { n: 13, at: W('b12', 'US$100.000.'), dur: 1.2 } },
    ],
    overlays: [P1('HASTA US$100.000 DE INVERSIÓN', W('b12', 'inversión'))] },

  // 13. Según Talano, hay unos 25.000 chicos con esta patología.
  { id: 'b13', set: 'room', cam: CAM([-0.3, 2.2, 5.4], [0.1, 2.1, 4.9], [0, 0.35, -0.6]), keywords: ['25.000', 'patología.'],
    actors: [WORLD,
      { type: 'kids', pos: [0, 0, 0.1], p: { rows: 2, cols: 7, gap: 0.42, at: -1 } },
      { type: 'kids', pos: [0, 0, -0.8], p: { rows: 4, cols: 8, gap: 0.4, at: W('b13', '25.000') - 0.2, step: 0.025 } },
    ],
    overlays: [P1('~25.000 CHICOS', W('b13', '25.000')), P2('(SEGÚN TALANO)', 0.1)] },

  // 14. Para crecer, quieren sumar productores con franquicias.
  { id: 'b14', set: 'room', cam: CAM([0.4, 2.3, 5.2], [0.0, 2.2, 4.7], [0, 0.3, -0.6]), keywords: ['productores', 'franquicias.'],
    actors: [WORLD,
      { type: 'shed', pos: [0, 0, -0.3], s: 0.55 },
      { type: 'donkey', pos: [0.1, 0, 0.25], s: 0.45, p: { graze: true } },
      { type: 'shed', pos: [-1.2, 0, -1.0], s: 0.45, at: W('b14', 'productores'), enter: G, p: { roof: '#2f6bff' } },
      { type: 'shed', pos: [1.2, 0, -1.0], s: 0.45, at: W('b14', 'productores') + 0.3, enter: G, p: { roof: '#3ea86b' } },
      { type: 'shed', pos: [-1.3, 0, 0.2], s: 0.45, at: W('b14', 'franquicias.'), enter: G, p: { roof: '#e0a33a' } },
      { type: 'shed', pos: [1.3, 0, 0.2], s: 0.45, at: W('b14', 'franquicias.') + 0.25, enter: G, p: { roof: '#b07aff' } },
    ],
    overlays: [P1('FRANQUICIAS', W('b14', 'franquicias.'))] },

  // 15. Y ya miran Colombia.
  { id: 'b15', set: 'room', cam: CAM([0.3, 1.7, 4.4], [0.0, 1.7, 3.6], [0, 0.4, -1.0]), keywords: ['Colombia.'],
    actors: [WORLD,
      { type: 'road', pos: [0, 0, 0], p: { at: 0, dur: DUR('b15') } },
      { type: 'donkey', pos: [0.05, 0, -0.1], rot: [0, Math.PI / 2, 0], s: 0.6, move: { to: [0.05, 0, -1.0], at: 0, dur: DUR('b15') }, p: { walk: true } },
    ],
    overlays: [P1('PRÓXIMO DESTINO: COLOMBIA', W('b15', 'Colombia.'))] },

  // 16. Si tu hijo fuera alérgico a la leche de vaca, ¿probarías la de burra? Sí o no, te leo.
  { id: 'b16', set: 'room', cam: CAM([0.0, 1.7, 5.4], [0.0, 1.6, 4.8], [0, 0.65, -0.2]), keywords: ['alérgico', '¿probarías', 'burra?'],
    actors: [WORLD,
      { type: 'fence', pos: [0, 0, -1.2], p: { len: 3.4, n: 9 } },
      { type: 'cow', pos: [-0.95, 0, -0.45], rot: [0, 2.8, 0], s: 0.62 },
      { type: 'donkey', pos: [0.9, 0, -0.45], rot: [0, 0.35, 0], s: 0.75 },
      { type: 'folk', pos: [0, 0, 0.1], s: 1.1, p: { kid: true, shirt: '#3aa7ff', seq: [[0, 'idle'], [W('b16', '¿probarías'), 'hold']] } },
      { type: 'bottle', pos: [0, 0.62, 0.42], s: 0.6, at: W('b16', '¿probarías'), enter: G },
    ],
    overlays: [P1('¿PROBARÍAS LA DE BURRA? SÍ O NO', W('b16', '¿probarías'))] },
];
