import type { BeatSpec } from '../../src/Beat';
import { C } from '../../src/kit/math';
import timing from './timing.json';

// Video suelto. Ranking musical low-poly: barras de ranking, podio, vinilos, auriculares, ondas. Sin logos ni caras:
// los nombres van solo en placas 2D (tags) que repiten "## Placas por plano". Nada entra con `pop`: lo que aparece crece (`grow`).
// Placas: P1 centro y 1306 px, P2 centro y 1388 px (borde inferior < 1450). El 3D vive entre y 420 y 1240 px.
const PI = Math.PI;
const PANEL = 'rgba(14,8,34,.92)';
const fit = (text: string, max: number, px = 800) => Math.max(22, Math.min(max, Math.floor(px / (text.length * 0.66))));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 68, color: PANEL, size: fit(text, 46), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 72.3, color: PANEL, size: fit(text, 38), ...o });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
/** medio segundo antes del inicio del plano: en el cuadro 0 ya está completo */
const PRE = (id: string, pre = 0.5) => -(DUR(id) + pre);
/** segundos hasta la palabra EXACTA del timing */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const WORLD = { type: 'world', p: {} };
const G = (type: string, pos: [number, number, number], at: number, p: any = {}, o: any = {}) => ({ type, pos, at, enter: 'grow' as const, p, ...o });
const GUY = { shirt: '#3b4a8a', hair: '#15102b', skin: '#e0b48e', pants: '#241659' };

