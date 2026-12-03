import type { BeatSpec } from '../../src/Beat';
import { C } from '../../src/kit/math';
import timing from './timing.json';

// Video suelto. Comercio low-poly: mostrador, cajas de envío, tazas, maple de huevos y un celular con "la foto".
// La foto falsa se marca con pixelado y barrido de brillo (props.tsx `pic`). Sin logos, sin texto 3D, muñecos sin cara.
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill). P1 centro y 1306 px, P2 centro y 1388 px (borde inferior < 1450).
// El 3D vive entre y 420 y 1240 px. Nada entra con `pop`: lo que aparece crece (`grow`) o ya está en el cuadro 0.
const PI = Math.PI;
const PANEL = 'rgba(16,8,30,.92)';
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
const CLIENT = { shirt: '#3b6ad0', hair: '#2a1a12', skin: '#d9a77e', pants: '#241659' };
const OWNER = { shirt: '#e06a8a', hair: '#5a3020', skin: '#e8bc94', pants: '#2d1a6e' };

// Encuadre: ADJ[id] = [factor de distancia, shift vertical] medido con la máscara (3D entre y 440 y 1225 px).
const ADJ: Record<string, [number, number]> = {'b01': [1.311, -0.0386], 'b02': [1.075, -0.0662], 'b03': [1.02, -0.0603], 'b04': [1.02, -0.069], 'b05': [1.174, -0.0877], 'b06': [1.164, -0.043], 'b07': [1.061, -0.0787], 'b08': [1.02, -0.0404], 'b09': [1.169, -0.0958], 'b10': [1.195, -0.042], 'b11': [1.082, -0.0719], 'b12': [1.164, -0.0317], 'b13': [1.038, -0.0684], 'b14': [1.137, -0.0774], 'b15': [1.158, -0.0241]};
const fitCam = (s: BeatSpec): BeatSpec => { const a = ADJ[s.id]; if (!a) return s; const [d, sh] = a; const L = s.cam.look;
  const sc = (v: [number, number, number]): [number, number, number] => [L[0] + (v[0] - L[0]) * d, L[1] + (v[1] - L[1]) * d, L[2] + (v[2] - L[2]) * d];
  return { ...s, cam: { ...s.cam, from: sc(s.cam.from), to: sc(s.cam.to), shift: sh } }; };

