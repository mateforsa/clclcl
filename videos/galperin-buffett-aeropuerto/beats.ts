import type { BeatSpec } from '../../src/Beat';
import { C } from '../../src/kit/math';
import timing from './timing.json';

// Video suelto. Stanford a fines de los 90 y un aeropuerto, en low-poly. Galperin, Buffett, el profesor y el inversor son
// figuras genéricas SIN cara. Sin logos (tampoco de Mercado Libre) ni texto 3D: nombres, citas y fechas solo en placas 2D
// (tags) de "## Placas por plano". Nada entra con `pop`: lo que aparece crece (`grow`) o ya está desde el cuadro 0.
// Placas: P1 y 68 %, P2 y 72,3 % (borde inferior < 1450 px, fuente >= 22 px). El 3D vive entre y 420 y 1240 px (máscara magenta).
// Imagen que abre y cierra: Galperin con alguien al lado (planos 1 y 17).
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
const WORLD = (p: any = {}) => ({ type: 'world', p });
const G = (type: string, pos: [number, number, number], at: number, p: any = {}, o: any = {}) => ({ type, pos, at, enter: 'grow' as const, p, ...o });
const A = (type: string, pos: [number, number, number], p: any = {}, o: any = {}) => ({ type, pos, p, ...o });

const GAL = { shirt: '#3a7bd5', pants: '#2a3350', hair: '#3a2614' };
const BUF = { shirt: '#5a5f6e', pants: '#3a3d48', hair: '#e8e8ec', skin: '#e8c0a0', tie: C.red };
const PROF = { shirt: '#7a4a2a', pants: '#2a2a3a', hair: '#8a8a8a' };
const INV = { shirt: '#1c1c2a', pants: '#1c1c2a', hair: '#8a6a4a', tie: C.gold };
const GRASS = { floor: '#2f5a3a', ring: C.gold };
const CLASS = { floor: '#5a3f2e', ring: C.cyan };
const TARMAC = { floor: '#34343e', ring: C.magenta };

/** encuadre medido con la máscara: [alejar la cámara desde look (factor), shift vertical] */
const ADJ: Record<string, [number, number]> = {'b01': [1.232, -0.023], 'b02': [1.0, -0.077], 'b03': [1.0, -0.106], 'b04': [1.076, -0.069], 'b05': [1.0, -0.05], 'b06': [1.341, -0.019], 'b07': [1.638, -0.079], 'b08': [1.173, -0.022], 'b09': [1.303, -0.02], 'b10': [1.254, -0.029], 'b11': [1.081, -0.062], 'b12': [1.0, -0.091], 'b13': [1.0, -0.056], 'b14': [1.0, -0.074], 'b15': [1.0, -0.051], 'b16': [1.216, -0.041], 'b17': [1.065, -0.073]};
const fix = (b: BeatSpec): BeatSpec => { const a = ADJ[b.id]; if (!a) return b; const [f, sh] = a; const L = b.cam.look;
  const sc = (v: [number, number, number]) => v.map((x, i) => L[i] + (x - L[i]) * f) as [number, number, number];
  return { ...b, cam: { ...b.cam, from: sc(b.cam.from), to: sc(b.cam.to), shift: sh } }; };

