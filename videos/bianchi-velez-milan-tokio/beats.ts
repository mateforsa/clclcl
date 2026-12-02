import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto. Look propio: estadio low-poly de noche (props.tsx). Jugadores sin cara: Vélez = blanca con V azul (sin escudo),
// Milan = rojinegra a rayas. Sin escudos, sin logos, sin texto 3D. Textos 2D = solo los de "## Placas por plano" (tags, sin pill,
// borde inferior <= 1450 px, fuente >= 20 px). Todas las placas y actores están desde el cuadro 0 de su plano (sin `pop`):
// lo que cambia después entra con movimiento propio (path, seq, grow).
// Anclas con W() = palabra EXACTA del timing.
const PI = Math.PI;
const PANEL = 'rgba(8,12,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.max(22, Math.min(max, Math.floor(px / (text.length * 0.62))));
const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const b = B.find((x) => x.id === id)!; return b.end - b.start; };
/** medio segundo antes del inicio del plano: la placa ya está quieta en el cuadro 0 */
const PRE = (id: string) => -(DUR(id) + 0.5);
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};
const P1 = (id: string, text: string, o: any = {}) => ({ type: 'tag' as const, text, at: PRE(id), x: 46, y: 68.5, color: PANEL, size: fit(text, 46), ...o });
const P2 = (id: string, text: string, o: any = {}) => ({ type: 'tag' as const, text, at: PRE(id), x: 46, y: 72.2, color: PANEL, size: fit(text, 40), ...o });
const FU = (id: string, text: string) => ({ type: 'tag' as const, text, at: PRE(id), x: 46, y: 74.2, color: 'rgba(8,12,24,.78)', size: 20 });

const WORLD = { type: 'world', p: { shadeY: 520 } };
const SH = -0.035;

