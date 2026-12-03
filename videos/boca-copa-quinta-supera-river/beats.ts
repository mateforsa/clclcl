import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto. Look propio: estadio low-poly de noche (props.tsx). Trofeos dorados genéricos, sin texto.
// Tabla 5 contra 3 = columnas de trofeos apilados sobre bloques del color del club. Camisetas lisas sin escudo:
// azul con franja amarilla (Boca) contra blanca con franja roja (River). Sin caras, sin texto 3D.
// Textos 2D = solo los de "## Placas por plano" (tags, borde inferior <= 1450 px, fuente >= 22 px).
// Todo está desde el cuadro 0 de su plano (sin `pop`): lo que cambia después crece o camina con animación propia.
// Anclas con W() = palabra EXACTA del timing.
const PI = Math.PI;
const PANEL = 'rgba(8,12,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.max(24, Math.min(max, Math.floor(px / (text.length * 0.62))));
const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
/** medio segundo antes del inicio del plano: la placa ya está quieta en el cuadro 0 */
const PRE = (id: string) => -(DUR(id) + 0.5);
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const P1 = (id: string, text: string, o: any = {}) => ({ type: 'tag' as const, text, at: PRE(id), x: 50, y: 67.0, color: PANEL, size: fit(text, 46), ...o });
const P2 = (id: string, text: string, o: any = {}) => ({ type: 'tag' as const, text, at: PRE(id), x: 50, y: 71.0, color: PANEL, size: fit(text, 36), ...o });
const FU = (id: string) => ({ type: 'tag' as const, text: 'Fuentes: La Nación, EFE, Ámbito', at: PRE(id), x: 50, y: 74.0, color: 'rgba(8,12,24,.78)', size: 22 });

const WORLD = { type: 'world', p: {} };
const BOCA = '#1840b8', YEL = '#f6c21c', RIV = '#f2f3f7', RED = '#d8202c', GRAY = '#4a5470', GRAY2 = '#8d96a1';
const STB = (pos: any, at: any[] = [], o: any = {}) => ({ type: 'stack', pos, p: { n: 5, c: BOCA, c2: YEL, at, ...o } });
const STR = (pos: any, at: any[] = [], o: any = {}) => ({ type: 'stack', pos, p: { n: 3, c: RIV, c2: RED, at, ...o } });

