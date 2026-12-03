import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto. Look propio: estudio violeta de producto con un aparatito low-poly colgado de un llavero (avatar en la pantalla,
// etiqueta de precio sin texto). Imagen que abre y cierra: el aparato colgado del gancho con la etiqueta (planos 1 y 15).
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px). Nada de texto 3D ni logos.
// Anclas con W() = palabra EXACTA del timing. Todo entra con crecimiento propio (enter: 'none'), sin pop.
const PANEL = 'rgba(10,8,28,.9)';
const fit = (text: string, max: number, px = 760) => Math.max(22, Math.min(max, Math.floor(px / (text.length * 0.72))));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 65.5, color: PANEL, size: fit(text, 46), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 69.6, color: PANEL, size: fit(text, 40), ...o });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
const PRE = (id: string) => -(DUR(id) + 0.5);
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const WORLD = { type: 'world', p: {} };
const N = 'none' as const;
const CAM = (from: [number, number, number], to: [number, number, number], look: [number, number, number]) => ({ from, to, look, fov: 44, shift: -0.035 });

export const BEATS: BeatSpec[] = [
  // 1. 299 dólares, para colgar del llavero.
  { id: 'b01', set: 'void', cam: CAM([0.35, 1.5, 5.59], [0.05, 1.45, 4.94], [0.0, 1.2, 0.0]), keywords: ['299', 'llavero.'],
    actors: [WORLD,
      { type: 'hook', pos: [0, 2.05, -0.15], enter: N, p: {} },
      { type: 'charm', pos: [0, 2.0, 0], enter: N, p: { tag: true, swing: 0.1 } },
    ],
    overlays: [P1('299 DÓLARES, PARA COLGAR DEL LLAVERO', PRE('b01'), { size: fit('299 DÓLARES, PARA COLGAR DEL LLAVERO', 46, 880) }), P2('US$ 299', PRE('b01'))] },

  // 2. Se llama Muse Charm y es de Meta.
  { id: 'b02', set: 'void', cam: CAM([-0.6, 1.2, 4.68], [-0.3, 1.3, 4.29], [0.0, 1.25, 0.0]), keywords: ['Muse Charm', 'Meta.'],
    actors: [WORLD,
      { type: 'charm', pos: [0, 1.95, 0], enter: N, p: { swing: 0.06, keys: true } },
    ],
    overlays: [P1('MUSE CHARM · META', W('b02', 'Muse Charm'))] },

  // 3. Cabe en el bolsillo y, según Ámbito, tiene una pantalla de unas 2 pulgadas.
  { id: 'b03', set: 'void', cam: CAM([0.4, 1.4, 5.72], [0.1, 1.35, 5.07], [0.0, 1.15, 0.0]), keywords: ['bolsillo', 'pantalla', '2'],
    actors: [WORLD,
      { type: 'pocket', pos: [0, 1.4, -0.5], enter: N, p: {} },
      { type: 'charm', pos: [0, 1.95, 0.15], enter: N, p: { swing: 0.05, keys: false, screen: 'off', inAt: -1 }, out: W('b03', 'pantalla') },
      { type: 'charm', pos: [0, 1.95, 0.15], enter: N, at: W('b03', 'pantalla'), p: { swing: 0.05, keys: false, ph: 0, inAt: -1 } },
    ],
    overlays: [P1('PANTALLA DE ~2 PULGADAS', W('b03', 'pantalla')), P2('SEGÚN ÁMBITO', W('b03', 'según'))] },

  // 4. Adentro está Muse, el asistente de inteligencia artificial de Meta, con un avatar.
  { id: 'b04', set: 'void', cam: CAM([0.0, 1.25, 4.5], [0.15, 1.3, 4.0], [0.0, 1.25, 0.0]), keywords: ['Muse,', 'inteligencia', 'avatar.'],
    actors: [WORLD,
      { type: 'charm', pos: [0, 1.95, 0], enter: N, p: { swing: 0.03, keys: false, screen: 'off' }, out: W('b04', 'Muse,') },
      { type: 'charm', pos: [0, 1.95, 0], enter: N, at: W('b04', 'Muse,'), p: { swing: 0.03, keys: false, screen: 'talk', talk: W('b04', 'asistente'), inAt: -1 } },
      { type: 'sparks', pos: [0, 1.25, 0], enter: N, p: { inAt: W('b04', 'inteligencia'), r: 0.72 } },
    ],
    overlays: [P1('ASISTENTE DE IA + AVATAR', W('b04', 'asistente'))] },

  // 5. Tocás el sensor de huella y le hablás, sin desbloquear el teléfono.
  { id: 'b05', set: 'void', cam: CAM([0.7, 1.35, 5.46], [0.4, 1.4, 4.94], [0.0, 1.15, 0.0]), keywords: ['huella', 'hablás,', 'desbloquear'],
    actors: [WORLD,
      { type: 'charm', pos: [-0.5, 1.95, 0], enter: N, p: { swing: 0.04, keys: false, screen: 'talk', talk: W('b05', 'hablás,'), finger: W('b05', 'sensor') } },
      { type: 'waves', pos: [-0.12, 1.35, 0.1], enter: N, at: W('b05', 'hablás,'), p: { at: W('b05', 'hablás,'), rz: -0.6, n: 3, r: 0.35 } },
      { type: 'phone', pos: [0.75, 1.3, -0.2], rot: [0, -0.35, 0], enter: N, p: { inAt: W('b05', 'sin') } },
    ],
    overlays: [P1('SENSOR DE HUELLA', W('b05', 'sensor'))] },

  // 6. Según Ámbito, tiene cámaras adelante y atrás, y conexión 5G propia.
  { id: 'b06', set: 'void', cam: CAM([-0.9, 1.5, 4.81], [-0.5, 1.45, 4.42], [0.0, 1.25, 0.0]), keywords: ['cámaras', 'atrás,', '5G'],
    actors: [WORLD,
      { type: 'charm', pos: [0, 1.95, 0], rot: [0, 0.5, 0], enter: N, p: { swing: 0.03, keys: false, cams: W('b06', 'cámaras'), back: true } },
      { type: 'waves', pos: [0.35, 1.5, 0], enter: N, at: W('b06', '5G'), p: { at: W('b06', '5G'), rz: 0, n: 3, r: 0.4, c: '#ff3ea5' } },
    ],
    overlays: [P1('CÁMARAS · 5G PROPIO', W('b06', 'cámaras')), P2('SEGÚN ÁMBITO', W('b06', 'Según'))] },

  // 7. Según Bloomberg, Meta lo lanzaría el 3 de diciembre en sus tiendas físicas, a 299 dólares.
  { id: 'b07', set: 'void', cam: CAM([0.5, 1.6, 7.02], [0.2, 1.55, 6.37], [0.0, 1.0, 0.0]), keywords: ['Bloomberg,', '3', 'tiendas', '299'],
    actors: [WORLD,
      { type: 'store', pos: [0, 0.55, -0.6], enter: N, p: { inAt: W('b07', 'tiendas') - 0.2 } },
      { type: 'charm', pos: [-0.95, 2.0, 0.4], enter: N, p: { swing: 0.05, keys: false, tag: true, tagIn: W('b07', '299') } },
      { type: 'glow', pos: [0, 0.56, 0.0], enter: N, p: { inAt: W('b07', 'lanzaría'), r: 0.4, c: '#ff3ea5' } },
    ],
    overlays: [P1('TIENDAS DE META · 3 DE DICIEMBRE', W('b07', '3')), P2('SEGÚN BLOOMBERG', PRE('b07'))] },

  // 8. Según Infobae, ya se podía comprar a través de Muse.
  { id: 'b08', set: 'void', cam: CAM([-0.4, 1.4, 5.2], [-0.1, 1.45, 4.68], [0.0, 1.1, 0.0]), keywords: ['Infobae,', 'comprar', 'Muse.'],
    actors: [WORLD,
      { type: 'charm', pos: [-0.35, 1.95, 0], enter: N, p: { swing: 0.04, keys: false, screen: 'avatar' }, out: W('b08', 'comprar') },
      { type: 'charm', pos: [-0.35, 1.95, 0], enter: N, at: W('b08', 'comprar'), p: { swing: 0.04, keys: false, screen: 'cart', inAt: -1 } },
      { type: 'parcel', pos: [0.6, 0.95, 0], enter: N, p: { inAt: W('b08', 'través'), from: 0.6 } },
    ],
    overlays: [P1('YA A LA VENTA EN MUSE', W('b08', 'comprar')), P2('SEGÚN INFOBAE', PRE('b08'))] },

  // 9. Pero lo que sorprende es el precio.
  { id: 'b09', set: 'void', cam: CAM([0.4, 1.3, 5.0], [0.1, 1.3, 4.6], [0.1, 1.2, 0.0]), keywords: ['sorprende', 'precio.'],
    actors: [WORLD,
      { type: 'charm', pos: [-0.2, 2.05, 0], enter: N, p: { swing: 0.03, keys: false, tag: true, tagS: 1.6 } },
    ] },

  // 10. Cuando lo presentaron, según Ámbito, Meta no dijo cuánto iba a costar.
  { id: 'b10', set: 'void', cam: CAM([-0.5, 1.45, 5.46], [-0.2, 1.4, 4.94], [0.0, 1.25, 0.0]), keywords: ['presentaron,', 'costar.'],
    actors: [WORLD,
      { type: 'charm', pos: [0, 2.0, 0], enter: N, p: { swing: 0.05, keys: true, tag: true, tagC: '#5a4a8a', tagIn: W('b10', 'dijo') } },
    ],
    overlays: [P1('SIN PRECIO', W('b10', 'dijo')), P2('SEGÚN ÁMBITO', PRE('b10'))] },

  // 11. Según Ámbito, las primeras estimaciones decían entre 100 y 200 dólares.
  { id: 'b11', set: 'void', cam: CAM([0.6, 1.45, 5.59], [0.3, 1.5, 5.07], [0.0, 1.25, 0.0]), keywords: ['estimaciones', '100', '200'],
    actors: [WORLD,
      { type: 'price', pos: [0, 0.65, 0], enter: N, p: { k: 0.0045, range: [100, 200, W('b11', '100')] } },
    ],
    overlays: [P1('ESTIMACIÓN: US$ 100 A 200', W('b11', '100')), P2('SEGÚN ÁMBITO', PRE('b11'))] },

  // 12. Salió 299.
  { id: 'b12', set: 'void', cam: CAM([-0.3, 1.5, 5.85], [0.0, 1.55, 5.2], [0.0, 1.3, 0.0]), keywords: ['299.'],
    actors: [WORLD,
      { type: 'price', pos: [0, 0.65, 0], enter: N, p: { k: 0.0045, range: [100, 200, -9], real: [299, 0.1, W('b12', '299.') + 0.3] } },
    ],
    overlays: [P1('PRECIO REAL: US$ 299', W('b12', '299.'))] },

  // 13. Son 99 dólares más que la estimación más alta.
  { id: 'b13', set: 'void', cam: CAM([0.0, 1.6, 5.6], [-0.2, 1.55, 5.2], [0.0, 1.3, 0.0]), keywords: ['99', 'alta.'],
    actors: [WORLD,
      { type: 'price', pos: [0, 0.65, 0], enter: N, p: { k: 0.0045, range: [100, 200, -9], real: [299, -9], extra: W('b13', '99') } },
    ],
    overlays: [P1('+US$ 99', W('b13', '99'))] },

  // 14. Según Ámbito, por el tamaño y el avatar, lo compararon con un Tamagotchi.
  { id: 'b14', set: 'void', cam: CAM([-0.3, 1.35, 5.2], [0.0, 1.35, 4.68], [0.0, 1.15, 0.0]), keywords: ['tamaño', 'avatar,', 'Tamagotchi.'],
    actors: [WORLD,
      { type: 'charm', pos: [-0.55, 1.95, 0], enter: N, p: { swing: 0.04, keys: false } },
      { type: 'egg', pos: [0.5, 1.4, 0], enter: N, p: { inAt: W('b14', 'compararon') } },
    ],
    overlays: [P1('"TAMAGOTCHI"', W('b14', 'Tamagotchi.')), P2('SEGÚN ÁMBITO', PRE('b14'))] },

  // 15. Para colgar del llavero, con un avatar, y a 299 dólares.
  { id: 'b15', set: 'void', cam: CAM([-0.1, 1.45, 4.81], [0.3, 1.5, 5.59], [0.0, 1.2, 0.0]), keywords: ['llavero,', 'avatar,', '299'],
    actors: [WORLD,
      { type: 'hook', pos: [0, 2.05, -0.15], enter: N, p: {} },
      { type: 'charm', pos: [0, 2.0, 0], enter: N, p: { swing: 0.1, tag: true, tagIn: W('b15', '299') } },
    ],
    overlays: [P1('US$ 299', W('b15', '299'))] },

  // 16. ¿Lo comprarías? Contalo en los comentarios.
  { id: 'b16', set: 'void', cam: CAM([0.4, 1.3, 5.0], [0.1, 1.35, 4.6], [0.0, 1.25, 0.0]), keywords: ['¿Lo', 'comprarías?', 'comentarios.'],
    actors: [WORLD,
      { type: 'charm', pos: [0, 1.95, 0], enter: N, p: { swing: 0.06, keys: true, tag: true, screen: 'talk', talk: W('b16', 'Contalo') } },
    ],
    overlays: [P1('¿LO COMPRARÍAS?', PRE('b16'))] },
];
