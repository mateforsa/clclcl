import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';
import { GY, ZF, ZB, SEAY, BED, TURRET, HULLBOT } from './props';

// Video suelto (no es serie). Look propio: maqueta en corte transversal sobre una mesa oscura: estepa de Neuquén con los estratos
// y la capa negra de Vaca Muerta en la cara del corte, el gasoducto que cruza la estepa, el acantilado de Río Negro y el golfo
// San Matías turquesa con dos buques licuefactores largos.
// Imagen que abre y cierra: la nube de gas enorme junto al barco (plano 1) y la misma nube que entra por el caño y llega al buque
// como un cubito (plano 11). Cifras a escala: cubo de líquido = 1/600 del volumen de la nube (lado / 8,43); monedas 50.750 contra
// 14.687 con la misma escala; 6 cubos por buque (1 por millón de toneladas). El gas viaja SOLO dentro de caños ya dibujados.
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px). Sin carteles 3D, sin logos.
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo: "524", "50.750 millones", "600", "160", "6 millones", "2030.").
const PANEL = 'rgba(10,14,22,.9)';
const fit = (text: string, max: number, px = 760) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 65.5, color: PANEL, size: Math.max(20, fit(text, 44)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 69.6, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });
const SMALL = (text: string, y: number, at: any = 0, size = 20) => ({ type: 'tag' as const, text, at, x: 46, y, color: 'rgba(10,14,22,.78)', size });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const FU = SMALL('LA NACIÓN (30/11/2026) Y ÁMBITO', 73.4);
const FU_IP = SMALL('IPROFESIONAL, 6/6/2025', 73.4);
const H1 = (text: string, at: any, o: any = {}) => P1(text, at, { y: 28.0, ...o });
const H2 = (text: string, at: any, o: any = {}) => P2(text, at, { y: 32.1, ...o });
const FU_T = SMALL('LA NACIÓN (30/11/2026) Y ÁMBITO', 35.6);
const FU_IPT = SMALL('IPROFESIONAL, 6/6/2025', 35.6);

type V = [number, number, number];
const LZ = ZF - 0.25; // z del pozo y del caño en tierra
const R1 = 0.1, R2 = 0.07; // caño en tierra (48") y ductos submarinos
const WORLD = (p: any = {}) => ({ type: 'world', p });
const WELL = (x: number, p: any = {}) => ({ type: 'well', pos: [x, GY, LZ] as V, p });
const SHIP = (x: number, z: number, p: any = {}, o: any = {}) => ({ type: 'flng', pos: [x, SEAY, z] as V, p, ...o });

// Golfo (planos 6-8): costa en x = -1, planta en tierra, dos buques fondeados
const SX = -1.0, Z1 = ZF - 0.6, Z2 = ZF - 1.75, X1 = -0.15 - TURRET, X2 = 0.15 - TURRET;
const PLANT6: V = [-1.75, GY, LZ];
const landIn = { type: 'pipe', p: { pts: [[-4.7, GY + R1, LZ], [PLANT6[0] - 0.45, GY + R1, LZ]] as V[], r: R1, flow: { at: -5, speed: 2 } } };
const subPts = (sx: number, xt: number, z1: number, x0: number): V[] => [[x0, GY + R2, LZ], [sx + 0.09, GY + R2, LZ], [sx + 0.09, BED + R2, LZ], [xt, BED + R2, LZ], [xt, BED + R2, z1], [xt, SEAY + HULLBOT, z1]];
const branchPts: V[] = [[-0.6, BED + R2, LZ], [-0.6, BED + R2, Z2], [0.15, BED + R2, Z2], [0.15, SEAY + HULLBOT, Z2]];
const SUB = (p: any) => ({ type: 'pipe', p: { pts: subPts(SX, -0.15, Z1, PLANT6[0] + 0.45), r: R2, ...p } });
const BRANCH = (p: any) => ({ type: 'pipe', p: { pts: branchPts, r: R2, ...p } });

