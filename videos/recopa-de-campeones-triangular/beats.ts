import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto. Look: estadio low-poly de noche (props.tsx, base boca-copa-quinta-supera-river).
// Camisetas lisas sin escudo: Boca (azul, franja amarilla horizontal), Rosario Central (azul con bastones amarillos),
// Estudiantes (blanca con bastones rojos), Platense (blanca con bastones marrones). Sin caras, sin texto 3D, sin logos.
// Textos 2D = solo los de "## Placas por plano" (tags, borde inferior <= 1450 px, fuente >= 22 px).
// Todo está desde el cuadro 0 de su plano (sin `pop`): lo que cambia después crece o camina con animación propia.
const PI = Math.PI;
const PANEL = 'rgba(8,12,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.max(24, Math.min(max, Math.floor(px / (text.length * 0.62))));
const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
const PRE = (id: string) => -(DUR(id) + 0.5);
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const P1 = (id: string, text: string, o: any = {}) => ({ type: 'tag' as const, text, at: PRE(id), x: 50, y: 67.0, color: PANEL, size: fit(text, 46), ...o });
const P2 = (id: string, text: string, o: any = {}) => ({ type: 'tag' as const, text, at: PRE(id), x: 50, y: 71.0, color: PANEL, size: fit(text, 36), ...o });
const FU = (id: string) => ({ type: 'tag' as const, text: 'Fuentes: Infobae, Ámbito', at: PRE(id), x: 50, y: 74.0, color: 'rgba(8,12,24,.78)', size: 22 });

const WORLD = { type: 'world', p: {} };
const YEL = '#f6c21c', CY = '#27e0d8', RED = '#d8202c';
const pl = (kit: string, pos: any, p: any = {}) => ({ type: 'player', pos, p: { kit, seq: [[0, 'idle']], ...p } });

