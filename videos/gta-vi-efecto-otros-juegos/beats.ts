import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto (no es serie). Look propio: tienda de videojuegos de noche (pared verde petróleo, góndolas metálicas con cajas
// genéricas, piso de damero). Imagen que abre y cierra: dos cajas genéricas sobre columnas A ESCALA (100 = semana anterior):
// la de 007 baja a 67 (−33%) y la de Gran Turismo 7 sube a 196 (+96%), planos 1-2 y 11.
// Cajas sin carátula, sin logo y sin texto (solo color, franja y un emblema geométrico). Consola genérica sin logo.
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px). Nada de carteles 3D.
// Barras a escala: 007 100 -> 67; 11 juegos 100 -> 76; 007 con rebaja 100 -> 144 -> 144 x 0,67 = 96,5; el juego que ya venía
// cayendo 100 -> 51; Gran Turismo 7 100 -> 196.
// Anclas: todas con W() = palabra EXACTA del timing (evita choques por prefijo: "007" vs "007 First Light", "7" vs "7,").
const PI = Math.PI;
const PANEL = 'rgba(8,16,18,.9)';
const fit = (text: string, max: number, px = 800) => Math.max(20, Math.min(max, Math.floor(px / (text.length * 0.72))));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 67.0, color: PANEL, size: fit(text, 40), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 70.5, color: PANEL, size: fit(text, 36), ...o });
const SMALL = (text: string, y = 73.7, at: any = 0, size = 20) => ({ type: 'tag' as const, text, at, x: 46, y, color: 'rgba(8,16,18,.8)', size });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const FU = SMALL('ESTIMACIONES DE ALINEA ANALYTICS, VÍA 3DJUEGOS (30/11/2026)');
const FU_IB = SMALL('ESTIMACIÓN DE ALINEA ANALYTICS, VÍA INFOBAE (29/11/2026)');

const WORLD = { type: 'world', p: {} };
const K = 0.009; // unidades por punto (100 = 0,9)
const B007 = { c: '#15171a', band: '#b8902f', kind: 'ring', c2: '#d9b04a', c3: '#15171a' };
const BGT = { c: '#1f4fa8', band: '#f4f1e6', kind: 'stripes', c2: '#e8322f', c3: '#f4f1e6' };
const BGTA = { c: '#f07a3a', band: '#ff4fa0', kind: 'sun', c2: '#ffd25a', c3: '#7a2a6a' };
const RED = '#d65a4a', GREEN = '#4fbf7a', GRAY = '#9aa3a6';
const CAM = (from: number[], to: number[], look: number[], fov = 44) => ({ from, to, look, fov, shift: 0 }) as any;
/** cámara de frente: cx = centro x, d = distancia, cy = altura, ly = altura del punto mirado; dx = desplazamiento lateral */
const CD = (cx: number, d: number, cy: number, ly: number, dx = 0.35, dz = 0.6) => CAM([cx + dx, cy, d + dz / 2], [cx - dx * 0.4, cy + 0.06, d - dz / 2], [cx, ly, -0.2]);

