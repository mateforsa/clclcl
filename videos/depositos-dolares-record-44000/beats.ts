import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto. Look: salón de banco de noche. Pilas de dólares a escala: 1,6 u = US$ 44.000 M (14.000 M = 0,51 u; 1.000 M = 0,036 u).
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 22 px). Sin carteles 3D, sin logos.
// Muñecos sin rasgos y genéricos (nadie representa a una persona real). Anclas con W() = palabra EXACTA del timing.
const PANEL = 'rgba(10,14,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 66.0, color: PANEL, size: Math.max(24, fit(text, 46)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 70.2, color: PANEL, size: Math.max(22, fit(text, 40)), ...o });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const DUR = (id: string) => { const i = B.findIndex((x) => x.id === id); const e = B[i + 1] ? B[i + 1].start : (timing as any).duration; return e - B[i].start; };

const PI = Math.PI;
const WORLD = (p: any = {}) => ({ type: 'world', p });
const SH = -0.08;
const H44 = 1.6, H14 = 1.6 * 14 / 44, H1 = 1.6 * 1 / 44;

export const BEATS: BeatSpec[] = [
  // 1. Desde que asumió Milei, los dólares en los bancos se triplicaron.
  { id: 'b01', set: 'room', cam: { from: [0.3, 2.20, 8.00], to: [0.0, 2.10, 7.40], look: [0.0, 0.45, 0.0], fov: 44, shift: SH }, keywords: ['dólares', 'triplicaron.'],
    actors: [WORLD(),
      { type: 'pile', pos: [-0.6, 0, 0], p: { h: H14 } },
      { type: 'pile', pos: [0.6, 0, 0], p: { h: H44, from: H14, grow: [W('b01', 'dólares'), W('b01', 'triplicaron.') - W('b01', 'dólares') + 0.6] } },
    ],
    overlays: [P1('×3 DESDE DIC. 2023', W('b01', 'triplicaron.'))] },

  // 2. Según el Banco Central, el 26 de noviembre los depósitos privados en dólares llegaron a casi 44.000 millones.
  { id: 'b02', set: 'room', cam: { from: [-0.6, 2.20, 8.40], to: [-0.2, 2.10, 7.80], look: [0.0, 0.45, -0.3], fov: 44, shift: SH }, keywords: ['Central,', '44.000 millones.'],
    actors: [WORLD(),
      { type: 'bank', pos: [-0.65, 0, -0.6], s: 0.9 },
      { type: 'pile', pos: [0.9, 0, 0], p: { h: H44, from: 0.15, grow: [W('b02', 'depósitos'), W('b02', '44.000 millones.') - W('b02', 'depósitos') + 0.4] } },
    ],
    overlays: [P1('CASI US$44.000 M', W('b02', '44.000 millones.')), P2('DEPÓSITOS PRIVADOS EN DÓLARES · BCRA, 26/11/2026', W('b02', 'depósitos'), { size: 22 })] },

  // 3. En diciembre de 2023, cuando asumió Milei, eran unos 14.000 millones.
  { id: 'b03', set: 'room', cam: { from: [0.5, 1.80, 6.80], to: [0.2, 1.70, 6.30], look: [0.0, 0.45, 0.0], fov: 44, shift: SH }, keywords: ['2023,', '14.000 millones.'],
    actors: [WORLD(),
      { type: 'ghost', pos: [0.5, 0, -0.2], s: 0.7, p: { h: H44, w: 0.62, d: 0.45 } },
      { type: 'pile', pos: [-0.5, 0, 0], s: 0.7, p: { h: H14, from: 0.06, grow: [W('b03', 'diciembre'), W('b03', '14.000 millones.') - W('b03', 'diciembre')] } },
    ],
    overlays: [P1('DIC. 2023: UNOS US$14.000 M', W('b03', 'diciembre'))] },

  // 4. Hacé la cuenta: 44 dividido 14 da poco más de 3.
  { id: 'b04', set: 'room', cam: { from: [-0.9, 2.3, 8.0], to: [0.4, 1.9, 6.7], look: [0.0, 0.45, 0], fov: 44, shift: SH }, keywords: ['44', '14', '3.'],
    actors: [WORLD(),
      { type: 'pile', pos: [-1.0, 0, 0], p: { h: H44 } },
      ...[-0.05, 0.5, 1.05].map((x) => ({ type: 'pile', pos: [x, 0, 0] as any, s: 0.8, p: { h: H14 / 0.8 } })),
      { type: 'halo', pos: [-0.05, 0, 0], p: { r: 0.24, at: W('b04', '14') } },
      { type: 'halo', pos: [0.5, 0, 0], p: { r: 0.24, at: W('b04', 'da') } },
      { type: 'halo', pos: [1.05, 0, 0], p: { r: 0.24, at: W('b04', 'más') } },
    ],
    overlays: [P1('44 ÷ 14 = 3,1', W('b04', '44'))] },

  // 5. Según Infobae, es el nivel más alto de todo su gobierno.
  { id: 'b05', set: 'room', cam: { from: [0.8, 1.40, 7.00], to: [0.4, 1.60, 6.60], look: [0.0, 0.45, 0.0], fov: 44, shift: SH }, keywords: ['Infobae,', 'alto'],
    actors: [WORLD(),
      ...[0.55, 0.8, 1.1, 1.4].map((h, i) => ({ type: 'pile', pos: [-1.05 + i * 0.42, 0, -0.5] as any, s: 0.6, p: { h, c: '#3c7c47' } })),
      { type: 'pile', pos: [0.95, 0, 0], s: 0.8, p: { h: H44 } },
      { type: 'halo', pos: [0.95, 0, 0], p: { r: 0.42, at: W('b05', 'alto') } },
    ],
    overlays: [P1('MÁXIMO DE LA ERA MILEI', W('b05', 'nivel')), P2('SEGÚN INFOBAE', W('b05', 'Infobae,'))] },

  // 6. Y solo en la semana previa a ese dato entraron más de 1.000 millones.
  { id: 'b06', set: 'room', cam: { from: [0.2, 2.50, 6.60], to: [0.0, 2.40, 6.20], look: [0.0, 0.45, 0.0], fov: 44, shift: SH }, keywords: ['semana', '1.000 millones.'],
    actors: [WORLD(),
      { type: 'pile', pos: [0, 0, 0], p: { h: H44, w: 0.8, d: 0.55, from: H44 - H1 * 1.2, grow: [W('b06', 'entraron'), 1.0], hl: { h: H1 * 3, at: W('b06', 'entraron') } } },
    ],
    overlays: [P1('+ DE US$1.000 M EN UNA SEMANA', W('b06', 'semana'))] },

  // 7. Ese salto llegó mientras el dólar subía.
  { id: 'b07', set: 'room', cam: { from: [-0.5, 1.90, 7.00], to: [-0.2, 2.00, 6.50], look: [0.0, 0.45, 0.0], fov: 44, shift: SH }, keywords: ['salto', 'subía.'],
    actors: [WORLD(),
      { type: 'pile', pos: [-0.6, 0, 0], s: 0.85, p: { h: H44 } },
      { type: 'up', pos: [0.6, 0, 0], p: { len: 0.95, at: W('b07', 'dólar') } },
    ],
    overlays: [P1('DÓLAR EN SUBA', W('b07', 'dólar'))] },

  // 8. Ojo: son depósitos de personas y empresas, no reservas del Banco Central.
  { id: 'b08', set: 'room', cam: { from: [0.4, 2.10, 7.80], to: [0.1, 2.00, 7.30], look: [0.0, 0.45, 0.0], fov: 44, shift: SH }, keywords: ['personas', 'empresas,', 'reservas'],
    actors: [WORLD(),
      { type: 'pile', pos: [-0.75, 0, -0.3], s: 0.75, p: { h: H44 } },
      { type: 'fig', pos: [-1.35, 0, 0.35], s: 0.42, p: { shirt: '#2f8fd8' } },
      { type: 'fig', pos: [-0.15, 0, 0.35], s: 0.42, at: W('b08', 'empresas,'), enter: 'grow', p: { shirt: '#3a4656', tie: '#c8475e', phase: 1 } },
      { type: 'vault', pos: [0.95, 0, -0.3], s: 0.8 },
      { type: 'halo', pos: [0.95, 0, -0.3], p: { r: 0.55, at: W('b08', 'reservas'), c: '#ff5a5a' } },
    ],
    overlays: [P1('DEPÓSITOS ≠ RESERVAS', W('b08', 'reservas'))] },

  // 9. Es plata de ahorristas que los bancos guardan y pueden devolver.
  { id: 'b09', set: 'room', cam: { from: [-0.4, 2.00, 7.80], to: [0.0, 1.90, 7.30], look: [0.0, 0.45, -0.3], fov: 44, shift: SH }, keywords: ['ahorristas', 'devolver.'],
    actors: [WORLD(),
      { type: 'bank', pos: [0, 0, -1.1], s: 0.8 },
      { type: 'row', pos: [0, 0, 0.6], s: 0.42, p: { n: 4, gap: 1.1, fajo: true } },
    ],
    overlays: [P1('PLATA DE AHORRISTAS', W('b09', 'ahorristas'))] },

  // 10. Y ese número sale todos los días, en el informe diario del Banco Central.
  { id: 'b10', set: 'room', cam: { from: [0.5, 2.00, 7.20], to: [0.2, 1.90, 6.70], look: [0.0, 0.45, -0.3], fov: 44, shift: SH }, keywords: ['días,', 'informe', 'diario'],
    actors: [WORLD(),
      ...[0, 1, 2, 3, 4].map((i) => ({ type: 'pile', pos: [-1.1 + i * 0.55, 0, -0.2] as any, s: 0.55, p: { h: 1.7 + i * 0.07, from: 0.4, grow: [0.2 + i * 0.5, 0.6] } })),
    ],
    overlays: [P1('INFORME DIARIO DEL BCRA', W('b10', 'informe'))] },

  // 11. Esto no es consejo de inversión.
  { id: 'b11', set: 'room', cam: { from: [0.0, 1.60, 5.40], to: [0.0, 1.55, 5.00], look: [0.0, 0.45, 0.0], fov: 44, shift: SH }, keywords: ['consejo', 'inversión.'],
    actors: [WORLD(),
      { type: 'fig', pos: [0, 0, 0], s: 0.55, p: { shirt: '#8a64d6', seq: [[0, 'idle'], [0.6, 'wave'], [1.5, 'idle']] } },
      { type: 'halo', pos: [0, 0, 0], p: { r: 0.4 } },
    ],
    overlays: [P1('NO ES CONSEJO DE INVERSIÓN', 0.1)] },

  // 12. ¿Y vos? ¿Tus dólares están en el banco o en el colchón? Contalo en los comentarios.
  { id: 'b12', set: 'room', cam: { from: [0.0, 2.10, 8.00], to: [0.0, 2.00, 7.40], look: [0.0, 0.45, -0.2], fov: 44, shift: SH }, keywords: ['banco', 'colchón?', 'comentarios.'],
    actors: [WORLD(),
      { type: 'bank', pos: [-0.95, 0, -0.4], s: 0.7 },
      { type: 'mattress', pos: [1.0, 0, -0.2], s: 0.9 },
      { type: 'fig', pos: [0, 0, 0.4], s: 0.45, p: { shirt: '#e0703a', fajo: true } },
      { type: 'halo', pos: [-0.95, 0, -0.4], p: { r: 0.75, at: W('b12', 'banco') } },
      { type: 'halo', pos: [1.0, 0, -0.2], p: { r: 0.7, at: W('b12', 'colchón?') } },
    ],
    overlays: [P1('¿BANCO O COLCHÓN?', W('b12', 'banco'))] },
];
