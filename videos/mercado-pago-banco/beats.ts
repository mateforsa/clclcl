import type { BeatSpec } from '../../src/Beat';
import timing from './timing.json';

// Video suelto (no es serie). Look propio: oficina de noche (baldosas pizarra, pared azul noche).
// Imagen que abre y cierra: el celular con la billetera (izquierda) y el edificio de banco (derecha).
// Textos 2D = solo los de "## Placas por plano" (tags, sin pill, borde inferior <= 1450 px, fuente >= 20 px). Sin carteles 3D, sin logos.
// El 3D entra con grow (o fundido): nunca con pop. Muñecos sin rasgos.
// Anclas: todas con W() = palabra EXACTA del timing (sin choques por prefijo: "de", "no", "los", "sueldos").
const PANEL = 'rgba(10,14,24,.9)';
const fit = (text: string, max: number, px = 760) => Math.min(max, Math.floor(px / (text.length * 0.72)));
const P1 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 69.8, color: PANEL, size: Math.max(20, fit(text, 46)), ...o });
const P2 = (text: string, at: any, o: any = {}) => ({ type: 'tag' as const, text, at, x: 46, y: 73.0, color: PANEL, size: Math.max(20, fit(text, 40)), ...o });

const B = (timing as any).beats as { id: string; start: number; end: number; words: { w: string; s: number; e: number }[] }[];
const DUR = (id: string) => { const i = B.findIndex((x) => x.id === id); const e = B[i + 1] ? B[i + 1].start : (timing as any).duration; return e - B[i].start; };
/** at negativo = medio segundo antes del inicio del plano: la placa ya está entera en el cuadro 0 */
const PRE = (id: string) => -(DUR(id) + 0.5);
/** segundos desde el inicio del plano hasta la palabra EXACTA `word` (n-ésima aparición) */
const W = (id: string, word: string, nth = 1): number => {
  const b = B.find((x) => x.id === id)!; let k = nth;
  for (const w of b.words) if (w.w === word && --k === 0) return w.s - b.start;
  throw new Error(`[${id}] no está "${word}"`);
};

const WORLD = (p: any = {}) => ({ type: 'world', p });
const SH = -0.08;
const G = 'grow' as const;

