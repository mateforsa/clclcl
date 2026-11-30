import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto (no es serie). Look propio: bóveda/depósito de acero con una tarima donde se arma una pila de cuatro bloques
// (a escala entre sí: 1.200 / 1.000 / 300 / 1.800) y una balanza con una hoja de calendario de enero. Nunca se muestra un total.
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px). Sin carteles 3D, sin logos.
// "ESQUEMA, NO A ESCALA" (plano 9) no va: los bloques SÍ están a escala entre sí y no hay línea de meta.
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo: "1.200", "1.000", "1.800", "300", "4.370", "4.300").
const PANEL = 'rgba(10,14,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 66.2, color: PANEL, size: Math.max(20, fit(text, 46)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 70.5, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });
const SMALL = (text: string, y: number, at: any = 0, size = 20) => ({ type: 'tag' as const, text, at, x: 46, y, color: 'rgba(10,14,24,.78)', size });
const FU = SMALL('FUENTE: LA NACIÓN, 27/11/2026 · INFOBAE, 28/11/2026', 73.9);

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const i = B.findIndex((x) => x.id === id); const e = B[i + 1] ? B[i + 1].start : (timing as any).duration; return e - B[i].start; };
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};

const SX = 0.25; // x de la pila
const VAULT = (p: any = {}) => ({ type: 'vault', p: { shelves: true, lamp: [SX, 0.5], ...p } });
const STACK = (p: any = {}, x = SX) => ({ type: 'stack', pos: [x, 0, 0] as [number, number, number], p });

