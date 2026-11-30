import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';
import { SEAY } from './props';

// Video suelto (no es serie). Look propio: sala de tribunal sobria (madera, azul pizarra) y el Atlántico Sur frío con una
// plataforma semisumergible genérica. Mapa sobrio: solo las islas, sin nombres ni banderas. Jueces y oradores sin rasgos.
// Imagen que abre y cierra: 21 jueces con aros sin votar; las fichas forman 18 y 3 (planos 1-2) y vuelven en la balanza
// "pausa" contra la balanza "fondo" vacía (plano 15). Las fichas se ven grises o arena recién al apilarse: no se atribuye voto a nadie.
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px). Sin carteles 3D, sin logos.
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo: "18 a 3.", "21", "2027", "2028").
const PANEL = 'rgba(10,14,22,.9)';
const fit = (text: string, max: number, px = 760) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 65.5, color: PANEL, size: Math.max(20, fit(text, 44)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 69.6, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });
const SMALL = (text: string, y: number, at: any = 0, size = 20) => ({ type: 'tag' as const, text, at, x: 46, y, color: 'rgba(10,14,22,.78)', size });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const i = B.findIndex((x) => x.id === id); const e = B[i + 1] ? B[i + 1].start : (timing as any).duration; return e - B[i].start; };
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const FU = SMALL('LA NACIÓN E INFOBAE, 28/11/2026', 73.4);
const FU_LN = SMALL('LA NACIÓN, 28/11/2026', 73.4);
const PRE = -30; // ya presente desde antes del plano

const COURT = (p: any = {}) => ({ type: 'court', p });
const BENCH = (p: any = {}) => ({ type: 'bench', p });
const DESK = { type: 'desk', pos: [0, 0.02, 0] as [number, number, number], p: { w: 6, d: 5 } };