export const BEATS: BeatSpec[] = [
  // 1. Mercado Pago ya puede ser banco.
  { id: 'b01', set: 'room', cam: { from: [0.3, 2.3, 7.9], to: [0, 2.15, 7.2], look: [0, 0.95, 0], fov: 44, shift: SH }, keywords: ['banco.'],
    actors: [WORLD(),
      { type: 'phone', pos: [-0.85, 0, 0], rot: [0, 0.25, 0], s: 0.85, p: { bank: W('b01', 'banco.') } },
      { type: 'bank', pos: [0.85, 0, -0.4], rot: [0, -0.2, 0], s: 0.75, p: { lit: W('b01', 'banco.') } },
      { type: 'halo', pos: [0.85, 0, -0.4], p: { r: 0.95, at: W('b01', 'banco.') } },
    ],
    overlays: [P1('MERCADO PAGO YA PUEDE SER BANCO', PRE('b01'))] },

  // 2. El 1 de diciembre de 2026 confirmó la licencia del Banco Central.
  { id: 'b02', set: 'room', cam: { from: [-0.5, 2, 6.9], to: [0, 1.9, 6.3], look: [0, 0.85, -0.3], fov: 44, shift: SH }, keywords: ['diciembre', 'licencia', 'Central.'],
    actors: [WORLD({ lamp: [0, -0.4] }),
      { type: 'bank', pos: [0.3, 0, -0.9], s: 0.95, p: { lit: W('b02', 'Banco') } },
      { type: 'cert', pos: [-0.95, 0, 0.1], rot: [0, 0.35, 0], s: 0.95, at: W('b02', 'confirmó'), enter: G, p: { seal: W('b02', 'licencia') } },
    ],
    overlays: [P1('1/12/2026', W('b02', '1')), P2('LICENCIA DEL BANCO CENTRAL', W('b02', 'licencia'))] },

  // 3. Hasta ahora era una billetera virtual, y eso tenía límites.
  { id: 'b03', set: 'room', cam: { from: [0.4, 2, 6.1], to: [0, 1.95, 5.5], look: [0, 0.95, 0], fov: 44, shift: SH }, keywords: ['billetera', 'límites.'],
    actors: [WORLD(),
      { type: 'phone', pos: [0, 0, 0], s: 1.0, p: { glow: W('b03', 'billetera') } },
      ...[-1, 1].map((sd, j) => ({ type: 'mark', pos: [sd * 1.0, 0, 0.35] as any, s: 0.8, at: W('b03', 'límites.') + j * 0.15, p: { kind: 'x' } })),
    ],
    overlays: [P1('BILLETERA VIRTUAL', W('b03', 'billetera'))] },

  // 4. Solo podía prestar plata propia, no la de sus usuarios.
  { id: 'b04', set: 'room', cam: { from: [-0.3, 2.1, 7.3], to: [0.1, 2, 6.7], look: [0, 0.8, -0.2], fov: 44, shift: SH }, keywords: ['prestar', 'propia,', 'usuarios.'],
    actors: [WORLD(),
      { type: 'phone', pos: [-1.0, 0, -0.4], rot: [0, 0.3, 0], s: 0.75 },
      { type: 'stack', pos: [-0.25, 0, 0.1], p: { h: 0.55, grow: [W('b04', 'plata'), 0.5] } },
      { type: 'fig', pos: [0.95, 0, -0.5], rot: [0, -0.3, 0], s: 0.62, p: { shirt: '#e0703a', hair: '#1f1a17' } },
      { type: 'stack', pos: [0.95, 0, 0.25], p: { h: 0.4, gray: W('b04', 'no') } },
      { type: 'mark', pos: [0.4, 0, 0.45], s: 0.7, at: W('b04', 'no'), p: { kind: 'x' } },
    ],
    overlays: [P1('PRESTABA SOLO PLATA PROPIA', W('b04', 'prestar'))] },

  // 5. No podía tomar plazos fijos.
  { id: 'b05', set: 'room', cam: { from: [0.5, 1.8, 5.8], to: [0.2, 1.75, 5.3], look: [0, 0.65, 0], fov: 44, shift: SH }, keywords: ['plazos', 'fijos.'],
    actors: [WORLD(),
      { type: 'safe', pos: [-0.35, 0, -0.1], rot: [0, 0.25, 0], s: 1.0, p: { spin: 0 } },
      { type: 'mark', pos: [0.8, 0, 0.25], s: 0.85, at: W('b05', 'plazos'), p: { kind: 'x' } },
    ],
    overlays: [P1('PLAZO FIJO: NO', W('b05', 'plazos'))] },

  // 6. Y no podía recibir sueldos de forma directa.
  { id: 'b06', set: 'room', cam: { from: [-0.4, 2, 6.7], to: [0, 1.9, 6.1], look: [0, 0.85, 0], fov: 44, shift: SH }, keywords: ['sueldos', 'directa.'],
    actors: [WORLD(),
      { type: 'fig', pos: [-0.95, 0, 0], rot: [0, 0.5, 0], s: 0.7, p: { shirt: '#3fae6a', fajo: true, phase: 1 } },
      { type: 'phone', pos: [0.9, 0, -0.2], rot: [0, -0.3, 0], s: 0.8 },
      { type: 'mark', pos: [0.0, 0, 0.3], s: 0.8, at: W('b06', 'directa.'), p: { kind: 'x' } },
    ],
    overlays: [P1('SUELDO DIRECTO: NO', W('b06', 'sueldos'))] },

  // 7. Porque usa CVU, una clave virtual, y los sueldos se cobran con CBU, la clave de los bancos.
  { id: 'b07', set: 'room', cam: { from: [0, 2.2, 7.8], to: [0, 2.05, 6.9], look: [0, 0.85, -0.3], fov: 44, shift: SH }, keywords: ['CVU,', 'virtual,', 'CBU,', 'bancos.'],
    actors: [WORLD(),
      { type: 'phone', pos: [-1.05, 0, -0.9], rot: [0, 0.25, 0], s: 0.7 },
      { type: 'bank', pos: [1.0, 0, -1.1], rot: [0, -0.25, 0], s: 0.6, p: { lit: W('b07', 'CBU,') } },
      { type: 'key', pos: [-0.55, 0, 0.35], p: { c: '#27e0d8', at: W('b07', 'CVU,') } },
      { type: 'key', pos: [0.55, 0, 0.35], p: { c: '#ffb52e', at: W('b07', 'CBU,') } },
    ],
    overlays: [P1('CVU = CLAVE VIRTUAL', W('b07', 'CVU,')), P2('CBU = CLAVE DE BANCO', W('b07', 'CBU,'))] },

  // 8. Con la licencia, todo eso pasa a estar permitido.
  { id: 'b08', set: 'room', cam: { from: [-0.3, 2.3, 7.5], to: [0.2, 2.15, 6.9], look: [0, 0.95, 0], fov: 44, shift: SH }, keywords: ['licencia,', 'permitido.'],
    actors: [WORLD(),
      { type: 'phone', pos: [-0.8, 0, 0], rot: [0, 0.2, 0], s: 0.85, p: { bank: W('b08', 'licencia,') } },
      { type: 'bank', pos: [0.95, 0, -0.6], rot: [0, -0.2, 0], s: 0.7, p: { lit: W('b08', 'licencia,') } },
      ...[0, 1].map((j) => ({ type: 'mark', pos: [-0.05 + j * 0.55, 0, 0.75 - j * 0.25] as any, s: 0.6, at: W('b08', 'permitido.') + j * 0.15, p: { kind: 'ok' } })),
    ],
    overlays: [P1('LICENCIA BANCARIA', W('b08', 'licencia,'))] },

  // 9. Podrá pagar sueldos y jubilaciones, tomar plazos fijos y prestar con los depósitos de sus clientes.
  { id: 'b09', set: 'room', cam: { from: [0.4, 2.3, 7.9], to: [0, 2.2, 7.3], look: [0, 0.85, -0.4], fov: 44, shift: SH }, keywords: ['sueldos', 'jubilaciones,', 'plazos', 'prestar'],
    actors: [WORLD({ lamp: [0, -0.3] }),
      { type: 'bank', pos: [0, 0, -1.2], s: 0.8, p: { lit: 0.1 } },
      { type: 'fig', pos: [-1.05, 0, -0.1], rot: [0, 0.4, 0], s: 0.6, at: W('b09', 'sueldos'), enter: G, p: { shirt: '#2f8fd8', fajo: true } },
      { type: 'fig', pos: [-0.5, 0, 0.35], rot: [0, 0.3, 0], s: 0.56, at: W('b09', 'jubilaciones,'), enter: G, p: { shirt: '#8a64d6', hair: '#cfcfcf', fajo: true, phase: 2 } },
      { type: 'safe', pos: [1.0, 0, -0.1], rot: [0, -0.35, 0], s: 0.55, at: W('b09', 'plazos'), enter: G, p: { spin: W('b09', 'plazos') + 0.4 } },
      { type: 'stack', pos: [0.45, 0, 0.45], at: W('b09', 'depósitos'), enter: G, p: { h: 0.45 } },
    ],
    overlays: [P1('SUELDOS Y JUBILACIONES', W('b09', 'sueldos')), P2('PLAZOS FIJOS', W('b09', 'plazos'), { out: W('b09', 'prestar') }),
      P2('PRÉSTAMOS CON DEPÓSITOS', W('b09', 'prestar'))] },

  // 10. Según Infobae, serían más de 20 millones de cuentas.
  { id: 'b10', set: 'room', cam: { from: [-0.3, 2.4, 7.9], to: [0.1, 2.3, 7.3], look: [0, 0.6, -0.5], fov: 44, shift: SH }, keywords: ['Infobae,', '20 millones'],
    actors: [WORLD(),
      ...Array.from({ length: 12 }, (_, i) => { const r = Math.floor(i / 6), c = i % 6;
        return { type: 'fig', pos: [-1.35 + c * 0.54 + r * 0.27, 0, -0.3 - r * 0.8] as any, s: 0.5, at: i < 2 ? undefined : W('b10', 'más') + (i - 2) * 0.07, enter: i < 2 ? 'none' as const : G,
          p: { shirt: ['#2f8fd8', '#e0703a', '#3fae6a', '#c8475e', '#8a64d6', '#e0b13a'][i % 6], hair: ['#3a2a1a', '#1f1a17', '#6b4a2a', '#8a7a6a'][i % 4],
            skin: ['#d9a982', '#c48d68', '#e3bb96', '#a8724f'][(i * 3) % 4], phase: i * 0.7 } }; }),
    ],
    overlays: [P1('+20 MILLONES DE CUENTAS', W('b10', '20 millones')), P2('ESTIMACIÓN, SEGÚN INFOBAE', W('b10', 'Según'))] },

  // 11. Es una estimación: la empresa no dio el número exacto.
  { id: 'b11', set: 'room', cam: { from: [0.4, 2.3, 7.3], to: [0, 2.25, 7.8], look: [0, 0.6, -0.5], fov: 44, shift: SH }, keywords: ['estimación:', 'exacto.'],
    actors: [WORLD(),
      ...Array.from({ length: 12 }, (_, i) => { const r = Math.floor(i / 6), c = i % 6;
        return { type: 'fig', pos: [-1.35 + c * 0.54 + r * 0.27, 0, -0.3 - r * 0.8] as any, s: 0.5,
          p: { shirt: ['#2f8fd8', '#e0703a', '#3fae6a', '#c8475e', '#8a64d6', '#e0b13a'][i % 6], hair: ['#3a2a1a', '#1f1a17', '#6b4a2a', '#8a7a6a'][i % 4],
            skin: ['#d9a982', '#c48d68', '#e3bb96', '#a8724f'][(i * 3) % 4], phase: i * 0.7, gray: i < 2 ? undefined : W('b11', 'número') + (i % 6) * 0.06 } }; }),
    ],
    overlays: [P1('LA EMPRESA NO DIO EL NÚMERO EXACTO', W('b11', 'empresa'))] },

  // 12. Pero nada cambia de un día para el otro.
  { id: 'b12', set: 'room', cam: { from: [-0.4, 2, 6.5], to: [0, 1.95, 5.9], look: [0, 0.8, -0.3], fov: 44, shift: SH }, keywords: ['nada', 'día'],
    actors: [WORLD(),
      { type: 'months', pos: [0.15, 0, -0.6], s: 0.78, p: { first: W('b12', 'día') } },
      { type: 'phone', pos: [-0.95, 0, 0.45], rot: [0, 0.3, 0], s: 0.55 },
      { type: 'mark', pos: [0.9, 0, 0.5], s: 0.7, at: W('b12', 'cambia'), p: { kind: 'x' } },
    ],
    overlays: [P1('SIN CAMBIOS INMEDIATOS', W('b12', 'nada'))] },

  // 13. La empresa dijo que no hay cambios inmediatos para los usuarios.
  { id: 'b13', set: 'room', cam: { from: [0.4, 2, 6.5], to: [0, 1.9, 5.9], look: [0, 0.85, 0], fov: 44, shift: SH }, keywords: ['cambios', 'usuarios.'],
    actors: [WORLD(),
      { type: 'phone', pos: [-0.55, 0, -0.2], rot: [0, 0.2, 0], s: 0.85 },
      { type: 'fig', pos: [0.75, 0, 0.1], rot: [0, -0.5, 0], s: 0.7, p: { shirt: '#c8475e', skin: '#c48d68', seq: [[0, 'idle'], [W('b13', 'usuarios.'), 'hold']] } },
      { type: 'halo', pos: [0.75, 0, 0.1], p: { r: 0.4, at: W('b13', 'usuarios.') } },
    ],
    overlays: [P1('SEGÚN MERCADO PAGO:', W('b13', 'empresa')), P2('SIN CAMBIOS INMEDIATOS PARA USUARIOS', W('b13', 'cambios'))] },

  // 14. Juan Martín De la Serna, que dirige Mercado Libre, habló de 9 a 12 meses.
  { id: 'b14', set: 'room', cam: { from: [-0.4, 2.1, 7.1], to: [0.1, 2, 6.5], look: [0, 0.8, -0.3], fov: 44, shift: SH }, keywords: ['De la Serna,', '9 a 12'],
    actors: [WORLD(),
      { type: 'fig', pos: [-1.0, 0, 0.1], rot: [0, 0.45, 0], s: 0.75, p: { shirt: '#dfe7f2', pants: '#2b3140', tie: '#2a5db0', hair: '#4a4038', seq: [[0, 'idle'], [W('b14', 'habló'), 'wave'], [W('b14', 'meses.'), 'idle']] } },
      { type: 'halo', pos: [-1.0, 0, 0.1], p: { r: 0.42 } },
      { type: 'months', pos: [0.45, 0, -0.5], s: 0.72, p: { from: 9, to: 12, at: W('b14', '9 a 12') } },
    ],
    overlays: [P1('JUAN MARTÍN DE LA SERNA (MERCADO LIBRE)', W('b14', 'Juan')), P2('9 A 12 MESES', W('b14', '9 a 12'))] },

  // 15. Y la plata que ya tenés ahí no se vuelve depósito bancario sola.
  { id: 'b15', set: 'room', cam: { from: [0.3, 2.2, 7.3], to: [-0.1, 2.1, 6.7], look: [0, 0.8, -0.3], fov: 44, shift: SH }, keywords: ['plata', 'depósito'],
    actors: [WORLD(),
      { type: 'phone', pos: [-1.0, 0, -0.3], rot: [0, 0.3, 0], s: 0.75 },
      { type: 'stack', pos: [-0.35, 0, 0.35], p: { h: 0.5 } },
      { type: 'bank', pos: [1.0, 0, -0.9], rot: [0, -0.25, 0], s: 0.6 },
      { type: 'mark', pos: [0.45, 0, 0.35], s: 0.7, at: W('b15', 'no'), p: { kind: 'x' } },
    ],
    overlays: [P1('SALDO ACTUAL ≠ DEPÓSITO BANCARIO AUTOMÁTICO', W('b15', 'plata'))] },

  // 16. Los depósitos bancarios tienen garantías del sistema financiero.
  { id: 'b16', set: 'room', cam: { from: [-0.3, 2, 6.7], to: [0.1, 1.95, 6.1], look: [0, 0.85, -0.3], fov: 44, shift: SH }, keywords: ['depósitos', 'garantías'],
    actors: [WORLD({ lamp: [0, -0.2] }),
      { type: 'bank', pos: [0.35, 0, -0.9], s: 0.85, p: { lit: W('b16', 'garantías') } },
      { type: 'stack', pos: [-1.15, 0, 0.1], p: { h: 0.5 } },
      { type: 'shield', pos: [-0.2, 0, 0.55], s: 0.8, at: W('b16', 'garantías'), p: {} },
    ],
    overlays: [P1('DEPÓSITO BANCARIO: CON GARANTÍA', W('b16', 'depósitos'))] },

  // 17. Las inversiones no tienen la misma cobertura.
  { id: 'b17', set: 'room', cam: { from: [0.4, 1.9, 6.1], to: [0, 1.85, 5.5], look: [0, 0.8, 0], fov: 44, shift: SH }, keywords: ['inversiones', 'cobertura.'],
    actors: [WORLD(),
      { type: 'stack', pos: [-0.7, 0, -0.2], p: { h: 0.4 } },
      { type: 'up', pos: [-0.7, 0.4, -0.2], at: W('b17', 'inversiones'), p: { len: 0.6 } },
      { type: 'shield', pos: [0.65, 0, 0.0], s: 0.8, at: W('b17', 'misma'), p: { dim: true } },
    ],
    overlays: [P1('INVERSIÓN: NO LA MISMA COBERTURA', W('b17', 'inversiones'))] },

  // 18. Esto no es consejo financiero.
  { id: 'b18', set: 'room', cam: { from: [0, 2.4, 8.1], to: [0, 2.3, 7.6], look: [0, 0.9, -0.3], fov: 44, shift: SH }, keywords: ['consejo'],
    actors: [WORLD(),
      { type: 'phone', pos: [-0.85, 0, 0], rot: [0, 0.25, 0], s: 0.8 },
      { type: 'bank', pos: [0.85, 0, -0.5], rot: [0, -0.2, 0], s: 0.7 },
    ],
    overlays: [P1('NO ES CONSEJO FINANCIERO', 0)] },

  // 19. ¿Cobrarías tu sueldo en Mercado Pago? Contalo en los comentarios.
  { id: 'b19', set: 'room', cam: { from: [0.3, 2.2, 7.5], to: [-0.1, 2.1, 6.9], look: [0, 0.9, -0.2], fov: 44, shift: SH }, keywords: ['sueldo', 'comentarios.'],
    actors: [WORLD(),
      { type: 'phone', pos: [-1.05, 0, -0.3], rot: [0, 0.3, 0], s: 0.75, p: { bank: -1 } },
      { type: 'bank', pos: [1.05, 0, -0.8], rot: [0, -0.3, 0], s: 0.62 },
      { type: 'fig', pos: [0.0, 0, 0.3], s: 0.68, p: { shirt: '#2f8fd8', seq: [[0, 'idle'], [W('b19', 'Contalo'), 'wave']] } },
    ],
    overlays: [P1('¿COBRARÍAS TU SUELDO EN MERCADO PAGO?', 0)] },
];
