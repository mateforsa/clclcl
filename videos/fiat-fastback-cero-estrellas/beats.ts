import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';
import { CARC, RED, CYAN } from './props';

// Video suelto. Look propio: laboratorio de choques low-poly (auto genérico sin logos, barrera, maniquíes sin cara, silla infantil).
// Imagen que abre y cierra: el tablero con cinco estrellas vacías (planos 1, 18 y 19).
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 22 px). Sin texto 3D.
// Anclas: todas con W() = palabra EXACTA del timing. Entradas 3D sin pop: crecen, giran o llegan rodando.
const PANEL = 'rgba(10,14,22,.9)';
const fit = (text: string, max: number, px = 760) => Math.max(22, Math.min(max, Math.floor(px / (text.length * 0.72))));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 65.5, color: PANEL, size: fit(text, 46), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 69.6, color: PANEL, size: fit(text, 40), ...o });
const SMALL = (text: string, y: number, at: any = 0, size = 22) => ({ type: 'tag' as const, text, at, x: 46, y, color: 'rgba(10,14,22,.78)', size });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
/** at negativo grande = medio segundo antes del inicio del plano: la placa ya está entera en el cuadro 0 */
const PRE = (id: string) => -(DUR(id) + 0.5);
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const FU = SMALL('FUENTE: INFORME LATIN NCAP, SEGÚN IPROFESIONAL Y LA NACIÓN, 2/12/2026', 73.4);
const PI2 = Math.PI / 2;
const WORLD = { type: 'world', p: {} };
const ADULTS = [{ x: 0.12, kind: 'adult' }, { x: -0.5, kind: 'adult', c: '#e8a33a' }];
const CAM = (from: [number, number, number], to: [number, number, number], look: [number, number, number], fov = 44) => ({ from, to, look, fov, shift: -0.1 });

