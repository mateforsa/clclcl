import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto. Look propio: fábrica de pisos de Córdoba y su fiesta de fin de año (piso de mosaico calcáreo, guirnaldas).
// Figuras sin rostro; billetes y fajos sin texto; sin logos ni carteles 3D. Nombres y cifras solo en placas 2D (tags) de
// "## Placas por plano", borde inferior <= 1450 px. Gancho: $1.000.000 gigante en el cuadro 0 del plano 1 (entry.ts quita el pop de
// las placas: aparecen por corte, nunca con rebote). Re-hooks en 2, 5, 8, 10, 11 y 14.
// Anclas: W() = palabra EXACTA del timing (n-ésima aparición).
const PI = Math.PI;
const PANEL = 'rgba(12,10,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 69, color: PANEL, size: fit(text, 46), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 73, color: PANEL, size: fit(text, 40), ...o });
const SMALL = (text: string, at: any = 0) => ({ type: 'tag' as const, text, at, x: 50, y: 73.6, color: 'rgba(12,10,24,.8)', size: 22 });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const HALL = { type: 'world', p: { theme: 'hall' } };
const PLANT = { type: 'world', p: { theme: 'plant' } };
const OLD = { type: 'world', p: { theme: 'old' } };
const JUAN = { shirt: '#f2efe6', pants: '#3a3a48', hair: '#d8d8d8', skin: '#d6a77f', sit: true, mic: true };

