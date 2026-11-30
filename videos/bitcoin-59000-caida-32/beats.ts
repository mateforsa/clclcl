import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto (no es serie). Bitcoin = moneda naranja lisa (sin símbolo), oro = lingotes. Imagen que abre y cierra: dos pedestales.
// Textos 2D = solo los de "## Placas por plano" + fuente chica (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px).
// Sin carteles 3D, sin logos. Caídas a escala (columna de 1,0 -> 0,68 y 0,84). Precios a escala: 1 u = 30.000 dólares.
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo). Entradas con 'grow' o fundido, nunca 'pop'.
const PANEL = 'rgba(10,8,26,.9)';
const fit = (text: string, max: number, px = 760) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 66.2, color: PANEL, size: Math.max(20, fit(text, 46)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 70.5, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });
const SMALL = (text: string, y: number, at: any = 0, size = 20) => ({ type: 'tag' as const, text, at, x: 46, y, color: 'rgba(10,8,26,.78)', size });
const FU_A = SMALL('FUENTE: ÁMBITO, 30/11/2026', 73.9);
const FU_I = SMALL('FUENTE: INFOBAE, 30/11/2026', 73.9);

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const i = B.findIndex((x) => x.id === id); const e = B[i + 1] ? B[i + 1].start : (timing as any).duration; return e - B[i].start; };
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const SH = { type: 'shade', p: {} };
const PX = 30000; // dólares por unidad de alto
const ZK = 1.5; const sc = (v: [number, number, number], l: [number, number, number]): [number, number, number] => [l[0] + (v[0] - l[0]) * ZK, l[1] + (v[1] - l[1]) * ZK, l[2] + (v[2] - l[2]) * ZK];
const CAM = (from: [number, number, number], to: [number, number, number], look: [number, number, number], shift = -0.095) => ({ from: sc(from, look), to: sc(to, look), look, fov: 44, shift });
const FIG = (pos: [number, number, number], p: any, o: any = {}) => ({ type: 'fig', pos, s: 0.8, p, ...o });