export const BEATS: BeatSpec[] = [
  // 1. 007 First Light estaba a mitad de precio, y vendió un 33% menos.
  { id: 'b01', set: 'room', cam: CD(0, 8.2, 1.45, 0.75), keywords: ['mitad', '33%'],
    actors: [WORLD,
      { type: 'riser', pos: [-0.72, 0, 0], p: { k: K, c: RED, ghost: 100, kf: [[0, 100], [W('b01', '33%'), 67]], box: { ...B007, sticker: W('b01', 'mitad') } } },
      { type: 'riser', pos: [0.72, 0, 0], p: { k: K, c: GREEN, kf: [[0, 100]], box: BGT } },
    ],
    overlays: [P1('007 FIRST LIGHT · A MITAD DE PRECIO', W('b01', 'mitad')), P2('−33%', W('b01', '33%')), FU] },

  // 2. Gran Turismo 7, esa misma semana, casi duplicó sus ventas.
  { id: 'b02', set: 'room', cam: CD(0.25, 9.3, 1.6, 0.85, 0.4), keywords: ['Turismo', 'duplicó'],
    actors: [WORLD,
      { type: 'riser', pos: [-0.72, 0, 0], p: { k: K, c: RED, ghost: 100, kf: [[0, 67]], box: { ...B007, sticker: -1 } } },
      { type: 'riser', pos: [0.72, 0, 0], p: { k: K, c: GREEN, ghost: 100, dur: 0.9, kf: [[0, 100], [W('b02', 'duplicó'), 196]], box: BGT } },
    ],
    overlays: [P1('GRAN TURISMO 7 · CASI EL DOBLE DE VENTAS', W('b02', 'casi')), FU] },

  // 3. La semana de GTA 6.
  { id: 'b03', set: 'room', cam: CD(0, 9, 1.5, 0.8, 0, 0.9), keywords: ['GTA 6.'],
    actors: [WORLD,
      { type: 'riser', pos: [-1.15, 0, 0.3], p: { k: K, c: RED, ghost: 100, kf: [[0, 67]], box: { ...B007, sticker: -1 } } },
      { type: 'riser', pos: [1.15, 0, 0.3], p: { k: K, c: GREEN, ghost: 100, kf: [[0, 196]], box: BGT } },
      { type: 'gcase', pos: [0, 0, -0.9], at: W('b03', 'semana'), enter: 'grow', p: { ...BGTA, w: 1.15, h: 1.56, sway: 0.08 } },
    ],
    overlays: [P1('SEMANA DEL ESTRENO DE GTA 6', W('b03', 'GTA 6.')), FU] },

  // 4. Son estimaciones de Alinea Analytics en la tienda de PlayStation, no datos oficiales.
  { id: 'b04', set: 'room', cam: CD(0.05, 7.4, 1.45, 0.75, -0.4), keywords: ['estimaciones', 'Alinea Analytics', 'oficiales.'],
    actors: [WORLD,
      { type: 'estboard', pos: [-0.3, 0, -0.2], p: { reveal: W('b04', 'estimaciones') } },
      { type: 'cross', pos: [0.8, 1.45, 0.1], s: 0.45, at: W('b04', 'no') },
    ],
    overlays: [P1('ESTIMACIONES DE ALINEA ANALYTICS', W('b04', 'Alinea Analytics')), P2('PS STORE · NO SON DATOS OFICIALES', W('b04', 'no'))] },

  // 5. En 11 juegos grandes, del 19 al 25 de noviembre, la facturación cayó un 24%.
  { id: 'b05', set: 'room', cam: CD(0, 7.8, 1.6, 0.6), keywords: ['11', 'noviembre,', '24%.'],
    actors: [WORLD,
      { type: 'rack', pos: [0, 0, -1.0], p: { n: 11, w: 3.0, seed: 5, base: 1.35, stag: W('b05', '11') } },
      { type: 'bars2', pos: [0, 0, 0.5], p: { k: 0.0095, w: 0.5, bars: [{ x: -0.42, v: 100, c: GRAY, at: W('b05', 'grandes,') }, { x: 0.42, v: 76, c: RED, at: W('b05', 'cayó'), dur: 0.8 }] } },
    ],
    overlays: [P1('11 JUEGOS GRANDES · 19 AL 25/11', W('b05', '11')), P2('INGRESOS −24%', W('b05', '24%.')), FU] },

  // 6. Y a 007 no lo salvó ni la rebaja.
  { id: 'b06', set: 'room', cam: CD(-0.1, 8, 1.45, 0.75, -0.35), keywords: ['007', 'rebaja.'],
    actors: [WORLD,
      { type: 'bars2', pos: [-0.65, 0, 0], p: { k: K, w: 0.5, bars: [{ x: 0, v: 100, c: GRAY }] } },
      { type: 'riser', pos: [0.45, 0, 0], p: { k: K, c: RED, ghost: 144, kf: [[0, 144], [W('b06', 'salvó'), 96.5]], box: { ...B007, sticker: -1 } } },
    ],
    overlays: [P1('007: +44% CON LA REBAJA → −33% CON GTA 6', W('b06', '007')), FU] },

  // 7. Igual, no todo es por GTA 6: uno de los 11 ya había caído casi a la mitad la semana anterior.
  { id: 'b07', set: 'room', cam: CD(0, 7.8, 1.6, 0.6, 0.4), keywords: ['Igual,', '11', 'mitad'],
    actors: [WORLD,
      { type: 'rack', pos: [0, 0, -1.0], p: { n: 11, w: 3.0, seed: 5, base: 1.35, hi: 3, hiAt: W('b07', 'uno') } },
      { type: 'gcase', pos: [0.85, 0, 0.3], p: { ...BGTA, w: 0.7, h: 0.95, sway: 0.06 } },
      { type: 'bars2', pos: [-0.55, 0, 0.5], p: { k: 0.0095, w: 0.42, bars: [{ x: -0.3, v: 100, c: GRAY, at: W('b07', '11') }, { x: 0.3, v: 51, c: '#9a9aa5', at: W('b07', 'caído'), dur: 0.8 }] } },
    ],
    overlays: [P1('PHANTOM BLADE ZERO: −49% LA SEMANA ANTERIOR', W('b07', 'uno')), P2('SIN ÉL, EL RESTO −12%', W('b07', 'semana')), FU] },

  // 8. Gran Turismo 7 fue para el otro lado: vendió un 96% más.
  { id: 'b08', set: 'room', cam: CD(0, 9.3, 1.6, 0.85, -0.4), keywords: ['Turismo', '96%'],
    actors: [WORLD,
      { type: 'bars2', pos: [-0.6, 0, 0], p: { k: K, w: 0.5, bars: [{ x: 0, v: 100, c: GRAY }] } },
      { type: 'riser', pos: [0.5, 0, 0], p: { k: K, c: GREEN, ghost: 100, dur: 0.9, kf: [[0, 100], [W('b08', '96%'), 196]], box: BGT } },
    ],
    overlays: [P1('GRAN TURISMO 7: VENTAS +96% · INGRESOS +86%', W('b08', 'Gran')), P2('US$ 1 M → US$ 1,9 M SIN DESCUENTO', W('b08', 'vendió')), FU] },

  // 9. Según el analista de Alinea, mucha gente compró una PlayStation 5 por GTA 6 y se llevó también Gran Turismo.
  { id: 'b09', set: 'room', cam: CD(0.1, 7.6, 1.35, 0.7, 0.5), keywords: ['analista', 'PlayStation 5', 'Turismo.'],
    actors: [WORLD,
      { type: 'shopper', pos: [1.35, 0, 0], rot: [0, -PI / 2, 0], move: { to: [-0.15, 0, 0], at: 0, dur: DUR('b09') + 0.4 }, p: { pose: 'walk', shirt: '#e0a33a', pants: '#2b3540', hair: '#2a1d14' } },
      { type: 'cart', pos: [0.55, 0, 0], rot: [0, PI, 0], move: { to: [-0.95, 0, 0], at: 0, dur: DUR('b09') + 0.4 }, p: { roll: 1, items: [
        { kind: 'console', at: W('b09', 'PlayStation 5'), x: 0.12, z: 0 },
        { kind: 'case', at: W('b09', 'GTA 6'), x: -0.2, z: 0.05, ry: 0.15, ...BGTA, k: 'sun' },
        { kind: 'case', at: W('b09', 'Gran'), x: -0.2, z: -0.12, ry: -0.1, rz: 0.12, ...BGT, k: 'stripes' } ] } },
    ],
    overlays: [P1('RHYS ELLIOTT, ANALISTA DE ALINEA:', W('b09', 'analista')), P2('MUCHOS COMPRARON UNA PS5 POR GTA 6', W('b09', 'PlayStation 5')), FU] },

  // 10. Y GTA 6, según Alinea, habría vendido 53 millones de copias en una semana.
  { id: 'b10', set: 'room', cam: CD(0, 8.2, 1.5, 0.8), keywords: ['GTA 6,', '53', 'copias'],
    actors: [WORLD,
      { type: 'gcase', pos: [-0.65, 0, -0.5], p: { ...BGTA, w: 1.0, h: 1.36, sway: 0.08 } },
      { type: 'copies', pos: [0.75, 0, -0.2], p: { layers: 8, at: W('b10', 'habría'), dur: W('b10', 'copias') - W('b10', 'habría') } },
    ],
    overlays: [P1('GTA 6: ~53 M DE COPIAS Y US$ 4.700 M EN 7 DÍAS', W('b10', '53')), P2('ESTIMADO · MÁS QUE ANIMAL CROSSING (50,63 M)', W('b10', 'copias')), FU_IB] },

  // 11. Un juego a mitad de precio vendió menos, y uno de autos casi el doble.
  { id: 'b11', set: 'room', cam: CD(0, 9.6, 1.6, 0.85, -0.3, 1), keywords: ['mitad', 'menos,', 'doble.'],
    actors: [WORLD,
      { type: 'riser', pos: [-0.72, 0, 0], p: { k: K, c: RED, ghost: 100, kf: [[0, 100], [W('b11', 'menos,'), 67]], box: { ...B007, sticker: -1 } } },
      { type: 'riser', pos: [0.72, 0, 0], p: { k: K, c: GREEN, ghost: 100, dur: 0.9, kf: [[0, 100], [W('b11', 'casi'), 196]], box: BGT } },
    ],
    overlays: [P1('007, A MITAD DE PRECIO: −33%', W('b11', 'mitad')), P2('GRAN TURISMO 7: +96%', W('b11', 'autos')), FU] },

  // 12. Si compraste la consola por GTA 6, ¿qué otro juego te llevaste? Nombrá uno, abajo.
  { id: 'b12', set: 'room', cam: CD(0, 7.2, 1.4, 0.62, 0.35), keywords: ['consola', '¿qué', 'abajo.'],
    actors: [WORLD,
      { type: 'shopper', pos: [0.6, 0, -0.1], rot: [0, -0.6, 0], p: { pose: 'idle', shirt: '#e0a33a', pants: '#2b3540', hair: '#2a1d14' } },
      { type: 'cart', pos: [-0.35, 0, 0.1], rot: [0, PI + 0.25, 0], p: { items: [
        { kind: 'console', at: -1, x: 0.12, z: 0 },
        { kind: 'case', at: -1, x: -0.2, z: 0.05, ry: 0.15, ...BGTA, k: 'sun' },
        { kind: 'case', at: -1, x: -0.2, z: -0.12, ry: -0.1, rz: 0.12, ...BGT, k: 'stripes' } ] } },
      { type: 'gcase', pos: [-0.4, 1.4, 0.1], at: W('b12', 'juego'), enter: 'grow', bob: 0.04, p: { c: '#6d4a8c', band: '#e9e1c8', kind: 'diamond', c2: '#ffd25a', w: 0.34, h: 0.46, sway: 0.5 } },
    ],
    overlays: [P1('¿QUÉ OTRO JUEGO TE LLEVASTE?', W('b12', '¿qué'))] },
];
