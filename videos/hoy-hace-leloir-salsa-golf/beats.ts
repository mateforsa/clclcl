import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto (efeméride, no es serie). Look propio: laboratorio low-poly (mesada blanca, azulejos verde agua, frascos sin rótulo),
// restaurante frente al mar y mesa de madera para la comida. Silla de paja con alambre, langostinos, salsa rosada, medalla lisa.
// Imagen que abre y cierra: la salsa golf al lado de la medalla del Nobel (planos 1 y 14).
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px) y el gancho del plano 1,
// visible desde el cuadro 0 (PRE). Sin carteles 3D, sin logos, muñecos sin cara.
// Nada aparece con `pop`: todo crece o se funde dentro del prop (enter 'none'), siempre sobre su soporte.
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo).
const PANEL = 'rgba(10,14,24,.9)';
const fit = (text: string, max: number, px = 800) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 66.5, color: PANEL, size: Math.max(20, fit(text, 46)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 70.6, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });
const SMALL = (text: string, y: number, at: any = 0, size = 22) => ({ type: 'tag' as const, text, at, x: 50, y, color: 'rgba(10,14,24,.8)', size });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const i = B.findIndex((x) => x.id === id); const e = B[i + 1] ? B[i + 1].start : (timing as any).duration; return e - B[i].start; };
/** at negativo grande = medio segundo antes del inicio del plano: la placa ya está entera en el cuadro 0 */
const PRE = (id: string) => -(DUR(id) + 0.5);
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};

const PI = Math.PI;
const N = 'none' as const;
const LAB = { type: 'world', p: { mode: 'lab' } };
const LAB_DIM = { type: 'world', p: { mode: 'lab', dim: true, spot: true } };
const RESTO = { type: 'world', p: { mode: 'resto' } };
const MESA = { type: 'world', p: { mode: 'mesa' } };
const CALLE = { type: 'world', p: { mode: 'calle' } };
const BZ = -0.3; // mesada del laboratorio
const BH = 0.23;
const BENCH = (o: any = {}) => ({ type: 'table', pos: [0, 0, BZ] as any, enter: N, p: { w: 1.1, d: 0.3, h: BH, c: '#f4f4f0', leg: '#c9d2d4', cabinet: true, ...o } });
const LELOIR = (o: any = {}) => ({ shirt: '#f2f2ee', pants: '#3a3f4a', hair: '#9a9a9a', ...o });
const GOLF = '#f08a6c', MAYO = '#f3ecc8';