const RAW: BeatSpec[] = [
  // 1. Marcos Galperin no reconoció a Warren Buffett.
  { id: 'b01', set: 'void', cam: { from: [0.5, 1.7, 6.4], to: [0.0, 1.6, 5.8], look: [0, 0.9, 0], fov: 44 }, keywords: ['Galperin', 'reconoció'],
    actors: [WORLD(CLASS),
      A('fig', [-0.6, 0, 0], { ...GAL, pose: 'idle', turn: [W('b01', 'reconoció'), -0.9] }, { rot: [0, 0.3, 0] }),
      A('fig', [0.6, 0, -0.1], { ...BUF, pose: 'idle', phase: 1 }, { rot: [0, -0.3, 0] }),
      G('dots', [-0.6, 2.05, 0], W('b01', 'no')),
    ],
    overlays: [P1('NO RECONOCIÓ A WARREN BUFFETT', W('b01', 'no'))] },

  // 2. Y, según él, una charla de Buffett lo inspiró a fundar Mercado Libre.
  { id: 'b02', set: 'void', cam: { from: [-0.6, 1.9, 6.6], to: [0.1, 1.8, 6.0], look: [0, 0.9, -0.3], fov: 44 }, keywords: ['charla', 'inspiró'],
    actors: [WORLD(CLASS),
      A('lectern', [0.55, 0, -0.9], {}, { rot: [0, -0.3, 0] }),
      A('fig', [0.6, 0, -1.4], { ...BUF, pose: 'talk' }, { rot: [0, -0.3, 0] }),
      A('desk', [-0.6, 0, 0.0], {}, { rot: [0, PI + 0.35, 0] }),
      A('fig', [-0.75, 0, 0.42], { ...GAL, pose: 'sit' }, { rot: [0, PI + 0.35, 0] }),
      G('shed', [-0.9, 0, -1.6], W('b02', 'Mercado'), { boxes: 2 }, { s: 0.6 }),
    ],
    overlays: [P1('"FUE UNA INSPIRACIÓN PARA QUE', W('b02', 'charla')), P2('YO FUNDARA MERCADO LIBRE" (GALPERIN, EN X)', W('b02', 'charla'))] },

  // 3. Lo escribió el 2 de diciembre de 2026, tras la muerte de Buffett.
  { id: 'b03', set: 'void', cam: { from: [0.4, 1.3, 5.2], to: [-0.1, 1.2, 4.6], look: [0, 0.75, 0], fov: 44 }, keywords: ['escribió', 'diciembre'],
    actors: [WORLD(),
      A('smart', [-0.5, 0, 0], {}, { rot: [0, 0.3, 0] }),
      G('pad', [0.7, 0, -0.1], W('b03', '2'), { flips: 3, rate: 0.4 }, { rot: [0, -0.3, 0] }),
    ],
    overlays: [P1('2/12/2026 · TRAS LA MUERTE DE BUFFETT', W('b03', '2'))] },

  // 4. A fines de los noventa, hacía un posgrado en Stanford.
  { id: 'b04', set: 'void', cam: { from: [0.6, 1.9, 7.2], to: [0.0, 1.8, 6.6], look: [0, 0.9, -0.5], fov: 44 }, keywords: ['posgrado', 'Stanford.'],
    actors: [WORLD(GRASS),
      A('campus', [0, 0, -1.4], {}, { s: 0.85 }),
      A('palm', [-1.5, 0, -0.4], {}), A('palm', [1.5, 0, -0.5], { phase: 2 }),
      A('fig', [-0.8, 0, 0.6], { ...GAL, pose: 'walk', bag: '#2a2a3a' }, { rot: [0, PI / 2, 0], move: { to: [0.4, 0, 0.6], at: 0, dur: DUR('b04') } }),
    ],
    overlays: [P1('STANFORD · FINES DE LOS 90', W('b04', 'A'))] },

  // 5. Su profesor llevaba empresarios a dar charlas.
  { id: 'b05', set: 'void', cam: { from: [-0.5, 1.8, 6.4], to: [0.1, 1.75, 5.9], look: [0, 0.9, -0.5], fov: 44 }, keywords: ['profesor', 'empresarios'],
    actors: [WORLD(CLASS),
      A('board', [0, 0, -1.6], { }, {}),
      A('fig', [-1.0, 0, -1.0], { ...PROF, pose: 'point' }, { rot: [0, 0.4, 0] }),
      G('fig', [1.0, 0, -0.9], W('b05', 'empresarios'), { ...INV, shirt: '#3a3a4a', pose: 'idle' }, { rot: [0, -0.3, 0] }),
      G('fig', [0.15, 0, -0.9], W('b05', 'charlas.'), { ...BUF, pose: 'idle', phase: 2 }, { rot: [0, 0, 0] }),
    ],
    overlays: [P1('INVITADOS EN CLASE', W('b05', 'empresarios'))] },

  // 6. Un día, antes de una, quedó cerca de un invitado y no le dijo nada.
  { id: 'b06', set: 'void', cam: { from: [0.3, 1.6, 6.0], to: [-0.2, 1.55, 5.4], look: [0, 0.9, 0], fov: 44 }, keywords: ['cerca', 'invitado', 'nada.'],
    actors: [WORLD(CLASS),
      A('fig', [-1.3, 0, 0.1], { ...GAL, pose: 'walk' }, { rot: [0, PI / 2, 0], out: W('b06', 'cerca') + 0.6, move: { to: [-0.45, 0, 0.1], at: 0, dur: Math.max(0.6, W('b06', 'cerca')) } }),
      A('fig', [-0.45, 0, 0.1], { ...GAL, pose: 'idle' }, { at: W('b06', 'cerca') + 0.6, enter: 'none' }),
      A('fig', [0.55, 0, 0], { ...BUF, pose: 'idle', phase: 1 }, { rot: [0, -0.4, 0] }),
      G('dots', [-0.45, 2.05, 0.1], W('b06', 'nada.')),
    ],
    overlays: [P1('NI UNA PALABRA', W('b06', 'no'))] },

  // 7. Era Warren Buffett.
  { id: 'b07', set: 'void', cam: { from: [0.3, 1.4, 4.4], to: [0.0, 1.35, 3.9], look: [0, 1.0, 0], fov: 44 }, keywords: ['Warren Buffett.'],
    actors: [WORLD(),
      A('fig', [0, 0, 0], { ...BUF, pose: 'idle' }),
      G('halo', [0, 0, 0], 0, { r: 0.6 }),
    ],
    overlays: [P1('WARREN BUFFETT', 0)] },

  // 8. Infobae dice que estuvieron unos diez minutos.
  { id: 'b08', set: 'void', cam: { from: [-0.3, 1.3, 4.8], to: [0.2, 1.25, 4.3], look: [0, 0.9, 0], fov: 44 }, keywords: ['Infobae', 'minutos.'],
    actors: [WORLD(),
      A('clock', [0, 1.05, 0], { rate: 1.2 }, { s: 1.15 }),
    ],
    overlays: [P1('~10 MINUTOS (SEGÚN INFOBAE)', W('b08', 'diez'))] },

  // 9. Galperin, en El Economista, lo contó así: "Estuve como cinco minutos con él y no le dije nada".
  { id: 'b09', set: 'void', cam: { from: [0.5, 1.6, 6.2], to: [0.0, 1.55, 5.6], look: [0, 0.9, 0], fov: 44 }, keywords: ['Economista,', 'cinco'],
    actors: [WORLD(CLASS),
      A('fig', [-0.6, 0, 0.1], { ...GAL, pose: 'idle' }, { rot: [0, 0.25, 0] }),
      A('fig', [0.6, 0, 0], { ...BUF, pose: 'idle', phase: 1 }, { rot: [0, -0.25, 0] }),
      A('clock', [0, 2.0, -0.8], { rate: 0.6 }, { s: 0.6 }),
      G('dots', [-0.6, 2.05, 0.1], W('b09', 'dije')),
    ],
    overlays: [P1('"ESTUVE COMO CINCO MINUTOS CON ÉL', W('b09', '"Estuve')), P2('Y NO LE DIJE NADA" (GALPERIN, EN EL ECONOMISTA)', W('b09', '"Estuve'))] },

  // 10. Buscaba inversores, así que le pidió ayuda a su profesor con el próximo invitado.
  { id: 'b10', set: 'void', cam: { from: [-0.4, 1.7, 6.2], to: [0.2, 1.65, 5.7], look: [0, 0.9, -0.2], fov: 44 }, keywords: ['inversores,', 'ayuda'],
    actors: [WORLD(CLASS),
      A('fig', [-0.6, 0, 0.1], { ...GAL, pose: 'hold' }, { rot: [0, 0.4, 0] }),
      A('case', [-0.55, 0.62, 0.45], { c: '#5a3a24' }, { rot: [0, 0.4, 0], s: 0.7 }),
      G('fig', [0.65, 0, -0.2], W('b10', 'profesor'), { ...PROF, pose: 'talk' }, { rot: [0, -0.4, 0] }),
      G('dots', [0.65, 2.05, -0.2], W('b10', 'próximo')),
    ],
    overlays: [P1('BUSCABA INVERSORES', 0)] },

  // 11. Un inversor estadounidense con un fondo muy activo en América Latina.
  { id: 'b11', set: 'void', cam: { from: [0.4, 1.6, 6.0], to: [-0.1, 1.5, 5.4], look: [0, 0.9, 0], fov: 44 }, keywords: ['estadounidense', 'Latina.'],
    actors: [WORLD(),
      A('fig', [-0.65, 0, 0], { ...INV, pose: 'idle' }, { rot: [0, 0.35, 0] }),
      G('globe', [0.65, 0, -0.1], W('b11', 'fondo'), { lit: W('b11', 'América') - W('b11', 'fondo') }, { s: 0.95 }),
    ],
    overlays: [P1('UN INVERSOR CON UN FONDO', W('b11', 'inversor')), P2('ACTIVO EN AMÉRICA LATINA', W('b11', 'activo'))] },

  // 12. En la clase, dijo que a la edad de los alumnos apostaría por la Argentina.
  { id: 'b12', set: 'void', cam: { from: [-0.4, 2.0, 6.8], to: [0.2, 1.9, 6.2], look: [0, 0.9, -0.5], fov: 44 }, keywords: ['alumnos', 'Argentina.'],
    actors: [WORLD(CLASS),
      A('lectern', [-0.3, 0, -1.2], {}, { rot: [0, 0.1, 0] }),
      A('fig', [-0.3, 0, -1.7], { ...INV, pose: 'talk' }, { rot: [0, 0.1, 0] }),
      A('desk', [-0.7, 0, 0.4], {}, { rot: [0, PI, 0], s: 0.85 }),
      A('desk', [0.55, 0, 0.4], {}, { rot: [0, PI, 0], s: 0.85 }),
      G('fig', [-0.7, 0, 0.75], W('b12', 'alumnos'), { ...GAL, pose: 'sit' }, { rot: [0, PI, 0], s: 0.85 }),
      G('fig', [0.55, 0, 0.75], W('b12', 'alumnos') + 0.2, { shirt: C.green, pants: '#2a2350', hair: '#6a4a2a', pose: 'sit' }, { rot: [0, PI, 0], s: 0.85 }),
      G('flag', [0.9, 0, -1.4], W('b12', 'Argentina.')),
    ],
    overlays: [P1('APOSTARÍA POR LA ARGENTINA', W('b12', 'apostaría'))] },

  // 13. Galperin lo llevó en auto al aeropuerto y le contó su idea.
  { id: 'b13', set: 'void', cam: { from: [0.8, 2.2, 7.4], to: [0.2, 2.1, 6.8], look: [0, 0.7, -0.6], fov: 44 }, keywords: ['auto', 'aeropuerto'],
    actors: [WORLD(TARMAC),
      A('strip', [0, 0, 0.4], { len: 6, w: 1.2, speed: 0 }),
      A('car', [-1.4, 0, 0.4], {}, { move: { to: [0.3, 0, 0.4], at: 0, dur: DUR('b13') } }),
      G('tower', [1.3, 0, -1.4], W('b13', 'aeropuerto'), {}, { s: 0.9 }),
      G('jet', [-0.4, 0, -1.7], W('b13', 'aeropuerto') + 0.3, {}, { s: 0.7, rot: [0, 0.2, 0] }),
      G('dots', [0.0, 1.25, 0.4], W('b13', 'contó'), {}, { s: 0.8 }),
    ],
    overlays: [P1('RUMBO AL AEROPUERTO', W('b13', 'auto'))] },

  // 14. En la pista, el inversor se dio vuelta y, según Galperin, le dijo: "Si necesitás dinero, avisame".
  { id: 'b14', set: 'void', cam: { from: [-0.5, 1.9, 7.0], to: [0.2, 1.8, 6.4], look: [0, 0.8, -0.4], fov: 44 }, keywords: ['pista,', 'vuelta', 'dinero,'],
    actors: [WORLD(TARMAC),
      A('jet', [0.1, 0, -1.4], {}, { rot: [0, 0.15, 0] }),
      A('stairs', [0.65, 0, -1.0], {}, { rot: [0, 0, 0] }),
      A('fig', [0.95, 0, -0.5], { ...INV, pose: 'idle', turn: [W('b14', 'vuelta'), PI] }, { rot: [0, PI, 0] }),
      A('fig', [-0.9, 0, 0.5], { ...GAL, pose: 'idle' }, { rot: [0, 0.5, 0] }),
      G('coins', [0.0, 0, 0.6], W('b14', '"Si'), { n: 9, rate: 5 }, { s: 0.9 }),
    ],
    overlays: [P1('"SI NECESITÁS DINERO, AVISAME"', W('b14', '"Si'))] },

  // 15. Según él, fue el 15 de mayo de 1999.
  { id: 'b15', set: 'void', cam: { from: [0.4, 1.3, 4.8], to: [-0.1, 1.25, 4.3], look: [0, 0.6, 0], fov: 44 }, keywords: ['mayo', '1999.'],
    actors: [WORLD(),
      A('pad', [0, 0, 0], { flips: 4, rate: 0.5, c: C.cyan }, { s: 1.2 }),
    ],
    overlays: [P1('15 DE MAYO DE 1999', W('b15', '15')), P2('SEGÚN GALPERIN', 0)] },

  // 16. Y, según Infobae, así llegó el primer inversor de Mercado Libre.
  { id: 'b16', set: 'void', cam: { from: [-0.4, 1.6, 6.0], to: [0.2, 1.5, 5.4], look: [0, 0.7, -0.3], fov: 44 }, keywords: ['primer', 'Mercado'],
    actors: [WORLD(GRASS),
      A('shed', [-0.3, 0, -0.7], { boxes: 4 }, { s: 0.9 }),
      A('fig', [-1.0, 0, 0.6], { ...GAL, pose: 'idle' }, { rot: [0, 0.3, 0] }),
      G('fig', [1.0, 0, 0.5], W('b16', 'primer'), { ...INV, pose: 'idle' }, { rot: [0, -0.4, 0] }),
      G('coins', [0.1, 0, 0.7], W('b16', 'inversor'), { n: 6, rate: 6 }, { s: 0.7 }),
    ],
    overlays: [P1('EL PRIMER INVERSOR DE MERCADO LIBRE', W('b16', 'primer')), P2('SEGÚN INFOBAE', 0)] },

  // 17. Si buscás inversores, mirá bien quién tenés al lado. Mandáselo a alguien que esté arrancando.
  { id: 'b17', set: 'void', cam: { from: [0.5, 1.7, 6.4], to: [0.0, 1.6, 5.8], look: [0, 0.9, 0], fov: 44 }, keywords: ['inversores,', 'lado.'],
    actors: [WORLD(CLASS),
      A('fig', [-0.6, 0, 0], { ...GAL, pose: 'idle', turn: [W('b17', 'quién'), 0.9] }, { rot: [0, -0.3, 0] }),
      A('fig', [0.6, 0, -0.1], { ...INV, pose: 'idle', phase: 1 }, { rot: [0, -0.3, 0] }),
      G('halo', [0.6, 0, -0.1], W('b17', 'lado.'), { r: 0.6 }),
      G('halo', [-0.6, 0, 0], W('b17', 'Mandáselo'), { r: 0.6, c: C.cyan }),
    ],
    overlays: [P1('¿A QUIÉN TENÉS AL LADO?', W('b17', 'quién'))] },
];
export const BEATS: BeatSpec[] = RAW.map(fix);
