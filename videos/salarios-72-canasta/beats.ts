import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto (no es serie). Look propio: comedor de noche (baldosas oscuras, pared azul petróleo) y, para las dos rutas, calle con niebla.
// Imagen que abre y cierra: la balanza (un muñeco con un fajo contra la familia de cuatro con el changuito) y la fila de diez con 7 grises.
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px). Sin carteles 3D, sin logos.
// Las barras (planos 6-7) y los fajos (8-9) están a escala: barras 2,0 u = 100 %; fajos 2,2 u = $1.500.000 (la canasta).
// Rutas (10-12): 1 muñeco en la rápida y 12 en la lenta (3,5 % contra 43,5 %, 1 a 12,4).
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo: "de", "dos", "Entre", "Comercio,"/"comercio,").
const PANEL = 'rgba(10,14,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 63.8, color: PANEL, size: Math.max(20, fit(text, 46)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 68.0, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });
const SMALL = (text: string, y: number, at: any = 0, size = 20) => ({ type: 'tag' as const, text, at, x: 46, y, color: 'rgba(10,14,24,.78)', size });
const FU = [SMALL('FUENTE: INSTITUTO GINO GERMANI (UBA), 2.º TRIM. 2026', 71.6), SMALL('VÍA ÁMBITO E INFOBAE, 29/11/2026', 73.9)];

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const i = B.findIndex((x) => x.id === id); const e = B[i + 1] ? B[i + 1].start : (timing as any).duration; return e - B[i].start; };
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};

const PI = Math.PI;
const WORLD = (p: any = {}) => ({ type: 'world', p });
const SH = -0.08;
const GRAY7 = (at: number, step = 0.12) => [0, 2, 3, 5, 6, 8, 9].map((i, j) => [i, at + j * step]);
const HC = 2.2; // alto de la canasta ($1.500.000) en unidades
const KM = HC / 1500000;

// Balanza: inclinada hacia la canasta (platillo derecho abajo)
const TILT = 0.17;