const RAW: BeatSpec[] = [
  // 1. Fotos falsas para cobrar reembolsos.
  { id: 'b01', set: 'void', cam: { from: [0.5, 1.5, 5.6], to: [0.1, 1.4, 5.0], look: [0, 0.95, 0], fov: 44 }, keywords: ['falsas', 'reembolsos.'],
    actors: [WORLD,
      { type: 'counter', pos: [0, 0, -0.3], p: { w: 2.2 } },
      { type: 'pic', pos: [-0.35, 1.52, -0.3], p: { kind: 'eggs', broken: 7, fake: true, fakeAt: 0 } },
      { type: 'parcel', pos: [0.6, 0.85, -0.3], p: { w: 0.6, h: 0.42, d: 0.45, openAt: 0.4 } },
    ],
    overlays: [P1('FOTOS FALSAS', PRE('b01'), { size: 46 }), P2('PARA COBRAR REEMBOLSOS', PRE('b01'), { size: 38 })] },

  // 2. Clientes que piden que les devuelvan la plata con fotos de productos rotos hechas con inteligencia artificial.
  { id: 'b02', set: 'void', cam: { from: [-0.8, 1.6, 7.2], to: [-0.2, 1.5, 6.6], look: [0, 0.9, 0], fov: 44 }, keywords: ['plata', 'inteligencia'],
    actors: [WORLD,
      { type: 'figure', pos: [-0.95, 0, 0], rot: [0, 0.35, 0], p: { ...CLIENT, pose: 'hold' } },
      { type: 'pic', pos: [-0.62, 1.15, 0.45], s: 0.55, rot: [0, 0.2, 0], p: { kind: 'mugs', fake: true, fakeAt: W('b02', 'inteligencia') } },
      { type: 'counter', pos: [0.75, 0, -0.2], p: { w: 1.5 } },
      G('cash', [0.75, 0.85, -0.2], W('b02', 'plata')),
    ],
    overlays: [P1('PRODUCTOS "ROTOS" HECHOS CON IA', W('b02', 'fotos'))] },

  // 3. En diciembre de 2025, el sitio Xataka contó un caso en India.
  { id: 'b03', set: 'void', cam: { from: [0.9, 2.2, 6.2], to: [0.4, 2.0, 5.6], look: [0, 0.5, 0], fov: 44 }, keywords: ['2025,', 'Xataka', 'India.'],
    actors: [WORLD,
      { type: 'parcel', pos: [-0.65, 0, 0], rot: [0, 0.3, 0], p: { w: 0.9, h: 0.6, d: 0.7 } },
      { type: 'parcel', pos: [0.75, 0, -0.4], rot: [0, -0.2, 0], p: { w: 0.7, h: 0.45, d: 0.55, openAt: W('b03', 'caso') } },
      G('parcel', [0.0, 0, -1.2], W('b03', 'Xataka'), { w: 0.6, h: 0.9, d: 0.5 }),
    ],
    overlays: [P1('XATAKA · DICIEMBRE DE 2025 · INDIA', W('b03', 'diciembre'))] },

  // 4. Una persona pidió un maple de 24 huevos y llegó uno roto.
  { id: 'b04', set: 'void', cam: { from: [0.0, 2.6, 4.4], to: [0.3, 2.4, 3.9], look: [0, 0.1, 0], fov: 44 }, keywords: ['24', 'roto.'],
    actors: [WORLD,
      { type: 'eggs', pos: [0, 0, 0], s: 1.2, out: W('b04', 'uno') },
      { type: 'eggs', pos: [0, 0, 0], s: 1.2, at: W('b04', 'uno'), enter: 'none', p: { broken: [8] } },
    ],
    overlays: [P1('24 HUEVOS · 1 ROTO', W('b04', '24'))] },

  // 5. Según Xataka, la foto que mandó mostraba más huevos rotos, agregados con inteligencia artificial.
  { id: 'b05', set: 'void', cam: { from: [-0.6, 1.9, 5.4], to: [-0.1, 1.8, 4.9], look: [0, 0.85, 0], fov: 44 }, keywords: ['foto', 'agregados'],
    actors: [WORLD,
      { type: 'eggs', pos: [-0.65, 0.0, 0.2], rot: [0, 0.25, 0], s: 0.8, p: { broken: [8] } },
      { type: 'pic', pos: [0.7, 1.05, 0.0], rot: [0, -0.2, 0], s: 0.95, p: { kind: 'eggs', broken: 1 }, out: W('b05', 'más') },
      { type: 'pic', pos: [0.7, 1.05, 0.0], rot: [0, -0.2, 0], s: 0.95, at: W('b05', 'más'), enter: 'none', p: { kind: 'eggs', broken: 7, fake: true, fakeAt: W('b05', 'más') } },
    ],
    overlays: [P1('MÁS HUEVOS ROTOS, AGREGADOS CON IA', W('b05', 'más')), P2('SEGÚN XATAKA', W('b05', 'Según'))] },

  // 6. Y le devolvieron la plata.
  { id: 'b06', set: 'void', cam: { from: [0.7, 1.6, 6.4], to: [0.2, 1.5, 5.9], look: [0, 0.85, 0], fov: 44 }, keywords: ['plata.'],
    actors: [WORLD,
      { type: 'figure', pos: [-0.65, 0, 0.1], rot: [0, 0.4, 0], p: { ...CLIENT, pose: 'idle' }, out: W('b06', 'plata.') },
      { type: 'figure', pos: [-0.65, 0, 0.1], rot: [0, 0.4, 0], at: W('b06', 'plata.'), enter: 'none', p: { ...CLIENT, pose: 'cheer' } },
      { type: 'counter', pos: [0.6, 0, -0.3], p: { w: 1.4 } },
      { type: 'cash', pos: [0.6, 0.85, -0.3], p: { n: 2 } },
      G('cash', [0.6, 0.99, -0.3], W('b06', 'devolvieron'), { n: 3 }),
    ],
    overlays: [P1('REEMBOLSO APROBADO', W('b06', 'devolvieron'))] },

  // 7. Según la misma nota, una firma de detección de fraudes midió que este uso creció un 15 por ciento en 2025.
  { id: 'b07', set: 'void', cam: { from: [-0.5, 1.4, 6.0], to: [0.1, 1.5, 5.5], look: [0, 0.8, 0], fov: 44 }, keywords: ['fraudes', '15'],
    actors: [WORLD,
      { type: 'rise', pos: [0.1, 0, 0], p: { base: 1.0, h: 1.15, at: W('b07', '15') } },
      { type: 'pic', pos: [-0.85, 0.75, 0.1], rot: [0, 0.3, 0], s: 0.6, p: { kind: 'mugs', fake: true, fakeAt: 0 } },
    ],
    overlays: [P1('+15% EN 2025', W('b07', '15')), P2('SEGÚN UNA FIRMA DE DETECCIÓN DE FRAUDES, CITADA POR XATAKA', W('b07', 'firma'))] },

  // 8. El 2 de diciembre de 2026, Infobae publicó casos de pequeños comercios del Reino Unido.
  { id: 'b08', set: 'void', cam: { from: [0.8, 1.8, 7.4], to: [0.2, 1.7, 6.8], look: [0, 0.8, 0], fov: 44 }, keywords: ['Infobae', 'comercios'],
    actors: [WORLD,
      { type: 'counter', pos: [0, 0, -0.5], p: { w: 2.4 } },
      { type: 'figure', pos: [0, 0, -1.2], p: { ...OWNER, pose: 'idle' } },
      { type: 'mug', pos: [-0.8, 0.85, -0.45] },
      { type: 'mug', pos: [-0.4, 0.85, -0.45], p: { c: C.gold } },
      G('parcel', [0.75, 0.85, -0.5], W('b08', 'comercios'), { w: 0.55, h: 0.38, d: 0.4 }),
    ],
    overlays: [P1('INFOBAE · 2/12/2026 · REINO UNIDO', W('b08', 'diciembre'))] },

  // 9. La fundadora de un taller de cerámica recibió fotos de sus tazas rotas que, sospecha, eran falsas.
  { id: 'b09', set: 'void', cam: { from: [-0.6, 1.7, 5.8], to: [-0.1, 1.6, 5.3], look: [0, 1.0, 0], fov: 44 }, keywords: ['cerámica', 'tazas'],
    actors: [WORLD,
      { type: 'figure', pos: [-0.75, 0, -0.4], rot: [0, 0.3, 0], p: { ...OWNER, pose: 'idle' } },
      { type: 'mug', pos: [-0.2, 0, 0.3] },
      { type: 'mug', pos: [-1.0, 0, 0.35], p: { c: C.gold } },
      G('pic', [0.65, 1.05, 0.0], W('b09', 'fotos'), { kind: 'mugs', fake: true, fakeAt: W('b09', 'falsas.') }, { rot: [0, -0.25, 0] }),
    ],
    overlays: [P1('TALLER DE CERÁMICA · FOTOS DE TAZAS ROTAS', W('b09', 'taller'))] },

  // 10. "Los fragmentos en la imagen no llegaban a sumar una taza", dijo.
  { id: 'b10', set: 'void', cam: { from: [0.3, 2.3, 4.6], to: [-0.1, 2.1, 4.1], look: [0, 0.55, 0], fov: 44 }, keywords: ['fragmentos', 'taza",'],
    actors: [WORLD,
      { type: 'mug', pos: [-0.55, 0, 0.2], p: { brokeAt: -1 } },
      { type: 'pic', pos: [0.6, 0.85, -0.2], rot: [-0.15, -0.2, 0], s: 0.9, p: { kind: 'mugs', fake: true, fakeAt: 0 } },
    ],
    overlays: [P1('"LOS FRAGMENTOS EN LA IMAGEN', W('b10', '"Los')), P2('NO LLEGABAN A SUMAR UNA TAZA"', W('b10', 'no'))] },

  // 11. Pidió más fotos y no hubo respuesta.
  { id: 'b11', set: 'void', cam: { from: [0.6, 1.6, 6.0], to: [0.1, 1.5, 5.5], look: [0, 0.95, 0], fov: 44 }, keywords: ['fotos', 'respuesta.'],
    actors: [WORLD,
      { type: 'figure', pos: [-0.45, 0, -0.2], rot: [0, 0.4, 0], p: { ...OWNER, pose: 'hold' }, out: W('b11', 'no') },
      { type: 'figure', pos: [-0.45, 0, -0.2], rot: [0, 0.4, 0], at: W('b11', 'no'), enter: 'none', p: { ...OWNER, pose: 'shrug' } },
      { type: 'dots', pos: [0.6, 1.55, -0.2], p: { offAt: W('b11', 'respuesta.') } },
    ],
    overlays: [P1('SIN RESPUESTA', W('b11', 'respuesta.'))] },

  // 12. Según una federación de pequeñas empresas de Gales, 9 de cada 10 están preocupadas por el avance de la inteligencia artificial.
  { id: 'b12', set: 'void', cam: { from: [-0.4, 1.6, 6.6], to: [0.2, 1.5, 6.0], look: [0, 0.65, 0], fov: 44 }, keywords: ['9', 'preocupadas'],
    actors: [WORLD,
      { type: 'row', pos: [0, 0, 0], p: { n: 0 } , out: W('b12', '9') },
      { type: 'row', pos: [0, 0, 0], at: W('b12', '9'), enter: 'none', p: { n: 9 } },
      G('alert', [0, 1.5, -0.4], W('b12', 'preocupadas')),
    ],
    overlays: [P1('9 DE CADA 10 PEQUEÑAS EMPRESAS, PREOCUPADAS', W('b12', '9')), P2('FSB GALES', W('b12', 'Gales,'))] },

  // 13. Una especialista propone volver a lo básico: que el cliente devuelva el producto antes de cobrar.
  { id: 'b13', set: 'void', cam: { from: [0.6, 1.9, 7.0], to: [0.0, 1.8, 6.4], look: [0, 0.75, 0], fov: 44 }, keywords: ['básico:', 'devuelva'],
    actors: [WORLD,
      { type: 'counter', pos: [-0.65, 0, -0.4], p: { w: 1.4 } },
      { type: 'cash', pos: [-0.65, 0.85, -0.4], p: { n: 3 } },
      { type: 'parcel', pos: [1.2, 0, 0.1], p: { w: 0.5, h: 0.4, d: 0.4 },
        move: { to: [0.35, 0, 0.1], at: W('b13', 'devuelva'), dur: 1.4 } },
      G('back', [0.75, 1.0, 0.1], W('b13', 'devuelva'), { r: 0.45 }),
    ],
    overlays: [P1('DEVOLVER EL PRODUCTO ANTES DE COBRAR', W('b13', 'devuelva'))] },

  // 14. Porque, según ella, "intentarlo es fácil".
  { id: 'b14', set: 'void', cam: { from: [-0.4, 1.6, 5.2], to: [0.1, 1.6, 4.7], look: [0, 1.0, 0], fov: 44 }, keywords: ['"intentarlo', 'fácil".'],
    actors: [WORLD,
      { type: 'figure', pos: [-0.65, 0, -0.3], rot: [0, 0.35, 0], p: { ...CLIENT, pose: 'type' } },
      { type: 'pic', pos: [0.55, 1.05, 0.0], rot: [0, -0.25, 0], p: { kind: 'eggs', broken: 7, fake: true, fakeAt: W('b14', '"intentarlo') } },
    ],
    overlays: [P1('"INTENTARLO ES FÁCIL"', W('b14', '"intentarlo'))] },

  // 15. ¿Vos le creerías a la foto de un producto roto? Contalo en los comentarios.
  { id: 'b15', set: 'void', cam: { from: [0.3, 1.8, 6.2], to: [-0.2, 1.7, 5.6], look: [0, 0.9, 0], fov: 44 }, keywords: ['creerías', 'roto?'],
    actors: [WORLD,
      { type: 'counter', pos: [0, 0, -0.4], p: { w: 2.2 } },
      { type: 'pic', pos: [-0.45, 1.52, -0.4], p: { kind: 'eggs', broken: 7, fake: true, fakeAt: W('b15', 'foto') } },
      { type: 'eggs', pos: [0.55, 0.85, -0.4], s: 0.6, p: { broken: [8] } },
      G('mug', [0.95, 0.85, -0.05], W('b15', 'roto?'), { brokeAt: 99 }),
    ],
    overlays: [P1('¿LE CREERÍAS A LA FOTO?', W('b15', 'creerías'))] },
];
export const BEATS: BeatSpec[] = RAW.map(fitCam);