export const BEATS: BeatSpec[] = [
  // 1. Los Redondos, en el top 10.
  { id: 'b01', set: 'void', cam: { from: [0.84, 1.97, 11.09], to: [0.17, 1.79, 10.09], look: [0.00, 0.62, 0.00], fov: 44 }, keywords: ['Redondos,', 'top 10.'],
    actors: [WORLD,
      { type: 'rank', pos: [0, 0, 0], at: PRE('b01', 1.5), enter: 'none', p: { hl: [4], hlAt: 0 } },
      { type: 'waves', pos: [0, 2.35, -0.6], p: { c: C.gold, max: 0.5 } },
    ],
    overlays: [P1('LOS REDONDOS, EN EL TOP 10', PRE('b01'))] },

  // 2. Es el ranking de artistas más escuchados de Argentina en Spotify en 2026, según la plataforma.
  { id: 'b02', set: 'void', cam: { from: [-0.61, 1.14, 6.88], to: [0.13, 1.25, 6.14], look: [0.00, 0.33, 0.00], fov: 44 }, keywords: ['ranking', 'Argentina', '2026,'],
    actors: [WORLD,
      { type: 'phones', pos: [0, 0, 0], s: 1.1, p: { c: C.magenta } },
      { type: 'waves', pos: [-0.75, 1.0, 0], rot: [0, PI / 2, 0], p: { c: C.cyan, max: 0.6 } },
      { type: 'waves', pos: [0.75, 1.0, 0], rot: [0, PI / 2, 0], p: { c: C.cyan, max: 0.6 } },
      G('eq', [-1.25, 0, -0.4], W('b02', 'artistas'), { n: 4, h: 0.8 }),
      G('eq', [1.25, 0, -0.4], W('b02', 'Spotify'), { n: 4, h: 0.8, c: C.magenta, c2: C.cyan }),
    ],
    overlays: [P1('SPOTIFY WRAPPED 2026', W('b02', 'Es')), P2('TOP 10 ARTISTAS EN ARGENTINA', W('b02', 'Argentina'))] },

  // 3. Patricio Rey y sus Redonditos de Ricota terminaron en el quinto puesto.
  { id: 'b03', set: 'void', cam: { from: [0.82, 1.52, 8.38], to: [0.00, 1.32, 7.57], look: [0.00, 0.44, 0.00], fov: 44 }, keywords: ['Redonditos', 'quinto'],
    actors: [WORLD,
      { type: 'guitar', pos: [-0.9, 0, -0.2], rot: [0, 0.3, 0], s: 0.78, p: { c: C.red } },
      { type: 'vinyl', pos: [0.75, 0, 0], rot: [0, -0.3, 0], p: { r: 0.7, c: C.gold } },
      G('notes', [0.75, 1.75, -0.3], W('b03', 'Ricota'), { n: 4, w: 1.0, h: 0.4 }),
    ],
    overlays: [P1('#5', W('b03', 'quinto'), { size: 46 }), P2('PATRICIO REY Y SUS REDONDITOS DE RICOTA', W('b03', 'Patricio'))] },

  // 4. Y Airbag, en el noveno.
  { id: 'b04', set: 'void', cam: { from: [-0.82, 1.45, 7.92], to: [-0.19, 1.51, 7.27], look: [0.20, 0.43, 0.00], fov: 44 }, keywords: ['Airbag,', 'noveno.'],
    actors: [WORLD,
      { type: 'rank', pos: [0, 0, 0], at: PRE('b04', 1.5), enter: 'none', p: { hl: [8], hlAt: 1.5 + W('b04', 'noveno.') } },
      { type: 'waves', pos: [1.08, 1.55, 0], at: W('b04', 'noveno.'), enter: 'grow', p: { c: C.gold, max: 0.35 } },
    ],
    overlays: [P1('#9 · AIRBAG', W('b04', 'Airbag,'))] },

  // 5. Dos bandas de rock, en un año que lideró el reggaetón.
  { id: 'b05', set: 'void', cam: { from: [0.50, 1.17, 6.40], to: [0.00, 1.07, 5.80], look: [0.00, 0.32, 0.00], fov: 44 }, keywords: ['rock,', 'reggaetón.'],
    actors: [WORLD,
      { type: 'guitar', pos: [-1.25, 0, -0.1], rot: [0, 0.3, 0], s: 0.7, p: { c: C.red } },
      G('guitar', [-0.55, 0, -0.3], W('b05', 'bandas'), { c: '#e8e4f4' }, { rot: [0, 0.2, 0], s: 0.7 }),
      G('eq', [0.9, 0, 0], W('b05', 'año'), { n: 6, h: 1.6, w: 0.15, gap: 0.06 }),
    ],
    overlays: [P1('GÉNERO N.º 1 EN ARGENTINA: REGGAETÓN', W('b05', 'reggaetón.'))] },

  // 6. Arriba de todo quedó Bad Bunny, por segundo año seguido.
  { id: 'b06', set: 'void', cam: { from: [-0.71, 1.76, 11.65], to: [0.18, 1.58, 10.59], look: [0.00, 0.61, 0.00], fov: 44 }, keywords: ['Bad Bunny,', 'segundo'],
    actors: [WORLD,
      { type: 'podium', pos: [0, 0, 0], at: PRE('b06'), enter: 'none', p: {} },
      G('person', [0, 1.3, 0], W('b06', 'quedó'), { ...GUY, shirt: C.gold, pose: 'cheer' }, { s: 0.72 }),
      G('crown', [0, 2.75, 0], W('b06', 'Bad Bunny,'), {}, { s: 0.7 }),
    ],
    overlays: [P1('#1 · BAD BUNNY', W('b06', 'Bad Bunny,')), P2('2.º AÑO SEGUIDO', W('b06', 'segundo'))] },

  // 7. Segundo, Anuel AA. Tercero, Un Poco de Ruido, el grupo argentino más escuchado del país.
  { id: 'b07', set: 'void', cam: { from: [0.63, 1.29, 8.28], to: [-0.13, 1.16, 7.53], look: [0.00, 0.41, 0.00], fov: 44 }, keywords: ['Anuel AA.', 'Ruido,', 'argentino'],
    actors: [WORLD,
      { type: 'podium', pos: [0, 0, 0], at: PRE('b07'), enter: 'none', p: {} },
      { type: 'crown', pos: [0, 1.32, 0], s: 0.55, p: {} },
      G('person', [-0.95, 0.9, 0], W('b07', 'Segundo,'), { ...GUY, shirt: C.cyan, pose: 'idle' }, { s: 0.68, rot: [0, 0.2, 0] }),
      G('person', [0.95, 0.65, 0], W('b07', 'Tercero,'), { ...GUY, shirt: C.magenta, pose: 'cheer', phase: 1 }, { s: 0.68, rot: [0, -0.2, 0] }),
    ],
    overlays: [P1('#2 · ANUEL AA', W('b07', 'Anuel AA.')), P2('#3 · UN POCO DE RUIDO', W('b07', 'Un'))] },

  // 8. En total, siete de los diez puestos son de artistas argentinos.
  { id: 'b08', set: 'void', cam: { from: [-0.50, 0.80, 5.80], to: [0.00, 0.70, 5.20], look: [0.00, -0.15, 0.00], fov: 44 }, keywords: ['siete', 'diez', 'argentinos.'],
    actors: [WORLD,
      { type: 'stack', pos: [-0.55, 0, 0], at: PRE('b08', 0.2), enter: 'none', p: { n: 7, c: '#6fc8ff', rate: 0.12 } },
      { type: 'stack', pos: [0.6, 0, 0], at: W('b08', 'diez'), enter: 'none', p: { n: 3, c: '#7a7392', rate: 0.12 } },
    ],
    overlays: [P1('7 DE 10: ARTISTAS ARGENTINOS', W('b08', 'siete'))] },

  // 9. Y entre el 1 de enero y el 15 de noviembre, cerca del 36 por ciento de la música que se escuchó acá fue argentina.
  { id: 'b09', set: 'void', cam: { from: [0.52, 1.54, 7.52], to: [-0.13, 1.47, 6.74], look: [0.00, 0.62, 0.00], fov: 44 }, keywords: ['36', 'argentina.'],
    actors: [WORLD,
      { type: 'pie', pos: [0, 1.25, 0], p: { at: W('b09', '36'), r: 0.95 } },
      G('eq', [0, 0, -0.9], W('b09', 'música'), { n: 9, h: 0.35 }),
    ],
    overlays: [P2('1/1 AL 15/11/2026', W('b09', '1')), P1('36% DE LO ESCUCHADO: MÚSICA ARGENTINA', W('b09', '36'))] },

  // 10. La canción más escuchada del año ni siquiera es una original.
  { id: 'b10', set: 'void', cam: { from: [-0.65, 1.78, 8.71], to: [0.16, 1.86, 7.91], look: [0.00, 0.49, 0.00], fov: 44 }, keywords: ['canción', 'original.'],
    actors: [WORLD,
      { type: 'vinyl', pos: [0, 0, 0], p: { r: 0.85, c: C.magenta } },
      G('notes', [0, 1.9, -0.3], W('b10', 'escuchada'), { n: 5, w: 1.8, h: 0.35 }),
    ],
    overlays: [P1('CANCIÓN N.º 1 EN ARGENTINA', W('b10', 'canción'))] },

  // 11. Es un remix: Cuando No Era Cantante, de El Bogueto, con Anuel AA, Fuerza Regida y Yung Beef.
  { id: 'b11', set: 'void', cam: { from: [0.50, 1.22, 6.00], to: [0.00, 1.12, 5.40], look: [0.00, 0.17, 0.00], fov: 44 }, keywords: ['remix:', 'Bogueto,', 'Regida'],
    actors: [WORLD,
      { type: 'vinyl', pos: [-0.72, 0, 0], rot: [0, 0.25, 0], p: { r: 0.5, c: C.magenta } },
      G('vinyl', [0.72, 0, 0], W('b11', 'remix:'), { r: 0.5, c: C.cyan, speed: -2.6 }, { rot: [0, -0.25, 0] }),
      G('eq', [0, 0, -0.5], W('b11', 'Cuando'), { n: 3, h: 0.7, w: 0.13, gap: 0.06 }),
    ],
    overlays: [P1('"CUANDO NO ERA CANTANTE RMX"', W('b11', 'Cuando')), P2('EL BOGUETO, ANUEL AA, FUERZA REGIDA, YUNG BEEF', W('b11', 'El'))] },

  // 12. Y afuera del país, Bad Bunny hizo historia.
  { id: 'b12', set: 'void', cam: { from: [-0.58, 1.45, 7.32], to: [0.12, 1.45, 6.74], look: [0.00, 0.89, 0.00], fov: 44 }, keywords: ['afuera', 'Bad Bunny'],
    actors: [WORLD,
      { type: 'globe', pos: [0, 1.25, -0.2], s: 0.8, p: {} },
      G('crown', [0, 2.15, -0.2], W('b12', 'Bad Bunny'), {}, { s: 0.75 }),
    ],
    overlays: [P1('BAD BUNNY · RANKING MUNDIAL', W('b12', 'Bad Bunny'))] },

  // 13. Según Infobae, fue el artista más escuchado del mundo por quinta vez, algo que ningún otro artista había logrado.
  { id: 'b13', set: 'void', cam: { from: [0.63, 1.37, 8.39], to: [0.00, 1.24, 7.63], look: [0.00, 0.42, 0.00], fov: 44 }, keywords: ['mundo', 'quinta', 'ningún'],
    actors: [WORLD,
      { type: 'podium', pos: [0, 0, 0], at: PRE('b13'), enter: 'none', p: { hi: [0.4, 1.0, 0.4] } },
      ...[0, 1, 2, 3, 4].map((i) => G('crown', [-1.2 + i * 0.6, 1.95, 0], W('b13', 'quinta') - 0.9 + i * 0.22, {}, { s: 0.55 })),
    ],
    overlays: [P2('SEGÚN INFOBAE', W('b13', 'Según')), P1('5 VECES N.º 1 DEL MUNDO', W('b13', 'quinta'))] },

  // 14. Más de 19.500 millones de reproducciones.
  { id: 'b14', set: 'void', cam: { from: [-0.52, 1.14, 7.98], to: [0.13, 1.40, 7.21], look: [0.00, 0.36, 0.00], fov: 44 }, keywords: ['19.500 millones', 'reproducciones.'],
    actors: [WORLD,
      { type: 'stack', pos: [0, 0, 0], at: PRE('b14', 0.3), enter: 'none', p: { n: 17, rate: 0.12, r: 0.5 } },
      { type: 'phones', pos: [-1.25, 0, -0.3], s: 0.8, p: { c: C.cyan } },
      G('eq', [1.25, 0, -0.3], W('b14', 'de'), { n: 3, h: 1.0, w: 0.14, gap: 0.06 }),
    ],
    overlays: [P1('+19.500 MILLONES DE REPRODUCCIONES', W('b14', '19.500 millones'))] },

  // 15. ¿Quién fue tu número uno? Contalo abajo.
  { id: 'b15', set: 'void', cam: { from: [0.55, 1.42, 7.92], to: [0.00, 1.36, 7.10], look: [0.00, 0.40, 0.00], fov: 44 }, keywords: ['número', 'uno?'],
    actors: [WORLD,
      { type: 'phones', pos: [-0.75, 0, 0], s: 1.0, p: { c: C.magenta } },
      { type: 'vinyl', pos: [0.75, 0, 0], p: { r: 0.6, c: C.gold } },
      G('notes', [0, 1.6, -0.4], W('b15', 'número'), { n: 5, w: 2.2, h: 0.4 }),
    ],
    overlays: [P1('¿QUIÉN FUE TU NÚMERO UNO?', PRE('b15'))] },
];