export const BEATS: BeatSpec[] = [
  // 1. Siete de cada diez argentinos con trabajo ganan menos de un millón y medio por mes.
  { id: 'b01', set: 'room', cam: { from: [0.35, 2.6, 8.4], to: [0.0, 2.45, 7.7], look: [0, 0.75, -0.4], fov: 44, shift: SH }, keywords: ['7 de cada 10', '$1.500.000'],
    actors: [WORLD(),
      { type: 'row', pos: [-0.1, 0, 0], s: 0.6, p: { n: 10, rows: 2, gap: 0.92, rowGap: 1.1, fajo: true, gray: GRAY7(0.25, 0.13) } },
    ],
    overlays: [P1('7 DE CADA 10', 0), P2('GANAN MENOS DE $1.500.000', W('b01', '$1.500.000'))] },

  // 2. Era la canasta de una familia de cuatro, según un informe de la UBA.
  { id: 'b02', set: 'room', cam: { from: [-0.5, 2.6, 7.6], to: [0.0, 2.45, 7.0], look: [-0.1, 0.75, -0.5], fov: 44, shift: SH }, keywords: ['canasta', 'cuatro,', 'UBA.'],
    actors: [WORLD({ lamp: [0, -0.2] }),
      { type: 'table', pos: [-0.35, 0, -0.5], s: 0.75 },
      { type: 'cart', pos: [2.4, 0, 0.1], rot: [0, 0, 0], s: 0.7, move: { to: [0.95, 0, 0.1], at: W('b02', 'canasta') - 0.2, dur: 1.1 } },
      { type: 'fig', pos: [-0.75, 0, -1.42], s: 0.66, at: W('b02', 'familia'), enter: 'grow', p: { shirt: '#e0703a', hair: '#1f1a17' } },
      { type: 'fig', pos: [0.05, 0, -1.42], s: 0.66, at: W('b02', 'familia') + 0.15, enter: 'grow', p: { shirt: '#3fae6a', skin: '#c48d68', phase: 2 } },
      { type: 'fig', pos: [-1.4, 0, -0.55], rot: [0, 0.6, 0], s: 0.44, at: W('b02', 'cuatro,'), enter: 'grow', p: { shirt: '#e0b13a', hair: '#6b4a2a', phase: 1 } },
      { type: 'fig', pos: [-1.3, 0, 0.2], rot: [0, 0.9, 0], s: 0.42, at: W('b02', 'cuatro,') + 0.15, enter: 'grow', p: { shirt: '#d65a9a', skin: '#e3bb96', phase: 3 } },
    ],
    overlays: [P1('CANASTA BÁSICA TOTAL · 2 ADULTOS + 2 CHICOS', W('b02', 'canasta')), P2('2.º TRIMESTRE 2026', W('b02', 'cuatro,'), { out: W('b02', 'UBA.') }),
      P2('INSTITUTO GINO GERMANI · UBA', W('b02', 'UBA.')), ...FU] },

  // 3. Y entre los asalariados en blanco, casi seis de cada diez.
  { id: 'b03', set: 'room', cam: { from: [-0.45, 2.2, 8.2], to: [0.2, 2.3, 7.6], look: [0, 0.8, -0.4], fov: 44, shift: SH }, keywords: ['asalariados', 'blanco,', '6 de cada 10.'],
    actors: [WORLD({ lamp: [0, 0.2] }),
      { type: 'row', pos: [-0.1, 0, 0], s: 0.6, p: { n: 10, rows: 2, gap: 0.92, rowGap: 1.1, dress: 'tie', gray: [1, 2, 4, 6, 7, 9].map((i, j) => [i, W('b03', '6 de cada 10.') + j * 0.14]) } },
    ],
    overlays: [P1('ASALARIADOS FORMALES: 59%', W('b03', 'blanco,')), ...FU] },

  // 4. El informe compara el ingreso de una sola persona con la canasta de dos adultos y dos chicos.
  { id: 'b04', set: 'room', cam: { from: [0.0, 2.4, 6.6], to: [-0.1, 2.25, 6.0], look: [-0.1, 0.9, 0], fov: 44, shift: SH }, keywords: ['ingreso', 'persona', 'canasta', 'chicos.'],
    actors: [WORLD(),
      { type: 'bal', pos: [-0.1, 0, 0], s: 0.6, p: { fs: 0.5, left: 'one', right: 'family', tilt: [[0, 0], [W('b04', 'adultos'), 0], [W('b04', 'chicos.') + 0.2, TILT]] } },
    ],
    overlays: [P1('1 SUELDO', W('b04', 'persona')), P2('CANASTA DE 4', W('b04', 'chicos.')), ...FU] },

  // 5. Y no suma lo que ganan los demás.
  { id: 'b05', set: 'room', cam: { from: [-0.7, 2.3, 6.2], to: [-0.4, 2.2, 5.6], look: [-0.2, 0.85, 0], fov: 44, shift: SH }, keywords: ['suma', 'demás.'],
    actors: [WORLD(),
      { type: 'bal', pos: [0.05, 0, -0.4], s: 0.6, p: { fs: 0.5, left: 'one', right: 'family', tilt: [[0, TILT]] } },
      { type: 'fig', pos: [-1.35, 0, -0.1], rot: [0, 0.35, 0], s: 0.3, p: { shirt: '#8a64d6', hair: '#1f1a17', fajo: true, dim: W('b05', 'suma'), phase: 2 } },
    ],
    overlays: [P1('INGRESO INDIVIDUAL, NO DEL HOGAR', W('b05', 'suma')), ...FU] },

  // 6. Entre los no registrados, el 89%.
  { id: 'b06', set: 'room', cam: { from: [0.45, 1.8, 7.4], to: [0.1, 1.75, 6.8], look: [-0.05, 1.0, 0], fov: 44, shift: SH }, keywords: ['registrados,', '89%.'],
    actors: [WORLD(),
      { type: 'pbars', pos: [0.1, 0, 0], p: { H: 2.0, fs: 0.36, bars: [
        { x: -0.85, v: 59, c: '#5c8fe0', fig: { shirt: '#dfe7f2', pants: '#2b3140', tie: '#2a5db0' } },
        { x: 0.0, v: 89, c: '#e0703a', grow: [W('b06', 'registrados,'), W('b06', '89%.') - W('b06', 'registrados,') + 0.4], glow: W('b06', '89%.'), fig: { shirt: '#6f7a3a', helmet: '#f2c230', phase: 1 } },
        { x: 0.85, v: 0, c: '#d6a03a', fig: { shirt: '#b8743a', tool: true, phase: 2 } },
      ] } },
    ],
    overlays: [P1('ASALARIADOS INFORMALES: 89%', W('b06', '89%.')), ...FU] },

  // 7. Entre cuentapropistas de changas u oficios, el 85%.
  { id: 'b07', set: 'room', cam: { from: [-0.3, 1.8, 7.4], to: [0.1, 1.75, 6.8], look: [0.0, 1.0, 0], fov: 44, shift: SH }, keywords: ['cuentapropistas', 'oficios,', '85%.'],
    actors: [WORLD(),
      { type: 'pbars', pos: [0.1, 0, 0], p: { H: 2.0, fs: 0.36, bars: [
        { x: -0.85, v: 59, c: '#5c8fe0', fig: { shirt: '#dfe7f2', pants: '#2b3140', tie: '#2a5db0' } },
        { x: 0.0, v: 89, c: '#e0703a', fig: { shirt: '#6f7a3a', helmet: '#f2c230', phase: 1 } },
        { x: 0.85, v: 85, c: '#d6a03a', grow: [W('b07', 'cuentapropistas'), W('b07', '85%.') - W('b07', 'cuentapropistas') + 0.4], glow: W('b07', '85%.'), fig: { shirt: '#b8743a', tool: true, phase: 2 } },
      ] } },
    ],
    overlays: [P1('CUENTAPROPISTAS DE BAJA CALIFICACIÓN: 85%', W('b07', '85%.')), ...FU] },

  // 8. Un informal de la construcción cobra, en promedio, $762.000.
  { id: 'b08', set: 'room', cam: { from: [0.3, 1.1, 7.6], to: [0.0, 1.1, 7.0], look: [-0.15, 1.1, 0], fov: 44, shift: SH }, keywords: ['construcción', 'promedio,', '$762.000.'],
    actors: [WORLD({ lamp: [0, 1] }),
      { type: 'board', pos: [-0.15, 0, -0.7], p: { w: 3.4, h: 2.6, y: HC / 2, top: HC } },
      { type: 'ghost', pos: [-1.2, 0, 0], p: { h: HC, w: 0.55, d: 0.4 } },
      { type: 'stack', pos: [-0.3, 0, 0], p: { h: 762000 * KM, w: 0.55, d: 0.4, grow: [W('b08', 'construcción'), W('b08', '$762.000.') - W('b08', 'construcción') + 0.3] } },
      { type: 'fig', pos: [0.15, 0, 0.1], s: 0.36, p: { shirt: '#6f7a3a', helmet: '#f2c230' } },
    ],
    overlays: [P1('CONSTRUCCIÓN, SIN REGISTRAR: $762.000', W('b08', '$762.000.')), P2('PROMEDIO MENSUAL', DUR('b08') - 1.2), ...FU] },

  // 9. Uno del comercio, setecientos veintinueve mil: menos de la mitad.
  { id: 'b09', set: 'room', cam: { from: [-0.3, 1.1, 7.7], to: [0.1, 1.1, 7.1], look: [-0.1, 1.1, 0], fov: 44, shift: SH }, keywords: ['comercio,', '$729.000:', 'mitad.'],
    actors: [WORLD({ lamp: [0, 1] }),
      { type: 'board', pos: [-0.15, 0, -0.7], p: { w: 3.4, h: 2.6, y: HC / 2, top: HC, on: W('b09', 'mitad.') } },
      { type: 'ghost', pos: [-1.2, 0, 0], p: { h: HC, w: 0.55, d: 0.4, half: W('b09', 'mitad.') } },
      { type: 'stack', pos: [-0.3, 0, 0], p: { h: 762000 * KM, w: 0.55, d: 0.4 } },
      { type: 'fig', pos: [0.15, 0, 0.1], s: 0.36, p: { shirt: '#6f7a3a', helmet: '#f2c230' } },
      { type: 'stack', pos: [0.6, 0, 0], p: { h: 729000 * KM, w: 0.55, d: 0.4, grow: [W('b09', 'comercio,'), W('b09', '$729.000:') - W('b09', 'comercio,') + 0.6] } },
      { type: 'fig', pos: [1.05, 0, 0.1], s: 0.36, p: { shirt: '#c8475e', apron: '#f0e6d2', phase: 1 } },
    ],
    overlays: [P1('COMERCIO, SIN REGISTRAR: $729.000', W('b09', '$729.000:')), P2('MITAD DE LA CANASTA: $750.000', W('b09', 'mitad.')), ...FU] },

  // 10. Según Infobae, una economía de dos velocidades: finanzas, agro, minería y energía crecieron 6,4%.
  { id: 'b10', set: 'room', cam: { from: [0.15, 3.7, 6.0], to: [-0.15, 3.45, 5.4], look: [-0.15, 0.2, -1.1], fov: 44, shift: SH }, keywords: ['Infobae,', 'velocidades:', 'minería', '6,4%.'],
    actors: [WORLD({ open: true, lamp: [0, 0] }),
      { type: 'lanes', p: { narrow: { x: -0.85, w: 0.5 }, wide: { x: 0.55, w: 1.7 }, len: 5.3, z0: 1.6, glow: W('b10', 'velocidades:') } },
      { type: 'fig', pos: [-0.85, 0, 0.4], rot: [0, PI, 0], s: 0.42, p: { shirt: '#27b0c8', go: { at: W('b10', 'velocidades:'), v: 0.5, wf: 15 } } },
      ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => ({ type: 'fig', pos: [0.05 + c * 0.5, 0, 0.6 - r * 0.62] as [number, number, number], rot: [0, PI, 0] as [number, number, number], s: 0.42,
        p: { shirt: ['#c8475e', '#5c7fe0', '#6f7a3a', '#e0b13a'][r], helmet: r === 2 ? '#f2c230' : undefined, chef: r === 3, apron: r === 0 ? '#f0e6d2' : undefined, phase: r * 1.3 + c, go: { at: W('b10', 'velocidades:') + 0.2, v: 0.12, wf: 30 } } }))),
      { type: 'icon', pos: [-1.45, 0, 0.2], p: { kind: 'coins', at: W('b10', 'finanzas,') } },
      { type: 'icon', pos: [-1.45, 0, -0.6], p: { kind: 'wheat', at: W('b10', 'agro,') } },
      { type: 'icon', pos: [-1.45, 0, -1.4], p: { kind: 'rocks', at: W('b10', 'minería') } },
      { type: 'icon', pos: [-1.45, 0, -2.2], p: { kind: 'wind', at: W('b10', 'energía') } },
      { type: 'up', pos: [-0.85, 0, -3.35], p: { len: 0.6, at: W('b10', 'crecieron') } },
    ],
    overlays: [P1('«ECONOMÍA DE DOS VELOCIDADES» · INFOBAE', W('b10', 'velocidades:')), P2('FINANZAS, AGRO, MINERÍA, ENERGÍA: +6,4% (2025-2026)', W('b10', '6,4%.')), ...FU] },

  // 11. Pero dan apenas el 3,5% del empleo.
  { id: 'b11', set: 'room', cam: { from: [-0.85, 3.3, 5.2], to: [-0.65, 3.15, 4.7], look: [-0.35, 0.1, -1.3], fov: 44, shift: SH }, keywords: ['apenas', '3,5%'],
    actors: [WORLD({ open: true, lamp: [-0.5, 0] }),
      { type: 'lanes', p: { narrow: { x: -0.85, w: 0.5 }, wide: { x: 0.55, w: 1.7 }, len: 5.3, z0: 1.6, glow: 0 } },
      { type: 'fig', pos: [-0.85, 0, -0.6], rot: [0, PI, 0], s: 0.42, p: { shirt: '#27b0c8', glow: W('b11', '3,5%'), go: { at: -1, v: 0.5, wf: 15 } } },
      { type: 'up', pos: [-0.85, 0, -3.35], p: { len: 0.6 } },
      ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => ({ type: 'fig', pos: [0.05 + c * 0.5, 0, 0.2 - r * 0.62] as [number, number, number], rot: [0, PI, 0] as [number, number, number], s: 0.42,
        p: { shirt: ['#c8475e', '#5c7fe0', '#6f7a3a', '#e0b13a'][r], helmet: r === 2 ? '#f2c230' : undefined, chef: r === 3, apron: r === 0 ? '#f0e6d2' : undefined, phase: r * 1.3 + c, go: { at: -1, v: 0.12, wf: 30 } } }))),
      { type: 'icon', pos: [-1.45, 0, 0.2], p: { kind: 'coins' } },
      { type: 'icon', pos: [-1.45, 0, -0.6], p: { kind: 'wheat' } },
      { type: 'icon', pos: [-1.45, 0, -1.4], p: { kind: 'rocks' } },
      { type: 'icon', pos: [-1.45, 0, -2.2], p: { kind: 'wind' } },
    ],
    overlays: [P1('3,5% DE LOS OCUPADOS', W('b11', '3,5%')), ...FU] },

  // 12. Comercio, industria, construcción y gastronomía, el 43,5%.
  { id: 'b12', set: 'room', cam: { from: [1.1, 3.6, 5.2], to: [0.8, 3.4, 4.6], look: [0.35, 0.2, -1.0], fov: 44, shift: SH }, keywords: ['industria,', 'gastronomía,', '43,5%.'],
    actors: [WORLD({ open: true, lamp: [0.6, 0] }),
      { type: 'lanes', p: { narrow: { x: -0.85, w: 0.5 }, wide: { x: 0.55, w: 1.7 }, len: 5.3, z0: 1.6, glow: 0, wideGlow: W('b12', '43,5%.') } },
      { type: 'fig', pos: [-0.85, 0, 0.9], rot: [0, PI, 0], s: 0.42, p: { shirt: '#27b0c8', go: { at: -1, v: 0.5, wf: 15 } } },
      { type: 'up', pos: [-0.85, 0, -3.35], p: { len: 0.6 } },
      ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => ({ type: 'fig', pos: [0.05 + c * 0.5, 0, -0.25 - r * 0.62] as [number, number, number], rot: [0, PI, 0] as [number, number, number], s: 0.42,
        p: { shirt: ['#c8475e', '#5c7fe0', '#6f7a3a', '#e0b13a'][r], helmet: r === 2 ? '#f2c230' : undefined, chef: r === 3, apron: r === 0 ? '#f0e6d2' : undefined, phase: r * 1.3 + c, go: { at: -1, v: 0.12, wf: 30 },
          glow: [W('b12', 'Comercio,'), W('b12', 'industria,'), W('b12', 'construcción'), W('b12', 'gastronomía,')][r] } }))),
    ],
    overlays: [P1('COMERCIO, INDUSTRIA, CONSTRUCCIÓN,', W('b12', 'construcción')), P2('HOTELES Y GASTRONOMÍA: 43,5% DE LOS OCUPADOS', W('b12', '43,5%.')), ...FU] },

  // 13. Un sueldo contra la canasta de cuatro: siete de cada diez no llegan.
  { id: 'b13', set: 'room', cam: { from: [0.3, 2.9, 8.0], to: [-0.05, 2.75, 7.4], look: [-0.1, 0.45, -0.5], fov: 44, shift: SH }, keywords: ['sueldo', 'cuatro:', '7 de cada 10'],
    actors: [WORLD(),
      { type: 'bal', pos: [-0.1, 0, -1.3], s: 0.6, p: { fs: 0.5, left: 'one', right: 'family', tilt: [[0, 0], [W('b13', 'contra'), 0], [W('b13', 'cuatro:') + 0.2, TILT]] } },
      { type: 'row', pos: [-0.1, 0, 0.7], s: 0.42, p: { n: 10, rows: 2, gap: 0.92, rowGap: 1.1, fajo: true, gray: GRAY7(W('b13', '7 de cada 10'), 0.12) } },
    ],
    overlays: [P1('1 SUELDO VS. CANASTA DE 4', W('b13', 'cuatro:')), P2('7 DE CADA 10', W('b13', '7 de cada 10')), ...FU] },

  // 14. ¿En tu rubro se nota? Contalo abajo.
  { id: 'b14', set: 'room', cam: { from: [0.0, 2.3, 8.2], to: [0.0, 2.15, 7.6], look: [0, 0.7, 0], fov: 44, shift: SH }, keywords: ['rubro', 'Contalo'],
    actors: [WORLD(),
      ...[
        { x: -1.3, z: -0.2, p: { shirt: '#c8475e', apron: '#f0e6d2' } },
        { x: -0.65, z: 0.15, p: { shirt: '#6f7a3a', helmet: '#f2c230' } },
        { x: 0, z: 0.3, p: { shirt: '#2f8fd8', seq: [[0, 'idle'], [W('b14', 'Contalo'), 'wave']] } },
        { x: 0.65, z: 0.15, p: { shirt: '#f4f4f4', chef: true, pants: '#333842' } },
        { x: 1.3, z: -0.2, p: { shirt: '#dfe7f2', pants: '#2b3140', tie: '#2a5db0' } },
      ].flatMap((f, i) => [
        { type: 'fig', pos: [f.x, 0, f.z] as [number, number, number], rot: [0, -f.x * 0.25, 0] as [number, number, number], s: 0.6, p: { phase: i * 0.9, ...f.p } },
        { type: 'halo', pos: [f.x, 0, f.z] as [number, number, number], p: { r: 0.3, at: W('b14', 'rubro') + i * 0.12 } },
      ]),
    ],
    overlays: [P1('¿EN TU RUBRO SE NOTA?', W('b14', 'rubro')), ...FU] },
];
