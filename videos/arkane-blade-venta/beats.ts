import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto. Look propio: estudio de videojuegos low-poly de noche, cartel de "en venta" hecho con formas (sin letras) y un
// cazador sin cara. Sin logos (Microsoft, Xbox, Marvel, Ubisoft solo en placas 2D de texto plano). Textos 2D = "## Placas por plano"
// (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px). Nada entra con pop: todo con grow o ya está al empezar el plano.
// Anclas con W() = palabra EXACTA del timing.
const PANEL = 'rgba(10,8,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.max(20, Math.min(max, Math.floor(px / (text.length * 0.72))));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 65.5, color: PANEL, size: fit(text, 46), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 69.6, color: PANEL, size: fit(text, 40), ...o });
const SMALL = (text: string, at: any = 0) => ({ type: 'tag' as const, text, at, x: 46, y: 73.4, color: 'rgba(10,8,24,.78)', size: 22 });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
const PRE = (id: string) => -(DUR(id) + 0.5);
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const IB = SMALL('SEGÚN INFOBAE');
const TW = SMALL('SEGÚN TOM WARREN');
const DJ = SMALL('SEGÚN 3DJUEGOS');
const WORLD = { type: 'world', p: {} };
const G = 'grow' as const;
const SH = -0.035;

export const BEATS: BeatSpec[] = [
  // 1. El estudio de Dishonored, en venta.
  { id: 'b01', set: 'room', cam: { from: [0.5, 1.7, 5.6], to: [0.2, 1.6, 5.0], look: [0, 0.75, 0], fov: 44, shift: SH }, keywords: ['Dishonored,', 'venta.'],
    actors: [WORLD,
      { type: 'studio', pos: [-0.2, 0, -0.9], p: { w: 2.2 } },
      { type: 'sale', pos: [0.35, 0, 0.6], s: 1.05 },
    ],
    overlays: [P1('EL ESTUDIO DE DISHONORED,', PRE('b01'), { size: 44 }), P2('EN VENTA', PRE('b01'), { size: 50, color: 'rgba(200,30,50,.95)' })] },

  // 2. Se llama Arkane Lyon, es francés, y Microsoft negocia venderlo.
  { id: 'b02', set: 'room', cam: { from: [-1.0, 2.1, 6.2], to: [-0.6, 1.9, 5.6], look: [0, 0.7, -0.4], fov: 44, shift: SH }, keywords: ['Arkane Lyon,', 'Microsoft', 'venderlo.'],
    actors: [WORLD,
      { type: 'studio', pos: [0, 0, -0.8], p: { w: 2.4 } },
      { type: 'flag', pos: [-1.05, 0, 0.3], at: W('b02', 'francés,'), enter: G },
      { type: 'sale', pos: [0.55, 0, 0.4], s: 0.85, at: W('b02', 'venderlo.'), enter: G },
    ],
    overlays: [P1('ARKANE LYON · FRANCIA', W('b02', 'Arkane Lyon,')), P2('MICROSOFT NEGOCIA VENDERLO', W('b02', 'Microsoft'))] },

  // 3. Lo contó Tom Warren, periodista de The Verge.
  { id: 'b03', set: 'room', cam: { from: [1.0, 1.7, 4.4], to: [0.6, 1.6, 3.9], look: [0, 0.75, 0], fov: 44, shift: SH }, keywords: ['Tom Warren,', 'The Verge.'],
    actors: [WORLD,
      { type: 'desk', pos: [0, 0, 0] },
      { type: 'laptop', pos: [0, 0.75, 0.05], rot: [0, Math.PI, 0], s: 0.8 },
      { type: 'fig', pos: [0, 0, -0.65], p: { c: '#2ec4a0', pose: 'type' } },
      { type: 'ring', pos: [0, 0.02, -0.65], at: W('b03', 'Tom Warren,'), enter: G, p: { r: 0.45, color: '#27e0d8' } },
    ],
    overlays: [P1('TOM WARREN · THE VERGE', W('b03', 'Tom Warren,'))] },

  // 4. Lo que está en juego es Marvel's Blade, el juego del cazador de vampiros.
  { id: 'b04', set: 'room', cam: { from: [-0.4, 1.5, 6.6], to: [0.1, 1.45, 6.0], look: [0, 1.25, 0], fov: 44, shift: SH }, keywords: ["Marvel's Blade,", 'cazador', 'vampiros.'],
    actors: [WORLD,
      { type: 'hunter', pos: [0, 0, 0], s: 0.8, rot: [0, -0.25, 0] },
      { type: 'ring', pos: [0, 0.02, 0], at: W('b04', "Marvel's Blade,"), enter: G, p: { r: 0.6, color: '#e23a4a' } },
    ],
    overlays: [P1("MARVEL'S BLADE", W('b04', "Marvel's Blade,"))] },

  // 5. Según Infobae, la crisis empezó en junio, con versiones de cierre y de cancelación.
  { id: 'b05', set: 'room', cam: { from: [0.8, 1.9, 5.4], to: [0.4, 1.8, 4.9], look: [0, 0.7, -0.5], fov: 44, shift: SH }, keywords: ['crisis', 'junio,', 'cierre', 'cancelación.'],
    actors: [WORLD,
      { type: 'studio', pos: [0, 0, -0.7], p: { w: 2.3, alarm: W('b05', 'crisis') } },
      { type: 'cross', pos: [-0.6, 0.75, -0.02], s: 0.3, at: W('b05', 'cierre'), enter: G },
      { type: 'cross', pos: [0.6, 0.75, -0.02], s: 0.3, at: W('b05', 'cancelación.'), enter: G },
    ],
    overlays: [P1('JUNIO: VERSIONES DE CIERRE Y CANCELACIÓN', W('b05', 'junio,')), IB] },

  // 6. Según el mismo medio, 217 puestos de trabajo quedaron en riesgo.
  { id: 'b06', set: 'room', cam: { from: [0.0, 2.3, 5.2], to: [0.0, 2.1, 4.6], look: [0, 0.4, -0.6], fov: 44, shift: SH }, keywords: ['217', 'riesgo.'],
    actors: [WORLD,
      { type: 'studio', pos: [0, 0, -2.0], p: { w: 2.6 } },
      { type: 'staff', pos: [0, 0, 0.3], p: { n: 6, cols: 6, gap: 0.42, s: 0.55, at: 0, dur: 0.01 } },
      { type: 'staff', pos: [0, 0, -0.15], at: W('b06', '217'), enter: 'none', p: { n: 12, cols: 6, gap: 0.42, s: 0.55, dur: 1.4 } },
    ],
    overlays: [P1('217 PUESTOS EN RIESGO', W('b06', '217')), IB] },

  // 7. Microsoft miró varias salidas.
  { id: 'b07', set: 'room', cam: { from: [0.0, 2.6, 5.4], to: [0.3, 2.4, 4.9], look: [0, 0.4, -0.4], fov: 44, shift: SH }, keywords: ['Microsoft', 'salidas.'],
    actors: [WORLD,
      { type: 'studio', pos: [0, 0, -1.2], p: { w: 1.8 } },
      { type: 'door', pos: [-0.8, 0, 0.2], rot: [0, 0.4, 0], p: { c: '#5fd8ff' } },
      { type: 'door', pos: [0, 0, 0.6], at: W('b07', 'varias'), enter: G, p: { c: '#ffb85c' } },
      { type: 'door', pos: [0.8, 0, 0.2], rot: [0, -0.4, 0], at: W('b07', 'salidas.'), enter: G, p: { c: '#ff5fa8' } },
    ],
    overlays: [P1('VARIAS SALIDAS', W('b07', 'varias'))] },

  // 8. Una era una oferta de Ubisoft.
  { id: 'b08', set: 'room', cam: { from: [0.3, 2.4, 5.8], to: [0.0, 2.2, 5.2], look: [0, 0.5, -0.5], fov: 44, shift: SH }, keywords: ['oferta', 'Ubisoft.'],
    actors: [WORLD,
      { type: 'studio', pos: [-0.75, 0, -0.6], p: { w: 1.1, h: 1.0, d: 1.0 } },
      { type: 'building', pos: [0.85, 0, -0.6], s: 0.5, p: { w: 1.8, h: 2.0, d: 1.6, seed: 4, color: '#2f4f9a' } },
      { type: 'path', pos: [0.5, 0, -0.35], rot: [0, Math.PI, 0], at: W('b08', 'oferta'), enter: 'none', p: { len: 0.95, c: '#5fd8ff' } },
    ],
    overlays: [P1('OPCIÓN 1: UBISOFT', W('b08', 'oferta'))] },

  // 9. La otra, que el estudio lo comprara su propia dirección.
  { id: 'b09', set: 'room', cam: { from: [-0.6, 1.8, 5.0], to: [-0.3, 1.7, 4.5], look: [0, 0.65, -0.4], fov: 44, shift: SH }, keywords: ['comprara', 'dirección.'],
    actors: [WORLD,
      { type: 'studio', pos: [0, 0, -1.0], p: { w: 2.2 } },
      { type: 'fig', pos: [-0.5, 0, 0.5], s: 0.6, at: W('b09', 'propia'), enter: G, p: { c: '#9b7bff' } },
      { type: 'fig', pos: [0, 0, 0.6], s: 0.6, at: W('b09', 'comprara'), enter: G, p: { c: '#ffb85c', pose: 'point', phase: 1 } },
      { type: 'fig', pos: [0.5, 0, 0.5], s: 0.6, at: W('b09', 'dirección.'), enter: G, p: { c: '#2ec4a0', phase: 2 } },
      { type: 'ring', pos: [0, 0.02, 0.55], at: W('b09', 'estudio'), enter: G, p: { r: 0.55, color: '#9b7bff' } },
    ],
    overlays: [P1('OPCIÓN 2: LA PROPIA DIRECCIÓN DEL ESTUDIO', W('b09', 'otra,'))] },

  // 10. Pero según Warren, el trato que avanza es con un comprador de afuera, y su nombre no se conoce.
  { id: 'b10', set: 'room', cam: { from: [0.8, 1.6, 4.8], to: [0.3, 1.5, 4.2], look: [0, 0.75, -0.3], fov: 44, shift: SH }, keywords: ['avanza', 'comprador', 'afuera,', 'nombre'],
    actors: [WORLD,
      { type: 'studio', pos: [-0.6, 0, -1.4], p: { w: 1.6 } },
      { type: 'fig', pos: [0.45, 0, 0.1], s: 0.85, rot: [0, -0.3, 0], p: { dark: true } },
      { type: 'ring', pos: [0.45, 0.02, 0.1], at: W('b10', 'comprador'), enter: G, p: { r: 0.45, color: '#ffd23a' } },
      { type: 'ask', pos: [-0.3, 0.55, 0.1], s: 1.0, at: W('b10', 'nombre'), enter: G },
    ],
    overlays: [P1('COMPRADOR EXTERNO: ???', W('b10', 'comprador')), TW] },

  // 11. Según 3DJuegos, una ley francesa obliga a Microsoft a buscar comprador antes de cerrar.
  { id: 'b11', set: 'room', cam: { from: [-0.7, 1.7, 5.0], to: [-0.3, 1.6, 4.4], look: [0, 0.7, -0.3], fov: 44, shift: SH }, keywords: ['ley', 'francesa', 'comprador', 'cerrar.'],
    actors: [WORLD,
      { type: 'studio', pos: [0.35, 0, -1.3], p: { w: 1.9, off: W('b11', 'cerrar.') } },
      { type: 'scale', pos: [-0.5, 0, 0.2], s: 0.9, at: W('b11', 'ley'), enter: G },
      { type: 'flag', pos: [-1.25, 0, -0.9], s: 0.8, at: W('b11', 'francesa'), enter: G },
      { type: 'sale', pos: [0.5, 0, 0.3], s: 0.8, at: W('b11', 'buscar'), enter: G },
    ],
    overlays: [P1('LEY FRANCESA: BUSCAR COMPRADOR ANTES DE CERRAR', W('b11', 'ley')), DJ] },

  // 12. Y según ese medio, el período de consultas vence el 13 de diciembre.
  { id: 'b12', set: 'room', cam: { from: [0.5, 1.4, 4.0], to: [0.2, 1.35, 3.5], look: [0, 0.75, 0], fov: 44, shift: SH }, keywords: ['consultas', '13', 'diciembre.'],
    actors: [WORLD,
      { type: 'glass', pos: [0, 0, 0], s: 1.0, p: { at: 0.3, dur: 4.3 } },
      { type: 'ring', pos: [0, 0.02, 0], at: W('b12', '13'), enter: G, p: { r: 0.6, color: '#e23a4a' } },
    ],
    overlays: [P1('CONSULTAS HASTA EL 13 DE DICIEMBRE', W('b12', 'consultas')), DJ] },

  // 13. Si el trato sale, según Warren, Blade se termina y llega en 2028, desde el primer día en Game Pass.
  { id: 'b13', set: 'room', cam: { from: [-0.4, 1.6, 5.2], to: [0.0, 1.5, 4.7], look: [0, 0.75, 0], fov: 44, shift: SH }, keywords: ['Blade', '2028,', 'Game Pass.'],
    actors: [WORLD,
      { type: 'gamecase', pos: [-0.25, 0, 0], s: 0.8, at: W('b13', 'Blade'), enter: G },
      { type: 'hunter', pos: [-0.9, 0, -1.2], s: 0.7, rot: [0, 0.2, 0] },
      { type: 'ticket', pos: [0.65, 0, 0.3], s: 0.9, at: W('b13', 'Game Pass.'), enter: G },
      { type: 'ring', pos: [-0.25, 0.02, 0], at: W('b13', '2028,'), enter: G, p: { r: 0.6, color: '#27e0d8' } },
    ],
    overlays: [P1('2028 · GAME PASS DESDE EL DÍA 1', W('b13', '2028,')), TW] },

  // 14. Y según Warren, Blade no estaría solo: aparecerían otros héroes del universo de Marvel.
  { id: 'b14', set: 'room', cam: { from: [0.3, 1.7, 5.2], to: [0.0, 1.6, 4.6], look: [0, 0.8, -0.2], fov: 44, shift: SH }, keywords: ['Blade', 'solo:', 'héroes', 'Marvel.'],
    actors: [WORLD,
      { type: 'hunter', pos: [0, 0, 0.2], s: 0.8 },
      { type: 'fig', pos: [-0.95, 0, -0.3], s: 0.75, at: W('b14', 'aparecerían'), enter: G, p: { c: '#d42a3a', phase: 1 } },
      { type: 'fig', pos: [0.95, 0, -0.3], s: 0.75, at: W('b14', 'otros'), enter: G, p: { c: '#1f1f2a', pants: '#1f1f2a', phase: 2 } },
      { type: 'fig', pos: [0, 0, -1.0], s: 0.75, at: W('b14', 'héroes'), enter: G, p: { c: '#2a4fc0', phase: 3 } },
    ],
    overlays: [P1('OTROS HÉROES DE MARVEL', W('b14', 'otros')), TW] },

  // 15. El estudio de Dishonored sigue en venta, y el comprador sigue sin nombre.
  { id: 'b15', set: 'room', cam: { from: [-0.4, 1.8, 6.0], to: [-0.1, 1.7, 5.4], look: [0, 0.75, -0.3], fov: 44, shift: SH }, keywords: ['Dishonored', 'venta,', 'comprador'],
    actors: [WORLD,
      { type: 'studio', pos: [0, 0, -1.0], p: { w: 2.2 } },
      { type: 'sale', pos: [-0.9, 0, 0.4], s: 0.9 },
      { type: 'fig', pos: [0.7, 0, 0.3], s: 0.75, at: W('b15', 'comprador'), enter: G, p: { dark: true } },
      { type: 'ask', pos: [0.15, 0.05, 0.6], s: 0.9, at: W('b15', 'sin'), enter: G },
    ],
    overlays: [P1('EN VENTA · COMPRADOR: SIN NOMBRE', W('b15', 'venta,'))] },

  // 16. ¿Quién te gustaría que lo compre? Dejalo en los comentarios.
  { id: 'b16', set: 'room', cam: { from: [0.6, 1.5, 4.6], to: [0.3, 1.45, 4.1], look: [0, 0.75, 0], fov: 44, shift: SH }, keywords: ['¿Quién', 'compre?', 'comentarios.'],
    actors: [WORLD,
      { type: 'sale', pos: [-0.35, 0, 0], s: 1.0 },
      { type: 'ask', pos: [0.6, 0.05, 0.3], s: 1.2 },
      { type: 'ring', pos: [0.6, 0.02, 0.3], at: W('b16', 'compre?'), enter: G, p: { r: 0.45, color: '#ffd23a' } },
    ],
    overlays: [P1('¿QUIÉN TE GUSTARÍA QUE LO COMPRE?', 0.1)] },
];