export const BEATS: BeatSpec[] = [
  // 1. Un millón de pesos. A cada empleado.
  { id: 'b01', set: 'room', cam: { from: [0.0, 1.9, 7.4], to: [0.0, 1.75, 6.4], look: [0, 1.0, 0], fov: 44, shift: -0.18 }, keywords: ['1.000.000', 'empleado.'],
    actors: [HALL,
      { type: 'party', pos: [0, 0, -1.6], p: { n: 14, area: [4.2, 1.0], seed: 11, sc: 0.78, seq: [[0, 'clap']] } },
      ...[-1.2, -0.6, 0, 0.6, 1.2].map((x, i) => ({ type: 'fig', pos: [x, 0, 0.1 + (i % 2) * 0.15] as any, s: 0.8,
        p: { shirt: ['#3a7bd5', '#d94f4f', '#3fae6b', '#e0a93a', '#8a5ad6'][i], hair: ['#2a1a10', '#4a3020', '#1a1410', '#7a5a3a', '#2a1a10'][i], ph: i * 0.7, fajo: true,
          seq: [[0, 'hold'], [W('b01', 'cada') + i * 0.08, 'cheer']] } })),
    ],
    overlays: [{ type: 'tag', text: '$1.000.000', at: 0, x: 50, y: 63.5, color: 'rgba(12,10,24,.92)', size: 128 }, P2('A CADA EMPLEADO', 0, { size: 52, y: 72.6 })] },

  // 2. Más de 300 trabajadores, y ninguno ganó un sorteo.
  { id: 'b02', set: 'room', cam: { from: [0.0, 3.4, 6.2], to: [0.3, 3.0, 5.4], look: [0, 0.6, -1.2], fov: 44, shift: -0.13 }, keywords: ['300', 'ninguno', 'sorteo.'],
    actors: [HALL,
      { type: 'party', pos: [0, 0, -0.6], p: { cols: 8, gap: [0.48, 0.5], n: 40, seed: 4, sc: 0.62, seq: [[0, 'idle'], [W('b02', 'ninguno'), 'sad']] } },
      { type: 'bombo', pos: [0.9, 0, 0.7], rot: [0, -0.5, 0], s: 0.8, p: { stop: W('b02', 'ninguno'), cross: W('b02', 'ganó') } },
    ],
    overlays: [P1('+300 EMPLEADOS', 0), P2('SIN SORTEO', W('b02', 'ninguno'))] },

  // 3. Monte Cristo, Córdoba. Una fábrica de pisos cumple 60 años.
  { id: 'b03', set: 'room', cam: { from: [-0.9, 1.6, 6.6], to: [-0.3, 1.8, 5.8], look: [0, 1.15, -1], fov: 44, shift: -0.13 }, keywords: ['Cristo,', 'pisos', '60'],
    actors: [PLANT,
      { type: 'factory', pos: [0.2, 0, -1.6] },
      { type: 'pallets', pos: [1.1, 0, 0.3], s: 0.7, p: { n: 2, cols: 2, at: W('b03', 'pisos'), dur: 1.2, from: 4, max: 12 } },
      { type: 'cake', pos: [-1.05, 0, 0.5], s: 0.75, at: W('b03', '60'), enter: 'grow' },
    ],
    overlays: [P1('MONTE CRISTO, CÓRDOBA', 0), P2('60 AÑOS', W('b03', '60'))] },

  // 4. En la fiesta de fin de año, todos esperan los sorteos de siempre.
  { id: 'b04', set: 'room', cam: { from: [0.8, 1.9, 5.6], to: [0.3, 1.75, 4.8], look: [0, 1.0, -1.4], fov: 44, shift: -0.13 }, keywords: ['fiesta', 'sorteos'],
    actors: [HALL,
      { type: 'stage', pos: [0, 0, -2.0], p: { w: 3.4, d: 1.2 } },
      { type: 'bombo', pos: [0, 0.3, -2.0], s: 0.9 },
      { type: 'party', pos: [0, 0, -0.4], rot: [0, PI, 0], p: { n: 9, area: [3.0, 0.8], seed: 7, sc: 0.78, face: 0, seq: [[0, 'idle'], [W('b04', 'sorteos'), 'clap']] } },
    ],
    overlays: [P1('FIESTA DE FIN DE AÑO', 0), P2('SORTEOS', W('b04', 'sorteos'))] },

  // 5. Pero el fundador, Juan Blangino, de 86 años, agarra el micrófono.
  { id: 'b05', set: 'room', cam: { from: [0.0, 1.8, 6.4], to: [0.0, 1.65, 5.5], look: [0, 0.95, -0.9], fov: 44, shift: -0.07 }, keywords: ['fundador,', 'Blangino,', 'micrófono.'],
    actors: [HALL,
      { type: 'stage', pos: [0, 0, -0.9], p: { w: 3.0, d: 1.6 } },
      { type: 'chair', pos: [0, 0.3, -0.9] },
      { type: 'fig', pos: [0, 0.3 + 0.17, -0.88], p: { ...JUAN, seq: [[0, 'idle'], [W('b05', 'agarra'), 'mic']] } },
      { type: 'cake', pos: [1.1, 0.3, -1.2], s: 0.6 },
    ],
    overlays: [P1('JUAN BLANGINO', W('b05', 'Juan')), P2('FUNDADOR · 86 AÑOS', W('b05', '86'))] },

  // 6. Desde la medianoche, cada empleado tiene un millón extra en el banco.
  { id: 'b06', set: 'room', cam: { from: [-0.3, 1.4, 5.6], to: [0.1, 1.4, 4.9], look: [0, 1.0, 0], fov: 44, shift: -0.13 }, keywords: ['medianoche,', 'millón', 'banco.'],
    actors: [HALL,
      { type: 'clock', pos: [-0.75, 1.35, -0.6], s: 0.75, p: { from: 0, at: W('b06', 'medianoche,') + 0.3 } },
      { type: 'phone', pos: [0.6, 1.1, -0.2], rot: [0, -0.25, 0], s: 0.8, p: { at: W('b06', 'millón'), ok: W('b06', 'banco.') } },
    ],
    overlays: [P1('DESDE LA MEDIANOCHE: +$1.000.000', W('b06', 'medianoche,'))] },

  // 7. Hacé la cuenta: más de 300 personas por un millón.
  { id: 'b07', set: 'room', cam: { from: [0.0, 5.0, 4.6], to: [0.0, 4.6, 4.0], look: [0, 0, -1.2], fov: 44, shift: -0.13 }, keywords: ['cuenta:', '300', 'millón.'],
    actors: [HALL,
      { type: 'grid', pos: [0, 0, 0.2], s: 0.55, p: { cols: 20, rows: 15, at: W('b07', 'más'), dur: W('b07', 'millón.') - W('b07', 'más'), from: 20 } },
      { type: 'party', pos: [0, 0, -2.6], p: { cols: 9, gap: [0.42, 0.5], n: 18, seed: 9, sc: 0.6, seq: [[0, 'idle']] } },
    ],
    overlays: [P1('300 x $1.000.000', W('b07', '300'))] },

  // 8. Son, como mínimo, 300 millones de pesos.
  { id: 'b08', set: 'room', cam: { from: [0.6, 2.2, 7.4], to: [0.4, 2.3, 6.9], look: [0.3, 0.5, -0.4], fov: 44, shift: -0.08 }, keywords: ['mínimo,', '300.000.000'],
    actors: [HALL,
      { type: 'pile', pos: [-0.35, 0, -0.4], s: 0.7, p: { layers: 8, base: 9, from: 1, at: 0.1, dur: W('b08', '300.000.000') + 0.3 } },
      { type: 'fig', pos: [0.95, 0, 0.35], rot: [0, -0.5, 0], s: 0.8, p: { shirt: '#3fae6b', seq: [[0, 'idle'], [W('b08', '300.000.000'), 'cheer']] } },
    ],
    overlays: [P2('COMO MÍNIMO', W('b08', 'como')), P1('= $300.000.000', W('b08', '300.000.000'))] },

  // 9. Y a cada uno le pesa: el sueldo promedio ahí ronda los 2.500.000.
  { id: 'b09', set: 'room', cam: { from: [-0.6, 1.5, 4.6], to: [-0.2, 1.6, 4.0], look: [0, 1.1, 0], fov: 44, shift: -0.18 }, keywords: ['pesa:', 'sueldo', '2.500.000.'],
    actors: [HALL,
      { type: 'ratio', pos: [0.45, 0, 0], p: { k: 0.6, bars: [{ x: 0, v: 2.5, grow: W('b09', 'sueldo'), dur: W('b09', '2.500.000.') - W('b09', 'sueldo') + 0.3 }] } },
      { type: 'fig', pos: [-0.55, 0, -0.35], rot: [0, 0.35, 0], s: 0.8, p: { shirt: '#d94f4f', fajo: true, seq: [[0, 'hold'], [W('b09', 'sueldo'), 'point']] } },
    ],
    overlays: [P1('SUELDO PROMEDIO: ~$2.500.000', W('b09', 'sueldo')), SMALL('SEGÚN LA EMPRESA', W('b09', 'sueldo'))] },

  // 10. Ese millón es el 40 por ciento de un sueldo.
  { id: 'b10', set: 'room', cam: { from: [0.5, 1.4, 4.5], to: [0.1, 1.5, 3.9], look: [0, 1.05, 0], fov: 44, shift: -0.18 }, keywords: ['millón', '40', 'sueldo.'],
    actors: [HALL,
      { type: 'ratio', pos: [0, 0, 0], p: { k: 0.6, bars: [{ x: -0.5, v: 1, grow: 0, dur: W('b10', 'millón') + 0.4 }, { x: 0.5, v: 2.5, hl: W('b10', '40') }] } },
    ],
    overlays: [P1('$1.000.000 = 40% DEL SUELDO', W('b10', '40'))] },

  // 11. ¿Por qué no hicieron sorteos? Según el gerente, Gustavo Gómez, solo benefician a unos pocos.
  { id: 'b11', set: 'room', cam: { from: [-0.4, 1.9, 5.6], to: [0.1, 1.8, 4.9], look: [0, 0.95, -0.8], fov: 44, shift: -0.18 }, keywords: ['sorteos?', 'Gómez,', 'pocos.'],
    actors: [HALL,
      { type: 'bombo', pos: [-0.9, 0, -0.4], s: 0.8, p: { stop: W('b11', 'no'), cross: W('b11', 'sorteos?'), ball: W('b11', 'benefician') } },
      { type: 'fig', pos: [1.05, 0, 0.2], rot: [0, -0.45, 0], s: 0.8, p: { shirt: '#f2efe6', pants: '#2a2a3a', tie: '#2f4f9e', hair: '#3a3a3a', seq: [[0, 'idle'], [W('b11', 'Gustavo'), 'point'], [W('b11', 'solo') + 0.6, 'idle']] } },
      { type: 'party', pos: [0, 0, -1.9], p: { cols: 7, gap: [0.5, 0.5], n: 7, seed: 21, sc: 0.7, seq: [[0, 'idle'], [W('b11', 'unos'), 'sad']], win: [3], winSeq: [[0, 'idle'], [W('b11', 'unos'), 'cheer']] } },
    ],
    overlays: [P1('GUSTAVO GÓMEZ · GERENTE GENERAL', W('b11', 'Gustavo')), P2('"SOLO BENEFICIAN A UNOS POCOS"', W('b11', 'solo'))] },

  // 12. Todo empezó en 1966, con una fábrica de mosaicos en su casa, junto a su esposa.
  { id: 'b12', set: 'room', cam: { from: [0.9, 1.7, 5.6], to: [0.3, 1.6, 4.8], look: [0, 1.05, -0.8], fov: 44, shift: -0.18 }, keywords: ['1966,', 'mosaicos', 'esposa.'],
    actors: [OLD,
      { type: 'house', pos: [0, 0, -2.0] },
      { type: 'tiles', pos: [0, 0, -0.2], s: 0.9, p: { n: 12, cols: 2, at: W('b12', 'mosaicos'), dur: 2.4, from: 2 } },
      { type: 'fig', pos: [-0.85, 0, -0.15], rot: [0, 0.9, 0], s: 0.8, p: { shirt: '#c9b79a', hair: '#2a1a10', seq: [[0, 'build']] } },
      { type: 'fig', pos: [0.85, 0, -0.15], rot: [0, -0.9, 0], s: 0.76, p: { shirt: '#b0553a', hair: '#1a1410', ph: 1.3, seq: [[0, 'idle'], [W('b12', 'esposa.') - 0.1, 'build']] } },
    ],
    overlays: [P1('1966', W('b12', '1966,'), { size: 60 }), P2('MOSAICOS EN SU CASA', W('b12', 'mosaicos'))] },

  // 13. Un galpón de 25 metros cuadrados que construyó él mismo.
  { id: 'b13', set: 'room', cam: { from: [-1.4, 3.0, 7.0], to: [-0.6, 2.8, 6.3], look: [0, 0.6, -1.2], fov: 44, shift: -0.13 }, keywords: ['galpón', '25', 'mismo.'],
    actors: [OLD,
      { type: 'shed', pos: [0, 0, -1.6], s: 0.62, p: { at: W('b13', 'galpón'), dur: W('b13', 'mismo.') - W('b13', 'galpón'), from: 1, roof: W('b13', 'mismo.') + 0.2 } },
      { type: 'fig', pos: [1.0, 0, 0.6], rot: [0, -0.6, 0], s: 0.8, p: { shirt: '#c9b79a', hair: '#2a1a10', seq: [[0, 'build']] } },
      { type: 'tiles', pos: [-1.2, 0, -0.2], s: 0.8, p: { n: 8, cols: 2, table: false, at: 0, dur: 0.1, from: 8 } },
    ],
    overlays: [P1('GALPÓN DE 25 m²', W('b13', '25'))] },

  // 14. Hoy, según la empresa, hace más de 3.000.000 de metros cuadrados de pisos y revestimientos por año.
  { id: 'b14', set: 'room', cam: { from: [1.2, 2.6, 5.8], to: [0.4, 2.3, 5.0], look: [0, 0.7, -1.0], fov: 44, shift: -0.13 }, keywords: ['Hoy,', '3.000.000', 'revestimientos'],
    actors: [PLANT,
      { type: 'line', pos: [0, 0, 0.5], p: { len: 3.6, speed: 0.9 } },
      { type: 'pallets', pos: [0, 0, -0.7], p: { n: 6, cols: 3, at: W('b14', '3.000.000'), dur: 2.4, from: 3, max: 16 } },
      { type: 'fig', pos: [-1.3, 0, 1.15], rot: [0, 0.4, 0], s: 0.8, p: { shirt: '#ff7a1a', hair: '#2a1a10', seq: [[0, 'idle'], [W('b14', '3.000.000'), 'point']] } },
    ],
    overlays: [P1('+3.000.000 m² POR AÑO', W('b14', '3.000.000')), SMALL('SEGÚN LA EMPRESA', W('b14', 'según'))] },

  // 15. Esa noche, desde su silla de ruedas, les pidió una cosa: vivan todo lo que puedan.
  { id: 'b15', set: 'room', cam: { from: [0.0, 2.0, 6.4], to: [0.0, 1.8, 5.5], look: [0, 0.95, -1.1], fov: 44, shift: -0.07 }, keywords: ['silla', 'ruedas,', 'vivan'],
    actors: [HALL,
      { type: 'stage', pos: [0, 0, -1.2], p: { w: 2.0, d: 1.4 } },
      { type: 'chair', pos: [0, 0.3, -1.2] },
      { type: 'fig', pos: [0, 0.3 + 0.17, -1.18], p: { ...JUAN, seq: [[0, 'mic'], [W('b15', 'vivan'), 'cheer']] } },
      { type: 'party', pos: [-1.55, 0, -0.6], rot: [0, 0.7, 0], p: { n: 4, area: [0.5, 1.6], seed: 2, sc: 0.75, seq: [[0, 'idle'], [W('b15', 'vivan'), 'cheer']] } },
      { type: 'party', pos: [1.55, 0, -0.6], rot: [0, -0.7, 0], p: { n: 4, area: [0.5, 1.6], seed: 5, sc: 0.75, seq: [[0, 'idle'], [W('b15', 'vivan'), 'cheer']] } },
    ],
    overlays: [P1('"VIVAN TODO LO QUE PUEDAN"', W('b15', 'vivan')), P2('JUAN BLANGINO', W('b15', 'vivan'))] },

  // 16. Etiquetá a tu jefe. A ver qué te contesta.
  { id: 'b16', set: 'room', cam: { from: [0.3, 1.6, 5.8], to: [0.0, 1.55, 5.1], look: [0, 1.05, 0], fov: 44, shift: -0.13 }, keywords: ['Etiquetá', 'jefe.', 'contesta.'],
    actors: [HALL,
      { type: 'fig', pos: [-0.75, 0, -0.1], rot: [0, 0.35, 0], s: 0.85, p: { shirt: '#f2efe6', tie: '#c0392b', hair: '#3a3a3a', seq: [[0, 'idle'], [W('b16', 'contesta.'), 'cheer']] } },
      { type: 'fig', pos: [0.75, 0, 0.1], rot: [0, -0.35, 0], s: 0.8, p: { shirt: '#3a7bd5', hair: '#2a1a10', seq: [[0, 'phone']] } },
      { type: 'bubble', pos: [0.45, 1.5, 0.3], s: 0.55, at: W('b16', 'jefe.'), enter: 'grow' },
    ],
    overlays: [P1('ETIQUETÁ A TU JEFE', 0)] },
];
