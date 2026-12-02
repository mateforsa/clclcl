import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';
import { CARS, UP, DOWN, BAR, BAR0 } from './props';

// Video suelto. Look propio: concesionaria de noche con autos genéricos low-poly (sin logos ni texto 3D) y barras de patentamientos
// a escala dentro de cada plano. Imagen que abre y cierra: el auto 0 km en la tarima (planos 1 y 14).
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px).
// Anclas: todas con W() = palabra EXACTA del timing. Entradas 3D sin pop: grow, autos que llegan rodando o cambios de color.
const PANEL = 'rgba(10,14,22,.9)';
const fit = (text: string, max: number, px = 760) => Math.max(20, Math.min(max, Math.floor(px / (text.length * 0.72))));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 65.5, color: PANEL, size: fit(text, 46), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 69.6, color: PANEL, size: fit(text, 40), ...o });
const SMALL = (text: string, y: number, at: any = 0, size = 20) => ({ type: 'tag' as const, text, at, x: 46, y, color: 'rgba(10,14,22,.78)', size });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
/** at negativo grande = medio segundo antes del inicio del plano: la placa ya está entera en el cuadro 0 */
const PRE = (id: string) => -(DUR(id) + 0.5);
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const FU_ACARA = SMALL('FUENTE: ACARA VÍA PERFIL (1/12/2026)', 73.4);
const FU_AMB = SMALL('FUENTE: ÁMBITO, CON DATOS DE ACARA', 73.4);

const WORLD = { type: 'world', p: {} };
/** auto que llega rodando por el piso desde dx unidades a la derecha: el `move` y las ruedas usan el mismo at/dur */
const ROLL = (pos: [number, number, number], at: number, color: string, dx = 4, dur = 0.9, p: any = {}) => ({
  type: 'car', pos: [pos[0] + dx, pos[1], pos[2]] as [number, number, number], move: { to: pos, at, dur }, p: { color, roll: { at, dur, dx: -dx }, ...p } });

