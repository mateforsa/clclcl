import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto (efeméride, no es serie). Look propio: Buenos Aires, diciembre de 2001, de noche: frente de banco con persiana,
// fila en la vereda, cajero sin marca, cartel de tope sin texto (disco rojo con barra blanca).
// Imagen que abre y cierra: la fila frente al cajero con el cartel de tope (planos 1 y 15).
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px). Sin carteles 3D, sin logos.
// Barras a escala: 0,00009 u por millón de dólares (18.000 M = 1,62 u). Escala de la gente: 1 u = 4 m.
// Nada aparece con `pop`: todo crece o se funde dentro del prop (enter 'none').
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo).
const PANEL = 'rgba(10,14,24,.9)';
const fit = (text: string, max: number, px = 800) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 66.5, color: PANEL, size: Math.max(20, fit(text, 46)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 50, y: 70.6, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });
const SMALL = (text: string, y: number, at: any = 0, size = 22) => ({ type: 'tag' as const, text, at, x: 50, y, color: 'rgba(10,14,24,.8)', size });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const i = B.findIndex((x) => x.id === id); const e = B[i + 1] ? B[i + 1].start : (timing as any).duration; return e - B[i].start; };
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};

const PI = Math.PI;
const N = 'none' as const;
const CALLE = { type: 'world', p: { mode: 'calle' } };
const INTERIOR = { type: 'world', p: { mode: 'interior' } };
const MESA = { type: 'world', p: { mode: 'mesa' } };
const MESA_LEJOS = { type: 'world', p: { mode: 'mesa', fogNear: 9, fogFar: 20 } };
const K = 0.00009;
const FZ = -0.55; // frente del banco
const GREEN = '#4f9a5a', PESO = '#6f9fd8', RED = '#e0453a', CYAN = '#27e0d8', GOLD = '#ffb52e';
const FUENTE = SMALL('FUENTES: CLARÍN Y PERFIL', 73.6);

// Fila frente al cajero (planos 1 y 15): el primero queda a 0,14 u del cajero, nadie se superpone.
const QUEUE = (o: any = {}) => ({ type: 'queue', pos: [0.28, 0, FZ + 0.42] as any, enter: N, p: { n: 7, gap: 0.19, face: PI / 2, ...o } });
const ATM = (o: any = {}) => ({ type: 'atm', pos: [0.6, 0, FZ + 0.08] as any, enter: N, p: { ...o } });