const RAW: BeatSpec[] = [
  // 1. Bianchi no hizo ni un cambio.  (gancho visible desde el cuadro 0)
  { id: 'b01', set: 'void', cam: { from: [0.30, 1.40, 4.90], to: [0.00, 1.30, 4.30], look: [0.00, 0.85, 0.00], fov: 44, shift: SH }, keywords: ['Bianchi', 'cambio.'],
    actors: [WORLD,
      { type: 'bench', pos: [0, 0, -0.2], p: { n: 3, dt: 1 } },
      { type: 'spot', pos: [0, 0, 0.05], p: { r: 0.4, c: '#ffd24a' } },
    ],
    overlays: [P1('b01', 'BIANCHI NO HIZO NI UN CAMBIO', { size: 46 })] },

  // 2. Fue en la final de la Copa Intercontinental 1994, en Japón.
  { id: 'b02', set: 'void', cam: { from: [0.00, 1.75, 6.30], to: [0.20, 1.55, 5.60], look: [0.00, 0.90, 0.00], fov: 44, shift: SH }, keywords: ['Intercontinental', '1994,', 'Japón.'],
    actors: [WORLD,
      { type: 'cup', pos: [0, 0, -0.3], s: 1.1 },
      ...[-0.9, -0.5].map((x, i) => ({ type: 'player', pos: [x, 0, 0.3] as any, p: { kit: 'v', seq: [[0, 'walk'], [1.6 + i * 0.2, 'idle']], path: [[0, 0, -1.2], [1.6 + i * 0.2, 0, 0]], face: 0 } })),
      ...[0.9, 0.5].map((x, i) => ({ type: 'player', pos: [x, 0, 0.3] as any, p: { kit: 'm', seq: [[0, 'walk'], [1.8 + i * 0.2, 'idle']], path: [[0, 0, -1.2], [1.8 + i * 0.2, 0, 0]], face: 0 } })),
    ],
    overlays: [P1('b02', 'Copa Intercontinental · Japón · 1994')] },

  // 3. Vélez contra el Milan.
  { id: 'b03', set: 'void', cam: { from: [-0.40, 1.15, 4.00], to: [0.20, 1.15, 3.70], look: [0.00, 0.90, 0.00], fov: 44, shift: SH }, keywords: ['Vélez', 'Milan.'],
    actors: [WORLD,
      { type: 'player', pos: [-0.55, 0, 0], p: { kit: 'v', face: PI / 2 - 0.4 } },
      { type: 'player', pos: [0.55, 0, 0], p: { kit: 'm', face: -PI / 2 + 0.4 } },
      { type: 'ball', p: { path: [[0, 0, 0.09, 0.15]] } },
    ],
    overlays: [P1('b03', 'Vélez vs. Milan')] },

  // 4. Ese Milan venía de ganarle 4 a 0 al Barcelona de Johan Cruyff.
  { id: 'b04', set: 'void', cam: { from: [0.20, 1.45, 5.30], to: [-0.10, 1.35, 4.70], look: [0.00, 0.90, -0.40], fov: 44, shift: SH }, keywords: ['Milan', '4 a 0', 'Barcelona'],
    actors: [WORLD,
      { type: 'goal', pos: [0, 0, -1.4], p: { w: 1.8 } },
      { type: 'ball', p: { path: [[0, 0.45, 0.2, -1.75]] } },
      ...[-0.7, 0, 0.7].map((x, i) => ({ type: 'player', pos: [x, 0, 0.2 - Math.abs(x) * 0.4] as any, p: { kit: 'm', seq: [[0, 'idle'], [W('b04', '4 a 0') + i * 0.12, 'cheer']] } })),
    ],
    overlays: [P1('b04', 'Milan 4 · Barcelona 0'), P2('b04', 'DT: Johan Cruyff')] },

  // 5. 32 años después, Bianchi reapareció en un video que publicó Vélez.
  { id: 'b05', set: 'void', cam: { from: [0.30, 1.35, 5.10], to: [0.00, 1.25, 4.50], look: [0.10, 1.05, 0.00], fov: 44, shift: SH }, keywords: ['32', 'reapareció', 'video'],
    actors: [WORLD,
      { type: 'vscreen', pos: [0.45, 1.06, -0.6], s: 0.75, p: { play: W('b05', 'video') } },
      { type: 'player', pos: [-0.3, 0, 0.1], p: { kit: 'dt', face: 0.35, seq: [[0, 'idle'], [W('b05', 'reapareció'), 'walk'], [W('b05', 'reapareció') + 0.9, 'idle']], path: [[0, -0.3, 0], [W('b05', 'reapareció'), -0.3, 0], [W('b05', 'reapareció') + 0.9, 0, 0]] } },
    ],
    overlays: [P1('b05', '32 años después · video de Vélez'), FU('b05', 'FUENTE: LA NACION / INFOBAE')] },

  // 6. Según La Nación, contó una anécdota desconocida.
  { id: 'b06', set: 'void', cam: { from: [-0.30, 1.20, 3.70], to: [0.10, 1.15, 3.30], look: [0.00, 0.95, 0.00], fov: 44, shift: SH }, keywords: ['anécdota', 'desconocida.'],
    actors: [WORLD,
      { type: 'spot', pos: [0, 0, 0], p: { r: 0.42, c: '#ffd24a' } },
      { type: 'player', pos: [0, 0, 0], p: { kit: 'dt', face: -0.2, seq: [[0, 'idle'], [W('b06', 'anécdota'), 'walk'], [W('b06', 'anécdota') + 0.6, 'idle']] } },
    ],
    overlays: [P1('b06', 'una anécdota desconocida'), FU('b06', 'FUENTE: LA NACION')] },

  // 7. Primero se acordó de los hinchas: había que ir a Japón, y uno hipotecó su casa para viajar.
  { id: 'b07', set: 'void', cam: { from: [0.30, 1.45, 5.30], to: [0.00, 1.35, 4.70], look: [0.00, 0.95, -0.40], fov: 44, shift: SH }, keywords: ['hinchas:', 'hipotecó', 'casa'],
    actors: [WORLD,
      { type: 'house', pos: [0.6, 0, -0.9], p: { lit: W('b07', 'hipotecó') } },
      { type: 'player', pos: [-0.4, 0, 0.2], p: { kit: 'v', face: 0.3, seq: [[0, 'cheer'], [W('b07', 'uno'), 'idle'], [W('b07', 'viajar.') - 0.2, 'walk']], path: [[0, 0, 0], [W('b07', 'viajar.') - 0.2, 0, 0], [DUR('b07'), 0.4, 0.25]] } },
      { type: 'player', pos: [-0.85, 0, -0.6], p: { kit: 'v', face: 0.2, ph: 1, seq: [[0, 'cheer']] } },
      { type: 'plane', p: { path: [[0, 2.6, 1.25, -2.2], [W('b07', 'Japón,'), 2.6, 1.25, -2.2], [DUR('b07'), -2.6, 1.3, -2.2]], face: -PI / 2 } },
    ],
    overlays: [P1('b07', '"uno hipotecó su casa para poder ir"')] },

  // 8. El plan contra un poderoso era hacer todo lo más simple posible.
  { id: 'b08', set: 'void', cam: { from: [0.00, 1.65, 5.50], to: [0.30, 1.55, 4.90], look: [0.00, 0.85, -0.30], fov: 44, shift: SH }, keywords: ['poderoso', 'simple'],
    actors: [WORLD,
      ...[-0.8, 0, 0.8].map((x, i) => ({ type: 'player', pos: [x, 0, -1.1] as any, s: 1.15, p: { kit: 'm', ph: i, face: 0 } })),
      { type: 'player', pos: [-0.75, 0, 0.5], p: { kit: 'v', face: PI / 2 - 0.2, kick: 1.95 } },
      { type: 'player', pos: [0.75, 0, 0.5], p: { kit: 'v', face: -PI / 2 + 0.2, kick: 3.25 } },
      { type: 'ball', p: { path: [[0, -0.55, 0.09, 0.58], [1.95, -0.55, 0.09, 0.58], [2.85, 0.55, 0.09, 0.58], [3.25, 0.55, 0.09, 0.58], [4.1, -0.55, 0.09, 0.58]] } },
    ],
    overlays: [P1('b08', '"lo más simple posible"')] },

  // 9. Primer gol: centro de Basualdo, penal al Turu Flores, y Trotta lo patea.
  { id: 'b09', set: 'void', cam: { from: [0.40, 1.75, 5.30], to: [0.10, 1.60, 4.70], look: [0.00, 0.85, -0.60], fov: 44, shift: SH }, keywords: ['Basualdo,', 'Turu', 'Trotta'],
    actors: [WORLD,
      { type: 'goal', pos: [0, 0, -1.6], p: { w: 1.8, shake: 4.75 } },
      { type: 'player', pos: [0.15, 0, -1.4], p: { kit: 'm', face: 0, seq: [[0, 'idle']], path: [[0, 0, 0], [4.5, 0, 0], [4.8, 0.5, 0]] } },
      { type: 'player', pos: [0.75, 0, 0.2], p: { kit: 'v', face: -0.9, kick: 1.05, path: [[0, 0, 0]] } },
      { type: 'player', pos: [-0.5, 0, -0.5], p: { kit: 'v', face: 0.5, seq: [[0, 'run'], [2.0, 'idle']], path: [[0, 0.0, 0.3], [2.0, 0, 0]] } },
      { type: 'player', pos: [-0.75, 0, -0.2], p: { kit: 'm', face: 0.6, seq: [[0, 'run'], [2.3, 'idle']], path: [[0, -0.1, 0.4], [2.3, 0, 0]] } },
      { type: 'player', pos: [0.0, 0, 0.55], p: { kit: 'v', face: PI, kick: 4.45, seq: [[0, 'idle'], [3.6, 'walk'], [4.4, 'idle']], path: [[0, 0.3, 0.3], [3.6, 0.3, 0.3], [4.4, 0, 0.12]] } },
      { type: 'ball', p: { path: [[0, 0.62, 0.09, 0.32], [1.05, 0.62, 0.09, 0.32], [1.6, 0.2, 0.75, -0.2], [2.0, -0.4, 0.09, -0.4], [2.5, -0.25, 0.09, -0.6], [3.4, 0, 0.09, 0.55], [4.45, 0, 0.09, 0.55], [4.75, -0.65, 0.2, -1.6], [5.3, -0.65, 0.09, -1.9]] } },
    ],
    overlays: [P1('b09', 'Basualdo → penal al Turu Flores'), P2('b09', 'Trotta · 1-0')] },

  // 10. Bianchi lo recuerda así: "Menos mal que le pegó mal, porque si le pegaba bien tal vez no lo hacía".
  { id: 'b10', set: 'void', cam: { from: [-0.50, 1.05, 3.90], to: [-0.20, 1.00, 3.40], look: [-0.20, 0.50, -1.20], fov: 44, shift: SH }, keywords: ['"Menos', 'pegó', 'bien'],
    actors: [WORLD,
      { type: 'goal', pos: [0, 0, -1.6], p: { w: 1.8, shake: W('b10', 'mal,') + 0.2 } },
      { type: 'player', pos: [0.2, 0, -1.4], p: { kit: 'm', face: 0, path: [[0, 0, 0], [W('b10', 'pegó') - 0.4, 0, 0], [W('b10', 'pegó'), 0.3, 0]] } },
      { type: 'player', pos: [0.15, 0, -0.35], p: { kit: 'v', face: PI, kick: W('b10', 'pegó') - 0.5 } },
      { type: 'ball', p: { path: [[0, 0.15, 0.09, -0.5], [W('b10', 'pegó') - 0.5, 0.15, 0.09, -0.5], [W('b10', 'mal,') + 0.2, -0.6, 0.12, -1.6], [DUR('b10'), -0.6, 0.09, -1.95]] } },
    ],
    overlays: [P1('b10', '"Menos mal que le pegó mal"')] },

  // 11. Segundo gol: un error de Costacurta, y el Turco Asad la mete al segundo palo.
  { id: 'b11', set: 'void', cam: { from: [-0.30, 1.75, 5.30], to: [0.10, 1.60, 4.70], look: [0.00, 0.55, -0.60], fov: 44, shift: SH }, keywords: ['Costacurta,', 'Asad', 'palo.'],
    actors: [WORLD,
      { type: 'goal', pos: [0, 0, -1.6], p: { w: 1.8, shake: W('b11', 'palo.') } },
      { type: 'player', pos: [-0.2, 0, -1.4], p: { kit: 'm', face: 0, path: [[0, 0, 0], [W('b11', 'mete'), 0, 0], [W('b11', 'palo.'), -0.35, 0]] } },
      { type: 'player', pos: [-0.4, 0, 0.1], p: { kit: 'm', face: 0.9, seq: [[0, 'idle'], [W('b11', 'error') + 0.3, 'head']] } },
      { type: 'player', pos: [0.5, 0, 0.2], p: { kit: 'v', face: -0.8, ph: 2, kick: W('b11', 'segundo') + 0.05, seq: [[0, 'run'], [W('b11', 'mete') - 0.1, 'idle']], path: [[0, -0.05, 0.1], [W('b11', 'mete') - 0.1, 0.1, -0.35]] } },
      { type: 'ball', p: { path: [[0, -0.2, 0.09, 0.32], [W('b11', 'error'), -0.2, 0.09, 0.32], [W('b11', 'Asad'), 0.35, 0.09, 0.05], [W('b11', 'segundo') + 0.05, 0.57, 0.09, -0.32], [W('b11', 'palo.') + 0.05, 0.55, 0.25, -1.62], [DUR('b11'), 0.55, 0.09, -1.95]] } },
    ],
    overlays: [P1('b11', 'error de Costacurta → Asad · 2-0')] },

  // 12. 2 a 0. Según La Nación, primer título mundial de Vélez.
  { id: 'b12', set: 'void', cam: { from: [0.00, 1.35, 4.70], to: [0.00, 1.50, 4.20], look: [0.00, 0.95, 0.00], fov: 44, shift: SH }, keywords: ['2 a 0.', 'mundial'],
    actors: [WORLD,
      { type: 'cup', pos: [0, 0, -0.1], enter: 'grow', at: 0, s: 1.0 },
      ...[-0.8, -0.42, 0.42, 0.8].map((x, i) => ({ type: 'player', pos: [x, 0, -0.1 - Math.abs(x) * 0.5] as any, p: { kit: 'v', face: -x * 0.4, ph: i, seq: [[0, 'idle'], [W('b12', 'primer') + i * 0.1, 'cheer']] } })),
    ],
    overlays: [P1('b12', '2-0 · primer título mundial de Vélez'), FU('b12', 'FUENTE: LA NACION')] },

  // 13. Y ahí viene la confesión.
  { id: 'b13', set: 'void', cam: { from: [0.00, 1.15, 4.00], to: [0.00, 1.05, 3.30], look: [0.00, 0.85, -0.20], fov: 44, shift: SH }, keywords: ['confesión.'],
    actors: [WORLD,
      { type: 'bench', pos: [0, 0, -0.2], p: { n: 3, dt: 1, span: 0.5 } },
    ],
    overlays: [P1('b13', 'la confesión')] },

  // 14. "Estaba tan metido en el partido", dijo, que no puso a ninguno de los suplentes.
  { id: 'b14', set: 'void', cam: { from: [0.50, 1.45, 5.00], to: [0.10, 1.35, 4.50], look: [0.00, 0.90, -0.40], fov: 44, shift: SH }, keywords: ['metido', 'suplentes.'],
    actors: [WORLD,
      { type: 'bench', pos: [0, 0, -1.0], p: { n: 4, span: 0.75 } },
      { type: 'player', pos: [0.3, 0, 0.3], p: { kit: 'dt', face: PI - 0.4, seq: [[0, 'idle'], [W('b14', 'partido",') , 'walk'], [W('b14', 'dijo,'), 'idle']], path: [[0, 0.2, 0], [W('b14', 'partido",'), 0.2, 0], [W('b14', 'dijo,'), 0, 0]] } },
      { type: 'spot', pos: [0, 0, -1.3], at: W('b14', 'suplentes.'), enter: 'none', p: { r: 1.4, c: '#ff4f6a' } },
    ],
    overlays: [P1('b14', '"Estaba tan metido en el partido"')] },

  // 15. "...Lo hice inconscientemente, porque no me di cuenta".
  { id: 'b15', set: 'void', cam: { from: [-0.20, 1.15, 3.50], to: [0.10, 1.10, 3.10], look: [0.00, 0.95, 0.00], fov: 44, shift: SH }, keywords: ['inconscientemente,', 'cuenta".'],
    actors: [WORLD,
      { type: 'spot', pos: [0, 0, 0], p: { r: 0.42, c: '#ffd24a' } },
      { type: 'player', pos: [0, 0, 0], p: { kit: 'dt', face: 0.1, seq: [[0, 'idle'], [W('b15', 'porque'), 'head']] } },
    ],
    overlays: [P1('b15', '"no me di cuenta"')] },

  // 16. Según La Nación, ganó con los mismos once que salieron.
  { id: 'b16', set: 'void', cam: { from: [0.00, 2.05, 6.50], to: [0.00, 1.90, 5.90], look: [0.00, 0.80, -0.30], fov: 44, shift: SH }, keywords: ['mismos', 'once'],
    actors: [WORLD,
      ...[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map((x, i) => ({ type: 'player', pos: [x, 0, -0.9] as any, p: { kit: 'v', ph: i, face: 0 } })),
      ...[-1.0, -0.5, 0, 0.5, 1.0].map((x, i) => ({ type: 'player', pos: [x, 0, -0.2] as any, p: { kit: 'v', ph: i + 3, face: 0, seq: [[0, 'idle'], [W('b16', 'ganó') + i * 0.1, 'cheer']] } })),
    ],
    overlays: [P1('b16', '0 cambios · los mismos 11'), FU('b16', 'FUENTE: LA NACION')] },

  // 17. ¿Vos viste esa final? Contá en los comentarios dónde estabas.
  { id: 'b17', set: 'void', cam: { from: [0.40, 1.65, 5.70], to: [-0.10, 1.55, 5.10], look: [0.00, 0.90, -0.60], fov: 44, shift: SH }, keywords: ['final?', 'comentarios'],
    actors: [WORLD,
      { type: 'goal', pos: [0, 0, -1.7], p: { w: 1.8 } },
      { type: 'ball', p: { path: [[0, 0.3, 0.09, -1.95]] } },
      { type: 'player', pos: [-0.6, 0, 0], p: { kit: 'v', face: 0.3, seq: [[0, 'cheer']] } },
      { type: 'player', pos: [0.6, 0, 0], p: { kit: 'm', face: -0.3, seq: [[0, 'idle']] } },
    ],
    overlays: [P1('b17', '¿La viste? Contalo en los comentarios')] },
];

// Encuadre final (tercera vuelta del revisor): ninguna figura ni la pelota en la banda de placas (y 1240-1460) ni arriba de y 420.
// Medido con la máscara magenta: por plano, el fov achica la escena alrededor del centro óptico y `shift` la sube en pantalla.
const FIT: Record<string, { fov: number; shift: number }> = {
  b01: { fov: 44.00, shift: -0.0715 },
  b02: { fov: 44.00, shift: -0.1105 },
  b03: { fov: 48.74, shift: -0.1680 },
  b04: { fov: 44.00, shift: -0.1522 },
  b05: { fov: 44.00, shift: -0.1939 },
  b06: { fov: 53.31, shift: -0.1829 },
  b07: { fov: 45.80, shift: -0.1782 },
  b08: { fov: 48.16, shift: -0.1318 },
  b09: { fov: 50.19, shift: -0.1680 },
  b10: { fov: 46.98, shift: -0.0708 },
  b11: { fov: 44.00, shift: -0.0767 },
  b12: { fov: 44.00, shift: -0.1392 },
  b13: { fov: 44.00, shift: -0.1314 },
  b14: { fov: 44.00, shift: -0.1730 },
  b15: { fov: 56.35, shift: -0.1822 },
  b16: { fov: 44.00, shift: -0.0532 },
  b17: { fov: 44.00, shift: -0.1261 },
};
export const BEATS: BeatSpec[] = RAW.map((b) => (FIT[b.id] ? { ...b, cam: { ...b.cam, ...FIT[b.id] } } : b));