const RAW: BeatSpec[] = [
  // Un torneo argentino sin empates.
  { id: 'b01', set: 'void', cam: { from: [0.3, 1.5, 6.4], to: [0.0, 1.4, 5.8], look: [0, 0.7, 0], fov: 44 }, keywords: ['empates.'],
    actors: [WORLD,
      { type: 'cup', pos: [0, 0, -0.3], s: 1.2, p: { spin: 0.6 } },
      pl('boca', [-0.75, 0, 0.3], { face: 0.5 }), pl('estu', [0.75, 0, 0.3], { face: -0.5, ph: 1 }),
      { type: 'spot', pos: [0, 0, -0.3], p: { r: 0.5, c: YEL, at: W('b01', 'empates.') } },
    ],
    overlays: [P1('b01', 'SIN EMPATES'), FU('b01')] },

  // Se llama Recopa de Campeones.
  { id: 'b02', set: 'void', cam: { from: [0.0, 1.4, 5.2], to: [0.3, 1.3, 4.7], look: [0, 0.8, 0], fov: 44 }, keywords: ['Recopa', 'Campeones.'],
    actors: [WORLD,
      { type: 'cup', pos: [0, 0, 0], s: 1.6, p: { spin: 0.8 } },
      { type: 'spot', pos: [0, 0, 0], p: { r: 0.6, c: YEL } },
      { type: 'spot', pos: [0, 0, 0], p: { r: 0.8, c: CY, at: W('b02', 'Recopa') } },
    ],
    overlays: [P1('b02', 'RECOPA DE CAMPEONES'), FU('b02')] },

  // La AFA lo creó como un título oficial nuevo para 2027.
  { id: 'b03', set: 'void', cam: { from: [-0.6, 1.8, 6.6], to: [-0.2, 1.7, 6.0], look: [0, 0.8, 0], fov: 44 }, keywords: ['AFA', 'nuevo', '2027.'],
    actors: [WORLD,
      ...[-1.1, -0.55, 0.55].map((x) => ({ type: 'cup', pos: [x, 0, -0.4] as any, s: 0.7, p: { spin: 0.4 } })),
      { type: 'cup', pos: [0, 0, 0.2], s: 1.0, p: { spin: 0.7, at: W('b03', 'creó') } },
      { type: 'spot', pos: [0, 0, 0.2], p: { r: 0.4, c: YEL, at: W('b03', 'nuevo') } },
    ],
    overlays: [P1('b03', 'Nuevo título AFA · 2027'), FU('b03')] },

  // Es un triangular entre los campeones de la Copa Argentina, la Supercopa Argentina y la Supercopa Internacional.
  { id: 'b04', set: 'void', cam: { from: [0.0, 2.4, 6.0], to: [0.4, 2.2, 5.5], look: [0, 0.4, -0.2], fov: 44 }, keywords: ['triangular', 'Internacional.'],
    actors: [WORLD,
      { type: 'cup', pos: [0, 0, -0.9], s: 0.8, p: { spin: 0.5 } },
      { type: 'cup', pos: [-0.7, 0, 0.5], s: 0.8, p: { spin: 0.5, at: W('b04', 'Supercopa') } },
      { type: 'cup', pos: [0.75, 0, 0.5], s: 0.8, p: { spin: 0.5, at: W('b04', 'Internacional.') } },
      { type: 'spot', pos: [0, 0, -0.9], p: { r: 0.35, c: YEL, at: W('b04', 'Copa') } },
      { type: 'spot', pos: [-0.75, 0, 0.5], p: { r: 0.35, c: YEL, at: W('b04', 'Supercopa') } },
      { type: 'spot', pos: [0.75, 0, 0.5], p: { r: 0.35, c: YEL, at: W('b04', 'Internacional.') } },
    ],
    overlays: [P1('b04', 'Copa Argentina · Supercopa Argentina'), P2('b04', 'Supercopa Internacional'), FU('b04')] },

  // Según Infobae, los tres son Boca, Rosario Central y Estudiantes de La Plata.
  { id: 'b05', set: 'void', cam: { from: [0.3, 1.5, 6.0], to: [-0.1, 1.4, 5.5], look: [0, 0.75, 0], fov: 44 }, keywords: ['Boca,', 'Central', 'Estudiantes'],
    actors: [WORLD,
      pl('boca', [-0.75, 0, 0.1], { seq: [[0, 'idle'], [W('b05', 'Boca,'), 'cheer']] }),
      pl('central', [0, 0, 0], { seq: [[0, 'walk'], [W('b05', 'Central'), 'cheer']], path: [[0, 0, -1.2], [W('b05', 'Central'), 0, 0]], ph: 1 }),
      pl('estu', [0.75, 0, 0.1], { seq: [[0, 'walk'], [W('b05', 'Estudiantes'), 'cheer']], path: [[0, 0, -1.4], [W('b05', 'Estudiantes'), 0, 0]], ph: 2 }),
    ],
    overlays: [P1('b05', 'Boca · Rosario Central · Estudiantes'), P2('b05', '(según Infobae)'), FU('b05')] },

  // Según Infobae, Boca entró al ganarle la final a Platense.
  { id: 'b06', set: 'void', cam: { from: [0.4, 1.5, 6.2], to: [-0.1, 1.4, 5.6], look: [0, 0.6, -0.6], fov: 44 }, keywords: ['Boca', 'Platense.'],
    actors: [WORLD,
      { type: 'goal', pos: [0, 0, -1.4], p: { w: 1.8, shake: [W('b06', 'ganarle') + 0.35] } },
      { type: 'ball', p: { path: [[0, 0.1, 0.09, 0.6], [W('b06', 'ganarle') - 0.05, 0.1, 0.09, 0.6], [W('b06', 'ganarle') + 0.35, 0.3, 0.35, -1.75], [9, 0.3, 0.09, -1.75]] } },
      pl('boca', [-0.1, 0, 0.8], { face: PI - 0.2, kick: W('b06', 'ganarle'), seq: [[0, 'idle'], [W('b06', 'ganarle') + 0.6, 'cheer']] }),
      pl('plat', [0.95, 0, -0.2], { face: PI + 0.6 }),
    ],
    overlays: [P1('b06', 'Boca venció a Platense'), FU('b06')] },

  // ... si ganás en los noventa minutos, te llevás 3 puntos.
  { id: 'b07', set: 'void', cam: { from: [-0.4, 1.5, 5.8], to: [0.2, 1.4, 5.3], look: [0, 0.6, 0], fov: 44 }, keywords: ['ganás', 'noventa', '3', 'puntos.'],
    actors: [WORLD,
      pl('boca', [-0.55, 0, 0.1], { face: 0.4, seq: [[0, 'idle'], [W('b07', 'ganás'), 'cheer']] }),
      { type: 'points', pos: [0.55, 0, 0], p: { n: 3, on: 3, at: [W('b07', '3'), W('b07', '3') + 0.2, W('b07', '3') + 0.4] } },
    ],
    overlays: [P1('b07', "Ganás en 90': 3 puntos"), FU('b07')] },

  // Si perdés, 0.
  { id: 'b08', set: 'void', cam: { from: [0.5, 1.4, 5.6], to: [0.2, 1.35, 5.1], look: [0, 0.6, 0], fov: 44 }, keywords: ['perdés,', '0.'],
    actors: [WORLD,
      pl('estu', [-0.55, 0, 0.1], { face: 0.4 }),
      { type: 'points', pos: [0.55, 0, 0], p: { n: 3, on: 0 } },
      { type: 'spot', pos: [0.55, 0, 0], p: { r: 0.4, c: RED, at: W('b08', '0.') } },
    ],
    overlays: [P1('b08', 'Perdés: 0'), FU('b08')] },

  // Pero si empatás, no hay empate: van directo a penales.
  { id: 'b09', set: 'void', cam: { from: [0.0, 1.3, 5.6], to: [0.2, 1.25, 4.9], look: [0, 0.5, -0.8], fov: 44 }, keywords: ['empatás,', 'penales.'],
    actors: [WORLD,
      { type: 'goal', pos: [0, 0, -1.4], p: { w: 1.8, shake: [W('b09', 'penales.') + 0.3] } },
      { type: 'ball', p: { path: [[0, 0, 0.09, 0.2], [W('b09', 'penales.') - 0.05, 0, 0.09, 0.2], [W('b09', 'penales.') + 0.3, -0.5, 0.4, -1.75], [9, -0.5, 0.09, -1.75]] } },
      pl('central', [0.55, 0, 0.75], { face: PI - 0.35, kick: W('b09', 'penales.') }),
      pl('estu', [-0.3, 0, -1.3], { face: 0, seq: [[0, 'idle']] }),
    ],
    overlays: [P1('b09', 'Empate → penales'), FU('b09')] },

  // El que gana la tanda suma 2 puntos, y el que la pierde, 1.
  { id: 'b10', set: 'void', cam: { from: [-0.3, 1.5, 6.0], to: [0.3, 1.45, 5.5], look: [0, 0.6, 0], fov: 44 }, keywords: ['2', 'puntos,', '1.'],
    actors: [WORLD,
      pl('central', [-0.85, 0, 0.2], { face: 0.4, seq: [[0, 'idle'], [W('b10', '2'), 'cheer']] }),
      { type: 'points', pos: [-0.3, 0, -0.2], p: { n: 3, on: 2, at: [W('b10', '2'), W('b10', '2') + 0.2] } },
      { type: 'points', pos: [0.3, 0, -0.2], p: { n: 3, on: 1, c: CY, at: [W('b10', '1.')] } },
      pl('estu', [0.85, 0, 0.2], { face: -0.4, ph: 1 }),
    ],
    overlays: [P1('b10', 'Gana penales: 2 · Pierde penales: 1'), FU('b10')] },

  // Según Infobae, primero juegan Central y Estudiantes, y el que pierda va contra Boca.
  { id: 'b11', set: 'void', cam: { from: [0.0, 2.2, 6.2], to: [0.4, 2.0, 5.7], look: [0, 0.5, -0.2], fov: 44 }, keywords: ['Central', 'Estudiantes,', 'Boca.'],
    actors: [WORLD,
      { type: 'ball', p: { path: [[0, -0.5, 0.09, -0.5]] } },
      pl('central', [0, 0, 0], { face: PI / 2, path: [[0, -0.95, -0.5]] }),
      pl('estu', [0, 0, 0], { face: -PI / 2, seq: [[0, 'idle'], [W('b11', 'pierda'), 'walk'], [W('b11', 'Boca.') + 0.3, 'idle']], path: [[0, -0.05, -0.5], [W('b11', 'pierda'), -0.05, -0.5], [W('b11', 'Boca.') + 0.3, 0.2, 0.45]] }),
      pl('boca', [0.8, 0, 0.6], { face: -PI / 2 }),
      { type: 'spot', pos: [0.8, 0, 0.6], p: { r: 0.35, c: YEL, at: W('b11', 'Boca.') } },
    ],
    overlays: [P1('b11', '1° Central vs Estudiantes'), P2('b11', 'El perdedor vs Boca'), FU('b11')] },

  // ... cancha neutral, mediados de enero, sin confirmar.
  { id: 'b12', set: 'void', cam: { from: [-0.5, 2.6, 6.4], to: [0.3, 2.4, 5.9], look: [0, 0.3, -0.6], fov: 44 }, keywords: ['neutral,', 'enero,', 'confirmar.'],
    actors: [WORLD,
      { type: 'goal', pos: [0, 0, -1.6], p: { w: 1.8 } },
      { type: 'ball', p: { path: [[0, 0, 0.09, 0.0]] } },
      { type: 'spot', pos: [0, 0, 0], p: { r: 0.6, c: '#c9d2e6', at: W('b12', 'neutral,') } },
      { type: 'days', pos: [0, 0, 1.1], s: 0.6, p: { from: W('b12', 'enero,'), dur: 0.8 } },
    ],
    overlays: [P1('b12', 'Cancha neutral · ¿mediados de enero?'), P2('b12', '(sin confirmar)'), FU('b12')] },

  // Con esta copa, el fútbol argentino reparte ocho títulos en 2027.
  { id: 'b13', set: 'void', cam: { from: [0.0, 1.6, 6.4], to: [0.3, 1.5, 5.9], look: [0, 0.5, 0], fov: 44 }, keywords: ['ocho', 'títulos', '2027.'],
    actors: [WORLD,
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ type: 'cup', pos: [(i % 4 - 1.5) * 0.56 + (i < 4 ? 0.28 : 0) - 0.14, 0, i < 4 ? -0.6 : 0.3] as any, s: 0.6,
        p: { spin: 0.5, at: i < 4 ? undefined : W('b13', 'ocho') + (i - 4) * 0.2 } })),
    ],
    overlays: [P1('b13', '8 títulos en 2027'), FU('b13')] },

  // ¿Te gusta este sistema o preferís el empate de siempre? Te leo.
  { id: 'b14', set: 'void', cam: { from: [0.0, 1.5, 6.2], to: [0.3, 1.6, 6.7], look: [0, 0.8, 0], fov: 44 }, keywords: ['sistema', 'empate'],
    actors: [WORLD,
      { type: 'cup', pos: [0, 0, -1.3], s: 1.1, p: { spin: 0.6 } },
      pl('boca', [-0.8, 0, 0.3], { face: 0.4 }),
      pl('central', [0, 0, 0.4], { face: 0, ph: 1 }),
      pl('estu', [0.8, 0, 0.3], { face: -0.4, ph: 2 }),
      { type: 'spot', pos: [0, 0, -1.3], p: { r: 0.5, c: CY, at: W('b14', 'empate') } },
    ],
    overlays: [P1('b14', '¿Quién la gana?')] },
];

// Encuadre por plano medido con la máscara magenta (figuras entre y 435 y 1230 px).
const FIT: Record<string, { fov: number; shift: number }> = {
  b01: { fov: 44.00, shift: -0.1091 },
  b02: { fov: 44.00, shift: -0.1185 },
  b03: { fov: 44.00, shift: -0.1591 },
  b04: { fov: 44.00, shift: -0.0997 },
  b05: { fov: 44.00, shift: -0.1049 },
  b06: { fov: 44.00, shift: -0.1112 },
  b07: { fov: 44.00, shift: -0.0727 },
  b08: { fov: 44.00, shift: -0.0810 },
  b09: { fov: 44.00, shift: -0.1018 },
  b10: { fov: 44.00, shift: -0.0779 },
  b11: { fov: 44.00, shift: -0.0852 },
  b12: { fov: 44.00, shift: -0.1268 },
  b13: { fov: 44.00, shift: -0.1206 },
  b14: { fov: 44.00, shift: -0.1258 },
};
export const BEATS: BeatSpec[] = RAW.map((b) => (FIT[b.id] ? { ...b, cam: { ...b.cam, ...FIT[b.id] } } : b));