export const BEATS: BeatSpec[] = [
  // 1. Nombrá los dos activos grandes que más cayeron en 2026. Uno es el oro.
  { id: 'b01', set: 'void', cam: CAM([0.3, 2.2, 6.4], [0, 2.0, 5.7], [0, 0.8, 0]), keywords: ['activos', 'oro.'],
    actors: [SH,
      { type: 'col', pos: [-0.75, 0, 0], p: { h: [[0, 1]], top: 'none' } },
      { type: 'veil', pos: [-0.75, 1.06, 0] },
      { type: 'col', pos: [0.75, 0, 0], p: { h: [[0, 1]], top: 'gold', topAt: W('b01', 'oro.') - 0.2 } },
      { type: 'ring', pos: [0.75, 0.02, 0], at: W('b01', 'Uno'), enter: 'grow', p: { r: 0.6, color: '#ffb52e' } },
    ],
    overlays: [P1('NOMBRÁ LOS DOS QUE MÁS CAYERON EN 2026', 0), FU_A] },

  // 2. El otro es Bitcoin: cerca de 32 por ciento abajo, según el analista Charlie Bilello.
  { id: 'b02', set: 'void', cam: CAM([-0.5, 2.1, 6.0], [-0.2, 1.9, 5.4], [-0.3, 0.8, 0]), keywords: ['Bitcoin:', '32', 'Charlie Bilello.'],
    actors: [SH,
      { type: 'col', pos: [-0.75, 0, 0], p: { h: [[0, 1], [W('b02', '32'), 1], [W('b02', 'abajo,'), 0.68]], top: 'coin', topAt: W('b02', 'Bitcoin:'), ghost: W('b02', '32') } },
      { type: 'veil', pos: [-0.75, 1.06, 0], p: { off: W('b02', 'Bitcoin:') - 0.4 } },
      { type: 'col', pos: [0.75, 0, -0.4], p: { h: [[0, 1]], top: 'gold' } },
      FIG([0.85, 0, 0.9], { shirt: '#2b2f4a', pants: '#1c1f33', pose: 'point', suit: true }, { rot: [0, -0.5, 0], at: W('b02', 'según'), enter: 'grow' }),
    ],
    overlays: [P1('BITCOIN −32%', W('b02', '32')), P2('SEGÚN CHARLIE BILELLO', W('b02', 'según')), FU_A] },

  // 3. El oro, cerca de 16.
  { id: 'b03', set: 'void', cam: CAM([0.6, 1.8, 5.2], [0.4, 1.8, 4.7], [0.3, 0.8, 0]), keywords: ['oro,', '16.'],
    actors: [SH,
      { type: 'col', pos: [-0.65, 0, -0.3], p: { h: [[0, 0.68]], top: 'coin' } },
      { type: 'col', pos: [0.65, 0, 0], p: { h: [[0, 1], [W('b03', '16.') - 0.2, 1], [W('b03', '16.') + 0.6, 0.84]], top: 'gold', ghost: W('b03', '16.') - 0.2 } },
    ],
    overlays: [P1('ORO −16%', W('b03', '16.')), FU_A] },

  // 4. Y se suponía que se movían al revés.
  { id: 'b04', set: 'void', cam: CAM([0, 2.2, 5.6], [0.3, 2.0, 5.1], [0, 0.8, 0]), keywords: ['movían', 'revés.'],
    actors: [SH, { type: 'seesaw', pos: [0, 0, 0], p: { amp: 0.2, f: 3.2, at: W('b04', 'movían') - 0.2 } }],
    overlays: [P1('¿NO IBAN AL REVÉS?', W('b04', 'suponía'))] },

  // 5. Bitcoin sube cuando hay ganas de arriesgar. El oro se compra cuando hay miedo.
  { id: 'b05', set: 'room', cam: CAM([-0.4, 2.0, 5.8], [0, 1.9, 5.2], [0, 0.9, 0]), keywords: ['sube', 'arriesgar.', 'miedo.'],
    actors: [SH,
      { type: 'col', pos: [-0.7, 0, 0], p: { h: [[0, 0.6], [W('b05', 'sube'), 0.6], [W('b05', 'arriesgar.'), 1.2], [W('b05', 'oro'), 1.2], [W('b05', 'miedo.'), 0.7]], top: 'coin', c: '#5a4aa8' } },
      { type: 'col', pos: [0.7, 0, 0], p: { h: [[0, 0.9], [W('b05', 'oro'), 0.9], [W('b05', 'miedo.'), 1.3]], top: 'gold', c: '#5a4aa8' } },
    ],
    overlays: [P1('BITCOIN = RIESGO', W('b05', 'Bitcoin')), P2('ORO = REFUGIO', W('b05', 'oro'))] },

  // 6. Por eso a Bitcoin lo vendían como oro digital.
  { id: 'b06', set: 'void', cam: CAM([0.4, 1.4, 4.0], [0.1, 1.5, 3.6], [0, 1.0, 0], -0.13), keywords: ['vendían', 'digital.'],
    actors: [SH,
      { type: 'col', pos: [-0.5, 0, 0], p: { h: [[0, 0.75]], top: 'coin', cr: 0.36 } },
      { type: 'col', pos: [0.55, 0, -0.2], p: { h: [[0, 0.75]], top: 'gold' } },
      { type: 'ring', pos: [-0.5, 0.02, 0], at: W('b06', 'oro'), enter: 'grow', p: { r: 0.55, color: '#ffb52e' } },
      { type: 'ring', pos: [0.55, 0.02, -0.2], at: W('b06', 'oro') + 0.15, enter: 'grow', p: { r: 0.55, color: '#ffb52e' } },
    ],
    overlays: [P1('"ORO DIGITAL"', W('b06', 'oro'))] },

  // 7. Este año cayeron juntos, y para Bilello eso es inusual.
  { id: 'b07', set: 'void', cam: CAM([-0.3, 1.9, 5.4], [0.1, 1.8, 4.9], [0, 1.25, 0]), keywords: ['juntos,', 'inusual.'],
    actors: [SH,
      { type: 'chart', pos: [0, 0, 0], p: { draw: W('b07', 'cayeron') - 0.2, dur: 1.6, lines: [
        { pts: [0.9, 0.85, 0.7, 0.75, 0.55, 0.45, 0.4, 0.3], c: '#f7931a' },
        { pts: [0.75, 0.78, 0.62, 0.64, 0.5, 0.46, 0.38, 0.33], c: '#ffc23a' }] } },
    ],
    overlays: [P1('CAYERON JUNTOS', W('b07', 'juntos,')), FU_A] },

  // 8. Galaxy Research mide cuánto se mueven igual, de cero a uno.
  { id: 'b08', set: 'void', cam: CAM([0.4, 1.9, 4.9], [0, 1.8, 4.4], [0, 0.9, 0]), keywords: ['Galaxy Research', 'igual,', 'uno.'],
    actors: [SH,
      { type: 'gauge', pos: [0, 0, 0], p: { v: [[0, 0.5], [W('b08', 'mueven'), 0.5], [W('b08', 'cero'), 0.0], [W('b08', 'uno.'), 1.0], [DUR('b08'), 0.6]] } },
    ],
    overlays: [P1('CORRELACIÓN: 0 A 1', W('b08', 'mide')), P2('GALAXY RESEARCH', 0), FU_A] },

  // 9. En octubre marcó 0,56, más que el pico de 2020.
  { id: 'b09', set: 'void', cam: CAM([-0.4, 1.7, 4.6], [-0.1, 1.75, 4.1], [0, 0.9, 0]), keywords: ['octubre', '0,56,', '2020.'],
    actors: [SH,
      { type: 'gauge', pos: [0, 0, 0], p: { v: [[0, 0.2], [W('b09', 'marcó'), 0.2], [W('b09', '0,56,') + 0.4, 0.56]], ghost: W('b09', 'pico'), gv: 0.5, hl: W('b09', '0,56,') + 0.4 } },
    ],
    overlays: [P1('OCT 2026: 0,56', W('b09', '0,56,')), P2('PICO 2020: ≈0,50', W('b09', 'pico')), FU_A] },

  // 10. Según Ámbito, pesan las ventas de grandes inversores y una Reserva Federal más dura.
  { id: 'b10', set: 'room', cam: CAM([0.5, 2.0, 6.0], [0.1, 1.9, 5.4], [0.1, 0.9, 0]), keywords: ['ventas', 'inversores', 'Federal'],
    actors: [SH,
      { type: 'press', pos: [-0.75, 0, -0.3], p: { n: 7, at: W('b10', 'Reserva') } },
      FIG([0.1, 0, 0.0], { shirt: '#2b2f4a', pants: '#1c1f33', pose: 'walk', suit: true }, { rot: [0, Math.PI / 2, 0], move: { to: [2.6, 0, 0.0], at: W('b10', 'ventas'), dur: 2.4 } }),
      FIG([0.6, 0, -0.6], { shirt: '#3a2f4a', pants: '#1c1f33', pose: 'walk', suit: true, phase: 0.4 }, { rot: [0, Math.PI / 2, 0], move: { to: [3.0, 0, -0.6], at: W('b10', 'ventas') + 0.3, dur: 2.4 } }),
    ],
    overlays: [P1('VENTAS DE GRANDES INVERSORES', W('b10', 'ventas')), P2('+ FED MÁS DURA', W('b10', 'Reserva')), FU_A] },

  // 11. El lunes 30 de noviembre, Bitcoin rondaba los 59.000 dólares.
  { id: 'b11', set: 'void', cam: CAM([0.5, 2.3, 6.6], [0.2, 2.2, 6.0], [0, 1.60, 0], -0.115), keywords: ['lunes', 'Bitcoin', '59.000'],
    actors: [SH,
      { type: 'col', pos: [0, 0, 0], p: { h: [[0, 59000 / PX]], grow: W('b11', 'Bitcoin') - 0.1, cr: 0.32 } },
      FIG([-0.95, 0, 0.5], { shirt: '#27e0d8', pose: 'idle' }, { rot: [0, 0.5, 0] }),
    ],
    overlays: [P1('30/11: ≈ US$ 59.000', W('b11', '59.000')), FU_A] },

  // 12. En Bangkok, el fundador de Binance, Changpeng Zhao, dijo que hoy 60.000 se ve como muy malo, pero fue el máximo histórico previo.
  { id: 'b12', set: 'void', cam: CAM([-0.6, 2.4, 6.6], [-0.2, 2.3, 6.1], [0, 1.55, 0]), keywords: ['Bangkok,', 'Changpeng Zhao,', '60.000', 'máximo'],
    actors: [SH,
      { type: 'podium', pos: [-0.8, 0, 0.2], p: {} },
      FIG([-0.8, 0.25, 0.2], { shirt: '#20243a', pants: '#15182a', pose: 'talk', suit: true }, { rot: [0, 0.35, 0] }),
      { type: 'col', pos: [0.75, 0, -0.2], p: { h: [[0, 59000 / PX]], cr: 0.28, w: 0.6 } },
      { type: 'mark', pos: [0.2, 60000 / PX + 0.06, -0.62], p: { w: 2.2, at: W('b12', '60.000') } },
      { type: 'ring', pos: [0.75, 0.02, -0.2], at: W('b12', 'máximo'), enter: 'grow', p: { r: 0.55, color: '#ff3ea5' } },
    ],
    overlays: [P1('60.000 FUE EL MÁXIMO PREVIO, SEGÚN ZHAO', W('b12', 'pero')), FU_I] },

  // 13. En 2022 había tocado cerca de 16.000.
  { id: 'b13', set: 'void', cam: CAM([0.5, 2.3, 6.4], [0.2, 2.2, 5.9], [0, 1.50, 0]), keywords: ['2022', '16.000.'],
    actors: [SH,
      { type: 'col', pos: [0.65, 0, -0.2], p: { h: [[0, 59000 / PX]], cr: 0.28, w: 0.6 } },
      { type: 'col', pos: [-0.65, 0, 0], p: { h: [[0, 16000 / PX]], grow: W('b13', '2022'), cr: 0.28, w: 0.6, c: '#6a5bc0' } },
    ],
    overlays: [P1('2022: ≈ US$ 16.000', W('b13', '16.000.')), FU_I] },

  // 14. Esto no es consejo de inversión.
  { id: 'b14', set: 'room', cam: CAM([0.3, 1.9, 5.2], [0, 1.85, 4.8], [0, 0.9, 0]), keywords: ['consejo', 'inversión.'],
    actors: [SH,
      { type: 'col', pos: [-0.65, 0, 0], p: { h: [[0, 0.68]], top: 'coin' } },
      { type: 'col', pos: [0.65, 0, 0], p: { h: [[0, 0.84]], top: 'gold' } },
    ],
    overlays: [P1('NO ES CONSEJO DE INVERSIÓN', 0)] },

  // 15. ¿A cuánto estaba Bitcoin la primera vez que oíste hablar de él? Dejá el número abajo.
  { id: 'b15', set: 'void', cam: CAM([-0.3, 1.8, 4.6], [0, 1.75, 4.1], [0, 1.0, 0]), keywords: ['cuánto', 'Bitcoin', 'primera', 'número'],
    actors: [SH,
      FIG([-0.45, 0, 0], { shirt: '#27e0d8', pose: 'hold' }, { rot: [0, 0.35, 0] }),
      { type: 'phone2', pos: [-0.3, 0.86, 0.36], rot: [-0.5, 0.35, 0], p: { on: W('b15', 'Dejá') } },
      { type: 'col', pos: [0.75, 0, -0.3], p: { h: [[0, 0.6]], top: 'coin', w: 0.6, cr: 0.26 } },
    ],
    overlays: [P1('¿A CUÁNTO ESTABA CUANDO LO CONOCISTE?', 0)] },
];