const RAW: BeatSpec[] = [
  // 1. Boca, 5. River, 3.  (gancho visible desde el cuadro 0)
  { id: 'b01', set: 'void', cam: { from: [0.30, 1.60, 6.80], to: [0.00, 1.50, 6.20], look: [0, 1.0, 0], fov: 44 }, keywords: ['Boca,', '5.', 'River,', '3.'],
    actors: [WORLD,
      STB([-0.55, 0, 0]), STR([0.55, 0, 0]),
      { type: 'player', pos: [-1.25, 0, 0.4], p: { kit: 'boca', face: 0.3, seq: [[0, 'idle'], [W('b01', '5.'), 'cheer']] } },
      { type: 'player', pos: [1.25, 0, 0.4], p: { kit: 'river', face: -0.3, seq: [[0, 'idle']] } },
    ],
    overlays: [P1('b01', 'BOCA 5 · RIVER 3', { size: 46 }), FU('b01')] },

  // 2. Así quedó la tabla de campeones de la Copa Argentina.
  { id: 'b02', set: 'void', cam: { from: [-0.80, 1.90, 7.80], to: [-0.30, 1.80, 7.20], look: [0, 0.9, 0], fov: 44 }, keywords: ['tabla', 'campeones', 'Argentina.'],
    actors: [WORLD,
      STB([-1.2, 0, 0]), STR([-0.4, 0, 0]),
      ...[0.4, 1.0, 1.6].map((x, i) => ({ type: 'stack', pos: [x, 0, 0] as any, p: { n: 1, c: GRAY, c2: GRAY2, at: [i === 0 ? undefined : W('b02', 'campeones') + i * 0.3] } })),
    ],
    overlays: [P1('b02', 'TABLA DE CAMPEONES · COPA ARGENTINA'), FU('b02')] },

  // 3. El miércoles 2 de diciembre de 2026, Boca le ganó 3 a 0 a Platense en la final.
  { id: 'b03', set: 'void', cam: { from: [0.40, 1.50, 6.20], to: [-0.10, 1.40, 5.60], look: [0, 0.6, -0.6], fov: 44 }, keywords: ['miércoles', '2026,', '3 a 0', 'Platense'],
    actors: [WORLD,
      { type: 'goal', pos: [0, 0, -1.4], p: { w: 1.8, shake: [W('b03', 'Boca') + 0.35, W('b03', 'ganó') + 0.35, W('b03', '3 a 0') + 0.35] } },
      ...[0, 1, 2].map((i) => { const k = [W('b03', 'Boca'), W('b03', 'ganó'), W('b03', '3 a 0')][i]; const x = [-0.5, 0.45, 0][i];
        return { type: 'ball', p: { path: [[0, x, 0.09, 0.6], [k - 0.05, x, 0.09, 0.6], [k + 0.35, x * 0.8, 0.35, -1.75], [9, x * 0.8, 0.09, -1.75]] } }; }),
      { type: 'player', pos: [-0.75, 0, 0.75], p: { kit: 'boca', face: PI - 0.3, kick: W('b03', 'Boca'), seq: [[0, 'idle'], [W('b03', 'Boca') + 0.6, 'cheer']] } },
      { type: 'player', pos: [0.75, 0, 0.75], p: { kit: 'boca', face: PI + 0.3, kick: W('b03', 'ganó'), seq: [[0, 'idle'], [W('b03', 'ganó') + 0.6, 'cheer']] } },
    ],
    overlays: [P1('b03', '2/12/2026 · BOCA 3 - 0 PLATENSE'), FU('b03')] },

  // 4. Fue en Santiago del Estero, con goles de Sebastián Villa, Alan Velasco y Adam Bareiro.
  { id: 'b04', set: 'void', cam: { from: [0.00, 1.50, 6.60], to: [0.30, 1.40, 6.00], look: [0, 0.75, 0], fov: 44 }, keywords: ['Santiago', 'Villa,', 'Velasco', 'Bareiro.'],
    actors: [WORLD,
      ...[['Villa,', -0.85], ['Velasco', 0], ['Bareiro.', 0.85]].map(([w, x]) => ({ type: 'spot', pos: [x, 0, 0.1] as any, p: { r: 0.32, c: YEL, at: W('b04', w as string) } })),
      ...[['Villa,', -0.85], ['Velasco', 0], ['Bareiro.', 0.85]].map(([w, x], i) => ({ type: 'player', pos: [x, 0, 0.1] as any,
        p: { kit: 'boca', ph: i, seq: [[0, 'walk'], [1.4, 'idle'], [W('b04', w as string), 'cheer']], path: [[0, 0, -0.9], [1.4, 0, 0]] } })),
    ],
    overlays: [P1('b04', 'VILLA · VELASCO · BAREIRO'), P2('b04', 'SANTIAGO DEL ESTERO'), FU('b04')] },

  // 5. Con esa copa, Boca llega a 5 títulos en el torneo.
  { id: 'b05', set: 'void', cam: { from: [0.50, 1.30, 5.20], to: [0.10, 1.25, 4.70], look: [0, 0.8, 0], fov: 44 }, keywords: ['copa,', '5', 'títulos'],
    actors: [WORLD,
      { type: 'cup', pos: [0, 0, 0], s: 1.5, p: { spin: 0.5 } },
      { type: 'spot', pos: [0, 0, 0], p: { r: 0.55, c: YEL, at: W('b05', '5') } },
      { type: 'player', pos: [-0.8, 0, 0.2], p: { kit: 'boca', face: 0.4, seq: [[0, 'idle'], [W('b05', 'Boca'), 'cheer']] } },
      { type: 'player', pos: [0.8, 0, 0.2], p: { kit: 'boca', face: -0.4, ph: 1, seq: [[0, 'idle'], [W('b05', '5'), 'cheer']] } },
    ],
    overlays: [P1('b05', '5 TÍTULOS'), FU('b05')] },

  // 6. 1969, 2012, 2015, 2020 y 2026.
  { id: 'b06', set: 'void', cam: { from: [0.60, 1.20, 6.20], to: [0.30, 1.70, 5.80], look: [0, 1.05, 0], fov: 44 }, keywords: ['1969,', '2012,', '2015,', '2020', '2026.'],
    actors: [WORLD,
      STB([0, 0, 0], [undefined, W('b06', '2012,'), W('b06', '2015,'), W('b06', '2020'), W('b06', '2026.')]),
    ],
    overlays: [P1('b06', '1969 · 2012 · 2015 · 2020 · 2026'), FU('b06')] },

  // 7. Ya era el que más tenía, y ahora le saca dos a River, que la ganó en 2016, 2017 y 2019.
  { id: 'b07', set: 'void', cam: { from: [-0.40, 1.60, 6.60], to: [0.20, 1.50, 6.20], look: [0, 1.0, 0], fov: 44 }, keywords: ['más', 'dos', 'River,', '2019.'],
    actors: [WORLD,
      STB([-0.5, 0, 0]),
      STR([0.5, 0, 0], [undefined, W('b07', '2017'), W('b07', '2019.')]),
      { type: 'spot', pos: [-0.5, 0, 0], p: { r: 0.45, c: YEL, at: W('b07', 'dos') } },
    ],
    overlays: [P1('b07', 'RIVER: 2016 · 2017 · 2019'), FU('b07')] },

  // 8. Ningún otro club la ganó más de una vez.
  { id: 'b08', set: 'void', cam: { from: [0.80, 1.30, 6.20], to: [0.30, 1.20, 5.70], look: [0, 0.5, 0], fov: 44 }, keywords: ['Ningún', 'una', 'vez.'],
    actors: [WORLD,
      ...[-1.2, -0.6, 0, 0.6, 1.2].map((x, i) => ({ type: 'stack', pos: [x, 0, (i % 2) * -0.4] as any, p: { n: 1, c: GRAY, c2: GRAY2, at: [i < 2 ? undefined : W('b08', 'club') + i * 0.2] } })),
    ],
    overlays: [P1('b08', 'LOS DEMÁS: 1 CADA UNO'), FU('b08')] },

  // 9. Pero el número más raro es otro.  (sin placa)
  { id: 'b09', set: 'void', cam: { from: [0.00, 1.40, 5.80], to: [0.00, 1.20, 4.80], look: [0, 0.75, 0], fov: 44 }, keywords: ['número', 'raro'],
    actors: [WORLD,
      { type: 'cup', pos: [0, 0, 0], s: 1.3, p: { spin: 1.2 } },
      { type: 'spot', pos: [0, 0, 0], p: { r: 0.5, c: '#27e0d8', at: W('b09', 'raro') } },
    ],
    overlays: [FU('b09')] },

  // 10. Tres títulos en 25 días.
  { id: 'b10', set: 'void', cam: { from: [0.00, 2.60, 5.80], to: [0.30, 2.40, 5.40], look: [0, 0.3, -0.4], fov: 44 }, keywords: ['Tres', '25', 'días.'],
    actors: [WORLD,
      { type: 'days', pos: [0, 0, 0.2], p: { from: W('b10', '25'), dur: 0.9 } },
      ...[-0.7, 0, 0.7].map((x, i) => ({ type: 'cup', pos: [x, 0, -1.2] as any, s: 0.8, p: { spin: 0.5, at: i === 0 ? undefined : W('b10', 'Tres') + 0.25 * i } })),
    ],
    overlays: [P1('b10', '3 TÍTULOS EN 25 DÍAS'), FU('b10')] },

  // 11. Primero la Tabla Anual, después la Copa Sudamericana y ahora la Copa Argentina.
  { id: 'b11', set: 'void', cam: { from: [-0.50, 1.40, 6.00], to: [0.40, 1.35, 5.60], look: [0, 0.6, 0], fov: 44 }, keywords: ['Tabla', 'Anual,', 'Sudamericana', 'Argentina.'],
    actors: [WORLD,
      ...[['Tabla', -0.85], ['Sudamericana', 0], ['Argentina.', 0.85]].map(([w, x], i) => ({ type: 'cup', pos: [x, 0, 0] as any, p: { spin: 0.6, at: i === 0 ? undefined : W('b11', w as string) } })),
      ...[['Tabla', -0.85], ['Sudamericana', 0], ['Argentina.', 0.85]].map(([w, x]) => ({ type: 'spot', pos: [x, 0, 0] as any, p: { r: 0.32, c: YEL, at: W('b11', w as string) } })),
    ],
    overlays: [P1('b11', 'TABLA ANUAL · SUDAMERICANA · COPA ARGENTINA'), FU('b11')] },

  // 12. Según la agencia EFE, con esta copa Boca suma 77 títulos en su historia.
  { id: 'b12', set: 'void', cam: { from: [0.30, 1.20, 5.80], to: [-0.10, 1.10, 5.40], look: [0, 0.8, 0], fov: 44 }, keywords: ['EFE,', '77', 'historia.'],
    actors: [WORLD,
      { type: 'shelf', pos: [0, 0.1, 0], p: { base: 22, from: W('b12', 'suma'), dur: W('b12', '77') - W('b12', 'suma') + 0.5 } },
    ],
    overlays: [P1('b12', '77 TÍTULOS (SEGÚN EFE)'), FU('b12')] },

  // 13. Y la temporada no terminó, porque Boca sigue en las semifinales del Torneo Clausura.
  { id: 'b13', set: 'void', cam: { from: [0.00, 2.20, 6.20], to: [0.40, 2.00, 5.70], look: [0, 0.4, -0.2], fov: 44 }, keywords: ['temporada', 'semifinales', 'Clausura.'],
    actors: [WORLD,
      { type: 'bracket', pos: [0, 0, 0], p: { on: W('b13', 'semifinales') } },
      { type: 'player', pos: [0, 0, 0], p: { kit: 'boca', seq: [[0, 'walk'], [W('b13', 'sigue'), 'idle'], [W('b13', 'semifinales'), 'cheer']], path: [[0, -0.9, 1.0], [W('b13', 'sigue'), -0.9, -0.1]], face: PI } },
    ],
    overlays: [P1('b13', 'SEMIFINAL DEL CLAUSURA'), FU('b13')] },

  // 14. ¿Cuántos títulos termina sumando Boca en 2026?
  { id: 'b14', set: 'void', cam: { from: [0.40, 1.40, 6.20], to: [-0.20, 1.30, 5.70], look: [0, 0.6, 0], fov: 44 }, keywords: ['¿Cuántos', '2026?'],
    actors: [WORLD,
      ...[-1.05, -0.35, 0.35].map((x) => ({ type: 'cup', pos: [x, 0, 0] as any, s: 0.85, p: { spin: 0.6 } })),
      { type: 'spot', pos: [1.05, 0, 0], p: { r: 0.3, c: YEL } },
      { type: 'spot', pos: [1.05, 0, 0], p: { r: 0.2, c: '#27e0d8', at: W('b14', '2026?') } },
    ],
    overlays: [P1('b14', '¿CUÁNTOS EN 2026?')] },

  // 15. Dejá tu número en los comentarios.
  { id: 'b15', set: 'void', cam: { from: [0.00, 1.50, 6.20], to: [0.30, 1.60, 6.80], look: [0, 1.0, 0], fov: 44 }, keywords: ['número', 'comentarios.'],
    actors: [WORLD,
      STB([-0.55, 0, 0]), STR([0.55, 0, 0]),
      { type: 'player', pos: [-1.25, 0, 0.4], p: { kit: 'boca', face: 0.3, seq: [[0, 'cheer']] } },
      { type: 'player', pos: [1.25, 0, 0.4], p: { kit: 'river', face: -0.3, seq: [[0, 'idle']] } },
    ],
    overlays: [P1('b15', 'DEJÁ TU NÚMERO')] },
];