export const BEATS: BeatSpec[] = [
  // 1. Diciembre de 2001. Desde el lunes, nadie puede sacar más de 250 pesos por semana de su cuenta.
  { id: 'b01', set: 'room', cam: { from: [-0.2, 0.62, 2.4], to: [0.05, 0.58, 2.05], look: [-0.05, 0.3, FZ + 0.3], fov: 44, shift: -0.06 }, keywords: ['Diciembre', '250', 'semana'],
    actors: [CALLE,
      { type: 'shutter', pos: [-0.95, 0, FZ + 0.01], enter: N, p: { w: 0.7, h: 0.62, kf: [[0, 0.35], [W('b01', 'nadie'), 0.35], [W('b01', 'nadie') + 1.2, 0.8]] } },
      ATM({ cash: W('b01', 'sacar') }),
      QUEUE({ inch: [[0, -0.05], [DUR('b01'), 0]] }),
      { type: 'tope', pos: [0.92, 0, FZ + 0.25], enter: N, p: { at: W('b01', '250') } },
    ],
    overlays: [P1('DICIEMBRE 2001', 0.1), P2('250 POR SEMANA', W('b01', '250'))] },

  // 2. O 250 dólares.
  { id: 'b02', set: 'room', cam: { from: [0.25, 0.62, 1.7], to: [0.1, 0.56, 1.45], look: [0, 0.27, 0], fov: 44, shift: -0.06 }, keywords: ['250', 'dólares.'],
    actors: [INTERIOR,
      { type: 'counter', pos: [0, 0, -0.25], enter: N, p: { w: 2.4 } },
      { type: 'bills', pos: [-0.22, 0.26, -0.25], enter: N, p: { n: 3, h: 5, c: PESO } },
      { type: 'bills', pos: [0.22, 0.26, -0.25], enter: N, p: { n: 3, h: 5, c: GREEN, at: W('b02', 'dólares.') - 0.2, dur: 0.6 } },
    ],
    overlays: [P1('$250 O US$ 250', 0.05)] },

  // 3. Lo anuncia Domingo Cavallo el sábado 1 de diciembre.
  { id: 'b03', set: 'room', cam: { from: [-0.149, 1.034, 2.678], to: [0, 0.96, 2.43], look: [0, 0.34, -0.05], fov: 44, shift: -0.06 }, keywords: ['Domingo', 'Cavallo', 'sábado'],
    actors: [INTERIOR,
      { type: 'fig', pos: [0, 0, -0.12], enter: N, p: { shirt: '#2c3446', pants: '#23262e', hair: '#8a8a8a', seq: [[0, 'idle'], [W('b03', 'anuncia'), 'talk'], [W('b03', 'diciembre.'), 'idle']] } },
      { type: 'podium', pos: [0, 0, 0.05], enter: N },
    ],
    overlays: [P1('DOMINGO CAVALLO', W('b03', 'Domingo')), P2('SÁBADO 1/12/2001', W('b03', 'sábado'))] },

  // 4. Se cumplen 25 años del corralito.
  { id: 'b04', set: 'room', cam: { from: [0.109, 1.115, 2.052], to: [0, 1.06, 1.87], look: [0, 0.15, 0.05], fov: 44, shift: -0.06 }, keywords: ['25', 'corralito.'],
    actors: [MESA,
      { type: 'bills', pos: [0, 0, -0.05], enter: N, p: { n: 9, h: 4, c: GREEN, gap: 0.13 } },
      { type: 'fence', pos: [0, 0, 0.08], enter: N, p: { w: 0.62, d: 0.55, at: W('b04', 'corralito.') - 0.15 } },
    ],
    overlays: [P1('25 AÑOS DEL CORRALITO', 0.1)] },

  // 5. En 2001 se habían retirado unos 18.000 millones de dólares, según los números de los diarios de la época.
  { id: 'b05', set: 'room', cam: { from: [0.468, 1.774, 8.58], to: [0, 1.54, 7.8], look: [0, 1.15, 0], fov: 44, shift: -0.06 }, keywords: ['retirado', '18.000', 'época.'],
    actors: [MESA_LEJOS,
      { type: 'xbars', pos: [0, 0, 0], enter: N, p: { k: K, bars: [{ x: 0, v: 18000, c: GREEN, grow: 0, dur: W('b05', 'millones') }] } },
    ],
    overlays: [P1('US$ 18.000 MILLONES RETIRADOS EN 2001', W('b05', '18.000')), P2('SEGÚN DIARIOS DE LA ÉPOCA', W('b05', 'según')), FUENTE] },

  // 6. Solo entre el 28 y el 30 de noviembre se fueron cerca de 3.600 millones.
  { id: 'b06', set: 'room', cam: { from: [-0.468, 1.774, 8.58], to: [0, 1.54, 7.8], look: [0, 1.15, 0], fov: 44, shift: -0.06 }, keywords: ['28', '30', '3.600'],
    actors: [MESA_LEJOS,
      { type: 'xbars', pos: [0, 0, 0], enter: N, p: { k: K, bars: [{ x: 0, v: 18000, c: GREEN, hl: { v: 3600, at: W('b06', '28'), c: CYAN } }] } },
    ],
    overlays: [P1('28 AL 30 DE NOVIEMBRE', W('b06', '28')), P2('US$ 3.600 MILLONES', W('b06', '3.600')), FUENTE] },

  // 7. Y en dos meses, las reservas del Banco Central habían bajado 8.000 millones de dólares.
  { id: 'b07', set: 'room', cam: { from: [0.244, 1.078, 4.466], to: [0, 0.956, 4.06], look: [0, 0.55, 0], fov: 44, shift: -0.06 }, keywords: ['reservas', 'Central', '8.000'],
    actors: [MESA,
      { type: 'xbars', pos: [-0.2, 0, 0], enter: N, p: { k: K, bars: [{ x: 0, v: 8000, c: RED, grow: 0.1, dur: W('b07', '8.000') }] } },
      { type: 'arrow2', pos: [0.32, 0.05, 0], at: W('b07', 'bajado'), enter: N, p: { down: true, len: 0.45 } },
    ],
    overlays: [P1('RESERVAS: -US$ 8.000 MILLONES', W('b07', 'reservas')), P2('EN DOS MESES', W('b07', 'bajado')), FUENTE] },

  // 8. La medida buscaba frenar esa caída y sostener el uno a uno.
  { id: 'b08', set: 'room', cam: { from: [-0.142, 0.883, 2.596], to: [0, 0.812, 2.36], look: [0, 0.34, 0], fov: 44, shift: -0.06 }, keywords: ['frenar', 'sostener'],
    actors: [MESA,
      { type: 'balance', pos: [0, 0, 0], enter: N, p: { at: W('b08', 'sostener') } },
    ],
    overlays: [P1('1 PESO = 1 DÓLAR', W('b08', 'uno'))] },

  // 9. Entra en vigencia el lunes 3.
  { id: 'b09', set: 'room', cam: { from: [0.17, 0.941, 3.124], to: [0, 0.856, 2.84], look: [0, 0.43, 0], fov: 44, shift: -0.06 }, keywords: ['vigencia', 'lunes'],
    actors: [INTERIOR,
      { type: 'counter', pos: [0, 0, -0.35], enter: N, p: { w: 2.4 } },
      { type: 'cal2', pos: [0, 0, 0], rot: [-0.12, 0, 0], enter: N, p: { hl: 1 * 7 + 0, at: W('b09', 'lunes') } },
    ],
    overlays: [P1('LUNES 3/12/2001', W('b09', 'lunes'))] },

  // 10. El efectivo queda limitado, pero las transferencias dentro del sistema no tienen tope.
  { id: 'b10', set: 'room', cam: { from: [-0.2, 0.62, 2.2], to: [0.05, 0.58, 1.95], look: [0, 0.3, FZ + 0.3], fov: 44, shift: -0.06 }, keywords: ['efectivo', 'transferencias', 'tope.'],
    actors: [CALLE,
      { type: 'atm', pos: [-0.45, 0, FZ + 0.08], enter: N, p: { cash: W('b10', 'efectivo') } },
      { type: 'tope', pos: [-0.12, 0, FZ + 0.25], enter: N, p: { at: W('b10', 'limitado,') } },
      { type: 'front', pos: [0.2, 0, FZ + 0.12], s: 0.6, enter: N, p: { w: 0.5, h: 0.5 } },
      { type: 'front', pos: [0.62, 0, FZ + 0.12], s: 0.6, enter: N, p: { w: 0.5, h: 0.5 } },
      { type: 'packets', pos: [0.41, 0.32, FZ + 0.3], enter: N, p: { x0: -0.2, x1: 0.2, hy: 0.15, at: W('b10', 'transferencias') - 0.6, n: 5, speed: 0.9 } },
    ],
    overlays: [P1('EFECTIVO: CON TOPE', W('b10', 'efectivo')), P2('TRANSFERENCIAS: SIN TOPE', W('b10', 'transferencias'))] },

  // 11. El mercado de cambios se cierra y se restringen los giros al exterior.
  { id: 'b11', set: 'room', cam: { from: [0.3, 0.62, 2.2], to: [0.08, 0.58, 1.95], look: [0, 0.3, FZ + 0.3], fov: 44, shift: -0.06 }, keywords: ['cambios', 'cierra', 'giros'],
    actors: [CALLE,
      { type: 'front', pos: [-0.35, 0, FZ + 0.12], enter: N, p: { w: 0.7, h: 0.55, c: '#7c6f62', kf: [[0, 0.2], [W('b11', 'cierra'), 0.2], [W('b11', 'cierra') + 0.8, 1]] } },
      { type: 'packets', pos: [0.45, 0.02, FZ + 0.45], enter: N, p: { x0: -0.2, x1: 0.7, hy: 0.05, n: 5, speed: 0.6, at: -2, stop: W('b11', 'restringen') + 0.3 } },
      { type: 'gate', pos: [0.48, 0, FZ + 0.38], enter: N, p: { at: W('b11', 'restringen'), len: 0.4 } },
    ],
    overlays: [P1('MERCADO DE CAMBIOS: CERRADO', W('b11', 'cierra'))] },

  // 12. Iba a durar 90 días.
  { id: 'b12', set: 'room', cam: { from: [-0.21, 1.045, 3.85], to: [0, 0.94, 3.5], look: [0, 0.59, 0], fov: 44, shift: -0.06 }, keywords: ['90', 'días.'],
    actors: [MESA,
      { type: 'days', pos: [0, 0.05, 0], enter: N, p: { n0: 30, n1: 90, cols: 25, at: 0, dur: W('b12', '90') + 0.3, c2: GOLD } },
    ],
    overlays: [P1('90 DÍAS', W('b12', '90'))] },

  // 13. Duró un año.
  { id: 'b13', set: 'room', cam: { from: [0.21, 1.045, 3.85], to: [0, 0.94, 3.5], look: [0, 0.59, 0], fov: 44, shift: -0.06 }, keywords: ['año.'],
    actors: [MESA,
      { type: 'days', pos: [0, 0.05, 0], enter: N, p: { n0: 90, n1: 365, cols: 25, at: 0, dur: 0.85 } },
    ],
    overlays: [P1('1 AÑO', 0.05)] },

  // 14. 25 años después, Cavallo le dice a Clarín que el corralito no fue lo que embromó a los depositantes, sino la pesificación.
  { id: 'b14', set: 'room', cam: { from: [0.07, 1.03, 2.7], to: [-0.08, 0.955, 2.45], look: [-0.08, 0.33, -0.05], fov: 44, shift: -0.06 }, keywords: ['Cavallo', 'Clarín', 'depositantes,', 'pesificación.'],
    actors: [INTERIOR,
      { type: 'fig', pos: [-0.35, 0, -0.1], rot: [0, 0.35, 0], enter: N, p: { shirt: '#2c3446', pants: '#23262e', hair: '#d8d8d8', seq: [[0, 'idle'], [W('b14', 'dice'), 'talk'], [W('b14', 'pesificación.') + 0.5, 'idle']] } },
      { type: 'bills', pos: [0.18, 0, -0.1], enter: N, p: { n: 6, h: 4, c: GREEN, gap: 0.13, to: [[0, 0], [W('b14', 'pesificación.'), 0], [W('b14', 'pesificación.') + 0.8, 1]] } },
      { type: 'fence', pos: [0.18, 0, -0.035], enter: N, p: { w: 0.46, d: 0.36, at: W('b14', 'corralito') } },
    ],
    overlays: [SMALL('DOMINGO CAVALLO A CLARÍN, 2026', 73.6, W('b14', 'Clarín')), P1('“EL CORRALITO NO FUE LO QUE EMBROMÓ', W('b14', 'corralito'), { size: 26 }), P2('A LOS DEPOSITANTES, SINO LA PESIFICACIÓN”', W('b14', 'depositantes,'), { size: 26 })] },

  // 15. 250 pesos por semana, durante un año.
  { id: 'b15', set: 'room', cam: { from: [0.15, 0.6, 2.1], to: [-0.15, 0.64, 2.45], look: [-0.05, 0.3, FZ + 0.3], fov: 44, shift: -0.06 }, keywords: ['250', 'semana,', 'año.'],
    actors: [CALLE,
      { type: 'shutter', pos: [-0.95, 0, FZ + 0.01], enter: N, p: { w: 0.7, h: 0.62, down: 0.8 } },
      ATM({ cash: W('b15', 'pesos'), cashC: PESO }),
      QUEUE({ seed: 5, inch: [[0, -0.04], [DUR('b15'), 0]] }),
      { type: 'tope', pos: [0.92, 0, FZ + 0.25], enter: N },
    ],
    overlays: [P1('250 POR SEMANA', 0.05), P2('1 AÑO', W('b15', 'durante'))] },

  // 16. ¿Vos o tu familia lo vivieron? Contá en los comentarios qué pasó con tu plata.
  { id: 'b16', set: 'room', cam: { from: [-0.134, 0.855, 2.464], to: [0, 0.788, 2.24], look: [0, 0.34, 0], fov: 44, shift: -0.06 }, keywords: ['familia', 'comentarios', 'plata.'],
    actors: [CALLE,
      { type: 'fig', pos: [-0.12, 0, 0], enter: N, p: { face: 0, shirt: '#c2553f', hair: '#5a3a22', phase: 1 } },
      { type: 'fig', pos: [0.12, 0, 0], s: 0.9, enter: N, p: { face: 0, shirt: '#6b8f4e', hair: '#3d2a18', phase: 2.5, seq: [[0, 'idle'], [W('b16', 'Contá'), 'hand'], [W('b16', 'pasó'), 'idle']] } },
      { type: 'tope', pos: [0.45, 0, -0.3], enter: N },
    ],
    overlays: [P1('¿LO VIVISTE? CONTALO ABAJO', W('b16', '¿Vos'))] },
];
