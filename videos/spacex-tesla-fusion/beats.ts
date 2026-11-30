import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';
import { FS } from './props';

// Video suelto (no es serie). Maqueta neón: a la izquierda un cohete genérico en su torre (SpaceX), a la derecha una fábrica baja con
// un auto eléctrico genérico (Tesla), Musk como figura sin rasgos en el medio y, detrás de la fábrica, la multitud de accionistas.
// Imagen que abre y cierra: plano 1 (Musk entre las dos, abre los brazos, aparece la multitud) y plano 10 (la misma maqueta; la
// multitud levanta carteles lisos, sin sí ni no).
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px). Sin carteles 3D, sin logos.
// Entradas 3D: crecimiento o fundido (grow interno de cada prop), nunca pop.
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo).
const PANEL = 'rgba(12,8,30,.9)';
const fit = (text: string, max: number, px = 800) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 65.5, color: PANEL, size: Math.max(20, fit(text, 44)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 69.6, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });
const SMALL = (text: string, at: any = 0, y = 73.4, size = 20) => ({ type: 'tag' as const, text, at, x: 46, y, color: 'rgba(12,8,30,.78)', size });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
export const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const FU_AFP = (at: any = 0) => SMALL('WSJ VÍA AFP / CLARÍN, 30/11/2026', at);
const FU_X = (at: any = 0) => SMALL('XATAKA, 30/11/2026', at);

type V = [number, number, number];
const WORLD = (p: any = {}) => ({ type: 'world', p });
const FIG = (pos: V, p: any = {}, o: any = {}) => ({ type: 'figure', pos, s: FS, p: { c: '#2b3350', ...p }, ...o });
const MUSK = (pos: V, p: any = {}, o: any = {}) => FIG(pos, { c: '#1b1f2b', skin: '#c29a80', ...p }, o);
// maqueta de apertura y cierre
const RX = -1.0, FX = 0.85;
const ROCKET = (p: any = {}) => ({ type: 'rocket', pos: [RX, 0, -0.35] as V, p });
const FACTORY = (p: any = {}) => ({ type: 'factory', pos: [FX, 0, -0.3] as V, p: { w: 1.1, d: 0.75, ...p } });
const CAR = (p: any = {}) => ({ type: 'ecar', pos: [FX, 0, 0.35] as V, rot: [0, -0.25, 0] as V, p });
const CROWD = (p: any = {}) => ({ type: 'shareholders', pos: [FX + 0.15, 0, -1.0] as V, p: { cols: 7, rows: 3, gx: 0.22, gz: 0.24, seed: 5, ...p } });