export const BEATS: BeatSpec[] = [
  // 1. ¿Cómo metés el gas de Vaca Muerta en un barco?
  { id: 'b01', set: 'room', cam: { from: [0.3, 3.2, 8.4], to: [0.1, 3.05, 7.7], look: [0.1, 1.95, 0], fov: 44, shift: -0.1 }, keywords: ['Muerta', 'barco?'],
    actors: [WORLD({ sea: 0.15 }), WELL(-0.6, { noBore: true }),
      { type: 'cloud', pos: [-0.6, GY + 1.05, LZ - 0.3], p: { R: 0.85, at: 0, grow: 1.4, seed: 4 } },
      { type: 'freighter', pos: [0.95, SEAY, ZF - 0.5] }],
    overlays: [P1('¿CÓMO METÉS EL GAS', 0.05), P2('DE VACA MUERTA EN UN BARCO?', W('b01', 'Vaca'))] },

  // 2. Lo enfriás a 160 grados bajo cero. Se hace líquido y ocupa unas 600 veces menos.
  { id: 'b02', set: 'room', cam: { from: [0.4, 3.1, 7.9], to: [0.15, 2.95, 7.2], look: [0.25, 1.95, 0], fov: 44, shift: -0.1 }, keywords: ['160', 'líquido', '600'],
    actors: [WORLD({}),
      { type: 'wirecube', pos: [-0.35, GY + 0.67, ZF - 0.9], at: W('b02', 'Se'), enter: 'none', p: { L: 1.3, at: W('b02', 'Se') } },
      { type: 'cloud', pos: [-0.35, GY + 0.67, ZF - 0.9], p: { R: 1.3, shape: 'box', n: 46, seed: 9, condense: { at: W('b02', 'líquido'), dur: 1.1, to: [0, -0.65 + 0.077, 0], side: 1.3 / 8.434 } } },
      { type: 'thermo', pos: [1.05, GY, ZF - 0.7], p: { at: W('b02', '160'), dur: 1.6 } }],
    overlays: [P1('-160 °C', W('b02', '160')), P2('600 VECES MENOS VOLUMEN', W('b02', '600')), FU_IP] },

  // 3. El lunes 30 de noviembre, YPF, ENI y XRG firman la decisión final de hacerlo acá.
  { id: 'b03', set: 'room', cam: { from: [0.45, 3.2, 6.9], to: [0.25, 3.1, 6.3], look: [-0.1, 2.0, -0.7], fov: 44, shift: -0.08 }, keywords: ['noviembre,', 'XRG', 'decisión'],
    actors: [WORLD({ sea: 1.3 }),
      { type: 'table', pos: [-0.2, GY, ZF - 1.0], p: { signAt: W('b03', 'firman') } },
      { type: 'figure', pos: [-0.75, GY, ZF - 1.48], at: W('b03', 'YPF,'), enter: 'grow', p: { c: '#2c3e57', ph: 0 } },
      { type: 'figure', pos: [-0.2, GY, ZF - 1.48], at: W('b03', 'ENI'), enter: 'grow', p: { c: '#4b4f55', ph: 1, sign: { at: W('b03', 'firman') } } },
      { type: 'figure', pos: [0.35, GY, ZF - 1.48], at: W('b03', 'XRG'), enter: 'grow', p: { c: '#6b5f4c', ph: 2 } }],
    overlays: [P1('LUNES 30/11 · 10.15 (SEGÚN LA NACIÓN)', 0.05, { out: W('b03', 'YPF,') }),
      P1('YPF 36% · ENI (ITALIA) 32%', W('b03', 'YPF,'), { out: W('b03', 'firman') }), P2('XRG (ADNOC, ABU DABI) 32%', W('b03', 'XRG'), { out: W('b03', 'firman') }),
      P1('DECISIÓN FINAL DE INVERSIÓN', W('b03', 'firman')), P2('DE ARGENTINA LNG', W('b03', 'firman')), FU] },

  // 4. Según La Nación, son 50.750 millones de dólares en 24 años.
  { id: 'b04', set: 'room', cam: { from: [0.3, 3.4, 8.8], to: [0.1, 3.3, 8.2], look: [0, 2.3, -0.6], fov: 44, shift: -0.07 }, keywords: ['50.750 millones', '24'],
    actors: [WORLD({}),
      { type: 'stack', pos: [-0.45, GY, ZF - 1.2], p: { v: 50750, k: 2.0 / 50750, at: W('b04', '50.750 millones'), dur: 2.4 } },
      { type: 'stack', pos: [0.45, GY, ZF - 1.2], p: { v: 14687, k: 2.0 / 50750, at: W('b04', 'dólares'), dur: 0.7, c: '#9fe3ea', c2: '#5fb7c4' } },
      { type: 'years', pos: [0, GY, ZF - 0.55], p: { at: W('b04', '24'), hlAt: W('b04', '24') + 0.6, cols: 12, gap: 0.15 } }],
    overlays: [P1('US$ 50.750 MILLONES EN 24 AÑOS', W('b04', '50.750 millones')), P2('US$ 14.687 M EN LOS 2 PRIMEROS', W('b04', 'dólares')), FU] },

  // 5. El gas sale de Neuquén y viaja 524 kilómetros por un caño de 48 pulgadas.
  { id: 'b05', set: 'room', cam: { from: [-2.5, 2.9, 5.6], to: [0.25, 2.75, 4.9], look: [-2.55, 1.75, 0], lookTo: [0.3, 1.65, 0], fov: 44, shift: -0.16 }, keywords: ['Neuquén', '524', '48'],
    actors: [WORLD({ sea: 3.4 }), WELL(-3.3, { flowAt: 0 }),
      { type: 'pipe', p: { pts: [[-3.04, GY + R1, LZ], [1.2, GY + R1, LZ]] as V[], r: R1, draw: { at: W('b05', 'viaja') - 0.2, dur: 2.3 }, flow: { at: W('b05', 'viaja'), speed: 2.2 } } },
      { type: 'figure', pos: [0.62, GY, LZ + 0.3], s: 0.2, at: W('b05', '48'), enter: 'grow', p: { c: '#e07b2a' } }],
    overlays: [P1('524 KM', W('b05', '524')), P2('CAÑO DE 48" · EL MÁS ANCHO DEL PAÍS', W('b05', '48')), FU_T] },

  // 6. En la costa de Río Negro lo mandan bajo el mar hasta dos barcos, en el golfo San Matías.
  { id: 'b06', set: 'room', cam: { from: [-1.05, 3.6, 7.6], to: [0.45, 3.45, 7.1], look: [-1.0, 1.35, -0.2], lookTo: [0.45, 1.25, -0.5], fov: 44, shift: 0.04 }, keywords: ['costa', 'mar', 'barcos,'],
    actors: [WORLD({ sea: SX }), landIn,
      { type: 'plant', pos: PLANT6, p: { on: 0.2 } },
      SUB({ draw: { at: W('b06', 'mandan'), dur: 1.3 }, flow: { at: W('b06', 'mandan') + 0.2, speed: 2.2 } }),
      BRANCH({ draw: { at: W('b06', 'mandan') + 0.75, dur: 1.0 }, flow: { at: W('b06', 'mandan') + 0.95, speed: 2.2 } }),
      SHIP(X1, Z1, { seed: 3 }), SHIP(X2, Z2, { seed: 5, ph: 1 })],
    overlays: [H1('GOLFO SAN MATÍAS, RÍO NEGRO', W('b06', 'costa')), FU_T] },

  // 7. Funcionan como fábricas flotantes. Según YPF, son los más grandes que se construyen en el mundo.
  { id: 'b07', set: 'room', cam: { from: [-0.3, 2.7, 5.0], to: [1.7, 2.6, 4.7], look: [-0.25, 1.4, Z1], lookTo: [1.7, 1.35, Z1], fov: 44, shift: 0.18 }, keywords: ['fábricas', 'flotantes.', 'grandes'],
    actors: [WORLD({ sea: SX }), SUB({ flow: { at: -5, speed: 2 } }), BRANCH({ flow: { at: -5, speed: 2 } }),
      SHIP(X1, Z1, { seed: 3, flare: true, lights: { at: W('b07', 'fábricas') } }), SHIP(X2, Z2, { seed: 5, ph: 1, flare: true, lights: { at: W('b07', 'fábricas') + 0.3 } })],
    overlays: [H1('2 BUQUES LICUEFACTORES', W('b07', 'Funcionan'), { out: W('b07', 'Según') }),
      H1('"LOS MÁS GRANDES QUE SE ESTÁN', W('b07', 'Según')), H2('CONSTRUYENDO EN EL MUNDO" (YPF, 2025)', W('b07', 'Según')), FU_IPT] },

  // 8. Cada uno hace líquido 6 millones de toneladas de gas por año.
  { id: 'b08', set: 'room', cam: { from: [1.2, 4.0, 5.6], to: [1.5, 3.9, 5.1], look: [1.75, 1.35, ZF - 1.2], fov: 44, shift: 0.04 }, keywords: ['líquido', '6 millones', 'toneladas'],
    actors: [WORLD({ sea: SX }), SUB({ flow: { at: -5, speed: 2 } }), BRANCH({ flow: { at: -5, speed: 2 } }),
      SHIP(X1, Z1, { seed: 3, flare: true, lights: { at: -5 }, cargo: { at: W('b08', '6 millones'), n: 6, dt: 0.16 } }),
      SHIP(X2, Z2, { seed: 5, ph: 1, flare: true, lights: { at: -5 }, cargo: { at: W('b08', 'toneladas'), n: 6, dt: 0.12 } })],
    overlays: [H1('6 MILLONES DE TONELADAS POR AÑO CADA UNO', W('b08', '6 millones')), H2('12 ENTRE LOS DOS', W('b08', 'año.') - 0.3), FU_T] },

  // 9. Y según La Nación, los arma una empresa china.
  { id: 'b09', set: 'room', cam: { from: [0.45, 3.4, 7.4], to: [0.15, 3.3, 6.8], look: [-0.3, 2.05, -0.6], fov: 44, shift: -0.12 }, keywords: ['empresa', 'china.'],
    actors: [WORLD({ sea: 1.7 }), { type: 'yard', pos: [-0.45, GY, ZF - 1.05], p: { liftAt: W('b09', 'arma'), flagAt: W('b09', 'china.') } }],
    overlays: [P1('LOS CONSTRUYE WISON (CHINA)', W('b09', 'los')), P2('CASI US$ 7.000 M LOS DOS', W('b09', 'empresa')), FU] },

  // 10. Pero el primero llegaría a mediados de 2030. El segundo, un año después.
  { id: 'b10', set: 'room', cam: { from: [-0.4, 3.9, 7.4], to: [-0.2, 3.8, 6.8], look: [0.3, 1.75, -1.1], fov: 44, shift: -0.12 }, keywords: ['primero', '2030.', 'segundo,'],
    actors: [WORLD({ sea: -0.55 }),
      { type: 'flip', pos: [-1.0, GY, ZF - 0.6], p: { flips: [0.5, 0.85, 1.2, W('b10', '2030.')] } },
      SHIP(X1, ZB + 0.4, { seed: 3 }, { move: { to: [X1, SEAY, Z1] as V, at: W('b10', 'llegaría'), dur: 1.9 } }),
      SHIP(X2, Z2, { seed: 5, ghost: true }, { at: W('b10', 'segundo,'), enter: 'grow', out: W('b10', 'año') + 1.0 }),
      SHIP(X2, ZB + 0.4, { seed: 5, ph: 1 }, { at: W('b10', 'año') - 0.35, enter: 'grow', move: { to: [X2, SEAY, Z2] as V, at: W('b10', 'año') - 0.2, dur: 1.2 } })],
    overlays: [P1('PRIMER BUQUE: MEDIADOS DE 2030', W('b10', 'mediados')), P2('SEGUNDO: UN AÑO DESPUÉS', W('b10', 'segundo,')), FU] },

  // 11. 524 kilómetros para achicar el gas unas 600 veces.
  { id: 'b11', set: 'room', cam: { from: [-2.5, 3.3, 7.0], to: [2.05, 3.2, 7.0], look: [-2.55, 1.4, 0], lookTo: [2.1, 1.3, -0.3], fov: 44, shift: 0.04 }, keywords: ['524', '600'],
    actors: [WORLD({ sea: 1.0 }), WELL(-3.3, { flowAt: 0.0 }),
      { type: 'cloud', pos: [-3.3, GY + 1.0, LZ - 0.3], p: { R: 0.8, seed: 4, into: { at: 0.25, dur: 0.9, to: [0, -0.45, 0.3] } } },
      { type: 'pipe', p: { pts: [[-3.04, GY + R1, LZ], [-0.25, GY + R1, LZ]] as V[], r: R1, flow: { at: 0.7, speed: 2.4 } } },
      { type: 'plant', pos: [0.2, GY, LZ], p: { on: 0 } },
      { type: 'pipe', p: { pts: subPts(1.0, 1.55, Z1, 0.65), r: R2, flow: { at: 1.9, speed: 2.2 } } },
      SHIP(1.55 - TURRET, Z1, { seed: 3, flare: true, lights: { at: -5 }, cargo: { at: 3.2, n: 1 } })],
    overlays: [H1('524 KM PARA ACHICARLO 600 VECES', 1.2), SMALL('LA NACIÓN (30/11/2026) Y ÁMBITO', 35.6, 1.2)] },

  // 12. Guardalo y volvé a mediados de 2030, a ver si llegó.
  { id: 'b12', set: 'room', cam: { from: [0.25, 3.15, 7.4], to: [0.05, 3.05, 6.8], look: [0, 1.9, -0.6], fov: 44, shift: -0.12 }, keywords: ['Guardalo', '2030,'],
    actors: [WORLD({ sea: -0.35 }), { type: 'hourglass', pos: [-0.85, GY, ZF - 0.75], p: { runAt: 0.1, dur: 3.8 } },
      SHIP(1.15, ZF - 0.85, { seed: 3, flare: true, lights: { at: -5 } })],
    overlays: [P1('GUARDALO · VOLVÉ EN 2030', 0.05), FU] },
];
