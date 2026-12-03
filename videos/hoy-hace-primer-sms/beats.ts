import type { BeatSpec } from '../../src/Beat';
import { C } from '../../src/kit/math';
import timing from './timing.json';

// Video suelto. Oficina de 1992 en low-poly: computadora CRT, celular tipo valija y fiesta de Navidad con figuras sin cara.
// Sin logos ni texto 3D: "Merry Christmas", nombres y fechas van solo en placas 2D (tags) de "## Placas por plano".
// Nada entra con `pop`: lo que aparece crece (`grow`). Placas: P1 y 1306 px, P2 y 1388 px (borde inferior < 1450).
// El 3D vive entre y 420 y 1240 px (medido con la máscara magenta).
const PI = Math.PI;
const PANEL = 'rgba(14,8,34,.92)';
const fit = (text: string, max: number, px = 800) => Math.max(22, Math.min(max, Math.floor(px / (text.length * 0.66))));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 68, color: PANEL, size: fit(text, 46), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 72.3, color: PANEL, size: fit(text, 38), ...o });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
/** antes del inicio del plano: en el cuadro 0 ya está completo */
const PRE = (id: string, pre = 0.5) => -(DUR(id) + pre);
/** segundos hasta la palabra EXACTA del timing */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const WORLD = { type: 'world', p: {} };
const G = (type: string, pos: [number, number, number], at: number, p: any = {}, o: any = {}) => ({ type, pos, at, enter: 'grow' as const, p, ...o });
const NEIL = { shirt: '#e8e4f4', pants: '#2a3350', hair: '#3a2614' };
const RICH = { shirt: '#2b3a6e', pants: '#1c1c2a', hair: '#6a4a2a' };

/** encuadre medido con la máscara: [alejar la cámara desde look (factor), shift vertical] */
const ADJ: Record<string, [number, number]> = {'b01': [1.0, -0.071], 'b02': [1.103, -0.029], 'b03': [1.0, -0.064], 'b04': [1.0, -0.046], 'b05': [1.0, -0.102], 'b06': [1.124, -0.027], 'b07': [1.0, -0.058], 'b08': [1.173, -0.026], 'b09': [1.33, 0.023], 'b10': [1.243, 0.001], 'b11': [1.0, -0.078], 'b12': [1.184, -0.04], 'b13': [1.0, -0.118], 'b14': [1.0, -0.06], 'b15': [1.0, -0.069], 'b16': [1.151, -0.033]};
const fix = (b: BeatSpec): BeatSpec => { const a = ADJ[b.id]; if (!a) return b; const [f, sh] = a; const L = b.cam.look;
  const sc = (v: [number, number, number]) => v.map((x, i) => L[i] + (x - L[i]) * f) as [number, number, number];
  return { ...b, cam: { ...b.cam, from: sc(b.cam.from), to: sc(b.cam.to), shift: sh } }; };

