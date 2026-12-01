import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto (no es serie). Look propio: sala de juegos de noche. Consolas genéricas (sin marca ni logo), tortas y barras de tiempo
// de juego, jugadores sin cara. Imagen que abre y cierra: la torta con la porción dorada (más del 40 %) y la celeste (menos del 7 %),
// planos 1 y 13. Las porciones de las tortas y las barras están a escala (torta = 100 % del tiempo; barras de horas 0,06 u por hora).
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px). Sin carteles 3D.
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo).
const PANEL = 'rgba(10,8,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 64.5, color: PANEL, size: Math.max(20, fit(text, 46)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 68.8, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });
const SMALL = (text: string, at: any = 0) => ({ type: 'tag' as const, text, at, x: 50, y: 72.6, color: 'rgba(10,8,24,.78)', size: 20 });
const FU = SMALL('FUENTE: CIRCANA VÍA GAMESINDUSTRY.BIZ Y 3DJUEGOS');

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const i = B.findIndex((x) => x.id === id); const e = B[i + 1] ? B[i + 1].start : (timing as any).duration; return e - B[i].start; };
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
export const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const PI = Math.PI;
const WORLD = (p: any = {}) => ({ type: 'world', p });
const SH = -0.12;
const GOLD = '#ffb52e', CYAN = '#27e0d8';
const HK = 0.06; // unidades por hora (barras del plano 11)

