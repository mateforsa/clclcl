import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto. Look: salón oscuro. Imagen que abre y cierra: 100 muñequitos, 3 dorados (los que pagan).
// Textos 2D = solo los de "## Placas por plano" (tags, borde inferior <= 1450 px, fuente >= 22 px). Sin carteles 3D, sin logos, sin caras.
// Anclas con W() = palabra EXACTA del timing.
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

const PI = Math.PI;
const WORLD = (p: any = {}) => ({ type: 'world', p });
const SH = -0.08;
const GOLD3 = [44, 55, 63];          // los 3 que pagan (centro de la grilla)
const CAMS = { look: [0.0, 0.45, 0.0] as [number, number, number], fov: 44, shift: SH };

export const BEATS: BeatSpec[] = [
  // 1. Solo 3 de cada 100 estadounidenses pagan por usar inteligencia artificial.
  { id: 'b01', set: 'room', cam: { from: [0.5, 2.6, 6.6], to: [0.0, 2.3, 5.8], look: [0, 0.2, -1.4], fov: 44, shift: SH }, keywords: ['3', 'estadounidenses'],
    actors: [WORLD(),
      { type: 'grid', pos: [0, 0, 0], p: { gold: GOLD3, goldAt: W('b01', '3') } },
    ],
    overlays: [P1('3 DE CADA 100', W('b01', '3'))] },

  // 2. Los otros 97 no ponen un peso.
  { id: 'b02', set: 'room', cam: { from: [-1.0, 1.7, 4.6], to: [-0.4, 1.6, 4.0], look: [0, 0.2, -1.4], fov: 44, shift: SH }, keywords: ['97', 'peso.'],
    actors: [WORLD(),
      { type: 'grid', pos: [0, 0, 0], p: { gold: GOLD3, dimAt: W('b02', '97') } },
      { type: 'coins', pos: [1.05, 0, -1.3], p: { n: 7, from: 1, at: 0.1, dur: 1.2 } },
    ],
    overlays: [P1('97 NO PAGAN', W('b02', '97'))] },

  // 3. Lo midió la escuela de negocios de Harvard, en abril de 2026.
  { id: 'b03', set: 'room', cam: { from: [0.7, 1.9, 7.4], to: [0.2, 1.8, 6.8], look: [0, 1.15, 0], fov: 44, shift: SH }, keywords: ['negocios', 'Harvard,'],
    actors: [WORLD({ lamp: [0, 1.2] }),
      { type: 'school', pos: [0, 0, -0.6] },
      { type: 'tree', pos: [-1.45, 0, -0.2], s: 1.1 },
      { type: 'tree', pos: [1.45, 0, -0.3] },
      { type: 'fig', pos: [-0.9, 0, 0.7], rot: [0, PI / 2, 0], s: 0.45, p: { shirt: '#8a64d6', go: { at: 0, v: 0.35 } } },
    ],
    overlays: [P1('HARVARD BUSINESS SCHOOL', W('b03', 'Harvard,')), P2('ABRIL DE 2026', W('b03', 'abril'))] },

  // 4. Según el estudio, el 2,9 por ciento paga al menos un servicio grande de inteligencia artificial generativa.
  { id: 'b04', set: 'room', cam: { from: [-0.6, 2.0, 6.4], to: [0.0, 1.85, 5.7], ...CAMS }, keywords: ['2,9', 'servicio', 'generativa.'],
    actors: [WORLD(),
      { type: 'meter', pos: [-0.3, 0, 0], p: { H: 1.3, w: 0.6, c: GOLDC(), from: 0.0, to: 0.029, at: W('b04', '2,9'), dur: 0.6 } },
      { type: 'fig', pos: [-0.95, 0, 0.3], s: 0.5, p: { shirt: '#e0b13a', fajo: true } },
      { type: 'orb', pos: [0.7, 0, -0.1], p: { c: '#27e0d8', h: 0.3, rise: { at: W('b04', 'servicio'), h: 0.35 } } },
    ],
    overlays: [P1('2,9%', W('b04', '2,9')), P2('CONSUMIDORES DE EE.UU.', W('b04', 'paga'))] },

  // 5. Generativa es la que te escribe un texto o te arma una imagen.
  { id: 'b05', set: 'room', cam: { from: [0.5, 1.8, 6.4], to: [-0.1, 1.7, 5.8], ...CAMS }, keywords: ['texto', 'imagen.'],
    actors: [WORLD(),
      { type: 'orb', pos: [0, 0, -0.5], p: { c: '#27e0d8', h: 0.5 } },
      { type: 'lectern', pos: [-0.8, 0, 0.1], rot: [0, 0.3, 0], p: { at: W('b05', 'escribe') } },
      { type: 'easel', pos: [0.8, 0, 0.1], rot: [0, -0.3, 0], p: { at: W('b05', 'arma') } },
    ],
    overlays: [P1('IA GENERATIVA', 0.05), P2('ESCRIBE TEXTOS, ARMA IMÁGENES', W('b05', 'escribe'))] },

  // 6. Pagan más los jóvenes y los que más ganan.
  { id: 'b06', set: 'room', cam: { from: [-0.4, 1.7, 5.8], to: [0.2, 1.6, 5.3], ...CAMS }, keywords: ['jóvenes', 'ganan.'],
    actors: [WORLD(),
      { type: 'fig', pos: [-0.6, 0, 0], s: 0.55, p: { shirt: '#2fb5b0', hair: '#1f1a17', seq: [[0, 'idle'], [W('b06', 'jóvenes'), 'wave']] } },
      { type: 'fig', pos: [0.35, 0, 0], s: 0.55, p: { shirt: '#dfe7f2', tie: '#c0392b', pants: '#2b3140', hair: '#8a7a6a', phase: 1.3 } },
      { type: 'coins', pos: [0.95, 0, 0.1], p: { n: 9, from: 2, at: W('b06', 'ganan.') - 0.2, dur: 0.8 } },
    ],
    overlays: [P1('MÁS JÓVENES · MÁS INGRESOS', W('b06', 'jóvenes'))] },

  // 7. Pero el número más fuerte es otro.
  { id: 'b07', set: 'room', cam: { from: [0.8, 1.7, 5.4], to: [0.2, 1.6, 4.9], ...CAMS }, keywords: ['número', 'fuerte'],
    actors: [WORLD(),
      { type: 'meter', pos: [-0.45, 0, 0], p: { H: 1.0, w: 0.55, c: GOLDC(), from: 0.04, to: 1.0, at: 0.1, dur: 1.4 } },
      { type: 'meter', pos: [0.45, 0, 0], p: { H: 1.0, w: 0.55, c: '#27e0d8', from: 0.04, to: 1.0, at: W('b07', 'fuerte') - 0.4, dur: 1.2 } },
    ] },

  // 8. Si el precio sube un 10 por ciento, la demanda cae un 46 por ciento.
  { id: 'b08', set: 'room', cam: { from: [-0.6, 1.8, 5.6], to: [0.0, 1.7, 5.0], ...CAMS }, keywords: ['precio', 'demanda', '46'],
    actors: [WORLD(),
      { type: 'meter', pos: [-0.5, 0, 0], p: { H: 0.95, w: 0.6, c: GOLDC(), from: 1.0, to: 1.1, at: W('b08', 'sube'), dur: 0.6 } },
      { type: 'meter', pos: [0.5, 0, 0], p: { H: 0.95, w: 0.6, c: '#27e0d8', from: 1.0, to: 0.54, at: W('b08', 'cae'), dur: 0.8 } },
    ],
    overlays: [P1('PRECIO +10%', W('b08', 'precio')), P2('DEMANDA −46%', W('b08', 'demanda'), { size: 34 })] },

  // 9. Una suba chica, y casi la mitad se va.
  { id: 'b09', set: 'room', cam: { from: [0.3, 2.0, 6.2], to: [-0.1, 1.85, 5.8], ...CAMS }, keywords: ['chica,', 'mitad'],
    actors: [WORLD({ lamp: [0, 0.8] }),
      // 5 se quedan mirando a cámara; 5 (los de afuera de cada fila) salen caminando por los costados antes de 36,0 s.
      ...[[0, 0.5, 0], [-1.0, -0.3, 0], [-0.5, -0.3, 0], [0, -0.3, 0], [0.5, -0.3, 0],
          [-0.45, 0.5, -1], [-0.9, 0.5, -1], [0.45, 0.5, 1], [0.9, 0.5, 1], [1.0, -0.3, 1]].map(([x, z, dir], i) => ({ type: 'fig', pos: [x, 0, z] as any,
        rot: [0, dir === 0 ? 0 : (dir * PI) / 2, 0] as any, s: 0.45,
        p: { shirt: ['#2f8fd8', '#e0703a', '#3fae6a', '#c8475e', '#8a64d6', '#e0b13a', '#2fb5b0', '#d65a9a', '#5c7fe0', '#b8743a'][i], phase: i,
          go: dir === 0 ? undefined : { at: W('b09', 'chica,') + 0.2, v: 2.3 } } })),
    ],
    overlays: [P1('CASI LA MITAD', W('b09', 'mitad'))] },

  // 10. Según los autores, la gente ve a estos servicios cada vez más parecidos.
  { id: 'b10', set: 'room', cam: { from: [-0.7, 1.9, 6.0], to: [0.0, 1.8, 5.4], ...CAMS }, keywords: ['autores,', 'parecidos.'],
    actors: [WORLD(),
      ...['#ff6b6b', '#ffb52e', '#3fd17a', '#8a64d6'].map((c, i) => ({ type: 'orb', pos: [-0.9 + i * 0.6, 0, -0.2] as any,
        p: { c, cTo: '#27e0d8', cAt: W('b10', 'parecidos.') - 0.6 + i * 0.12, h: 0.45 + (i % 2) * 0.15 } })),
    ],
    overlays: [P1('SEGÚN LOS AUTORES', W('b10', 'autores,'))] },

  // 11. Si uno sube, te pasás a otro.
  { id: 'b11', set: 'room', cam: { from: [0.5, 1.8, 6.2], to: [-0.1, 1.7, 5.7], ...CAMS }, keywords: ['sube,', 'pasás'],
    actors: [WORLD(),
      { type: 'orb', pos: [-0.65, 0, -0.4], p: { c: '#27e0d8', h: 0.45 } },
      { type: 'orb', pos: [0.75, 0, -0.4], p: { c: '#27e0d8', h: 0.45 } },
      { type: 'up', pos: [-1.05, 0, -0.4], s: 0.6, p: { len: 0.9, at: W('b11', 'sube,'), c: '#ff5a5a' } },
      { type: 'fig', pos: [-0.5, 0, 0.35], rot: [0, PI / 2, 0], s: 0.5, p: { shirt: '#e0703a', go: { at: W('b11', 'pasás') - 0.15, v: 1.3 } } },
    ] },

  // 12. Por eso a las empresas les va a costar subir precios, salvo que un modelo quede muy por encima del resto.
  { id: 'b12', set: 'room', cam: { from: [-0.5, 2.0, 6.2], to: [0.2, 1.85, 5.6], ...CAMS }, keywords: ['precios,', 'encima'],
    actors: [WORLD(),
      { type: 'ceil', pos: [0, 0, 0], p: { w: 3.0, h: 0.85 } },
      ...[0, 1, 2, 3].map((i) => ({ type: 'orb', pos: [-0.9 + i * 0.6, 0, 0] as any,
        p: { c: '#27e0d8', cTo: i === 2 ? GOLDC() : undefined, cAt: W('b12', 'encima') - 0.3, h: 0.3, rise: i === 2 ? { at: W('b12', 'modelo'), h: 0.42, dur: 1.4 } : undefined } })),
    ],
    overlays: [P1('TECHO A LOS PRECIOS', W('b12', 'precios,'))] },

  // 13. Tres de cada cien pagan, y casi la mitad se iría por un 10 por ciento más.
  { id: 'b13', set: 'room', cam: { from: [-0.4, 2.4, 6.4], to: [0.3, 2.2, 5.7], look: [0, 0.2, -1.4], fov: 44, shift: SH }, keywords: ['Tres', 'mitad'],
    actors: [WORLD(),
      { type: 'grid', pos: [0, 0, 0], p: { gold: GOLD3, dimAt: W('b13', 'pagan,') } },
    ],
    overlays: [P1('3 DE CADA 100', W('b13', 'Tres')), P2('+10% → −46%', W('b13', 'mitad'), { size: 34 })] },

  // 14. ¿Cuánto pagarías por mes antes de pasarte a una gratis? Escribí el número.
  { id: 'b14', set: 'room', cam: { from: [0.5, 1.7, 5.6], to: [-0.1, 1.6, 5.1], ...CAMS }, keywords: ['mes', 'gratis?', 'número.'],
    actors: [WORLD(),
      { type: 'fig', pos: [0, 0, 0.1], s: 0.55, p: { shirt: '#2f8fd8', seq: [[0, 'idle'], [W('b14', 'Escribí') , 'wave']] } },
      { type: 'coins', pos: [-0.75, 0, 0], p: { n: 8, from: 1, at: W('b14', 'mes') - 0.3, dur: 1.4 } },
      { type: 'orb', pos: [0.8, 0, -0.2], p: { c: '#27e0d8', h: 0.35 } },
    ],
    overlays: [P1('¿CUÁNTO PAGARÍAS POR MES?', W('b14', 'pagarías'))] },
];

function GOLDC() { return '#ffb52e'; }