export const BEATS: BeatSpec[] = [
  // 1. Noviembre subió. El año, no.
  { id: 'b01', set: 'room', cam: { from: [0.3, 1.5, 7.6], to: [0.0, 1.45, 7.0], look: [0, 0.75, -0.3], fov: 44, shift: -0.035 }, keywords: ['subió.', 'no.'],
    actors: [WORLD,
      { type: 'tarima', pos: [0, 0, -1.6], spin: 0.25 },
      { type: 'car', pos: [0, 0.06, -1.6], spin: 0.25, rot: [0, 0.6, 0], p: { color: CARS[0] } },
      { type: 'xbars', pos: [-0.95, 0, 0.3], p: { k: 1.25 / 38766, w: 0.55, bars: [{ x: 0, c: UP, kf: [[0.2, 35452], [W('b01', 'subió.') + 0.4, 38766]], ghost: 35452 }] } },
      { type: 'xbars', pos: [0.95, 0, 0.3], p: { k: 1.6 / 588210, w: 0.55, bars: [{ x: 0, c: DOWN, kf: [[W('b01', 'año,'), 588210], [W('b01', 'no.') + 0.35, 520725]], ghost: 588210 }] } },
    ],
    overlays: [P1('NOVIEMBRE SUBIÓ · EL AÑO, NO', PRE('b01'))] },

  // 2. En noviembre de 2026 se patentaron 38.766 vehículos en la Argentina.
  { id: 'b02', set: 'room', cam: { from: [-0.4, 3.6, 8.2], to: [0.1, 3.4, 7.6], look: [0, 0.0, -0.9], fov: 44, shift: -0.035 }, keywords: ['38.766', 'vehículos'],
    actors: [WORLD,
      { type: 'car', pos: [-0.9, 0, -2.0], p: { color: CARS[1] } },
      { type: 'car', pos: [0.9, 0, -2.0], p: { color: CARS[2] } },
      ROLL([-0.9, 0, -0.9], W('b02', 'patentaron') - 0.6, CARS[4], 5),
      ROLL([0.9, 0, -0.9], W('b02', 'patentaron') - 0.2, CARS[3], 4),
      ROLL([-0.9, 0, 0.2], W('b02', '38.766'), CARS[5], 5),
      ROLL([0.9, 0, 0.2], W('b02', 'vehículos') + 0.2, CARS[6], 4),
    ],
    overlays: [P1('38.766 VEHÍCULOS · NOVIEMBRE 2026', W('b02', '38.766')), FU_ACARA] },

  // 3. Patentar es registrar un cero kilómetro a tu nombre.
  { id: 'b03', set: 'room', cam: { from: [1.4, 1.3, 5.8], to: [0.9, 1.25, 5.3], look: [0.2, 0.55, 0], fov: 44, shift: -0.035 }, keywords: ['Patentar', 'registrar', 'nombre.'],
    actors: [WORLD,
      { type: 'tarima', pos: [0, 0, 0] },
      { type: 'car', pos: [0, 0.06, 0], rot: [0, 0.35, 0], p: { color: CARS[2], plate: W('b03', 'registrar') } },
      { type: 'fig', pos: [0.85, 0, 0.5], rot: [0, -0.5, 0], s: 0.8, p: { shirt: '#e0703a', seq: [[0, 'idle'], [W('b03', 'nombre.'), 'cheer']] } },
    ],
    overlays: [P1('PATENTAR = REGISTRAR UN 0 KM A TU NOMBRE', W('b03', 'Patentar'))] },

  // 4. Son 9,3 por ciento más que en noviembre de 2025.
  { id: 'b04', set: 'room', cam: { from: [0.5, 1.3, 7.2], to: [0.2, 1.35, 6.7], look: [0, 0.75, 0], fov: 44, shift: -0.035 }, keywords: ['9,3', 'más', '2025.'],
    actors: [WORLD,
      { type: 'xbars', pos: [0, 0, 0], p: { k: 1.6 / 38766, w: 0.6, bars: [{ x: -0.5, v: 35452, c: BAR0 }, { x: 0.5, v: 38766, c: UP, grow: 0.1, dur: W('b04', '9,3') + 0.3, ghost: 35452 }] } },
      { type: 'arrow3', pos: [1.2, 0, 0.1], at: W('b04', 'más'), p: { dir: 'up', len: 0.8 } },
    ],
    overlays: [P1('+9,3% VS. NOVIEMBRE 2025', W('b04', '9,3'))] },

  // 5. Pero contra octubre, son 15,9 por ciento menos.
  { id: 'b05', set: 'room', cam: { from: [-0.6, 1.35, 7.2], to: [-0.3, 1.3, 6.7], look: [0, 0.75, 0], fov: 44, shift: -0.035 }, keywords: ['octubre,', '15,9', 'menos.'],
    actors: [WORLD,
      { type: 'xbars', pos: [0, 0, 0], p: { k: 1.7 / 46072, w: 0.6, bars: [{ x: -0.5, v: 46072, c: BAR }, { x: 0.5, c: DOWN, kf: [[W('b05', 'octubre,'), 46072], [W('b05', '15,9') + 0.4, 38766]], ghost: 46072 }] } },
      { type: 'arrow3', pos: [1.2, 0, 0.1], at: W('b05', 'menos.'), p: { dir: 'down', len: 0.8 } },
    ],
    overlays: [P1('-15,9% VS. OCTUBRE 2026', W('b05', '15,9'))] },

  // 6. De enero a noviembre van 520.725: un 11,5 por ciento menos que en 2025.
  { id: 'b06', set: 'room', cam: { from: [0.8, 1.4, 7.4], to: [0.4, 1.45, 6.9], look: [0, 0.75, -0.2], fov: 44, shift: -0.035 }, keywords: ['enero', 'noviembre', '520.725:', '11,5'],
    actors: [WORLD,
      { type: 'car', pos: [-0.75, 0, -1.9], rot: [0, 0.5, 0], p: { color: CARS[1], key: false } },
      { type: 'xbars', pos: [0.2, 0, 0], p: { k: 1.7 / 588210, w: 0.6, bars: [{ x: -0.45, v: 588210, c: BAR0 }, { x: 0.55, v: 520725, c: DOWN, grow: 0.1, dur: W('b06', '520.725:') + 0.3, ghost: 588210 }] } },
      { type: 'arrow3', pos: [1.25, 0, 0.1], at: W('b06', 'menos'), p: { dir: 'down', len: 0.8 } },
    ],
    overlays: [P1('ENE-NOV 2026: 520.725', W('b06', '520.725:')), P2('-11,5% VS. ENE-NOV 2025', W('b06', '11,5'))] },

  // 7. Según Ámbito, cinco marcas grandes perdieron juntas 97.321 ventas.
  { id: 'b07', set: 'room', cam: { from: [0.0, 3.8, 8.0], to: [0.3, 3.6, 7.4], look: [0, 0.0, -0.8], fov: 44, shift: -0.035 }, keywords: ['Ámbito,', 'cinco', '97.321'],
    actors: [WORLD,
      ...[[-1.0, -1.9], [1.0, -1.9], [-1.0, -0.8], [1.0, -0.8], [0, 0.3]].map(([x, z], i) => ({
        type: 'car', pos: [x, 0, z] as [number, number, number], rot: [0, 0.25, 0] as [number, number, number],
        p: { color: CARS[i], gray: W('b07', 'perdieron') + i * 0.15 } })),
    ],
    overlays: [P1('5 MARCAS: -97.321 VENTAS', W('b07', '97.321')), FU_AMB] },

  // 8. La que más perdió fue Volkswagen: 27.466 menos.
  { id: 'b08', set: 'room', cam: { from: [-0.5, 1.35, 7.2], to: [-0.2, 1.4, 6.7], look: [0, 0.75, -0.2], fov: 44, shift: -0.035 }, keywords: ['Volkswagen:', '27.466'],
    actors: [WORLD,
      { type: 'xbars', pos: [-0.3, 0, 0], p: { k: 1.7 / 90941, w: 0.6, bars: [{ x: -0.5, v: 90941, c: BAR0 }, { x: 0.5, c: DOWN, kf: [[W('b08', 'Volkswagen:'), 90941], [W('b08', '27.466') + 0.4, 63475]], ghost: 90941 }] } },
      { type: 'car', pos: [1.0, 0, -1.3], rot: [0, -0.6, 0], p: { color: CARS[1], gray: W('b08', '27.466'), key: false } },
    ],
    overlays: [P1('VOLKSWAGEN: -27.466', W('b08', 'Volkswagen:')), SMALL('ENE-NOV 2025 VS. 2026 · FUENTE: ÁMBITO', 73.4)] },

  // 9. Detrás vienen Renault, Toyota, Peugeot y Fiat.
  { id: 'b09', set: 'room', cam: { from: [0.6, 1.3, 7.2], to: [0.3, 1.25, 6.7], look: [0, 0.7, -0.2], fov: 44, shift: -0.035 }, keywords: ['Renault,', 'Peugeot'],
    actors: [WORLD,
      { type: 'xbars', pos: [0, 0, 0], p: { k: 1.4 / 21265, w: 0.45, bars: [
        { x: -1.05, v: 21265, c: DOWN, grow: W('b09', 'Renault,') },
        { x: -0.35, v: 19832, c: DOWN, grow: W('b09', 'Toyota,') },
        { x: 0.35, v: 15629, c: DOWN, grow: W('b09', 'Peugeot') },
        { x: 1.05, v: 13129, c: DOWN, grow: W('b09', 'Fiat.') }] } },
      { type: 'car', pos: [0.2, 0, -2.0], p: { color: '#6b707a', key: false } },
    ],
    overlays: [P1('RENAULT -21.265 (CUENTA PROPIA) · TOYOTA -19.832', W('b09', 'Renault,')), P2('PEUGEOT -15.629 · FIAT -13.129', W('b09', 'Peugeot'))] },

  // 10. Esa pérdida es más grande que la caída total, porque otras marcas crecieron.
  { id: 'b10', set: 'room', cam: { from: [-0.4, 1.4, 7.4], to: [0.0, 1.45, 6.9], look: [0, 0.75, 0], fov: 44, shift: -0.035 }, keywords: ['pérdida', 'total,', 'crecieron.'],
    actors: [WORLD,
      { type: 'xbars', pos: [-0.25, 0, 0], p: { k: 1.7 / 97321, w: 0.6, bars: [{ x: -0.5, v: 97321, c: DOWN }, { x: 0.5, v: 67485, c: '#b8343a', grow: W('b10', 'caída'), dur: 0.7 }] } },
      { type: 'arrow3', pos: [1.15, 0, 0.1], at: W('b10', 'crecieron.') - 0.3, p: { dir: 'up', len: 0.8 } },
    ],
    overlays: [P1('5 MARCAS: -97.321 (ÁMBITO)', 0.2), P2('CAÍDA TOTAL: -67.485 (CUENTA PROPIA)', W('b10', 'caída'))] },

  // 11. Según Ámbito, BYD pasó de 437 a 14.880.
  { id: 'b11', set: 'room', cam: { from: [0.6, 1.35, 7.2], to: [0.2, 1.3, 6.6], look: [0, 0.75, -0.2], fov: 44, shift: -0.035 }, keywords: ['BYD', '437', '14.880.'],
    actors: [WORLD,
      { type: 'xbars', pos: [-0.6, 0, 0], p: { k: 1.6 / 14880, w: 0.55, bars: [{ x: -0.4, v: 437, c: BAR0 }, { x: 0.4, v: 14880, c: UP, grow: W('b11', 'a'), dur: W('b11', '14.880.') - W('b11', 'a') + 0.4 }] } },
      { type: 'car', pos: [0.95, 0, -0.6], rot: [0, -0.4, 0], p: { color: '#2fb5b0', plate: W('b11', 'BYD') } },
    ],
    overlays: [P1('BYD: 437 → 14.880 (ENE-NOV)', W('b11', 'BYD')), FU_AMB] },

  // 12. ACARA, la cámara de las concesionarias, dice que el mercado no alcanzó las proyecciones del año.
  { id: 'b12', set: 'room', cam: { from: [-0.8, 1.5, 7.2], to: [-0.4, 1.45, 6.7], look: [0, 0.7, -0.4], fov: 44, shift: -0.035 }, keywords: ['ACARA,', 'concesionarias,', 'proyecciones'],
    actors: [WORLD,
      { type: 'desk', pos: [-0.8, 0, -0.6] },
      { type: 'fig', pos: [-0.8, 0, -1.15], s: 0.8, p: { shirt: '#f2f2f4', tie: '#2f6fd6', seq: [[0, 'idle']] } },
      { type: 'xbars', pos: [0.85, 0, 0.0], p: { k: 1.0, w: 0.6, base: 1.2, bars: [{ x: 0, v: 0.9, c: BAR, grow: W('b12', 'mercado'), dur: 1.2 }], target: { v: 1.4, x0: -0.5, x1: 0.5 } } },
    ],
    overlays: [P1('ACARA: MERCADO POR DEBAJO DE LO PROYECTADO', W('b12', 'ACARA,')), SMALL('ESQUEMA, NO A ESCALA', 73.4, W('b12', 'mercado'))] },

  // 13. Y dice que bancos públicos están por lanzar créditos para comprar cero kilómetro hechos en el país.
  { id: 'b13', set: 'room', cam: { from: [0.5, 1.5, 7.8], to: [0.1, 1.45, 7.2], look: [0, 0.75, -0.8], fov: 44, shift: -0.035 }, keywords: ['bancos', 'públicos', 'créditos'],
    actors: [WORLD,
      { type: 'bank', pos: [-0.7, 0, -1.6], s: 0.85 },
      ROLL([0.7, 0, -0.2], W('b13', 'comprar') - 0.3, CARS[0], 4, 1.0, { plate: W('b13', 'hechos') }),
    ],
    overlays: [P1('BANCOS PÚBLICOS, POR LANZAR CRÉDITOS', W('b13', 'bancos')), P2('PARA 0 KM NACIONALES (SEGÚN ACARA)', W('b13', 'comprar'))] },

  // 14. ¿Vos cambiaste el auto este año o lo postergaste? Contalo en los comentarios.
  { id: 'b14', set: 'room', cam: { from: [0.0, 1.4, 6.8], to: [0.0, 1.35, 6.2], look: [0, 0.75, -0.3], fov: 44, shift: -0.035 }, keywords: ['cambiaste', 'postergaste?'],
    actors: [WORLD,
      { type: 'tarima', pos: [-0.95, 0, -0.8], r: 0, spin: 0 } as any,
      { type: 'car', pos: [-0.95, 0.06, -0.8], rot: [0, 0.9, 0], p: { color: CARS[0] } },
      { type: 'car', pos: [0.95, 0, -0.8], rot: [0, -0.9, 0], p: { color: '#8a6d4a', gray: W('b14', 'postergaste?') } },
      { type: 'fig', pos: [0, 0, -0.15], s: 0.8, p: { shirt: '#3fae6a', seq: [[0, 'idle'], [W('b14', 'cambiaste'), 'wave'], [W('b14', 'Contalo'), 'cheer']] } },
    ],
    overlays: [P1('¿LO CAMBIASTE O LO POSTERGASTE?', PRE('b14'))] },
];