export const BEATS: BeatSpec[] = [
  // 1. «Algunos hacen la cuenta mal». Lo dijo Caputo, sobre la deuda de enero.
  { id: 'b01', set: 'room', cam: { from: [0.15, 2.3, 8.2], to: [-0.1, 2.2, 7.5], look: [-0.05, 1.1, 0], fov: 44, shift: -0.08 }, keywords: ['cuenta', 'Caputo,', 'enero.'],
    actors: [VAULT({ lamp: [-0.2, 0.6] }), STACK({ n: 0 }, 0.75),
      { type: 'suit', pos: [-0.95, 0, -0.2], rot: [0, 0.35, 0], p: { point: [W('b01', 'Caputo,'), 0.7] } },
      { type: 'calc', pos: [0.12, 0, 0.0], rot: [0, 0.15, 0], p: { bad: W('b01', 'mal».') } },
    ],
    overlays: [P1('«ALGUNOS HACEN LA CUENTA MAL»', 0), P2('LUIS CAPUTO, MINISTRO DE ECONOMÍA', W('b01', 'Caputo,'))] },

  // 2. Según el ministro, hay que pagar 4.370 millones de dólares.
  { id: 'b02', set: 'room', cam: { from: [0.5, 2.1, 8.3], to: [0.2, 2.0, 7.6], look: [0, 1.2, 0], fov: 44, shift: -0.08 }, keywords: ['4.370 millones', 'dólares.'],
    actors: [VAULT({ lamp: [0, 0.6] }),
      { type: 'scale', pos: [0, 0, 0], p: { tilt: [[0, 0], [W('b02', 'pagar'), 0], [W('b02', '4.370 millones') + 0.5, 0.2]] } },
    ],
    overlays: [P1('ENERO: US$ 4.370 MILLONES', W('b02', '4.370 millones')), P2('SEGÚN CAPUTO', W('b02', 'dólares.')), FU] },

  // 3. Y lo arma en cuatro bloques.
  { id: 'b03', set: 'room', cam: { from: [-0.6, 2.4, 7.9], to: [-0.2, 2.3, 7.3], look: [SX, 1.25, 0], fov: 44, shift: -0.08 }, keywords: ['cuatro', 'bloques.'],
    actors: [VAULT(), STACK({ n: 0, ghosts: [0, 1, 2, 3].map((i) => W('b03', 'cuatro') + i * 0.18) })],
    overlays: [P1('4 BLOQUES', W('b03', 'cuatro')), FU] },

  // 4. Primer bloque: 1.200 millones del Fondo Monetario y otros organismos.
  { id: 'b04', set: 'room', cam: { from: [0.9, 2.2, 7.2], to: [0.5, 2.1, 6.6], look: [SX, 1.15, 0], fov: 44, shift: -0.08 }, keywords: ['Primer', '1.200 millones', 'Monetario'],
    actors: [VAULT(), STACK({ n: 0, drop: [0, W('b04', '1.200 millones') - 0.3] })],
    overlays: [P1('1 · FMI Y ORGANISMOS: US$ 1.200 M', W('b04', '1.200 millones')), FU] },

  // 5. Depende en parte de que el Fondo apruebe su tercera revisión, esperada para principios de diciembre.
  { id: 'b05', set: 'room', cam: { from: [-0.25, 1.9, 6.6], to: [0.0, 1.85, 6.0], look: [0.05, 1.0, 0], fov: 44, shift: -0.08 }, keywords: ['tercera', 'revisión,', 'diciembre.'],
    actors: [VAULT(), STACK({ n: 1, blink: [W('b05', 'Depende'), W('b05', 'apruebe')] }),
      { type: 'checklist', pos: [-0.95, 0, 0.3], rot: [0, 0.3, 0], p: { pend: W('b05', 'revisión,') } },
      { type: 'easel', pos: [1.05, 0, -1.3], rot: [0, -0.25, 0], enter: 'grow', at: W('b05', 'diciembre.') - 0.25, p: { head: '#27b0c8', w: 0.8, h: 0.85, glow: W('b05', 'diciembre.') } },
    ],
    overlays: [P1('DEPENDE DE LA 3.ª REVISIÓN DEL FMI', W('b05', 'revisión,')), P2('SE ESPERA: 1.ª SEMANA DE DICIEMBRE', W('b05', 'diciembre.')), FU] },

  // 6. Segundo bloque: 1.000 millones en préstamos garantizados por la CAF y Fonplata.
  { id: 'b06', set: 'room', cam: { from: [-0.8, 2.4, 7.0], to: [-0.4, 2.3, 6.5], look: [SX, 1.2, 0], fov: 44, shift: -0.08 }, keywords: ['Segundo', '1.000 millones', 'garantizados'],
    actors: [VAULT(), STACK({ n: 1, drop: [1, W('b06', '1.000 millones') - 0.3] })],
    overlays: [P1('2 · PRÉSTAMOS GARANTIZADOS: US$ 1.000 M', W('b06', '1.000 millones')), P2('CAF Y FONPLATA', W('b06', 'la CAF')), FU] },

  // 7. Llega en enero, el mismo mes del pago.
  { id: 'b07', set: 'room', cam: { from: [0.5, 1.9, 5.6], to: [0.2, 1.85, 5.1], look: [0, 1.0, 0], fov: 44, shift: -0.08 }, keywords: ['enero,', 'pago.'],
    actors: [VAULT({ lamp: [0, 0.5] }),
      { type: 'easel', pos: [0, 0, -0.9], p: { w: 1.0, h: 1.0, head: '#e0474f', glow: W('b07', 'enero,'), coins: W('b07', 'pago.') } },
    ],
    overlays: [P1('LLEGA EN ENERO', W('b07', 'enero,')), FU] },

  // 8. Tercer bloque: unos 300 millones de la venta de AySA, según el ministro.
  { id: 'b08', set: 'room', cam: { from: [0.9, 2.5, 7.6], to: [0.6, 2.4, 7.0], look: [0.45, 1.25, 0], fov: 44, shift: -0.08 }, keywords: ['Tercer', '300 millones', 'AySA,'],
    actors: [VAULT(), STACK({ n: 2, drop: [2, W('b08', '300 millones') - 0.3] }),
      { type: 'water', pos: [1.35, 0, -1.1], enter: 'grow', at: W('b08', 'AySA,') - 0.2, p: { drip: W('b08', 'AySA,') + 0.2 } },
    ],
    overlays: [P1('3 · VENTA DE AySA: ~US$ 300 M (CAPUTO)', W('b08', '300 millones')), P2('LA NACIÓN: ~US$ 340 M', W('b08', 'ministro.')), FU] },

  // 9. Y el bloque más grande: 1.800 millones, lo que va a intereses.
  { id: 'b09', set: 'room', cam: { from: [-0.5, 1.7, 8.3], to: [-0.2, 1.8, 7.7], look: [SX, 1.35, 0], fov: 44, shift: -0.08 }, keywords: ['grande:', '1.800 millones,', 'intereses.'],
    actors: [VAULT(), STACK({ n: 3, drop: [3, W('b09', '1.800 millones,') - 0.3] })],
    overlays: [P1('4 · COMPRA AL BCRA: US$ 1.800 M', W('b09', '1.800 millones,')), P2('INTERESES', W('b09', 'intereses.')), FU] },

  // 10. El Tesoro se los compra al Banco Central con pesos del superávit. El ministro no dijo cuándo.
  { id: 'b10', set: 'room', cam: { from: [0.3, 2.6, 8.0], to: [0.0, 2.5, 7.4], look: [0, 1.0, 0], fov: 44, shift: -0.08 }, keywords: ['Tesoro', 'Banco', 'superávit.', 'cuándo.'],
    actors: [VAULT({ shelves: false, wall: '#2f3a4a', lamp: [0, 1.0] }),
      { type: 'treasury', pos: [-1.12, 0, -1.0], rot: [0, 0.2, 0] },
      { type: 'bank', pos: [1.08, 0, -1.15], rot: [0, -0.2, 0], s: 0.9, enter: 'grow', at: W('b10', 'Banco') - 0.15 },
      { type: 'rail', p: { x: [-1.1, 1.05], z: 0.05,
        legs: [[0, -1.05], [W('b10', 'compra'), -1.05], [W('b10', 'compra') + 1.3, 1.0], [W('b10', 'superávit.') - 0.1, 1.0], [W('b10', 'superávit.') + 1.4, -1.05]],
        cargo: [[0, 'pesos'], [W('b10', 'superávit.') - 0.1, 'usd']] } },
      { type: 'clock', pos: [0, 0, -2.0], enter: 'grow', at: W('b10', 'ministro', 1) - 0.2, p: { spin: W('b10', 'dijo') } },
    ],
    overlays: [P1('PESOS DEL SUPERÁVIT → DÓLARES DEL BCRA', W('b10', 'superávit.')), P2('FECHA: NO INFORMADA', W('b10', 'cuándo.')), FU] },

  // 11. Con eso, según Caputo, «ya estás en los 4.300, 4.400».
  { id: 'b11', set: 'room', cam: { from: [-0.2, 2.35, 8.5], to: [0.1, 2.25, 7.9], look: [-0.1, 1.3, 0], fov: 44, shift: -0.08 }, keywords: ['Caputo,', '4.300,', '4.400».'],
    actors: [VAULT({ lamp: [0.2, 0.6] }), STACK({ n: 4 }, 0.55),
      { type: 'suit', pos: [-1.0, 0, -0.35], rot: [0, 0.45, 0], p: { point: [W('b11', 'Caputo,'), 0.7] } },
    ],
    overlays: [P1('CAPUTO: «YA ESTÁS EN LOS 4.300, 4.400»', W('b11', '4.300,')), FU] },

  // 12. Según Infobae, ahí está el costo: esos dólares salen de las reservas del Banco Central.
  { id: 'b12', set: 'room', cam: { from: [-0.3, 2.3, 7.6], to: [0.0, 2.2, 7.0], look: [0.1, 1.0, 0], fov: 44, shift: -0.08 }, keywords: ['Infobae,', 'costo:', 'reservas'],
    actors: [VAULT({ shelves: false, wall: '#2f3a4a', lamp: [0, 0.8] }),
      { type: 'safe', pos: [-0.2, 0, -0.6], s: 0.85, p: { open: [W('b12', 'ahí'), 0.9], out: W('b12', 'salen') } },
    ],
    overlays: [P1('EL COSTO: RESERVAS DEL BCRA', W('b12', 'costo:')), P2('SEGÚN INFOBAE', W('b12', 'Infobae,')), FU] },

  // 13. El primer bloque depende de diciembre. ¿Cuál de los cuatro te sorprendió más? Contalo en los comentarios.
  { id: 'b13', set: 'room', cam: { from: [0.7, 2.3, 8.3], to: [0.3, 2.2, 7.7], look: [SX, 1.3, 0], fov: 44, shift: -0.08 }, keywords: ['primer', 'diciembre.', 'cuatro', 'comentarios.'],
    actors: [VAULT(), STACK({ n: 4, blink: [W('b13', 'depende'), W('b13', '¿Cuál')], sweep: W('b13', 'cuatro') })],
    overlays: [P1('REVISIÓN DEL FMI: DICIEMBRE', W('b13', 'diciembre.'), { out: W('b13', 'sorprendió') }), P1('¿CUÁL TE SORPRENDIÓ MÁS?', W('b13', 'sorprendió')),
      SMALL('NO ES CONSEJO DE INVERSIÓN', 70.5), FU] },
];