export const BEATS: BeatSpec[] = [
  // 1. Elon Musk dirige SpaceX y Tesla. Quiere juntarlas en una, pero no puede decidirlo solo.
  { id: 'b01', set: 'void', cam: { from: [0.36, 4.32, 8.66], to: [0.15, 4.04, 7.68], look: [0.15, 0.75, -0.3], fov: 44, shift: -0.05 }, keywords: ['SpaceX', 'Tesla.', 'solo.'],
    actors: [WORLD(), ROCKET(), FACTORY(),
      { type: 'floorring', pos: [RX, 0, -0.35], p: { r: 0.62, at: W('b01', 'SpaceX') } },
      { type: 'floorring', pos: [FX, 0, -0.3], p: { r: 0.78, at: W('b01', 'Tesla.') } },
      CAR({ at: W('b01', 'Tesla.') }),
      MUSK([-0.05, 0, 0.55], { spreadAt: W('b01', 'juntarlas') }),
      CROWD({ at: W('b01', 'pero'), stagger: 0.8 })],
    overlays: [P1('ELON MUSK', 0.05), P2('SPACEX', W('b01', 'SpaceX'), { x: 30, size: 40 }), P2('TESLA', W('b01', 'Tesla.'), { x: 62, size: 40 })] },

  // 2. Según The Wall Street Journal, negocian una fusión pagada solo con acciones, y podría cerrarse antes de fin de año.
  { id: 'b02', set: 'void', cam: { from: [0.58, 3.55, 6.7], to: [0.2, 3.33, 5.8], look: [0.05, 0.55, -0.2], fov: 44, shift: -0.11 }, keywords: ['The Wall Street Journal,', 'acciones,', 'año.'],
    actors: [WORLD(),
      { type: 'floorring', pos: [0.25, 0, 0.1], p: { r: 0.95, at: W('b02', 'negocian') } },
      { type: 'deal', pos: [0.25, 0, 0.1], p: { swapAt: W('b02', 'acciones,') - 0.3 } },
      { type: 'cal', pos: [-0.95, 0, -0.65], p: { at: W('b02', 'podría') - 0.4, hl: 12, hlAt: W('b02', 'fin') } }],
    overlays: [P1('SEGÚN THE WALL STREET JOURNAL:', 0.05, { out: W('b02', 'antes') }), P2('FUSIÓN SOLO CON ACCIONES', W('b02', 'fusión'), { out: W('b02', 'antes') }),
      P1('¿ANTES DE FIN DE AÑO?', W('b02', 'antes')), P2('PODRÍA ESTIRARSE A 2027', W('b02', 'año.')), FU_AFP()] },

  // 3. SpaceX vale unos 1,8 billones de dólares. Tesla, unos 1,6.
  { id: 'b03', set: 'void', cam: { from: [-0.44, 3.75, 8.22], to: [0.29, 3.59, 7.41], look: [0.05, 0.75, -0.2], fov: 44, shift: -0.04 }, keywords: ['1,8 billones', 'Tesla,', '1,6.'],
    actors: [WORLD(), ROCKET(), FACTORY(), CAR(),
      { type: 'stack', pos: [-0.3, 0, 0.45], p: { H: 0.9, at: W('b03', '1,8 billones') - 0.1, dur: 1.2, from: 0.06 } },
      { type: 'stack', pos: [0.35, 0, 0.6], p: { H: 0.8, at: W('b03', '1,6.') - 0.1, dur: 1.1, from: 0.06, c: '#f2d27a', c2: '#c9a640' } }],
    overlays: [P1('SPACEX: US$ 1,8 BILLONES', W('b03', '1,8 billones')), P2('TESLA: US$ 1,6 BILLONES', W('b03', '1,6.')), FU_AFP()] },

  // 4. Un billón es un millón de millones. Según Xataka, juntas sumarían 3,5, la fusión más grande de la historia.
  { id: 'b04', set: 'void', cam: { from: [0.31, 3.64, 7.64], to: [0.15, 3.4, 6.68], look: [0.15, 0.6, -0.2], fov: 44, shift: -0.15 }, keywords: ['billón', 'millones.', '3,5,', 'historia.'],
    actors: [WORLD(),
      { type: 'bigcube', pos: [-0.75, 0, -0.25], p: { L: 0.95, at: 0, hlAt: W('b04', 'millón') } },
      { type: 'stack', pos: [0.3, 0, 0.0], p: { H: 0.9 }, move: { to: [0.55, 0, 0.0] as V, at: W('b04', 'juntas'), dur: 0.9 } },
      { type: 'stack', pos: [1.18, 0, 0.0], p: { H: 0.8, c: '#f2d27a', c2: '#c9a640' }, move: { to: [0.88, 0, 0.0] as V, at: W('b04', 'juntas'), dur: 0.9 } },
      { type: 'floorring', pos: [0.715, 0, 0.0], p: { r: 0.48, at: W('b04', '3,5,'), c: '#ffb52e' } }],
    overlays: [P1('1 BILLÓN = 1.000.000 DE MILLONES', W('b04', 'billón'), { out: W('b04', 'Según') }),
      P1('JUNTAS: ~US$ 3,5 BILLONES (XATAKA)', W('b04', '3,5,')), P2('LA FUSIÓN MÁS GRANDE DE LA HISTORIA', W('b04', 'fusión')), FU_X(W('b04', 'Según'))] },

  // 5. Pero en Tesla hay muchos más accionistas. Haría falta el sí de la mayoría de todas sus acciones.
  { id: 'b05', set: 'void', cam: { from: [0.72, 4.11, 5.77], to: [0.41, 3.87, 5.02], look: [0.35, 0.35, -0.35], fov: 44, shift: -0.08 }, keywords: ['accionistas.', 'mayoría'],
    actors: [WORLD(),
      { type: 'factory', pos: [0, 0, -1.35], p: { w: 1.2, d: 0.7 } },
      { type: 'shareholders', pos: [0.0, 0, -0.45], p: { cols: 9, rows: 3, gx: 0.2, gz: 0.22, seed: 8, at: W('b05', 'muchos') - 0.4, stagger: 0.9 } },
      { type: 'shares', pos: [0, 0, 0.35], p: { at: W('b05', 'Haría') - 0.2, litAt: W('b05', 'mayoría'), lit: 51, dur: 1.2 } }],
    overlays: [P1('HACE FALTA LA MAYORÍA', W('b05', 'Haría')), P2('DE TODAS LAS ACCIONES DE TESLA · +50%', W('b05', 'mayoría')), FU_AFP()] },

  // 6. Musk mismo dijo que es «una vara bastante alta».
  { id: 'b06', set: 'void', cam: { from: [0.61, 1.9, 4.16], to: [0.35, 1.77, 3.58], look: [0.15, 0.38, 0], fov: 44, shift: -0.09 }, keywords: ['vara', 'alta».'],
    actors: [WORLD(),
      { type: 'highbar', pos: [-0.15, 0, -0.25], s: 0.5, p: { upAt: W('b06', 'vara'), dur: 1.1 } },
      MUSK([0.62, 0, 0.25], { lookAt: W('b06', 'vara') }, { rot: [0, -0.5, 0] })],
    overlays: [P1('«UNA VARA BASTANTE ALTA»', W('b06', '«una')), P2('ELON MUSK', W('b06', '«una')), FU_AFP()] },

  // 7. En febrero, SpaceX ya se había fusionado con xAI. Sumaron 1,25 billones.
  { id: 'b07', set: 'void', cam: { from: [0.98, 3.92, 8.39], to: [0.49, 3.67, 7.41], look: [0, 0.8, -0.3], fov: 44, shift: -0.05 }, keywords: ['febrero,', 'xAI.', '1,25 billones.'],
    actors: [WORLD(),
      { type: 'cal', pos: [-1.2, 0, -0.1], p: { hl: 2, hlAt: W('b07', 'febrero,') } },
      { type: 'rocket', pos: [-0.2, 0, -0.45], p: {} },
      { type: 'server', pos: [0.85, 0, -0.4], p: { at: W('b07', 'fusionado') - 0.3 }, move: { to: [0.39, 0, -0.4] as V, at: W('b07', 'xAI.'), dur: 0.8 } },
      { type: 'floorring', pos: [0.0, 0, -0.42], p: { r: 0.75, at: W('b07', 'Sumaron') } },
      { type: 'stack', pos: [0.95, 0, 0.45], p: { H: 0.625, at: W('b07', '1,25 billones.') - 0.1, dur: 1.0, from: 0.06 } }],
    overlays: [P1('FEBRERO: SPACEX + xAI', W('b07', 'febrero,')), P2('US$ 1,25 BILLONES', W('b07', '1,25 billones.')), FU_X()] },

  // 8. Si sale, según Xataka, Musk quedaría con cerca del 37% de la empresa y el 56% de los votos.
  { id: 'b08', set: 'void', cam: { from: [-0.13, 2.94, 6.62], to: [0.29, 2.8, 5.76], look: [0.15, 0.95, -0.2], fov: 44, shift: -0.12 }, keywords: ['37%', 'empresa', '56%'],
    actors: [WORLD(),
      { type: 'pie', pos: [-0.68, 0, -0.3], p: { at: W('b08', '37%'), r: 0.42 } },
      { type: 'votes', pos: [0.68, 0, -0.3], p: { at: W('b08', '56%'), dur: 0.8 } },
      MUSK([0, 0, 0.35], { lookAt: W('b08', 'Musk') })],
    overlays: [P1('MUSK (SEGÚN XATAKA): ~37% DEL CAPITAL', W('b08', '37%')), P2('56% DE LOS VOTOS', W('b08', '56%')), FU_X()] },

  // 9. Faltarían los reguladores. Y por ahora, no hay nada firmado.
  { id: 'b09', set: 'void', cam: { from: [-0.33, 2.38, 4.74], to: [0.05, 2.25, 4.11], look: [0.05, 0.55, -0.3], fov: 44, shift: -0.20 }, keywords: ['reguladores.', 'firmado.'],
    actors: [WORLD(),
      { type: 'stamp', pos: [0, 0, 0.1], p: { th: 0.3, stampAt: W('b09', 'nada') - 0.2 } },
      FIG([-0.45, 0, -0.45], { c: '#4d5566', ph: 0 }, { s: 0.42, at: W('b09', 'reguladores.') - 0.5, enter: 'grow' }),
      FIG([0.0, 0, -0.5], { c: '#3f4757', ph: 1 }, { s: 0.42, at: W('b09', 'reguladores.') - 0.3, enter: 'grow' }),
      FIG([0.45, 0, -0.45], { c: '#566070', ph: 2 }, { s: 0.42, at: W('b09', 'reguladores.') - 0.1, enter: 'grow' })],
    overlays: [P1('FALTAN LOS REGULADORES', W('b09', 'Faltarían')), P2('NADA FIRMADO', W('b09', 'nada')), FU_AFP()] },

  // 10. Musk dirige las dos, pero la última palabra la tienen los accionistas de Tesla.
  { id: 'b10', set: 'void', cam: { from: [-0.2, 4.7, 8.92], to: [0.18, 4.35, 8.03], look: [-0.05, 0.7, -0.4], lookTo: [0.25, 0.5, -0.7], fov: 44, shift: -0.05 }, keywords: ['dos,', 'última', 'accionistas'],
    actors: [WORLD(), ROCKET(), FACTORY(), CAR(),
      MUSK([-0.05, 0, 0.55], { spreadAt: W('b10', 'dirige') }),
      CROWD({ upAt: W('b10', 'accionistas') - 0.3, upStagger: 0.6 })],
    overlays: [P1('LA ÚLTIMA PALABRA:', W('b10', 'última')), P2('LOS ACCIONISTAS DE TESLA', W('b10', 'accionistas'))] },

  // 11. Si tuvieras acciones de Tesla, ¿votarías sí o no? Dejalo abajo.
  { id: 'b11', set: 'void', cam: { from: [0.34, 2.39, 4.22], to: [0.11, 2.27, 3.64], look: [0.05, 0.3, -0.3], fov: 44, shift: -0.12 }, keywords: ['¿votarías', 'abajo.'],
    actors: [WORLD(),
      { type: 'shareholders', pos: [0, 0, -0.5], p: { cols: 7, rows: 3, gx: 0.22, gz: 0.24, seed: 11, upAt: W('b11', 'Dejalo') - 0.2, upStagger: 0.5 } },
      { type: 'ballot', pos: [0, 0, 0.35], s: 0.55, p: { at: W('b11', 'acciones') - 0.2 } },
      { type: 'floorring', pos: [0, 0, 0.35], p: { r: 0.36, at: W('b11', '¿votarías') } }],
    overlays: [P1('¿VOS VOTÁS SÍ O NO?', W('b11', '¿votarías'))] },
];