export const BEATS: BeatSpec[] = [
  // 1. Un solo juego se llevó más del 40 por ciento. El segundo, ni el 7.
  { id: 'b01', set: 'void', cam: { from: [0.45, 5.0, 7.95], to: [-0.15, 4.55, 7.05], look: [0, 0.2, -0.3], fov: 44, shift: SH }, keywords: ['40', '7.'],
    actors: [WORLD(),
      { type: 'pie', pos: [0, 0, -0.3], s: 1.25, spin: 0.15, p: { slices: [{ f: 0.4, c: GOLD, at: W('b01', '40'), lift: 0.12 }, { f: 0.07, c: CYAN, at: W('b01', '7.'), lift: 0.12 }] } },
    ],
    overlays: [P1('40%', W('b01', '40'), { size: 46 }), P2('7%', W('b01', '7.'), { size: 40 })] },

  // 2. Hablamos de horas: de todo lo que se jugó en dos consolas, cuánto fue a un mismo juego.
  { id: 'b02', set: 'void', cam: { from: [-0.9, 2.85, 9.55], to: [0.3, 2.55, 8.65], look: [0, 0.9, -0.5], fov: 44, shift: SH }, keywords: ['horas:', 'consolas,', 'mismo'],
    actors: [WORLD(),
      { type: 'tv', pos: [0, 1.55, -1.4], p: { w: 2.2, h: 1.24 } },
      { type: 'gconsole', pos: [-0.9, 0, -0.6], rot: [0, 0.25, 0], p: { on: W('b02', 'dos') } },
      { type: 'gconsole', pos: [0.9, 0, -0.6], rot: [0, -0.25, 0], p: { c: '#2b2f3a', top: '#15161c', led: '#3ee07a', on: W('b02', 'consolas,') } },
      { type: 'pie', pos: [0, 0, 0.35], s: 0.42, p: { slices: [{ f: 0.4, c: GOLD, at: W('b02', 'mismo') }] } },
    ],
    overlays: [P1('TIEMPO DE JUEGO · PS5 Y XBOX SERIES', W('b02', 'horas:'))] },

  // 3. El juego es GTA 6.
  { id: 'b03', set: 'void', cam: { from: [0.75, 1.88, 6.3], to: [0.15, 1.73, 5.4], look: [0, 1.35, 0], fov: 44, shift: SH }, keywords: ['GTA 6.'],
    actors: [WORLD({ strip: GOLD }),
      { type: 'gcase', pos: [0, 1.35, 0], rot: [0, -0.2, 0], spin: 0.25, bob: 0.04, p: { glow: W('b03', 'GTA 6.') } },
    ],
    overlays: [P1('GTA 6', W('b03', 'GTA 6.'), { size: 46 })] },

  // 4. Lo midió Circana, una empresa que sigue el mercado de videojuegos.
  { id: 'b04', set: 'void', cam: { from: [-1.05, 2.45, 7.0], to: [-0.45, 2.3, 6.1], look: [0, 1.1, -0.2], fov: 44, shift: SH }, keywords: ['Circana,', 'mercado'],
    actors: [WORLD({ strip: CYAN }),
      { type: 'desk', pos: [0, 0, -0.4], p: { grow: W('b04', 'midió') } },
      { type: 'gamer', pos: [0.95, 0, 0.0], rot: [0, -0.7, 0], p: { shirt: '#3b3470', seq: [[0, 'idle'], [W('b04', 'mercado'), 'point']] } },
    ],
    overlays: [P1('CIRCANA · DATOS DE VIDEOJUEGOS', W('b04', 'Circana,'))] },

  // 5. Semana que terminó el 21 de noviembre de 2026.
  { id: 'b05', set: 'void', cam: { from: [0.6, 1.8, 6.6], to: [0.0, 1.65, 5.85], look: [0, 0.6, 0], fov: 44, shift: SH }, keywords: ['Semana', '21', 'noviembre'],
    actors: [WORLD(),
      { type: 'week', pos: [0, 0.35, 0], s: 0.9, p: { lit: [[6, W('b05', '21'), CYAN]] } },
    ],
    overlays: [P1('SEMANA AL 21/11/2026', W('b05', '21'))] },

  // 6. Pero GTA 6 salió el jueves 19. Tuvo tres días.
  { id: 'b06', set: 'void', cam: { from: [-1.9, 3.4, 5.45], to: [-1.3, 3.1, 5.15], look: [0.2, 0.4, -0.1], fov: 44, shift: SH }, keywords: ['jueves', 'tres'],
    actors: [WORLD({ strip: GOLD }),
      { type: 'week', pos: [0, 0.35, 0], s: 0.9, p: { lit: [[4, W('b06', '19.')], [5, W('b06', 'tres')], [6, W('b06', 'tres') + 0.2]] } },
      { type: 'gcase', pos: [0.6, 1.55, 0.0], s: 0.5, enter: 'grow', at: W('b06', 'GTA 6'), bob: 0.03 },
    ],
    overlays: [P1('SALIÓ EL JUEVES 19/11', W('b06', '19.'))] },

  // 7. En PlayStation 5 de Estados Unidos y en Xbox Series de todo el mundo, se llevó más del 40 por ciento del tiempo.
  { id: 'b07', set: 'void', cam: { from: [0.0, 4.3, 8.55], to: [0.0, 3.85, 7.65], look: [0, 0.4, -0.3], fov: 44, shift: SH }, keywords: ['Unidos', 'mundo,', '40'],
    actors: [WORLD(),
      { type: 'gconsole', pos: [-0.85, 0, 0.35], p: { on: W('b07', 'PlayStation 5') } },
      { type: 'gconsole', pos: [0.85, 0, 0.35], p: { c: '#2b2f3a', top: '#15161c', led: '#3ee07a', on: W('b07', 'Xbox Series') } },
      { type: 'pie', pos: [-0.85, 0, -0.75], s: 0.62, p: { slices: [{ f: 0.4, c: GOLD, at: W('b07', '40'), lift: 0.1 }] } },
      { type: 'pie', pos: [0.85, 0, -0.75], s: 0.62, p: { slices: [{ f: 0.4, c: GOLD, at: W('b07', '40') + 0.15, lift: 0.1 }] } },
    ],
    overlays: [P1('PS5 (EE.UU.) + XBOX SERIES (MUNDO):', W('b07', 'PlayStation 5')), P2('MÁS DEL 40% DEL TIEMPO', W('b07', '40'))] },

  // 8. Según Mat Piscatella, de Circana, ningún otro juego pasó del 7 por ciento.
  { id: 'b08', set: 'void', cam: { from: [-0.85, 2.35, 8.25], to: [-0.25, 2.2, 7.5], look: [0.2, 1.0, -0.3], fov: 44, shift: SH }, keywords: ['Mat Piscatella,', 'ningún', '7'],
    actors: [WORLD({ strip: CYAN }),
      { type: 'gamer', pos: [-1.15, 0, 0.1], rot: [0, 0.5, 0], p: { shirt: '#3b3470', seq: [[0, 'idle'], [W('b08', 'ningún'), 'point']] } },
      { type: 'vbars', pos: [0.35, 0, -0.4], p: { k: 0.045, w: 0.32, bars: [
        { x: -0.6, v: 41, c: GOLD },
        { x: -0.2, v: 7, c: CYAN, grow: W('b08', 'ningún') },
        { x: 0.2, v: 5.5, c: '#626878', grow: W('b08', 'otro') },
        { x: 0.6, v: 4, c: '#626878', grow: W('b08', 'juego') }] } },
    ],
    overlays: [P1('MAT PISCATELLA, CIRCANA', W('b08', 'Mat Piscatella,')), P2('NINGÚN OTRO JUEGO PASÓ DEL 7%', W('b08', 'ningún'))] },

  // 9. Lo jugó el 58 por ciento de los usuarios activos de PlayStation 5.
  { id: 'b09', set: 'void', cam: { from: [0.0, 4.95, 5.95], to: [0.45, 4.65, 5.35], look: [0, 0, -0.2], fov: 44, shift: SH }, keywords: ['58', 'usuarios', 'activos'],
    actors: [WORLD(),
      { type: 'waffle', pos: [0, 0, -0.2], s: 0.8, p: { n: 58, at: W('b09', '58'), c: GOLD, dur: 1.2 } },
    ],
    overlays: [P1('58% DE LOS USUARIOS ACTIVOS', W('b09', '58')), P2('DE PS5 (EE.UU.)', W('b09', 'PlayStation 5.'))] },

  // 10. Y el 53 por ciento de los de Xbox.
  { id: 'b10', set: 'void', cam: { from: [-0.9, 3.85, 6.5], to: [-0.45, 3.7, 5.9], look: [0, 0.1, -0.4], fov: 44, shift: SH }, keywords: ['53', 'Xbox.'],
    actors: [WORLD({ strip: '#3ee07a' }),
      { type: 'waffle', pos: [0, 0, -0.4], rot: [0, 0.35, 0], s: 0.8, p: { n: 53, at: W('b10', '53'), c: '#3ee07a', dur: 1.0 } },
    ],
    overlays: [P1('53% DE LOS DE XBOX SERIES (MUNDO)', W('b10', '53'))] },

  // 11. En promedio, 21,1 horas por jugador en PlayStation y 23,5 en Xbox.
  { id: 'b11', set: 'void', cam: { from: [0.9, 1.9, 7.65], to: [0.3, 2.05, 6.9], look: [0, 1.0, -0.3], fov: 44, shift: SH }, keywords: ['promedio,', '21,1', '23,5'],
    actors: [WORLD(),
      { type: 'vbars', pos: [0, 0, -0.5], p: { k: HK, w: 0.55, bars: [
        { x: -0.5, v: 21.1, c: GOLD, grow: W('b11', '21,1'), dur: 1.0, ticks: 5 },
        { x: 0.5, v: 23.5, c: '#3ee07a', grow: W('b11', '23,5'), dur: 1.0, ticks: 5 }] } },
      { type: 'gamer', pos: [-1.35, 0, 0.1], rot: [0, 0.35, 0], s: 0.75, p: { shirt: '#8a6bff', seq: [[0, 'pad']] } },
      { type: 'gamer', pos: [1.35, 0, 0.1], rot: [0, -0.35, 0], s: 0.75, p: { shirt: '#ff7a3d', hair: '#7a3b1a', skin: '#e0b48c', seq: [[0, 'pad']] } },
    ],
    overlays: [P1('21,1 H EN PS5 · 23,5 H EN XBOX SERIES', W('b11', '21,1')), P2('(PROMEDIO)', W('b11', 'promedio,'))] },

  // 12. Fortnite quedó segundo en las dos listas.
  { id: 'b12', set: 'void', cam: { from: [1.05, 2.35, 7.0], to: [0.45, 2.2, 6.25], look: [0, 1.0, -0.2], fov: 44, shift: -0.05 }, keywords: ['Fortnite', 'segundo'],
    actors: [WORLD({ strip: CYAN }),
      { type: 'podium', pos: [0, 0, -1.0], s: 0.9, p: { hl: W('b12', 'segundo') } },
    ],
    overlays: [P1('2.º FORTNITE', W('b12', 'Fortnite'))] },

  // 13. Más del 40 contra menos del 7.
  { id: 'b13', set: 'void', cam: { from: [-0.3, 4.4, 7.05], to: [0.3, 4.85, 7.8], look: [0, 0.2, -0.3], fov: 44, shift: SH }, keywords: ['40', '7.'],
    actors: [WORLD(),
      { type: 'pie', pos: [0, 0, -0.3], s: 1.25, spin: -0.15, p: { start: PI / 2 + 0.6, slices: [{ f: 0.4, c: GOLD, lift: 0.12 }, { f: 0.07, c: CYAN, lift: 0.12 }] } },
    ],
    overlays: [P1('40% CONTRA MENOS DE 7%', W('b13', '40'))] },

  // 14. ¿Cuántas horas le metiste vos esos primeros días? Dejá el número en los comentarios.
  { id: 'b14', set: 'void', cam: { from: [3.3, 2.5, 4.35], to: [2.85, 2.35, 3.75], look: [0, 1.0, -0.9], fov: 44, shift: SH }, keywords: ['¿Cuántas', 'horas', 'número'],
    actors: [WORLD(),
      { type: 'tv', pos: [0, 1.6, -2.0], p: { w: 2.2, h: 1.24 } },
      { type: 'gconsole', pos: [0, 0, -1.7], s: 0.7, p: {} },
      { type: 'couch', pos: [0, 0, 0.2], rot: [0, PI, 0] },
      { type: 'gamer', pos: [0, 0.42, 0.25], rot: [0, PI, 0], p: { shirt: '#ff7a3d', hair: '#7a3b1a', skin: '#e0b48c', seq: [[0, 'sit']] } },
    ],
    overlays: [P1('¿CUÁNTAS HORAS LE METISTE?', 0)] },
];