export const BEATS: BeatSpec[] = [
  // 1. Cero estrellas. Y se vende acá.
  { id: 'b01', set: 'room', cam: CAM([0.30, 1.50, 7.68], [0.00, 1.45, 6.96], [0, 0.85, 0]), keywords: ['Cero', 'acá.'],
    actors: [WORLD,
      { type: 'stars', pos: [0, 0, -0.6], p: { red: W('b01', 'estrellas.') } },
      { type: 'fcar', pos: [0.5, 0, 1.3], rot: [0, 0.5, 0], s: 0.75, p: { color: CARC[0] } },
    ],
    overlays: [P1('CERO ESTRELLAS · Y SE VENDE ACÁ', PRE('b01')), P2('0 ★ DE 5', PRE('b01'))] },

  // 2. Es el Fiat Fastback, un SUV que se fabrica en Brasil.
  { id: 'b02', set: 'room', cam: CAM([1.20, 1.60, 7.44], [0.70, 1.50, 6.72], [0, 0.6, 0]), keywords: ['Fiat Fastback,', 'SUV', 'Brasil.'],
    actors: [WORLD,
      { type: 'fcar', pos: [-0.6, 0, 0], move: { to: [0.15, 0, 0], at: 0, dur: 1.6 }, p: { color: CARC[0] } },
      { type: 'disc', pos: [0.15, 0, 0], at: W('b02', 'SUV'), enter: 'none', p: { r: 1.25, c: CYAN } },
    ],
    overlays: [P1('FIAT FASTBACK · SUV HECHO EN BRASIL', W('b02', 'Fiat Fastback,')), P2('SE VENDE EN ARGENTINA', W('b02', 'Brasil.')), FU] },

  // 3. Lo probó Latin NCAP, que choca autos nuevos de la región.
  { id: 'b03', set: 'room', cam: CAM([0.40, 1.70, 8.88], [-0.10, 1.60, 8.16], [0, 0.6, 0]), keywords: ['Latin NCAP,', 'choca'],
    actors: [WORLD,
      { type: 'front', pos: [-0.3, 0, 0], p: { at: W('b03', 'choca') - 0.75, dur: 0.8, dx: 1.6, crush: 0.2, color: CARC[0], seats: ADULTS } },
    ],
    overlays: [P1('LATIN NCAP', W('b03', 'Latin NCAP,')), P2('AMÉRICA LATINA Y EL CARIBE', W('b03', 'región.')), FU] },

  // 4. Mide cuatro áreas, y manda la peor.
  { id: 'b04', set: 'room', cam: CAM([-0.30, 1.90, 8.2], [0.10, 1.80, 7.6], [0, 0.55, 0]), keywords: ['cuatro', 'peor.'],
    actors: [WORLD,
      { type: 'dummy', pos: [-1.2, 0, 0], s: 0.5 },
      { type: 'seat', pos: [-0.4, 0, 0], s: 0.75, at: W('b04', 'cuatro'), enter: 'grow', p: { kid: true } },
      { type: 'dummy', pos: [0.4, 0, 0], s: 0.5, at: W('b04', 'cuatro') + 0.2, enter: 'grow', p: { c: '#7fb0e8' } },
      { type: 'fcar', pos: [1.15, 0, -0.2], rot: [0, -PI2, 0], s: 0.45, at: W('b04', 'áreas,'), enter: 'grow', p: { color: CARC[3] } },
      { type: 'radar', pos: [1.15, 0.2, 0.25], rot: [0, -PI2, 0], s: 0.6, p: { at: W('b04', 'áreas,') + 0.3 } },
      { type: 'disc', pos: [-1.2, 0, 0], at: W('b04', 'peor.'), enter: 'none', p: { r: 0.42 } },
    ],
    overlays: [P1('4 ÁREAS · LA PEOR DEFINE LA NOTA', W('b04', 'cuatro')), FU] },

  // 5. Adultos: 22,4 por ciento.
  { id: 'b05', set: 'room', cam: CAM([0.50, 1.50, 6.00], [0.20, 1.45, 5.40], [0, 0.75, 0]), keywords: ['Adultos:', '22,4'],
    actors: [WORLD,
      { type: 'dummy', pos: [-0.55, 0, 0], s: 0.55 },
      { type: 'meter', pos: [0.6, 0, 0], p: { v: 22.4, c: RED, at: W('b05', '22,4') - 0.3, dur: 0.9 } },
    ],
    overlays: [P1('ADULTOS: 22,4%', W('b05', '22,4')), FU] },

  // 6. Para una sola estrella, el protocolo pide 40.
  { id: 'b06', set: 'room', cam: CAM([-0.50, 1.50, 6.00], [-0.20, 1.50, 5.40], [0, 0.8, 0]), keywords: ['estrella,', '40.'],
    actors: [WORLD,
      { type: 'stars', pos: [-0.55, 0, -0.3], s: 1.0, p: { n: 1 } },
      { type: 'meter', pos: [0.6, 0, 0], p: { v: 22.4, c: RED, min: 40, minAt: W('b06', '40.') } },
    ],
    overlays: [P1('MÍNIMO PARA 1 ★: 40%', W('b06', '40.')), FU] },

  // 7. Chicos: 34,6.
  { id: 'b07', set: 'room', cam: CAM([0.60, 1.40, 5.76], [0.30, 1.35, 5.16], [0, 0.7, 0]), keywords: ['Chicos:', '34,6.'],
    actors: [WORLD,
      { type: 'seat', pos: [-0.55, 0, 0], rot: [0, 0.3, 0], s: 1.1, p: { kid: true } },
      { type: 'meter', pos: [0.6, 0, 0], p: { v: 34.6, c: '#ff8a3a', at: W('b07', '34,6.') - 0.4, dur: 0.9, min: 40, minAt: 0 } },
    ],
    overlays: [P1('NIÑOS: 34,6%', W('b07', '34,6.')), FU] },

  // 8. Peatones: 49,7.
  { id: 'b08', set: 'room', cam: CAM([-0.60, 1.50, 6.48], [-0.30, 1.45, 5.88], [0, 0.7, 0]), keywords: ['Peatones:', '49,7.'],
    actors: [WORLD,
      { type: 'fcar', pos: [-0.9, 0, -0.8], rot: [0, 0.5, 0], s: 0.85, p: { color: CARC[0] } },
      { type: 'dummy', pos: [-0.1, 0, 0.3], s: 0.5, p: { c: '#7fb0e8' } },
      { type: 'meter', pos: [0.8, 0, 0], p: { v: 49.7, c: '#f2c230', at: W('b08', '49,7.') - 0.4, dur: 0.9 } },
    ],
    overlays: [P1('PEATONES: 49,7%', W('b08', '49,7.')), FU] },

  // 9. Asistencias a la seguridad: 58,5.
  { id: 'b09', set: 'room', cam: CAM([0.60, 1.70, 6.96], [0.20, 1.60, 6.36], [0, 0.6, 0]), keywords: ['Asistencias', '58,5.'],
    actors: [WORLD,
      { type: 'fcar', pos: [-0.75, 0, -0.3], s: 0.85, p: { color: CARC[0] } },
      { type: 'radar', pos: [0.1, 0.42, -0.3], s: 0.85, p: { at: W('b09', 'seguridad:') } },
      { type: 'meter', pos: [0.95, 0, 0.3], p: { v: 58.5, c: '#3ee07a', at: W('b09', '58,5.') - 0.4, dur: 0.9 } },
    ],
    overlays: [P1('ASISTENCIAS: 58,5%', W('b09', '58,5.')), FU] },

  // 10. El auto probado traía cuatro airbags y control de estabilidad de serie.
  { id: 'b10', set: 'room', cam: CAM([0.90, 1.80, 6.00], [0.40, 1.70, 5.40], [0, 0.6, 0]), keywords: ['airbags', 'estabilidad'],
    actors: [WORLD,
      { type: 'fcar', pos: [0, 0, 0], p: { color: CARC[0], glass: 0.95, seats: ADULTS, bags: W('b10', 'airbags'), esc: W('b10', 'control') } },
    ],
    overlays: [P1('4 AIRBAGS + CONTROL DE ESTABILIDAD DE SERIE', W('b10', 'cuatro')), FU] },

  // 11. En el choque de frente, el habitáculo se mantuvo estable.
  { id: 'b11', set: 'room', cam: CAM([2.20, 1.60, 7.68], [1.60, 1.55, 7.20], [0.2, 0.6, 0]), keywords: ['frente,', 'habitáculo'],
    actors: [WORLD,
      { type: 'front', pos: [-0.5, 0, 0], p: { at: W('b11', 'frente,') - 0.7, dur: 0.75, dx: 1.2, crush: 0.24, color: CARC[0], seats: ADULTS } },
      { type: 'disc', pos: [-0.8, 0, 0], at: W('b11', 'estable.'), enter: 'none', p: { r: 0.9, c: '#3ee07a' } },
    ],
    overlays: [P1('CHOQUE FRONTAL: HABITÁCULO ESTABLE', W('b11', 'habitáculo')), FU] },

  // 12. Según el informe, faltó protección lateral para la cabeza en las plazas traseras.
  { id: 'b12', set: 'room', cam: CAM([-0.40, 1.50, 6.3], [-0.60, 1.45, 5.8], [-0.4, 0.75, 0]), keywords: ['protección', 'cabeza', 'traseras.'],
    actors: [WORLD,
      { type: 'fcar', pos: [0, 0, 0], p: { color: CARC[0], glass: 0.9, seats: ADULTS, curtain: W('b12', 'faltó') } },
    ],
    overlays: [P1('ATRÁS: SIN PROTECCIÓN LATERAL PARA LA CABEZA', W('b12', 'faltó')), FU] },

  // 13. Y los cinturones de esa fila no tienen pretensores ni limitadores de carga.
  { id: 'b13', set: 'room', cam: CAM([-0.10, 1.50, 6.4], [-0.40, 1.45, 5.9], [-0.2, 0.7, 0]), keywords: ['cinturones', 'pretensores', 'limitadores'],
    actors: [WORLD,
      { type: 'fcar', pos: [0, 0, 0], p: { color: CARC[0], glass: 0.95, seats: [{ x: 0.12, kind: 'adult', belt: 0 }, { x: -0.5, kind: 'adult', c: '#e8a33a', belt: W('b13', 'cinturones'), beltC: RED }] } },
    ],
    overlays: [P1('CINTURONES TRASEROS: SIN PRETENSORES NI LIMITADORES', W('b13', 'pretensores')), FU] },

  // 14. En el choque lateral, se rompió la silla infantil del maniquí de tres años.
  { id: 'b14', set: 'room', cam: CAM([3.0, 2.4, 4.8], [2.6, 2.3, 4.4], [0, 0.3, -1.5]), keywords: ['lateral,', 'rompió', 'infantil'],
    actors: [WORLD,
      { type: 'side', pos: [0, 0, -1.5], p: { at: W('b14', 'lateral,') - 0.5, dur: 0.75, dz: 0.8, dent: 0.14, color: CARC[0], glass: 0.95,
        seats: [{ x: 0.12, kind: 'adult' }, { x: -0.5, kind: 'seat', brk: W('b14', 'rompió') }] } },
    ],
    overlays: [P1('SE ROMPIÓ LA SILLA DEL MANIQUÍ DE 3 AÑOS', W('b14', 'rompió')), FU] },

  // 15. Pasa que desde enero de 2026 las reglas son más duras.
  { id: 'b15', set: 'room', cam: CAM([-0.40, 1.50, 5.52], [0.00, 1.45, 4.92], [0, 0.65, 0]), keywords: ['enero', '2026', 'duras.'],
    actors: [WORLD,
      { type: 'book', pos: [-0.35, 0, 0], rot: [0, 0.2, 0], p: { at: 0, stamp: W('b15', 'duras.') } },
      { type: 'barrier', pos: [-0.3, 0, -1.2], rot: [0, -0.4, 0], s: 0.9 },
    ],
    overlays: [P1('PROTOCOLO NUEVO · ENERO 2026 A FINES DE 2029', W('b15', 'enero')), FU] },

  // 16. El golpe lateral ahora es a 60 kilómetros por hora.
  { id: 'b16', set: 'room', cam: CAM([-3.0, 2.4, 4.8], [-2.6, 2.3, 4.4], [0, 0.3, -1.7]), keywords: ['golpe', '60', 'kilómetros'],
    actors: [WORLD,
      { type: 'side', pos: [0, 0, -1.7], p: { at: W('b16', '60') - 0.55, dur: 0.6, dz: 0.9, dent: 0.18, color: CARC[1], seats: ADULTS } },
    ],
    overlays: [P1('LATERAL: 60 KM/H · BARRERA DE 1.400 KG', W('b16', '60')), FU] },

  // 17. Y atrás suman maniquíes de un chico de diez años y de una mujer de baja estatura.
  { id: 'b17', set: 'room', cam: CAM([0.20, 1.50, 6.2], [-0.10, 1.45, 5.7], [-0.35, 0.7, 0]), keywords: ['maniquíes', 'chico', 'mujer', 'estatura.'],
    actors: [WORLD,
      { type: 'fcar', pos: [0, 0, 0], p: { color: CARC[1], glass: 0.95, seats: [{ x: 0.12, kind: 'adult' }, { x: -0.5, z: 0.18, kind: 'kid', c: '#f08a3a', at: W('b17', 'chico') }, { x: -0.5, z: -0.18, kind: 'small', c: '#c77fe0', at: W('b17', 'mujer') }] } },
    ],
    overlays: [P1('NUEVOS MANIQUÍES ATRÁS: NIÑO DE 10 AÑOS Y MUJER DE BAJA ESTATURA', W('b17', 'maniquíes')), FU] },

  // 18. El primero con estas reglas fue el Chery Tiggo 2, y también sacó cero.
  { id: 'b18', set: 'room', cam: CAM([-0.30, 1.60, 7.68], [0.20, 1.50, 7.08], [0, 0.8, 0]), keywords: ['Chery Tiggo 2,', 'cero.'],
    actors: [WORLD,
      { type: 'stars', pos: [0, 0, -0.8], p: { red: W('b18', 'cero.') } },
      { type: 'fcar', pos: [-2.6, 0, 0.6], move: { to: [0.1, 0, 0.6], at: 0, dur: 1.5 }, p: { color: CARC[2] } },
    ],
    overlays: [P1('CHERY TIGGO 2 · OCTUBRE 2026 · 0 ★', W('b18', 'Chery Tiggo 2,')), FU] },

  // 19. ¿Vos mirás las estrellas antes de comprar un auto? Contalo en los comentarios.
  { id: 'b19', set: 'room', cam: CAM([0.00, 1.50, 7.44], [0.00, 1.50, 6.48], [0, 0.85, 0]), keywords: ['estrellas', 'comentarios.'],
    actors: [WORLD,
      { type: 'stars', pos: [0, 0, -0.6], p: {} },
      { type: 'dummy', pos: [0.9, 0, 0.7], rot: [0, -2.6, 0], s: 0.5, p: { c: '#7fb0e8' } },
      { type: 'disc', pos: [0, 0, -0.6], at: W('b19', 'estrellas'), enter: 'none', p: { r: 1.5, c: CYAN } },
    ],
    overlays: [P1('¿MIRÁS LAS ESTRELLAS?', PRE('b19'))] },
];