export const BEATS: BeatSpec[] = [
  // 1. Dicen que la salsa golf tiene un Nobel.
  { id: 'b01', set: 'room', cam: { from: [0.18, 0.62, 1.05], to: [0.02, 0.56, 0.9], look: [0, 0.3, BZ], fov: 44, shift: 0.0 }, keywords: ['salsa', 'Nobel.'],
    actors: [LAB, BENCH(),
      { type: 'bowl', pos: [-0.13, BH, BZ + 0.02], enter: N, p: { r: 0.07, c: GOLF, stir: W('b01', 'golf') } },
      { type: 'medal', pos: [0.15, BH, BZ], enter: N, p: { at: undefined } },
    ],
    overlays: [P1('DICEN QUE LA SALSA GOLF', PRE('b01')), P2('TIENE UN NOBEL', PRE('b01'))] },

  // 2. Según Infobae, la inventó un científico argentino: Luis Federico Leloir.
  { id: 'b02', set: 'room', cam: { from: [-0.2, 0.62, 1.75], to: [0.0, 0.58, 1.5], look: [0, 0.3, BZ - 0.1], fov: 44, shift: 0.0 }, keywords: ['científico', 'Leloir.'],
    actors: [LAB, BENCH(),
      { type: 'fig', pos: [0.05, 0, BZ - 0.3], enter: N, p: LELOIR({ seq: [[0, 'idle'], [W('b02', 'inventó'), 'talk'], [W('b02', 'Luis'), 'hand']] }) },
      { type: 'sugar', pos: [-0.25, BH, BZ], enter: N, p: { at: W('b02', 'científico'), dur: 3 } },
      { type: 'bowl', pos: [0.32, BH, BZ + 0.03], enter: N, p: { r: 0.05, c: GOLF } },
    ],
    overlays: [P1('LUIS FEDERICO LELOIR', W('b02', 'Luis')), P2('SEGÚN INFOBAE', W('b02', 'Según'))] },

  // 3. Cuenta la leyenda que fue en un restaurante de Mar del Plata.
  { id: 'b03', set: 'room', cam: { from: [0.3, 0.6, 1.8], to: [0.05, 0.54, 1.55], look: [0, 0.27, -0.2], fov: 44, shift: -0.06 }, keywords: ['leyenda', 'restaurante', 'Plata.'],
    actors: [RESTO,
      { type: 'table', pos: [0.06, 0, -0.2], enter: N, p: { w: 0.4, d: 0.3 } },
      { type: 'chair', pos: [-0.33, 0, -0.2], rot: [0, PI / 2, 0], enter: N },
      { type: 'fig', pos: [-0.33, 0, -0.2], enter: N, p: LELOIR({ sit: true, face: PI / 2, shirt: '#3d5a80', seq: [[0, 'idle'], [W('b03', 'restaurante'), 'eat']] }) },
      { type: 'shrimp', pos: [0.06, 0.19, -0.2], enter: N, p: { r: 0.07 } },
      { type: 'chair', pos: [0.45, 0, -0.2], rot: [0, -PI / 2, 0], enter: N },
    ],
    overlays: [P1('MAR DEL PLATA', W('b03', 'Mar')), P2('SEGÚN LA LEYENDA', W('b03', 'leyenda'))] },

  // 4. Pidió langostinos, se cansó de la mayonesa y le pidió al mozo todos los aderezos que tuviera.
  { id: 'b04', set: 'room', cam: { from: [-0.08, 0.38, 0.7], to: [0.06, 0.33, 0.6], look: [0, 0.07, -0.08], fov: 44, shift: -0.06 }, keywords: ['langostinos,', 'mayonesa', 'aderezos'],
    actors: [MESA,
      { type: 'shrimp', pos: [-0.1, 0, 0], enter: N, p: { at: W('b04', 'langostinos,'), n: 6 } },
      { type: 'bowl', pos: [0.12, 0, 0.02], enter: N, p: { r: 0.045, c: MAYO, fill: [[0, 1], [W('b04', 'cansó'), 1], [W('b04', 'mayonesa') + 0.6, 0.35]] } },
      ...['#c8322a', '#e8c13a', '#6a9a3a', '#6b3a22'].map((c, i) => ({ type: 'bottle', pos: [-0.16 + i * 0.1, 0, -0.17] as any, enter: N, p: { c, at: W('b04', 'aderezos') - 0.3 + i * 0.18 } })),
    ],
    overlays: [P1('LANGOSTINOS + MAYONESA', W('b04', 'langostinos,'))] },

  // 5. Después de varias pruebas, mezcló mayonesa con ketchup.
  { id: 'b05', set: 'room', cam: { from: [0.1, 0.4, 0.55], to: [-0.03, 0.33, 0.45], look: [0, 0.03, -0.05], fov: 44, shift: -0.06 }, keywords: ['ketchup.'],
    actors: [MESA,
      { type: 'bowl', pos: [0, 0, 0], enter: N, p: { r: 0.06, c: MAYO, kf: [[0, 0], [W('b05', 'ketchup.'), 0], [W('b05', 'ketchup.') + 0.9, 1]], stir: W('b05', 'ketchup.') } },
      { type: 'bottle', pos: [0.11, 0, -0.06], enter: N, p: { c: '#c8322a' } },
      { type: 'pour', pos: [0, 0, 0], enter: N, p: { at: W('b05', 'con'), dur: 0.9, c: '#c8322a', from: [0.11, 0.13, -0.06] } },
      { type: 'bowl', pos: [-0.16, 0, -0.1], enter: N, p: { r: 0.03, c: '#e8c13a', fill: [[0, 0], [W('b05', 'varias'), 0], [W('b05', 'varias') + 0.4, 1]] } },
      { type: 'bowl', pos: [-0.08, 0, -0.16], enter: N, p: { r: 0.03, c: '#6a9a3a', fill: [[0, 0], [W('b05', 'pruebas,'), 0], [W('b05', 'pruebas,') + 0.4, 1]] } },
    ],
    overlays: [P1('MAYONESA + KETCHUP = SALSA GOLF', W('b05', 'mezcló')), P2('SEGÚN LA LEYENDA', W('b05', 'mezcló'))] },

  // 6. Y nunca la patentó.
  { id: 'b06', set: 'room', cam: { from: [0.0, 0.72, 0.65], to: [0.05, 0.66, 0.55], look: [0, BH, BZ], fov: 44, shift: 0.0 }, keywords: ['nunca', 'patentó.'],
    actors: [LAB, BENCH(),
      { type: 'paper', pos: [0.05, BH, BZ], enter: N, p: { cross: W('b06', 'patentó.') } },
      { type: 'bowl', pos: [-0.2, BH, BZ - 0.02], enter: N, p: { r: 0.05, c: GOLF } },
    ],
    overlays: [P1('SIN PATENTE', 0.05), P2('SEGÚN LA LEYENDA', 0.05)] },

  // 7. Según Infobae, él mismo lo contaba: pude ser millonario por un invento muy sencillo, pero no lo patenté.
  { id: 'b07', set: 'room', cam: { from: [0.25, 0.6, 1.6], to: [0.05, 0.57, 1.4], look: [0, 0.3, BZ - 0.1], fov: 44, shift: 0.0 }, keywords: ['millonario', 'sencillo,', 'patenté.'],
    actors: [LAB, BENCH(),
      { type: 'fig', pos: [-0.22, 0, BZ - 0.3], enter: N, p: LELOIR({ seq: [[0, 'idle'], [W('b07', 'contaba:'), 'talk'], [W('b07', 'patenté.') + 0.4, 'idle']] }) },
      { type: 'coins2', pos: [0.18, BH, BZ], enter: N, p: { n: 4, h: 8, at: W('b07', 'millonario'), dur: 1.2, gone: W('b07', 'patenté.') } },
      { type: 'bowl', pos: [-0.1, BH, BZ + 0.04], enter: N, p: { r: 0.045, c: GOLF } },
    ],
    overlays: [P1('SEGÚN INFOBAE', W('b07', 'Según'), { y: 58.4, size: 30 }), P1('«PUDE SER MILLONARIO', W('b07', 'pude'), { y: 62.5, size: 34 }), P1('POR UN INVENTO MUY SENCILLO,', W('b07', 'por'), { y: 66.6, size: 34 }), P1('PERO NO LO PATENTÉ»', W('b07', 'pero'), { y: 70.7, size: 34 })] },

  // 8. En 1970 ganó el Nobel de Química.
  { id: 'b08', set: 'room', cam: { from: [-0.15, 0.55, 0.95], to: [0.0, 0.5, 0.78], look: [0, 0.32, BZ], fov: 44, shift: 0.0 }, keywords: ['1970', 'Nobel', 'Química.'],
    actors: [LAB, BENCH(),
      { type: 'medal', pos: [0, BH, BZ], enter: N, p: { at: W('b08', '1970') } },
      { type: 'ring2', pos: [0, BH, BZ], enter: N, p: { at: W('b08', 'Nobel'), r: 0.1, c: '#ffb52e' } },
    ],
    overlays: [P1('NOBEL DE QUÍMICA · 1970', W('b08', '1970'))] },

  // 9. Fue por estudiar cómo el cuerpo transforma los azúcares.
  { id: 'b09', set: 'room', cam: { from: [0.15, 0.6, 0.85], to: [0.02, 0.54, 0.7], look: [0, 0.3, BZ], fov: 44, shift: 0.0 }, keywords: ['estudiar'],
    actors: [LAB, BENCH(),
      { type: 'sugar', pos: [0.02, BH, BZ], enter: N, p: { at: W('b09', 'estudiar'), dur: W('b09', 'azúcares.') - W('b09', 'estudiar') + 0.5 } },
    ],
    overlays: [P1('AZÚCARES → METABOLISMO', W('b09', 'transforma'))] },

  // 10. Según Infobae, en la primera foto que se conoció de él aparecía sentado en una silla de paja, con las patas atadas con alambre.
  { id: 'b10', set: 'room', cam: { from: [0.05, 0.5, 1.85], to: [-0.03, 0.44, 1.6], look: [0, 0.2, -0.3], lookTo: [0, 0.16, -0.3], fov: 44, shift: -0.06 }, keywords: ['foto', 'silla', 'paja,', 'alambre.'],
    actors: [LAB,
      { type: 'chair', pos: [0, 0, -0.3], enter: N, p: { wire: W('b10', 'alambre.') } },
      { type: 'fig', pos: [0, 0, -0.3], enter: N, p: LELOIR({ sit: true, shirt: '#3a3f4a' }) },
      { type: 'photocam', pos: [-0.19, 0, 0.0], rot: [0, 2.36, 0], enter: N, p: { flash: W('b10', 'foto') } },
    ],
    overlays: [P1('SILLA DE PAJA + ALAMBRE', W('b10', 'silla')), P2('SEGÚN INFOBAE', W('b10', 'Según'))] },

  // 11. Tenía su casa y un auto chiquito, celeste, que, según el mismo artículo, había que empujar para que arrancara.
  { id: 'b11', set: 'room', cam: { from: [-0.1, 0.6, 2.0], to: [0.12, 0.52, 1.8], look: [0, 0.2, -0.1], fov: 44, shift: -0.06 }, keywords: ['casa', 'celeste,', 'empujar'],
    actors: [CALLE,
      { type: 'house', pos: [-0.32, 0, -0.75], enter: N },
      { type: 'pushcar', pos: [0, 0, 0.1], enter: N, p: { push: W('b11', 'empujar') - 0.2, kf: [[0, -0.05], [W('b11', 'empujar'), -0.05], [DUR('b11'), 0.3]] } },
    ],
    overlays: [P1('AUTO CELESTE', W('b11', 'auto')), P2('HABÍA QUE EMPUJARLO', W('b11', 'empujar'))] },

  // 12. Según La Nación, donó los US$80.000 del premio a su instituto, para seguir investigando.
  { id: 'b12', set: 'room', cam: { from: [0.2, 0.62, 2.1], to: [-0.02, 0.55, 1.85], look: [0, 0.22, -0.35], fov: 44, shift: -0.06 }, keywords: ['US$80.000', 'instituto,', 'investigando.'],
    actors: [CALLE,
      { type: 'inst', pos: [0.15, 0, -0.55], enter: N, p: { glow: W('b12', 'seguir') } },
      { type: 'fig', pos: [-0.45, 0, -0.3], enter: N, p: LELOIR({ face: PI / 2, seq: [[0, 'idle'], [W('b12', 'donó'), 'hand'], [W('b12', 'instituto,'), 'idle']] }) },
      { type: 'packets', pos: [0, 0, -0.3], enter: N, p: { n: 5, at: W('b12', 'donó'), from: -0.33, to: 0.15, step: 0.3, dur: 1.2 } },
    ],
    overlays: [P1('US$80.000 DONADOS', W('b12', 'US$80.000')), P2('SEGÚN LA NACIÓN', W('b12', 'Según'))] },

  // 13. Murió el 2/12/1987.
  { id: 'b13', set: 'room', cam: { from: [0.0, 0.5, 1.4], to: [0.0, 0.47, 1.2], look: [0, 0.24, -0.2], fov: 44, shift: -0.06 }, keywords: ['2/12/1987.'],
    actors: [LAB_DIM, BENCH({ w: 0.9 }),
      { type: 'chair', pos: [-0.05, 0, 0.0], rot: [0, 0.3, 0], enter: N },
      { type: 'medal', pos: [0.22, BH, BZ + 0.05], enter: N, p: { spin: false } },
    ],
    overlays: [P1('2/12/1987', W('b13', 'Murió'))] },

  // 14. Un Nobel de Química, y si la leyenda es cierta, la receta que todos conocemos la regaló.
  { id: 'b14', set: 'room', cam: { from: [-0.2, 0.6, 1.0], to: [0.15, 0.56, 0.9], look: [0, 0.28, BZ], fov: 44, shift: 0.0 }, keywords: ['Química,', 'leyenda', 'regaló.'],
    actors: [LAB, BENCH(),
      { type: 'medal', pos: [-0.15, BH, BZ], enter: N },
      { type: 'bowl', pos: [0.15, BH, BZ + 0.02], enter: N, p: { r: 0.07, c: GOLF, stir: W('b14', 'receta') } },
      { type: 'ring2', pos: [0.15, BH, BZ + 0.02], enter: N, p: { at: W('b14', 'regaló.'), r: 0.12 } },
    ],
    overlays: [P1('NOBEL ≠ PATENTE', W('b14', 'Química,'))] },

  // 15. ¿Vos le ponés salsa golf a los langostinos o a las papas fritas? Contalo en los comentarios.
  { id: 'b15', set: 'room', cam: { from: [0.0, 0.46, 0.8], to: [0.0, 0.42, 0.7], look: [0, 0.03, -0.06], fov: 44, shift: -0.06 }, keywords: ['golf', 'langostinos', 'papas'],
    actors: [MESA,
      { type: 'bowl', pos: [0, 0, -0.12], enter: N, p: { r: 0.05, c: GOLF } },
      { type: 'shrimp', pos: [-0.13, 0, 0.02], enter: N, p: { r: 0.08 } },
      { type: 'fries', pos: [0.13, 0, 0.02], enter: N },
      { type: 'ring2', pos: [-0.13, 0, 0.02], enter: N, p: { at: W('b15', 'langostinos'), r: 0.11 } },
      { type: 'ring2', pos: [0.13, 0, 0.02], enter: N, p: { at: W('b15', 'papas'), r: 0.11, c: '#ff3ea5' } },
    ],
    overlays: [P1('¿LANGOSTINOS O PAPAS FRITAS?', 0.05)] },
];