const RAW: BeatSpec[] = [
  // 1. El primer SMS decía "Merry Christmas".
  { id: 'b01', set: 'void', cam: { from: [0.5, 1.9, 7.6], to: [0.0, 1.75, 6.9], look: [0.1, 0.7, 0], fov: 44 }, keywords: ['SMS', '"Merry Christmas".'],
    actors: [WORLD,
      { type: 'crt', pos: [-0.65, 0, 0], rot: [0, 0.35, 0], at: PRE('b01'), enter: 'none', p: { lines: 4, send: 0 } },
      { type: 'brick', pos: [1.05, 0, 0.3], rot: [0, -0.35, 0], s: 0.9, at: PRE('b01'), enter: 'none', p: { lit: 0, env: 0.5 } },
      { type: 'signal', pos: [-0.55, 1.25, 0.2], p: { to: [1.55, -0.8, 0.1], h: 0.5 } },
    ],
    overlays: [P1('EL PRIMER SMS: "MERRY CHRISTMAS"', PRE('b01'))] },

  // 2. Y el que lo recibió no podía responder con otro mensaje.
  { id: 'b02', set: 'void', cam: { from: [-0.4, 1.5, 6.0], to: [0.2, 1.4, 5.5], look: [0, 0.7, 0], fov: 44 }, keywords: ['recibió', 'responder'],
    actors: [WORLD,
      { type: 'fig', pos: [-0.6, 0, -0.2], rot: [0, 0.4, 0], p: { ...RICH, pose: 'hold' } },
      { type: 'brick', pos: [0.55, 0, 0.2], rot: [0, -0.3, 0], p: { lit: 0, env: 0, xs: W('b02', 'responder') } },
    ],
    overlays: [P1('NO PODÍA RESPONDER CON UN SMS', W('b02', 'no'))] },

  // 3. 3 de diciembre de 1992, Inglaterra.
  { id: 'b03', set: 'void', cam: { from: [0.6, 1.6, 6.6], to: [0.1, 1.5, 6.0], look: [0, 0.75, 0], fov: 44 }, keywords: ['diciembre', '1992,'],
    actors: [WORLD,
      { type: 'pad', pos: [-0.4, 0, 0], s: 1.1, p: { flips: 4, rate: 0.55 } },
      G('tree', [0.8, 0, -0.3], W('b03', 'Inglaterra.'), {}, { s: 0.9 }),
    ],
    overlays: [P1('3 DE DICIEMBRE DE 1992 · INGLATERRA', 0)] },

  // 4. Neil Papworth, ingeniero de 22 años, trabajaba en Sema, la empresa que armaba el sistema de mensajes de Vodafone.
  { id: 'b04', set: 'void', cam: { from: [0.8, 1.8, 7.4], to: [0.0, 1.65, 6.7], look: [0, 0.85, 0], fov: 44 }, keywords: ['Neil Papworth,', 'Sema,', 'Vodafone.'],
    actors: [WORLD,
      { type: 'fig', pos: [-0.8, 0, 0.2], rot: [0, 0.3, 0], p: { ...NEIL, pose: 'idle' } },
      { type: 'crt', pos: [0.65, 0, -0.2], rot: [0, -0.3, 0], p: { lines: 3, on: W('b04', 'trabajaba') } },
      G('env', [0.7, 1.75, 0.0], W('b04', 'mensajes'), {}, { s: 0.8 }),
    ],
    overlays: [P1('NEIL PAPWORTH · INGENIERO, 22 AÑOS', 0), P2('SEMA / VODAFONE', W('b04', 'Sema,'))] },

  // 5. Tenía que probar que funcionaba.
  { id: 'b05', set: 'void', cam: { from: [-0.5, 1.9, 5.4], to: [0.1, 1.8, 4.9], look: [0, 0.9, 0], fov: 44 }, keywords: ['probar', 'funcionaba.'],
    actors: [WORLD,
      { type: 'crt', pos: [0, 0, -0.3], p: { lines: 5, on: 0 } },
      { type: 'fig', pos: [0, 0, 0.45], rot: [0, PI, 0], p: { ...NEIL, pose: 'type' } },
    ],
    overlays: [P1('LA PRUEBA', 0)] },

  // 6. Pero no usó un celular: lo mandó desde una computadora.
  { id: 'b06', set: 'void', cam: { from: [0.5, 1.7, 6.6], to: [-0.1, 1.6, 6.0], look: [0, 0.8, 0], fov: 44 }, keywords: ['celular:', 'computadora.'],
    actors: [WORLD,
      { type: 'brick', pos: [-0.95, 0, 0.2], rot: [0, 0.3, 0], s: 0.75, p: { xs: W('b06', 'celular:') } },
      { type: 'crt', pos: [0.55, 0, -0.1], rot: [0, -0.2, 0], p: { lines: 4, on: -2, send: W('b06', 'computadora.') } },
      G('signal', [0.5, 1.3, 0.1], W('b06', 'mandó'), { to: [0.6, 0.6, 0.4], h: 0.3, c: C.gold }),
    ],
    overlays: [P1('ENVIADO DESDE UNA COMPUTADORA', W('b06', 'mandó'))] },

  // 7. Del otro lado estaba Richard Jarvis, de Vodafone, en una fiesta de Navidad.
  { id: 'b07', set: 'void', cam: { from: [-0.7, 1.9, 8.0], to: [0.1, 1.8, 7.3], look: [0, 0.9, 0], fov: 44 }, keywords: ['Richard Jarvis,', 'Navidad.'],
    actors: [WORLD,
      { type: 'fig', pos: [-0.2, 0, 0.4], p: { ...RICH, pose: 'idle' } },
      { type: 'party', pos: [0.9, 0, -0.4], rot: [0, -0.3, 0] },
      G('tree', [-1.15, 0, -0.8], W('b07', 'fiesta'), {}),
      G('fig', [0.6, 0, -1.4], W('b07', 'fiesta'), { shirt: C.red, pose: 'toast', hat: true, phase: 1 }, { s: 0.95 }),
      G('fig', [1.5, 0, -1.0], W('b07', 'Navidad.'), { shirt: '#2f8a5a', pose: 'cheer', phase: 2 }, { s: 0.95, rot: [0, -0.4, 0] }),
    ],
    overlays: [P1('RICHARD JARVIS · VODAFONE', W('b07', 'Richard Jarvis,')), P2('FIESTA DE NAVIDAD', W('b07', 'fiesta'))] },

  // 8. Según La Nación, tenía encima un Orbitel 901, un modelo tipo valija.
  { id: 'b08', set: 'void', cam: { from: [0.6, 1.5, 5.8], to: [0.0, 1.4, 5.2], look: [0, 0.7, 0], fov: 44 }, keywords: ['Orbitel 901,', 'valija.'],
    actors: [WORLD,
      { type: 'fig', pos: [-0.75, 0, -0.2], rot: [0, 0.35, 0], p: { ...RICH, pose: 'idle' } },
      { type: 'brick', pos: [0.5, 0, 0.2], rot: [0, -0.3, 0], s: 1.0, at: W('b08', 'Orbitel 901,'), enter: 'grow', p: {} },
    ],
    overlays: [P1('ORBITEL 901 · SEGÚN LA NACIÓN', W('b08', 'Orbitel 901,'))] },

  // 9. El mensaje llegó.
  { id: 'b09', set: 'void', cam: { from: [0.3, 1.35, 4.4], to: [-0.1, 1.3, 4.0], look: [0, 0.5, 0], fov: 44 }, keywords: ['llegó.'],
    actors: [WORLD,
      { type: 'brick', pos: [0, 0, 0], s: 1.2, p: { lit: W('b09', 'llegó.'), env: W('b09', 'llegó.') } },
      { type: 'signal', pos: [-1.4, 1.6, -0.3], p: { to: [1.4, -0.9, 0.5], h: 0.2, dur: 0.8 } },
    ],
    overlays: [P1('MENSAJE RECIBIDO', W('b09', 'llegó.'))] },

  // 10. Pero ese teléfono podía recibir textos, no mandarlos.
  { id: 'b10', set: 'void', cam: { from: [-0.4, 1.45, 4.9], to: [0.1, 1.35, 4.5], look: [0, 0.55, 0], fov: 44 }, keywords: ['recibir', 'mandarlos.'],
    actors: [WORLD,
      { type: 'brick', pos: [0, 0, 0], s: 1.2, p: { lit: 0, env: W('b10', 'recibir'), xs: W('b10', 'mandarlos.') } },
      G('waves', [-0.25, 0.4, 0.3], W('b10', 'recibir'), { c: C.green, max: 0.35 }),
    ],
    overlays: [P1('RECIBIR: SÍ · ENVIAR: NO', W('b10', 'recibir'))] },

  // 11. Ningún celular podía todavía.
  { id: 'b11', set: 'void', cam: { from: [0.5, 1.6, 6.4], to: [0.0, 1.5, 5.9], look: [0, 0.55, 0], fov: 44 }, keywords: ['Ningún', 'todavía.'],
    actors: [WORLD,
      { type: 'brick', pos: [-0.9, 0, -0.2], rot: [0, 0.3, 0], s: 0.62, p: { xs: 0.1 } },
      { type: 'brick', pos: [0, 0, 0.1], s: 0.62, p: { xs: W('b11', 'podía') } },
      { type: 'brick', pos: [0.9, 0, -0.2], rot: [0, -0.3, 0], s: 0.62, p: { xs: W('b11', 'todavía.') } },
    ],
    overlays: [P1('NINGÚN CELULAR PODÍA ENVIAR', 0)] },

  // 12. Así que la respuesta al primer SMS de la historia fue una llamada.
  { id: 'b12', set: 'void', cam: { from: [-0.5, 1.8, 6.6], to: [0.1, 1.7, 6.0], look: [0, 0.9, 0], fov: 44 }, keywords: ['respuesta', 'llamada.'],
    actors: [WORLD,
      { type: 'fig', pos: [-0.5, 0, 0], rot: [0, 0.3, 0], p: { ...RICH, pose: 'call' } },
      { type: 'brick', pos: [0.75, 0, 0.3], rot: [0, -0.3, 0], s: 0.8, p: { lit: 0 } },
      G('handset', [0.8, 1.6, 0], W('b12', 'llamada.'), {}, { s: 0.7 }),
      G('waves', [0.8, 1.6, -0.1], W('b12', 'llamada.'), { c: C.gold, max: 0.5 }),
    ],
    overlays: [P1('LA RESPUESTA: UNA LLAMADA', W('b12', 'respuesta'))] },

  // 13. Recién en 1993 llegaron celulares que mandaban mensajes, y solo dentro de la misma compañía.
  { id: 'b13', set: 'void', cam: { from: [0.6, 2.3, 6.8], to: [0.0, 2.15, 6.2], look: [0, 0.5, 0], fov: 44 }, keywords: ['1993', 'compañía.'],
    actors: [WORLD,
      G('brick', [-0.6, 0, 0], W('b13', 'celulares'), {}, { s: 0.6, rot: [0, 0.3, 0] }),
      G('brick', [0.6, 0, 0], W('b13', 'celulares'), {}, { s: 0.6, rot: [0, -0.3, 0] }),
      G('signal', [-0.45, 0.55, 0.1], W('b13', 'mandaban'), { to: [0.9, 0, 0], h: 0.15, c: C.gold }),
      G('dome', [0, 0, 0], W('b13', 'misma'), { r: 1.3 }),
      { type: 'pad', pos: [0, 0, -1.9], s: 0.7, p: { flips: 1, rate: 1 } },
    ],
    overlays: [P1('1993', W('b13', '1993')), P2('SOLO DENTRO DE LA MISMA COMPAÑÍA', W('b13', 'solo'))] },

  // 14. Según History, Papworth contó después que ese día no le pareció nada especial.
  { id: 'b14', set: 'void', cam: { from: [0.7, 1.8, 7.0], to: [0.0, 1.7, 6.4], look: [0, 0.85, 0], fov: 44 }, keywords: ['Papworth', 'especial.'],
    actors: [WORLD,
      { type: 'crt', pos: [0.7, 0, -0.2], rot: [0, -0.35, 0], p: { lines: 4 } },
      { type: 'fig', pos: [-0.6, 0, 0.2], rot: [0, 0.3, 0], p: { ...NEIL, pose: 'idle' }, out: W('b14', 'nada') },
      { type: 'fig', pos: [-0.6, 0, 0.2], rot: [0, 0.3, 0], at: W('b14', 'nada'), enter: 'none', p: { ...NEIL, pose: 'shrug' } },
    ],
    overlays: [P1('"NADA ESPECIAL", SEGÚN HISTORY', W('b14', 'nada'))] },

  // 15. Pasaron 34 años desde aquel "Merry Christmas".
  { id: 'b15', set: 'void', cam: { from: [-0.5, 1.6, 6.2], to: [0.1, 1.5, 5.6], look: [0, 0.6, 0], fov: 44 }, keywords: ['34', '"Merry Christmas".'],
    actors: [WORLD,
      { type: 'brick', pos: [-0.75, 0, 0], rot: [0, 0.3, 0], s: 0.85, p: { lit: 0, env: 0 } },
      G('smart', [0.8, 0, 0.1], W('b15', 'años'), { n: 4 }, { rot: [0, -0.3, 0], s: 1.2 }),
    ],
    overlays: [P1('1992 → 2026: 34 AÑOS', 0)] },

  // 16. ¿Te acordás de tu primer SMS? Contalo en los comentarios.
  { id: 'b16', set: 'void', cam: { from: [0.4, 1.4, 4.6], to: [-0.1, 1.35, 4.2], look: [0, 0.7, 0], fov: 44 }, keywords: ['SMS?', 'comentarios.'],
    actors: [WORLD,
      { type: 'smart', pos: [0, 0, 0], s: 1.5, p: { n: 4 } },
      G('env', [-0.75, 1.0, -0.2], W('b16', 'Contalo'), {}, { s: 0.8 }),
      G('waves', [0.72, 1.0, -0.2], W('b16', 'Contalo'), { c: C.cyan, max: 0.4 }),
    ],
    overlays: [P1('¿TE ACORDÁS DE TU PRIMER SMS?', 0)] },
];
export const BEATS: BeatSpec[] = RAW.map(fix);
