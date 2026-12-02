import type { BeatSpec } from '../../src/Beat';
import { C } from '../../src/kit/math';
import timing from './timing.json';

// Video suelto. Estudio de videojuegos low-poly: una mesa a la que se suman figuras sin cara, y una ciudad absurda de colores
// (el mundo abierto). Sin logos ni texto 3D: los nombres van solo en placas 2D (tags) que repiten "## Placas por plano".
// Nada entra con `pop` ni `drop`: lo que aparece crece (`grow`). Placas: P1 y 68 %, P2 y 72,3 % (borde inferior < 1450 px).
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
const GUY = { shirt: '#3b4a8a', hair: '#15102b', skin: '#e0b48e', pants: '#241659' };
const HOUSER = { ...GUY, shirt: C.gold, hair: '#3a2a1a' };
const per = (pos: [number, number, number], p: any, o: any = {}) => ({ type: 'fig', pos, p, ...o });

export const BEATS: BeatSpec[] = [
  // 1. El cofundador de Rockstar arma equipo.
  { id: 'b01', set: 'void', cam: { from: [0.7, 2.0, 7.6], to: [0.1, 1.8, 6.8], look: [0, 0.75, 0], fov: 44, shift: -0.050 }, keywords: ['cofundador', 'equipo.'],
    actors: [WORLD,
      { type: 'table', pos: [0, 0, 0], p: {} },
      per([0, 0, -0.85], { ...HOUSER, pose: 'point' }),
      per([-1.45, 0, 0.1], { ...GUY, shirt: C.cyan, pose: 'idle' }, { rot: [0, PI / 2, 0] }),
      G('fig', [1.45, 0, 0.1], W('b01', 'arma'), { ...GUY, shirt: C.magenta, pose: 'cheer', phase: 1 }, { rot: [0, -PI / 2, 0] }),
    ],
    overlays: [P1('EL COFUNDADOR DE ROCKSTAR ARMA EQUIPO', PRE('b01'))] },

  // 2. Es Dan Houser, y dejó Rockstar en 2020.
  { id: 'b02', set: 'void', cam: { from: [-0.6, 1.7, 7.2], to: [0.1, 1.6, 6.5], look: [0, 0.85, 0], fov: 44, shift: -0.081 }, keywords: ['Dan Houser,', '2020.'],
    actors: [WORLD,
      { type: 'door', pos: [-0.8, 0, -0.4], p: { c: '#fff3c4', at: W('b02', 'dejó') - 0.3 } },
      { type: 'fig', pos: [-0.8, 0, 0.1], rot: [0, 1.2, 0], p: { ...HOUSER, pose: 'walk' }, move: { to: [0.9, 0, 0.5], at: W('b02', 'dejó'), dur: 1.8 } } as any,
    ],
    overlays: [P1('DAN HOUSER', W('b02', 'Dan Houser,')), P2('DEJÓ ROCKSTAR EN 2020', W('b02', 'dejó'))] },

  // 3. Ahora tiene su propia compañía, Absurd Ventures.
  { id: 'b03', set: 'void', cam: { from: [0.6, 1.9, 8.6], to: [0, 1.75, 7.8], look: [0, 1.0, 0], fov: 44, shift: -0.073 }, keywords: ['compañía,', 'Absurd Ventures.'],
    actors: [WORLD,
      { type: 'building', pos: [0, 0, -0.8], p: { w: 1.6, h: 2.0, d: 1.0, color: '#3b2a8a', seed: 3 } },
      per([0.3, 0, 0.6], { ...HOUSER, pose: 'cheer' }),
      G('city', [0, 0, -0.4], W('b03', 'compañía,'), { n: 2, span: 2.8, hmax: 1.2, seed: 2, depth: 0.2 }),
    ],
    overlays: [P1('ABSURD VENTURES', W('b03', 'Absurd Ventures.'))] },

  // 4. Y prepara un juego de mundo abierto, de gran presupuesto y sin título.
  { id: 'b04', set: 'void', cam: { from: [-0.8, 2.6, 8.4], to: [0.2, 2.3, 7.5], look: [0, 0.6, 0], fov: 44, shift: -0.038 }, keywords: ['mundo', 'presupuesto', 'título.'],
    actors: [WORLD,
      { type: 'pad', pos: [0, 0.75, 1.2], s: 0.9, p: {} },
      G('city', [0, 0, -0.3], W('b04', 'mundo'), { n: 7, span: 3.0, hmax: 1.6, seed: 1, depth: 0.9 }),
      G('car', [-1.3, 0, 0.6], W('b04', 'presupuesto'), { color: C.gold }, { s: 0.45, rot: [0, PI / 2, 0], move: { to: [1.3, 0, 0.6], at: W('b04', 'presupuesto'), dur: 2.0 } }),
    ],
    overlays: [P1('MUNDO ABIERTO · GRAN PRESUPUESTO', W('b04', 'mundo')), P2('SIN TÍTULO', W('b04', 'título.'))] },

  // 5. Con sátira, como Grand Theft Auto, pero fuera del mundo de Rockstar.
  { id: 'b05', set: 'void', cam: { from: [0.8, 1.5, 7.0], to: [0, 1.35, 6.3], look: [0, 0.6, 0], fov: 44, shift: -0.062 }, keywords: ['sátira,', 'Grand Theft Auto,'],
    actors: [WORLD,
      { type: 'city', pos: [0, 0, -1.0], at: PRE('b05'), enter: 'none', p: { n: 6, span: 3.2, hmax: 1.4, seed: 4, depth: 0.5 } },
      { type: 'car', pos: [1.4, 0, 0.4], rot: [0, -PI / 2, 0], s: 0.5, p: { color: C.magenta }, move: { to: [-1.4, 0, 0.4], at: 0, dur: 4.2 } } as any,
      G('fig', [-0.5, 0, 1.0], W('b05', 'sátira,'), { ...GUY, shirt: '#3ee07a', pose: 'shrug' }, { s: 0.8 }),
    ],
    overlays: [P1('SÁTIRA', W('b05', 'sátira,')), P2('FUERA DEL MUNDO DE ROCKSTAR', W('b05', 'fuera'))] },

  // 6. Pasa en el Absurdaverse, su universo de comedia, que ya tuvo cortos en el festival Netflix Is a Joke.
  { id: 'b06', set: 'void', cam: { from: [-0.6, 1.8, 7.8], to: [0.15, 1.65, 7.0], look: [0, 0.9, 0], fov: 44, shift: -0.112 }, keywords: ['Absurdaverse,', 'comedia,', 'Netflix Is a Joke.'],
    actors: [WORLD,
      { type: 'city', pos: [0, 0, -0.6], at: PRE('b06'), enter: 'none', p: { n: 5, span: 3.0, hmax: 1.3, seed: 6, depth: 0.4 } },
      G('cinema', [0, 0, 0.6], W('b06', 'cortos'), { c: C.gold }, { s: 0.75 }),
      G('seats', [0, 0, 1.5], W('b06', 'festival'), { n: 4, c: C.red }, { rot: [0, PI, 0], s: 0.8 }),
    ],
    overlays: [P1('ABSURDAVERSE', W('b06', 'Absurdaverse,')), P2('CORTOS EN NETFLIX IS A JOKE', W('b06', 'cortos'))] },

  // 7. Houser es el director creativo y el guionista principal.
  { id: 'b07', set: 'void', cam: { from: [0.6, 1.5, 7.1], to: [0, 1.4, 6.5], look: [0, 0.8, 0], fov: 44, shift: -0.081 }, keywords: ['director', 'guionista'],
    actors: [WORLD,
      { type: 'desk', pos: [0, 0, 0], p: {} },
      per([0, 0, -0.75], { ...HOUSER, pose: 'type' }),
      G('clap', [-0.5, 0.82, 0.05], W('b07', 'director'), {}, { s: 0.55, rot: [0, 0.3, 0] }),
      G('quill', [0.45, 0.82, 0.05], W('b07', 'guionista'), {}, { s: 0.6, rot: [0, -0.2, 0] }),
    ],
    overlays: [P1('HOUSER · DIRECTOR CREATIVO', W('b07', 'director')), P2('Y GUIONISTA PRINCIPAL', W('b07', 'guionista'))] },

  // 8. Y a su lado hay dos nombres de GTA.
  { id: 'b08', set: 'void', cam: { from: [-0.7, 2.2, 7.4], to: [0.1, 2.0, 6.7], look: [0, 0.7, 0], fov: 44, shift: -0.046 }, keywords: ['lado', 'GTA.'],
    actors: [WORLD,
      { type: 'table', pos: [0, 0, 0], p: { w: 2.6, glow: C.gold } },
      per([0, 0, -0.85], { ...HOUSER, pose: 'idle' }),
      G('fig', [-1.0, 0, -0.85], W('b08', 'dos'), { ...GUY, shirt: C.cyan, pose: 'idle', phase: 1 }),
      G('fig', [1.0, 0, -0.85], W('b08', 'nombres'), { ...GUY, shirt: C.magenta, pose: 'idle', phase: 2 }),
    ],
    overlays: [P1('DOS NOMBRES DE GTA', W('b08', 'dos'))] },

  // 9. Michael Unsworth, que trabajó con él en Rockstar.
  { id: 'b09', set: 'void', cam: { from: [0.7, 1.6, 7.3], to: [0.05, 1.45, 6.6], look: [0, 0.9, 0], fov: 44, shift: -0.085 }, keywords: ['Michael Unsworth,', 'trabajó'],
    actors: [WORLD,
      per([-0.5, 0, 0], { ...GUY, shirt: C.cyan, pose: 'point' }, { rot: [0, 0.5, 0] }),
      G('fig', [0.55, 0, -0.2], W('b09', 'trabajó'), { ...HOUSER, pose: 'type' }, { rot: [0, -0.4, 0] }),
      G('desk', [0.55, 0, 0.45], W('b09', 'trabajó'), {}, { s: 0.7 }),
      G('pc', [0.45, 0.55, 0.45], W('b09', 'con'), {}, { s: 0.35, rot: [0, PI, 0] }),
    ],
    overlays: [P1('MICHAEL UNSWORTH · EX ROCKSTAR', W('b09', 'Michael Unsworth,'))] },

  // 10. Y Lazlow Jones, uno de los responsables de las radios de GTA.
  { id: 'b10', set: 'void', cam: { from: [-0.6, 1.5, 7.3], to: [0.1, 1.4, 6.6], look: [0, 0.8, 0], fov: 44, shift: -0.055 }, keywords: ['Lazlow Jones,', 'responsables', 'radios'],
    actors: [WORLD,
      per([-0.6, 0, 0], { ...GUY, shirt: C.magenta, pose: 'cheer' }, { rot: [0, 0.4, 0] }),
      G('radio', [0.6, 0, 0.1], W('b10', 'uno'), { c: C.magenta }, { rot: [0, -0.3, 0], s: 0.9 }),
    ],
    overlays: [P1('LAZLOW JONES', W('b10', 'Lazlow Jones,')), P2('LAS RADIOS DE GTA', W('b10', 'radios'))] },

  // 11. El estudio lo dirige Bret Robbins, que fue director creativo de Dead Space y Call of Duty.
  { id: 'b11', set: 'void', cam: { from: [0.7, 1.9, 7.6], to: [0, 1.75, 6.9], look: [0, 0.9, 0], fov: 44, shift: -0.065 }, keywords: ['Bret Robbins,', 'Dead Space', 'Call of Duty.'],
    actors: [WORLD,
      per([0, 0, 0.2], { ...GUY, shirt: '#ff7a3d', pose: 'point' }, { rot: [0, -0.3, 0] }),
      { type: 'clap', pos: [-1.0, 0, 0.2], s: 0.7, p: {} },
      G('pad', [-0.9, 1.4, -0.5], W('b11', 'Dead Space'), {}, { s: 0.6 }),
      G('pad', [0.9, 1.4, -0.5], W('b11', 'Call of Duty.'), { c: '#3b4a8a' }, { s: 0.6 }),
    ],
    overlays: [P1('BRET ROBBINS · DIRIGE EL ESTUDIO', W('b11', 'Bret Robbins,')), P2('DEAD SPACE / CALL OF DUTY', W('b11', 'Dead Space'))] },

  // 12. Y suma gente de Naughty Dog y Rocksteady.
  { id: 'b12', set: 'void', cam: { from: [-0.6, 2.3, 7.8], to: [0.15, 2.1, 7.1], look: [0, 0.7, 0], fov: 44, shift: -0.060 }, keywords: ['Naughty Dog', 'Rocksteady.'],
    actors: [WORLD,
      { type: 'table', pos: [0, 0, 0], p: { w: 2.6 } },
      per([0, 0, -0.85], { ...HOUSER, pose: 'idle' }),
      per([-1.0, 0, -0.85], { ...GUY, shirt: C.cyan, pose: 'idle', phase: 1 }),
      per([1.0, 0, -0.85], { ...GUY, shirt: C.magenta, pose: 'idle', phase: 2 }),
      G('fig', [-1.6, 0, 0.2], W('b12', 'gente'), { ...GUY, shirt: '#3ee07a', pose: 'cheer', phase: 3 }, { rot: [0, PI / 2, 0] }),
      G('fig', [1.6, 0, 0.2], W('b12', 'Naughty Dog'), { ...GUY, shirt: '#8a6bff', pose: 'cheer', phase: 4 }, { rot: [0, -PI / 2, 0] }),
      G('fig', [-0.5, 0, 0.85], W('b12', 'Rocksteady.'), { ...GUY, shirt: '#ff7a3d', pose: 'idle', phase: 5 }, { rot: [0, PI, 0] }),
      G('fig', [0.5, 0, 0.85], W('b12', 'Rocksteady.') + 0.25, { ...GUY, shirt: '#6fc8ff', pose: 'idle', phase: 6 }, { rot: [0, PI, 0] }),
    ],
    overlays: [P1('NAUGHTY DOG · ROCKSTEADY · Y OTROS', W('b12', 'Naughty Dog'))] },

  // 13. Lo publica Smilegate, una compañía surcoreana, y es su segundo trato con Houser.
  { id: 'b13', set: 'void', cam: { from: [0.7, 1.8, 8.5], to: [0, 1.65, 7.8], look: [0, 0.8, 0], fov: 44, shift: -0.06 }, keywords: ['Smilegate,', 'surcoreana,', 'segundo'],
    actors: [WORLD,
      { type: 'globe', pos: [0, 1.6, -0.8], s: 0.6, p: {} },
      { type: 'ship', pos: [-1.6, 0, 0.6], s: 0.7, p: { c: C.red }, move: { to: [-0.35, 0, 0.6], at: 0, dur: 3.0 } } as any,
      G('fig', [1.15, 0, 0.6], W('b13', 'segundo'), { ...HOUSER, pose: 'cheer' }, { rot: [0, -0.5, 0], s: 0.85 }),
    ],
    overlays: [P1('PUBLICA SMILEGATE (COREA DEL SUR)', W('b13', 'Smilegate,')), P2('2.º TRATO', W('b13', 'segundo'))] },

  // 14. El primero fue A Better Paradise, otro mundo abierto, de ciencia ficción.
  { id: 'b14', set: 'void', cam: { from: [-0.7, 1.9, 7.6], to: [0.1, 1.75, 6.9], look: [0, 0.9, 0], fov: 44, shift: -0.062 }, keywords: ['primero', 'A Better Paradise,', 'ficción.'],
    actors: [WORLD,
      { type: 'city', pos: [0, 0, -0.9], at: PRE('b14'), enter: 'none', p: { n: 6, span: 3.2, hmax: 1.0, seed: 8, depth: 0.4 } },
      G('rocket', [0, 0.1, 0.4], W('b14', 'ciencia'), {}, { s: 0.9 }),
    ],
    overlays: [P1('TRATO 1: A BETTER PARADISE', W('b14', 'A Better Paradise,')), P2('CIENCIA FICCIÓN', W('b14', 'ciencia'))] },

  // 15. Sin fecha de salida para ninguno, los primeros detalles llegan en 2027.
  { id: 'b15', set: 'void', cam: { from: [0.6, 1.5, 6.2], to: [0, 1.4, 5.6], look: [0, 0.8, 0], fov: 44, shift: -0.088 }, keywords: ['fecha', 'detalles', '2027.'],
    actors: [WORLD,
      { type: 'hourglass', pos: [0, 0, 0], s: 1.0, p: {} },
      G('mystery', [-1.15, 0, 0.3], W('b15', 'ninguno,'), { c: C.magenta }, { s: 0.65 }),
      G('mystery', [1.15, 0, 0.3], W('b15', 'ninguno,') + 0.2, { c: C.cyan }, { s: 0.65 }),
    ],
    overlays: [P1('FECHA: SIN ANUNCIAR', W('b15', 'fecha')), P2('PRIMEROS DETALLES EN 2027', W('b15', 'primeros'))] },

  // 16. El cofundador de Rockstar ya armó equipo. El juego, todavía no se vio.
  { id: 'b16', set: 'void', cam: { from: [0.8, 2.3, 7.9], to: [0, 2.1, 7.1], look: [0, 0.7, 0], fov: 44, shift: -0.038 }, keywords: ['equipo.', 'juego,'],
    actors: [WORLD,
      { type: 'table', pos: [0, 0, 0], p: { w: 2.6, glow: C.gold } },
      per([0, 0, -0.85], { ...HOUSER, pose: 'cheer' }),
      per([-1.0, 0, -0.85], { ...GUY, shirt: C.cyan, pose: 'idle', phase: 1 }),
      per([1.0, 0, -0.85], { ...GUY, shirt: C.magenta, pose: 'idle', phase: 2 }),
      per([-1.6, 0, 0.2], { ...GUY, shirt: '#3ee07a', pose: 'idle', phase: 3 }, { rot: [0, PI / 2, 0] }),
      per([1.6, 0, 0.2], { ...GUY, shirt: '#8a6bff', pose: 'idle', phase: 4 }, { rot: [0, -PI / 2, 0] }),
      G('mystery', [0, 0.78, 0.05], W('b16', 'juego,'), { c: C.magenta }, { s: 0.45 }),
    ],
    overlays: [P1('EQUIPO: ARMADO', W('b16', 'armó')), P2('JUEGO: SIN MOSTRAR', W('b16', 'juego,'))] },

  // 17. ¿Qué esperás de un juego de Houser lejos de Rockstar? Contalo en los comentarios.
  { id: 'b17', set: 'void', cam: { from: [-0.7, 2.0, 8.2], to: [0.1, 1.85, 7.4], look: [0, 0.8, 0], fov: 44, shift: -0.062 }, keywords: ['esperás', 'comentarios.'],
    actors: [WORLD,
      { type: 'city', pos: [0, 0, -0.9], at: PRE('b17'), enter: 'none', p: { n: 7, span: 3.2, hmax: 1.5, seed: 5, depth: 0.5 } },
      { type: 'pad', pos: [0, 0.9, 0.9], s: 0.9, p: {} },
      G('fig', [-1.0, 0, 0.7], W('b17', 'Houser'), { ...HOUSER, pose: 'point' }, { rot: [0, 0.5, 0], s: 0.8 }),
    ],
    overlays: [P1('¿QUÉ ESPERÁS DE UN JUEGO DE HOUSER?', PRE('b17'))] },
];