// Encuadre por plano (medido con la máscara magenta): fov y shift para que ninguna figura entre en la banda de placas
// (y 1240-1460) ni suba de y 420.
const FIT: Record<string, { fov: number; shift: number }> = {
  b01: { fov: 56.36, shift: -0.0426 },
  b02: { fov: 50.49, shift: -0.0168 },
  b03: { fov: 44.00, shift: -0.1115 },
  b04: { fov: 44.00, shift: -0.1031 },
  b05: { fov: 49.32, shift: -0.1236 },
  b06: { fov: 57.54, shift: -0.0478 },
  b07: { fov: 55.37, shift: -0.0380 },
  b08: { fov: 49.32, shift: -0.1135 },
  b09: { fov: 44.00, shift: -0.1354 },
  b10: { fov: 44.00, shift: -0.1115 },
  b11: { fov: 44.64, shift: -0.1149 },
  b12: { fov: 44.00, shift: -0.0375 },
  b13: { fov: 44.95, shift: -0.0687 },
  b14: { fov: 44.95, shift: -0.1257 },
  b15: { fov: 56.36, shift: -0.0426 },
};
export const BEATS: BeatSpec[] = RAW.map((b) => (FIT[b.id] ? { ...b, cam: { ...b.cam, ...FIT[b.id] } } : b));
