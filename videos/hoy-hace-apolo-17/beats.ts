import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Hoy hace 54 años: Apolo 17 (7/12/1972). Video suelto.
// Mundos propios (props.tsx): plataforma de noche en Florida, superficie lunar, espacio y océano.
// Astronautas genéricos con visor dorado (sin caras), cohete y módulos sin texto ni logos. Sin texto 3D.
// Textos 2D = solo los de "## Placas por plano" (tags, borde inferior <= 1450 px, fuente >= 22 px).
// Todo está desde el cuadro 0 de su plano (sin `pop`): lo que cambia después crece, se mueve o se enciende con animación propia.
// Anclas con W() = palabra EXACTA del timing.
const PANEL = 'rgba(8,10,24,.9)';
const fit = (text: string, max: number, px = 800) => Math.max(24, Math.min(max, Math.floor(px / (text.length * 0.6))));
const TB = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = TB.find((x) => x.id === id)!; return b.end - b.start; };
/** medio segundo antes del inicio del plano: la placa ya está quieta en el cuadro 0 */
const PRE = (id: string) => -(DUR(id) + 0.5);
const W = (id: string, word: string, nth = 1): number => {
  const b = TB.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const P1 = (id: string, text: string, o: any = {}) => ({ type: 'tag' as const, text, at: PRE(id), x: 50, y: 67.0, color: PANEL, size: fit(text, 46), ...o });
const P2 = (id: string, text: string, o: any = {}) => ({ type: 'tag' as const, text, at: PRE(id), x: 50, y: 70.6, color: PANEL, size: fit(text, 36), ...o });

const PAD = { type: 'world', p: { kind: 'pad' } };
const MOON = (seed = 3) => ({ type: 'world', p: { kind: 'moon', seed } });
const SPACE = { type: 'world', p: { kind: 'space' } };
const OCEAN = { type: 'world', p: { kind: 'ocean' } };
const RED = '#e05050', CY = '#27e0d8', GO = '#f2b630';

const RAW: BeatSpec[] = [
  // 1. Hoy hace 54 años despegó el último viaje con gente a la Luna.
  { id: 'b01', set: 'void', cam: { from: [0.6, 1.5, 8.4], to: [0.1, 1.7, 7.6], look: [0, 1.4, 0], fov: 44 }, keywords: ['despegó'],
    actors: [PAD,
      { type: 'tower', pos: [-0.75, 0, -0.3], s: 0.62 },
      { type: 'saturn', pos: [0, 0, -0.2], s: 0.6, p: { lift: { at: W('b01', 'despegó'), dur: 3.2, h: 0.9 } } },
    ],
    overlays: [P1('b01', '7/12/1972: EL ÚLTIMO VIAJE A LA LUNA')] },

  // 2. Y desde entonces, nadie volvió a pisarla.
  { id: 'b02', set: 'void', cam: { from: [-0.5, 1.4, 6.4], to: [0.1, 1.3, 5.8], look: [0, 0.7, 0], fov: 44 }, keywords: ['nadie'],
    actors: [MOON(3),
      { type: 'lem', pos: [0.4, 0, -0.6], rot: [0, -0.5, 0], p: { base: true } },
      { type: 'prints', pos: [-0.5, 0, 1.0], rot: [0, 0.3, 0], p: { n: 9 } },
      { type: 'spot', pos: [-0.55, 0, 0.6], p: { r: 0.5, c: RED, at: W('b02', 'nadie') } },
    ],
    overlays: [P1('b02', 'NADIE VOLVIÓ A PISARLA')] },

  // 3. 7 de diciembre de 1972, en Florida.
  { id: 'b03', set: 'void', cam: { from: [-1.2, 1.2, 9.0], to: [-0.4, 1.4, 8.3], look: [0, 1.3, 0], fov: 44 }, keywords: ['diciembre'],
    actors: [PAD,
      { type: 'tower', pos: [0.75, 0, -0.3], s: 0.62 },
      { type: 'saturn', pos: [0, 0, -0.2], s: 0.6 },
    ],
    overlays: [P1('b03', '7 de diciembre de 1972 · Florida')] },

  // 4. Son las 00:33 de la madrugada.
  { id: 'b04', set: 'void', cam: { from: [0.5, 1.4, 5.6], to: [0.0, 1.5, 5.0], look: [0, 1.25, 0], fov: 44 }, keywords: ['madrugada.'],
    actors: [PAD,
      { type: 'clock', pos: [0, 0, 0], p: { at: 0.1, dur: 1.4 } },
    ],
    overlays: [P1('b04', '00:33 (hora del Este de EE.UU.)')] },

  // 5. El cohete Saturn V sale con más de dos horas y media de demora.
  { id: 'b05', set: 'void', cam: { from: [0.9, 1.0, 7.4], to: [0.3, 1.3, 6.8], look: [0, 1.3, 0], fov: 44 }, keywords: ['Saturn V', 'demora.'],
    actors: [PAD,
      { type: 'tower', pos: [-0.75, 0, -0.3], s: 0.62 },
      { type: 'saturn', pos: [0, 0, -0.2], s: 0.6, p: { lift: { at: W('b05', 'sale'), dur: 3.0, h: 0.8 } } },
    ],
    overlays: [P1('b05', 'Saturn V · más de 2 h 30 de demora')] },

  // 6. Arriba van tres: Eugene Cernan, Ronald Evans y Harrison Schmitt.
  { id: 'b06', set: 'void', cam: { from: [0.0, 1.3, 5.6], to: [0.3, 1.2, 5.0], look: [0, 0.8, 0], fov: 44 }, keywords: ['Eugene Cernan,', 'Harrison Schmitt.'],
    actors: [PAD,
      { type: 'astro', pos: [-0.62, 0, 0], rot: [0, 0.25, 0], p: { pose: 'idle', ph: 0 } },
      { type: 'astro', pos: [0, 0, -0.2], p: { pose: 'idle', ph: 1.3 } },
      { type: 'astro', pos: [0.62, 0, 0], rot: [0, -0.25, 0], p: { pose: 'idle', ph: 2.1 } },
      { type: 'spot', pos: [-0.62, 0, 0], p: { r: 0.4, c: CY, at: W('b06', 'Eugene Cernan,') } },
      { type: 'spot', pos: [0, 0, -0.2], p: { r: 0.4, c: CY, at: W('b06', 'Ronald Evans') } },
      { type: 'spot', pos: [0.62, 0, 0], p: { r: 0.4, c: CY, at: W('b06', 'Harrison Schmitt.') } },
    ],
    overlays: [P1('b06', 'Eugene Cernan · Ronald Evans · Harrison Schmitt')] },

  // 7. Schmitt es geólogo, el primer científico que llega a la Luna.
  { id: 'b07', set: 'void', cam: { from: [0.8, 1.1, 4.6], to: [0.3, 1.0, 4.1], look: [0, 0.6, 0], fov: 44 }, keywords: ['geólogo,', 'científico'],
    actors: [MOON(5),
      { type: 'astro', pos: [-0.25, 0, 0], rot: [0, 0.7, 0], p: { pose: 'hammer' } },
      { type: 'rock', pos: [0.35, 0.16, 0.35], s: 0.22, p: { c: '#8e7a62' } },
      { type: 'spot', pos: [0.35, 0, 0.35], p: { r: 0.35, c: GO, at: W('b07', 'científico') } },
    ],
    overlays: [P1('b07', 'Harrison Schmitt · geólogo')] },

  // 8. Evans se queda en órbita. Cernan y Schmitt bajan.
  { id: 'b08', set: 'void', cam: { from: [0.3, 0.9, 6.6], to: [-0.2, 1.0, 6.0], look: [0, 0.6, 0], fov: 44 }, keywords: ['órbita.', 'bajan.'],
    actors: [SPACE,
      { type: 'moonball', pos: [0, -1.5, -0.6], s: 1.6 },
      { type: 'csm', pos: [-0.6, 1.75, 0.0], s: 0.8, move: { to: [0.7, 1.85, 0.0], at: 0, dur: 3.6 } },
      { type: 'lem', pos: [0.3, 0.75, 0.6], s: 0.4, move: { to: [0.2, 0.1, 0.6], at: W('b08', 'Cernan'), dur: 1.6 } },
    ],
    overlays: [P1('b08', 'Evans: en órbita ·', { size: 40 }), P2('b08', 'Cernan y Schmitt: a la superficie', { size: 36 })] },

  // 9. Afuera del módulo pasan unas 22 horas.
  { id: 'b09', set: 'void', cam: { from: [-0.8, 1.3, 6.4], to: [-0.3, 1.2, 5.8], look: [0, 0.8, 0], fov: 44 }, keywords: ['módulo'],
    actors: [MOON(7),
      { type: 'lem', pos: [0.55, 0, -0.6], rot: [0, -0.4, 0] },
      { type: 'astro', pos: [-0.9, 0, 0.4], rot: [0, 1.57, 0], p: { pose: 'walk' }, move: { to: [-0.3, 0, 0.4], at: 0, dur: 2.6 } },
      { type: 'astro', pos: [-0.2, 0, -0.5], rot: [0, -1.2, 0], p: { pose: 'walk', ph: 1.5 }, move: { to: [-0.75, 0, -0.35], at: 0, dur: 2.6 } },
    ],
    overlays: [P1('b09', '~22 horas afuera del módulo')] },

  // 10. Juntan más de 100 kilos de piedras y polvo.
  { id: 'b10', set: 'void', cam: { from: [0.6, 1.2, 4.8], to: [0.2, 1.1, 4.3], look: [0, 0.55, 0], fov: 44 }, keywords: ['piedras'],
    actors: [MOON(9),
      { type: 'samples', pos: [0.15, 0, 0], p: { at: 0.1, dur: 2.0, n: 14 } },
      { type: 'astro', pos: [-0.55, 0, -0.1], rot: [0, 0.9, 0], p: { pose: 'hold' } },
    ],
    overlays: [P1('b10', '+100 kg de muestras')] },

  // 11. Según History, Cernan escribe en el polvo las iniciales de su hija.
  { id: 'b11', set: 'void', cam: { from: [0.3, 1.8, 4.9], to: [0.0, 1.6, 4.4], look: [0, 0.3, 0], fov: 44 }, keywords: ['iniciales'],
    actors: [MOON(12),
      { type: 'astro', pos: [-0.3, 0, -0.3], rot: [0, 0.9, 0], p: { pose: 'write' } },
      { type: 'strokes', pos: [0.25, 0, 0.3], s: 0.9, p: { at: W('b11', 'escribe'), every: 0.35 } },
    ],
    overlays: [P1('b11', 'Según History.com')] },

  // 12. Y graba una frase: el desafío de hoy de Estados Unidos forjó el destino del hombre de mañana.
  { id: 'b12', set: 'void', cam: { from: [-0.6, 1.1, 6.0], to: [-0.1, 1.2, 5.3], look: [0, 0.9, 0], fov: 44 }, keywords: ['desafío', 'destino'],
    actors: [MOON(14),
      { type: 'lem', pos: [0.45, 0, -0.7], rot: [0, -0.3, 0] },
      { type: 'earth', pos: [-0.8, 1.9, -3.5], s: 0.35 },
      { type: 'astro', pos: [-0.4, 0, 0.3], rot: [0, 0.3, 0], p: { pose: 'point' } },
    ],
    overlays: [
      { type: 'tag', text: '"El desafío de hoy de Estados Unidos', at: PRE('b12'), x: 50, y: 64.6, color: PANEL, size: 36 },
      { type: 'tag', text: 'forjó el destino del hombre de mañana."', at: PRE('b12'), x: 50, y: 68.0, color: PANEL, size: 36 },
      { type: 'tag', text: 'Eugene Cernan (traducción)', at: PRE('b12'), x: 50, y: 71.4, color: 'rgba(8,10,24,.78)', size: 26 },
    ] },

  // 13. Después sube la escalera. Es el último en dejar huellas en la Luna.
  { id: 'b13', set: 'void', cam: { from: [1.0, 1.2, 5.0], to: [0.5, 1.3, 4.4], look: [0, 0.8, 0], fov: 44 }, keywords: ['escalera.', 'huellas'],
    actors: [MOON(16),
      { type: 'lem', pos: [0, 0, -0.6] },
      { type: 'astro', pos: [0, 0, 0.8], rot: [0, 3.14, 0], p: { pose: 'climb' }, move: { to: [0, 0.42, 0.78], at: W('b13', 'sube'), dur: 1.4 } },
      { type: 'prints', pos: [0.1, 0, 2.4], p: { n: 6, at: W('b13', 'huellas'), every: 0.08, glow: 1.2 } },
    ],
    overlays: [P1('b13', 'ÚLTIMAS HUELLAS EN LA LUNA')] },

  // 14. Ya son 12 las personas que caminaron allá, según Space.com.
  { id: 'b14', set: 'void', cam: { from: [-0.4, 1.4, 6.6], to: [0.2, 1.3, 6.0], look: [0, 0.4, 0], fov: 44 }, keywords: ['personas'],
    actors: [MOON(18),
      { type: 'twelve', pos: [0, 0, 0.2], p: { at: -0.4, every: 0.035, hi: [10, 11] } },
    ],
    overlays: [P1('b14', '12 personas · según Space.com')] },

  // 15. El 19 de diciembre caen al océano Pacífico.
  { id: 'b15', set: 'void', cam: { from: [0.4, 0.9, 6.0], to: [0.0, 0.8, 5.4], look: [0, 0.9, 0], fov: 44 }, keywords: ['Pacífico.'],
    actors: [OCEAN,
      { type: 'capsule', pos: [0, 0, 0], p: { at: 0, dur: W('b15', 'caen') + 0.6, h: 0.9 } },
    ],
    overlays: [P1('b15', '19/12/1972 · Océano Pacífico')] },

  // 16. Desde 1972, nadie más volvió a pisar la Luna.
  { id: 'b16', set: 'void', cam: { from: [0.2, 1.2, 5.2], to: [-0.3, 1.5, 6.2], look: [0, 0.7, 0], fov: 44 }, keywords: ['nadie'],
    actors: [MOON(20),
      { type: 'lem', pos: [-0.3, 0, -0.5], rot: [0, 0.4, 0], p: { base: true } },
      { type: 'prints', pos: [0.4, 0, 1.2], rot: [0, -0.4, 0], p: { n: 8 } },
      { type: 'earth', pos: [0.9, 1.9, -3.5], s: 0.3 },
    ],
    overlays: [P1('b16', 'DESDE 1972: NADIE')] },

  // 17. 12 caminaron en la Luna. ¿Cuántos podés nombrar? Escribilos en los comentarios.
  { id: 'b17', set: 'void', cam: { from: [0.3, 1.3, 6.0], to: [-0.3, 1.4, 6.6], look: [0, 0.4, 0], fov: 44 }, keywords: ['¿Cuántos', 'comentarios.'],
    actors: [MOON(22),
      { type: 'twelve', pos: [0, 0, 0.2] },
      { type: 'spot', pos: [0, 0, 0.0], p: { r: 1.7, c: GO, at: W('b17', '¿Cuántos') } },
    ],
    overlays: [P1('b17', '¿Cuántos de los 12 podés nombrar?')] },
];

// Encuadre por plano (medido con la máscara magenta): fov y shift para que ninguna figura entre en la banda de placas
// (y 1240-1460) ni suba de y 420.
const FIT: Record<string, { fov?: number; shift?: number }> = {
  b01: { fov: 53.28, shift: -0.0417 },
  b02: { fov: 58.80, shift: -0.0946 },
  b03: { fov: 44.00, shift: -0.0552 },
  b04: { fov: 59.99, shift: -0.0889 },
  b05: { fov: 57.24, shift: -0.0353 },
  b06: { fov: 55.32, shift: -0.0637 },
  b07: { fov: 53.28, shift: -0.0283 },
  b08: { fov: 56.10, shift: -0.0006 },
  b09: { fov: 59.18, shift: -0.0366 },
  b10: { fov: 56.10, shift: -0.0219 },
  b11: { fov: 44.00, shift: 0.0583 },
  b12: { fov: 58.42, shift: -0.0504 },
  b13: { fov: 63.50, shift: -0.0240 },
  b14: { fov: 55.32, shift: -0.0605 },
  b15: { fov: 62.13, shift: -0.0125 },
  b16: { fov: 56.88, shift: -0.0397 },
  b17: { fov: 55.71, shift: -0.0605 },
};
export const BEATS: BeatSpec[] = RAW.map((b) => (FIT[b.id] ? { ...b, cam: { ...b.cam, ...FIT[b.id] } } : b));