export const BEATS: BeatSpec[] = [
  // 1. Sábado 28 de noviembre, Hamburgo. 21 jueces del Tribunal del Mar votan un pedido argentino.
  { id: 'b01', set: 'room', cam: { from: [0.4, 3.0, 9.6], to: [0.1, 2.8, 8.7], look: [0, 0.8, -0.9], fov: 42, shift: -0.06 }, keywords: ['21', 'Tribunal', 'Mar'],
    actors: [COURT(), BENCH({ lampAt: W('b01', '21') }), { type: 'rings', p: { at: W('b01', 'votan') } }],
    overlays: [P1('SÁBADO 28/11/2026 · HAMBURGO', 0, { out: W('b01', 'Tribunal') }), P1('TRIBUNAL INTERNACIONAL DEL DERECHO DEL MAR', W('b01', 'Tribunal')),
      P2('21 JUECES: 19 + 2 AD HOC', W('b01', '21'), { out: W('b01', 'votan') }), P2('(VINUESA, POR ARGENTINA · LOWE, POR EL REINO UNIDO)', W('b01', 'votan')), FU] },

  // 2. 18 a 3. El pedido se rechaza.
  { id: 'b02', set: 'room', cam: { from: [-0.3, 4.6, 6.8], to: [-0.05, 4.4, 6.2], look: [0, 0.4, -0.6], fov: 42, shift: -0.09 }, keywords: ['18 a 3.', 'rechaza.'],
    actors: [COURT(), BENCH({ lampAt: PRE, hi: 10, hiAt: W('b02', 'pedido') }), { type: 'table', pos: [0, 0, 0.45], p: { w: 1.3, d: 0.6 } },
      { type: 'tokens', p: { at: W('b02', '18 a 3.') + 0.1, table: [0, 0.8, 0.45] } }],
    overlays: [P1('18 A 3 · PEDIDO RECHAZADO', W('b02', '18 a 3.')), P2('LEYÓ LA ORDEN: MAURICE KAMGA, PRESIDENTE', W('b02', 'pedido')), FU] },

  // 3. Buscaba frenar Sea Lion, un proyecto petrolero al norte de Malvinas.
  { id: 'b03', set: 'room', cam: { from: [0.25, 4.5, 2.5], to: [0.05, 4.1, 2.2], look: [0, 0, -0.05], fov: 42, shift: -0.065 }, keywords: ['Sea Lion,', 'petrolero', 'Malvinas.'],
    actors: [{ type: 'mapsea', p: {} }, { type: 'mappieces', p: { k: 0.5, markAt: W('b03', 'Sea Lion,') } }],
    overlays: [P1('SEA LION · PROYECTO PETROLERO', W('b03', 'Sea Lion,')), P2('NAVITAS (65%) Y ROCKHOPPER (35%)', W('b03', 'proyecto')), FU] },

  // 4. Pedía medidas provisionales: una pausa mientras se discute el fondo.
  { id: 'b04', set: 'room', cam: { from: [1.7, 2.3, 9.4], to: [1.0, 2.15, 8.7], look: [0.1, 1.15, 0], fov: 42, shift: -0.07 }, keywords: ['provisionales:', 'pausa'],
    actors: [{ type: 'sea', p: {} }, { type: 'rig', pos: [-0.2, SEAY, 0], p: { drill: { at: 0.3, stopAt: W('b04', 'pausa'), spin: true } } },
      { type: 'pausebars', pos: [0.85, 1.45, 0.6], at: W('b04', 'pausa'), enter: 'none' }],
    overlays: [P1('MEDIDAS PROVISIONALES =', W('b04', 'medidas')), P2('UNA PAUSA MIENTRAS SE DISCUTE EL FONDO', W('b04', 'pausa')), FU] },

  // 5. Para decidir, tendría que definir antes quién tiene la soberanía de las islas.
  { id: 'b05', set: 'room', cam: { from: [-0.3, 4.1, 3.0], to: [0.0, 3.8, 2.7], look: [0, 0, 0.45], fov: 42, shift: -0.03 }, keywords: ['antes', 'soberanía'],
    actors: [{ type: 'mapsea', p: {} }, { type: 'mappieces', p: { k: 0.7, ringAt: W('b05', 'soberanía') } }],
    overlays: [P1('ANTES HABRÍA QUE DEFINIR LA SOBERANÍA', W('b05', 'definir')), FU] },

  // 6. Y según el tribunal, eso queda fuera de la Convemar, la convención de Naciones Unidas sobre el mar.
  { id: 'b06', set: 'room', cam: { from: [-0.1, 5.9, 2.6], to: [0.1, 5.6, 2.3], look: [0, 0, -0.05], fov: 42, shift: -0.07 }, keywords: ['tribunal,', 'fuera', 'Convemar,'],
    actors: [COURT(), DESK,
      { type: 'frame', pos: [-0.35, 0.03, -0.1], p: { w: 1.1, d: 1.5 } },
      { type: 'book', pos: [-0.35, 0.03, -0.4], s: 0.62, p: { flipAt: W('b06', 'convención') } },
      { type: 'isletile', pos: [-0.35, 0.03, 0.32], s: 0.5, p: { moveAt: W('b06', 'fuera'), to: [1.7, 0] } }],
    overlays: [P1('SEGÚN EL TRIBUNAL: FUERA DE LA CONVEMAR', W('b06', 'según')), P2('(CONVENCIÓN DE LA ONU SOBRE EL DERECHO DEL MAR)', W('b06', 'convención')), FU] },

  // 7. Por eso no entró en la urgencia ni en el daño ambiental.
  { id: 'b07', set: 'room', cam: { from: [0.3, 5.6, 2.6], to: [0.0, 5.3, 2.3], look: [0, 0, 0.0], fov: 42, shift: -0.07 }, keywords: ['urgencia', 'ambiental.'],
    actors: [COURT(), DESK,
      { type: 'folder', pos: [0, 0.03, -0.5], s: 0.72, p: { icon: 'clock', bandAt: W('b07', 'urgencia') } },
      { type: 'folder', pos: [0, 0.03, 0.42], s: 0.72, p: { icon: 'drop', bandAt: W('b07', 'daño'), c: '#37506e' } }],
    overlays: [P1('NO ANALIZÓ URGENCIA NI DAÑO AMBIENTAL', W('b07', 'no')), FU] },

  // 8. Pero dejó escritos tres compromisos del Reino Unido.
  { id: 'b08', set: 'room', cam: { from: [-0.3, 3.9, 3.4], to: [0.0, 3.65, 3.05], look: [0, 0.1, -0.1], fov: 42, shift: -0.07 }, keywords: ['tres', 'compromisos'],
    actors: [COURT(), DESK,
      { type: 'order', pos: [0, 0.03, -0.1], p: { cardsAt: [W('b08', 'tres'), W('b08', 'tres') + 0.15, W('b08', 'tres') + 0.3], dropAt: [W('b08', 'Reino'), W('b08', 'Reino') + 0.12, W('b08', 'Reino') + 0.24] } }],
    overlays: [P1('3 DECLARACIONES DEL REINO UNIDO, REGISTRADAS EN LA ORDEN', W('b08', 'tres')), FU] },

  // 9. No perforar antes del 21/3/2027.
  { id: 'b09', set: 'room', cam: { from: [-3.1, 1.5, 9.6], to: [-2.6, 1.6, 9.1], look: [0, 1.2, 0], fov: 42, shift: -0.075 }, keywords: ['perforar', '21/3/2027.'],
    actors: [{ type: 'sea', p: {} }, { type: 'rig', pos: [0, SEAY, 0], p: { drill: { at: W('b09', 'perforar'), stopAt: W('b09', 'antes'), clampAt: W('b09', 'antes'), spin: true } } }],
    overlays: [P1('1 · NO PERFORAR ANTES DEL 21/3/2027', W('b09', 'perforar')), FU] },

  // 10. No extraer antes de marzo de 2028.
  { id: 'b10', set: 'room', cam: { from: [1.1, 2.6, 7.4], to: [0.7, 2.45, 6.9], look: [-0.35, 0.7, -0.5], fov: 42, shift: -0.08 }, keywords: ['extraer', '2028.'],
    actors: [{ type: 'sea', p: {} }, { type: 'rig', pos: [-0.9, SEAY, -1.6], p: {} },
      { type: 'tanker', pos: [-0.05, SEAY, 0.55], p: { valveAt: W('b10', 'extraer') } },
      { type: 'hose', p: { a: [-0.4, 1.09, -1.0], b: [-1.1, 0.56, 0.55], sag: 0.35 } }],
    overlays: [P1('2 · NO EXTRAER ANTES DE MARZO DE 2028', W('b10', 'extraer')), FU] },

  // 11. Y no dar licencias nuevas.
  { id: 'b11', set: 'room', cam: { from: [0.4, 3.1, 3.6], to: [0.15, 2.9, 3.2], look: [0, 0.3, 0], fov: 42, shift: -0.07 }, keywords: ['licencias', 'nuevas.'],
    actors: [COURT(), DESK, { type: 'licenses', pos: [0, 0.03, 0], p: { newAt: W('b11', 'licencias') } },
      { type: 'cross', pos: [0, 0.8, 0.25], at: W('b11', 'nuevas.'), p: { size: 0.2, color: '#a9b6c4' } }],
    overlays: [P1('3 · NO DAR LICENCIAS NUEVAS', W('b11', 'no')), FU] },

  // 12. No son medidas obligatorias.
  { id: 'b12', set: 'room', cam: { from: [-0.3, 4.2, 3.4], to: [-0.05, 3.95, 3.1], look: [0, 0.1, 0.1], fov: 42, shift: -0.07 }, keywords: ['obligatorias.'],
    actors: [COURT(), DESK,
      { type: 'order', pos: [0, 0.03, -0.35], p: { cardsAt: [PRE, PRE, PRE], dropAt: [PRE, PRE, PRE] } },
      { type: 'padlock', pos: [0, 0.03, 0.75], p: { tryAt: W('b12', 'obligatorias.') } }],
    overlays: [P1('NO SON MEDIDAS OBLIGATORIAS', W('b12', 'No')), FU] },

  // 13. El Reino Unido expresó satisfacción. El Gobierno argentino dijo que no es la última palabra.
  { id: 'b13', set: 'room', cam: { from: [0.35, 2.1, 6.9], to: [-0.1, 2.0, 6.3], look: [0, 0.85, 0], fov: 42, shift: -0.07 }, keywords: ['satisfacción.', 'Gobierno', 'última'],
    actors: [COURT({ wallZ: -2.4 }),
      { type: 'lectern', pos: [-0.72, 0, 0], p: { on: W('b13', 'Reino'), ph: 0 } },
      { type: 'lectern', pos: [0.72, 0, 0], p: { on: W('b13', 'Gobierno'), ph: 1.3 } }],
    overlays: [P1('REINO UNIDO: "SATISFACCIÓN"', W('b13', 'Reino')), P2('GOBIERNO ARGENTINO: "NO ES LA ÚLTIMA PALABRA"', W('b13', 'Gobierno')), FU] },

  // 14. Sigue el arbitraje de fondo, que según La Nación puede tardar años.
  { id: 'b14', set: 'room', cam: { from: [-0.4, 2.3, 5.9], to: [-0.1, 2.15, 5.4], look: [0, 0.55, 0], fov: 42, shift: -0.07 }, keywords: ['arbitraje', 'años.'],
    actors: [COURT(), DESK,
      { type: 'hourglass', pos: [-0.48, 0.03, 0], p: { runAt: -2 } },
      { type: 'files', pos: [0.5, 0.03, 0], p: { at: W('b14', 'arbitraje') - 0.6, n: 8 } }],
    overlays: [P1('SIGUE EL ARBITRAJE DE FONDO', W('b14', 'arbitraje')), P2('PUEDE TARDAR AÑOS, SEGÚN LA NACIÓN', W('b14', 'según')), FU_LN] },

  // 15. 18 a 3 fue sobre la pausa. Sobre el fondo, todavía no votó nadie.
  { id: 'b15', set: 'room', cam: { from: [0.3, 2.2, 6.9], to: [0.0, 2.1, 6.4], look: [0, 0.7, 0], fov: 42, shift: -0.07 }, keywords: ['18 a 3', 'pausa.', 'fondo,'],
    actors: [COURT({ wallZ: -2.6 }),
      { type: 'scale', pos: [-0.78, 0, 0], s: 0.6, p: { kind: 'votes', grow: 0, tiltAt: W('b15', 'fue') } },
      { type: 'scale', pos: [0.78, 0, 0], s: 0.6, at: W('b15', 'Sobre'), enter: 'pop', p: { kind: 'rings' } },
      { type: 'ringrow', pos: [0.78, 1.05, 0.25], s: 0.55, p: { at: W('b15', 'todavía'), w: 0.9 } }],
    overlays: [P1('PAUSA: 18 A 3', W('b15', '18 a 3'), { x: 30, size: 34 }), P1('FONDO: SIN VOTAR', W('b15', 'fondo,'), { x: 67, size: 34 }), FU] },

  // 16. ¿Qué parte querés que explique? Dejala abajo.
  { id: 'b16', set: 'room', cam: { from: [-0.3, 2.8, 8.6], to: [0.0, 3.0, 9.6], look: [0, 0.8, -0.9], fov: 42, shift: -0.06 }, keywords: ['parte', 'explique?'],
    actors: [COURT(), BENCH({ lampAt: PRE }), { type: 'rings', p: { at: PRE } }],
    overlays: [P1('¿QUÉ PARTE QUERÉS QUE EXPLIQUE?', 0)] },
];
