import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Look: maqueta sobre una losa oscura en el set neón sin ciudad. A la izquierda, un cohete genérico blanco en su torre de lanzamiento;
// a la derecha, una fábrica baja con techo en sierra y un auto eléctrico genérico en la puerta. Sin logos, sin carteles 3D con texto:
// los nombres van solo en placas 2D (tag). Figuras sin rasgos (cabeza lisa), todas a la misma escala (FS).
// Todo entra con crecimiento (grow interno) o fundido; nada de pop en objetos 3D. Nada atraviesa nada: los objetos que se juntan
// se acercan hasta tocarse y se frenan.
// QC (solo en el bundle de control qc.ts, nunca en el render): con window.__QCF los objetos clave se pintan magenta plano.
// Velo `Shade` (de litio-pileta-salar): pegado a la cámara, oscurece el tercio superior (franja de subtítulos).
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
export const FS = 0.22; // escala de todas las figuras (alto ~0,32)

const KeyCtx = React.createContext(false);
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = ({ c, e, ei, o }) => {
  const key = React.useContext(KeyCtx);
  if (key && qc()) return <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} transparent={o !== undefined && o < 0.05} opacity={o !== undefined && o < 0.05 ? 0 : 1} />;
  return <M c={c} e={e} ei={ei} o={o} />;
};
const Glow: React.FC<{ c: string; o?: number }> = ({ c, o }) => {
  const key = React.useContext(KeyCtx);
  if (key && qc()) return <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} />;
  return <meshBasicMaterial color={c} toneMapped={false} transparent={o !== undefined} opacity={o ?? 1} />;
};
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const GB: React.FC<{ s: V3; pos?: V3; c: string; o?: number }> = ({ s, pos, c, o }) => (
  <mesh position={pos}><boxGeometry args={s} /><Glow c={c} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 12, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Ball: React.FC<{ r: number; pos?: V3; c: string; d?: number }> = ({ r, pos, c, d = 1 }) => (
  <mesh position={pos}><icosahedronGeometry args={[r, d]} /><Mat c={c} /></mesh>
);
/** crecimiento de 0 a 1 desde `at` (sin rebote) */
const grow = (t: number, at: number | undefined, dur = 0.5) => (at === undefined ? 1 : eo((t - at) / dur));
const curve = (kf: [number, number][], t: number) => {
  if (!kf.length) return 0; if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};

export const WHITE = '#eef0f4', STEEL = '#8d96a3', DARK = '#23262d', GOLD = '#ffb52e', GOLD2 = '#c98a1c', CYAN = '#27e0d8', MAG = '#ff3ea5';
export const RED = '#d8343f', GREEN = '#36c46b', GRAY = '#7d8494';

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number; col?: string }> = ({ y1 = 640, a = 0.9, col = '10,6,28' }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 430 ? 1 : 1 - clamp((px - 430) / (y1 - 430)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(${col},${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'stshade' + y1 + a + col);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Losa de la maqueta + velo ----------  p: w, d, shadeY, shadeA */
export const World: React.FC<P> = ({ t, p }) => {
  const w = p.w ?? 5.2, d = p.d ?? 4.2;
  return (
    <group>
      <mesh position={[0, -0.06, 0]}><boxGeometry args={[w, 0.12, d]} /><M c="#1d1446" /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 0]}><planeGeometry args={[w - 0.08, d - 0.08]} /><M c="#2a1d5e" /></mesh>
      {[[0, d / 2], [0, -d / 2]].map(([x, z], i) => <mesh key={i} position={[x, 0.004, z]}><boxGeometry args={[w, 0.012, 0.03]} /><meshBasicMaterial color={i ? '#4b2fa8' : CYAN} toneMapped={false} transparent opacity={0.55 + 0.1 * Math.sin(t * 2)} /></mesh>)}
      {!p.noShade && <Shade y1={p.shadeY ?? 640} a={p.shadeA ?? 0.9} />}
    </group>
  );
};

/* ---------- Figura sin rasgos (alto 1,45 sin escalar; usar s = FS) ----------
   p: c (ropa), pose 'idle'|'spread'|'look'|'up', upAt (sube el brazo con un cartel liso), card (color del cartel), ph */
export const Figure: React.FC<P> = ({ t, p }) => {
  const c = p.c ?? '#3a4255'; const sw = Math.sin(t * 1.6 + (p.ph ?? 0)) * 0.012;
  const pose = p.pose ?? 'idle';
  const up = p.upAt !== undefined ? curve([[p.upAt, 0], [p.upAt + 0.45, 1]], t) : 0;
  const spread = p.spreadAt !== undefined ? curve([[p.spreadAt, 0], [p.spreadAt + 0.45, 1.2]], t) + (t > p.spreadAt + 0.45 ? Math.sin((t - p.spreadAt - 0.45) * 3) * 0.05 : 0) : pose === 'spread' ? 1.2 : 0;
  const head = p.lookAt !== undefined ? curve([[p.lookAt, 0], [p.lookAt + 0.5, -0.4]], t) : pose === 'look' ? -0.4 : 0;
  return (
    <group position={[0, sw, 0]}>
      <B s={[0.13, 0.62, 0.15]} pos={[-0.09, 0.31, 0]} c={'#1f2229'} />
      <B s={[0.13, 0.62, 0.15]} pos={[0.09, 0.31, 0]} c={'#1f2229'} />
      <B s={[0.38, 0.52, 0.22]} pos={[0, 0.88, 0]} c={c} />
      <group position={[-0.25, 1.1, 0]} rotation={[0, 0, -spread]}><B s={[0.09, 0.46, 0.1]} pos={[0, -0.21, 0]} c={c} /></group>
      <group position={[0.25, 1.1, 0]} rotation={[-up * 2.9, 0, spread]}>
        <B s={[0.09, 0.46, 0.1]} pos={[0, -0.21, 0]} c={c} />
        {p.upAt !== undefined && up > 0.02 && <group position={[0, -0.5, 0]} rotation={[up * 2.9, 0, 0]} scale={[1, Math.max(0.01, up), 1]}>
          <B s={[0.03, 0.42, 0.03]} pos={[0, 0.16, 0]} c={'#6b5a44'} />
          <B s={[0.36, 0.26, 0.03]} pos={[0, 0.42, 0]} c={p.card ?? '#e8e4da'} />
        </group>}
      </group>
      <group rotation={[head, 0, 0]} position={[0, 1.31, 0]}><Ball r={0.15} c={p.skin ?? '#b8957c'} /></group>
    </group>
  );
};

/* ---------- Cohete genérico + torre ----------  p: at (crece), h */
export const Rocket: React.FC<P> = ({ t, p }) => {
  const H = p.h ?? 1.9; const g = grow(t, p.at, 0.7);
  if (g <= 0.001) return null;
  const R = 0.13;
  return (
    <group scale={[1, g, 1]}>
      {/* base */}
      <B s={[0.8, 0.08, 0.8]} pos={[0, 0.04, 0]} c={'#3b3f4a'} />
      {/* torre */}
      <group position={[-0.32, 0, -0.08]}>
        {[[-0.07, -0.07], [0.07, -0.07], [-0.07, 0.07], [0.07, 0.07]].map(([x, z], i) => <B key={i} s={[0.025, H * 1.02, 0.025]} pos={[x, H * 0.51, z]} c={STEEL} />)}
        {Array.from({ length: 9 }, (_, i) => <B key={'r' + i} s={[0.16, 0.02, 0.16]} pos={[0, 0.12 + i * H * 0.11, 0]} c={'#6d7684'} />)}
        <B s={[0.2, 0.025, 0.04]} pos={[0.14, H * 0.82, 0.0]} c={'#6d7684'} />
        <B s={[0.2, 0.025, 0.04]} pos={[0.14, H * 0.55, 0.0]} c={'#6d7684'} />
      </group>
      {/* cohete */}
      <group position={[0, 0.08, 0]}>
        <Cyl r={R} h={H * 0.62} pos={[0, H * 0.31, 0]} c={WHITE} />
        <Cyl r={R * 1.005} h={0.05} pos={[0, H * 0.62, 0]} c={DARK} />
        <Cyl r={R} h={H * 0.2} pos={[0, H * 0.72, 0]} c={WHITE} />
        <mesh position={[0, H * 0.82 + 0.13, 0]}><coneGeometry args={[R, 0.26, 12]} /><Mat c={WHITE} /></mesh>
        {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, (i * PI) / 2 + PI / 4, 0]}><B s={[0.02, 0.16, 0.14]} pos={[0, 0.09, R + 0.05]} c={'#9aa1ad'} /></group>)}
      </group>
    </group>
  );
};

/* ---------- Fábrica baja con techo en sierra ----------  p: at, w, d, h */
export const Factory: React.FC<P> = ({ t, p }) => {
  const w = p.w ?? 1.3, d = p.d ?? 0.8, h = p.h ?? 0.42; const g = grow(t, p.at, 0.6);
  if (g <= 0.001) return null;
  const n = 4;
  return (
    <group scale={[1, g, 1]}>
      <B s={[w, h, d]} pos={[0, h / 2, 0]} c={'#d9dde4'} />
      <B s={[w + 0.02, 0.05, d + 0.02]} pos={[0, 0.025, 0]} c={'#8a909b'} />
      {Array.from({ length: n }, (_, i) => { const x = -w / 2 + (i + 0.5) * (w / n);
        return <group key={i} position={[x, h, 0]}>
          <mesh rotation={[0, 0, 0]} position={[0, 0.07, 0]}><boxGeometry args={[w / n - 0.02, 0.005, d]} /><Mat c={'#aab0ba'} /></mesh>
          <mesh position={[-w / n / 2 + 0.03, 0.07, 0]} rotation={[0, 0, 0]}><boxGeometry args={[0.02, 0.14, d]} /><Mat c={'#9ec9ff'} e={'#4f8fe0'} ei={0.5} /></mesh>
          <mesh position={[0.01, 0.035, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[w / n * 1.05, 0.02, d]} /><Mat c={'#b9bfc8'} /></mesh>
        </group>; })}
      {/* puerta grande y ventanas */}
      <B s={[0.36, 0.26, 0.02]} pos={[0, 0.13, d / 2 + 0.005]} c={'#3a3f4a'} />
      {[-1, 1].map((sx) => [0, 1].map((j) => <B key={sx + '-' + j} s={[0.14, 0.07, 0.02]} pos={[sx * (0.33 + j * 0.2), h * 0.62, d / 2 + 0.005]} c={'#ffd98a'} e={'#ffb84a'} ei={0.6} />))}
    </group>
  );
};

/* ---------- Auto eléctrico genérico (largo ~0,8: escala de las figuras) ----------  p: at, c */
export const Car: React.FC<P> = ({ t, p }) => {
  const g = grow(t, p.at, 0.5); if (g <= 0.001) return null; const c = p.c ?? '#c92c3a';
  return (
    <group scale={[1, g, 1]}>
      <B s={[0.8, 0.12, 0.34]} pos={[0, 0.1, 0]} c={c} />
      <B s={[0.44, 0.1, 0.3]} pos={[-0.03, 0.21, 0]} c={'#1d2533'} />
      <B s={[0.46, 0.02, 0.31]} pos={[-0.03, 0.265, 0]} c={c} />
      {[[-0.26, 0.17], [0.26, 0.17], [-0.26, -0.17], [0.26, -0.17]].map(([x, z], i) => <Cyl key={i} r={0.065} h={0.04} pos={[x, 0.065, z]} rot={[PI / 2, 0, 0]} c={'#15171c'} />)}
      <B s={[0.02, 0.03, 0.26]} pos={[0.4, 0.12, 0]} c={'#fff6d0'} e={'#fff0b0'} ei={0.8} />
    </group>
  );
};

/* ---------- Multitud de accionistas ----------
   p: cols, rows, gap, seed, upAt (levantan carteles lisos, escalonado), stagger, at (aparecen creciendo) */
export const Crowd: React.FC<P> = ({ t, p }) => {
  const cols = p.cols ?? 6, rows = p.rows ?? 3, gx = p.gx ?? 0.24, gz = p.gz ?? 0.26;
  const list = React.useMemo(() => { const r = rnd(p.seed ?? 3); const o: { x: number; z: number; c: string; ph: number; d: number }[] = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) o.push({ x: (i - (cols - 1) / 2) * gx + (j % 2) * gx * 0.4 + (r() - 0.5) * 0.04, z: -j * gz, c: ['#6f7686', '#8a8f9c', '#5c6373', '#7a8090'][Math.floor(r() * 4)], ph: r() * 6, d: r() });
    return o; }, [cols, rows, gx, gz, p.seed]);
  return (
    <group>
      {list.map((q, i) => { const g = grow(t, p.at !== undefined ? p.at + q.d * (p.stagger ?? 0.4) : undefined, 0.45); if (g <= 0.001) return null;
        return <group key={i} position={[q.x, 0, q.z]} scale={[FS, FS * g, FS]}>
          <Figure t={t} tt={0} p={{ c: q.c, ph: q.ph, upAt: p.upAt !== undefined ? p.upAt + q.d * (p.upStagger ?? 0.5) : undefined, card: p.card }} /></group>; })}
    </group>
  );
};

/* ---------- Pila de monedas ----------  p: H (alto final), at, dur, from, r, c, c2 */
export const Stack: React.FC<P> = ({ t, p }) => {
  const g = p.at !== undefined ? eio((t - p.at) / (p.dur ?? 1)) : 1; const H = p.H * lerp(p.from ?? 0, 1, g); if (H <= 0.001) return null;
  const R = p.r ?? 0.16; const step = 0.045; const n = Math.ceil(H / step);
  return <group>{Array.from({ length: n }, (_, i) => { const h = Math.min(step, H - i * step); if (h <= 0) return null;
    return <group key={i} position={[Math.sin(i * 2.1) * 0.004, i * step + h / 2, Math.cos(i * 1.7) * 0.004]}>
      <Cyl r={R} h={h * 0.82} seg={16} c={p.c ?? GOLD} /><Cyl r={R * 0.95} h={h} seg={16} c={p.c2 ?? GOLD2} /></group>; })}</group>;
};

/* ---------- Pedestal (base común de las pilas) ----------  p: w, d, at */
export const Pedestal: React.FC<P> = ({ t, p }) => {
  const g = grow(t, p.at, 0.4); if (g <= 0.001) return null;
  return <group scale={[1, g, 1]}><B s={[p.w ?? 1, 0.06, p.d ?? 0.5]} pos={[0, 0.03, 0]} c={'#3a2f6e'} />
    <GB s={[(p.w ?? 1) + 0.01, 0.012, (p.d ?? 0.5) + 0.01]} pos={[0, 0.062, 0]} c={CYAN} o={0.8} /></group>;
};

/* ---------- Cubo de un billón: 100 x 100 x 100 cubitos de un millón ----------
   p: L (lado), at (crece), hlAt (resalta el cubito de un millón) */
export const BigCube: React.FC<P> = ({ t, p }) => {
  const L = p.L ?? 1.1; const g = grow(t, p.at, 0.9);
  const tex = useTex((g2, W, H) => {
    g2.fillStyle = '#e0a42a'; g2.fillRect(0, 0, W, H); g2.strokeStyle = 'rgba(90,55,5,.55)'; g2.lineWidth = 1;
    for (let i = 0; i <= 100; i++) { const x = (i / 100) * W; g2.beginPath(); g2.moveTo(x, 0); g2.lineTo(x, H); g2.stroke(); g2.beginPath(); g2.moveTo(0, x); g2.lineTo(W, x); g2.stroke(); }
  }, 1024, 1024, 'bcube');
  const cell = L / 100; const hl = p.hlAt !== undefined ? clamp((t - p.hlAt) / 0.3) : 0;
  return (
    <group>
      {g > 0.001 && <mesh position={[0, (L * g) / 2, 0]} scale={[1, g, 1]}><boxGeometry args={[L, L, L]} />
        {qc() ? <meshBasicMaterial color="#ff00ff" toneMapped={false} /> : <meshStandardMaterial map={tex} roughness={0.8} flatShading />}</mesh>}
      {/* el cubito de un millón, en la esquina de adelante arriba, marcado con un aro cian */}
      {hl > 0 && g > 0.99 && <group position={[L / 2 - cell / 2, L - cell / 2, L / 2 - cell / 2]}>
        <mesh><boxGeometry args={[cell * 1.05, cell * 1.05, cell * 1.05]} /><meshBasicMaterial color={CYAN} toneMapped={false} /></mesh>
        <mesh position={[0, 0.0, cell * 0.6]} scale={[hl, hl, hl]}><torusGeometry args={[0.06 + Math.sin(t * 6) * 0.006, 0.008, 6, 24]} /><meshBasicMaterial color={CYAN} toneMapped={false} /></mesh>
      </group>}
    </group>
  );
};

/* ---------- Calendario de 12 casillas (sin texto) ----------  p: hl (1-12), hlAt, at */
export const Calendar: React.FC<P> = ({ t, p }) => {
  const g = grow(t, p.at, 0.5); if (g <= 0.001) return null;
  const on = p.hlAt !== undefined ? t >= p.hlAt : true; const blink = on ? 0.75 + 0.25 * Math.sin(t * 7) : 0;
  return (
    <group scale={[1, g, 1]}>
      <B s={[0.05, 0.5, 0.05]} pos={[0, 0.25, -0.02]} c={'#4a4f5c'} />
      <B s={[0.74, 0.58, 0.04]} pos={[0, 0.78, 0]} c={'#f1efe8'} />
      <B s={[0.74, 0.1, 0.045]} pos={[0, 1.02, 0.002]} c={RED} />
      {Array.from({ length: 12 }, (_, i) => { const cx = (i % 4) - 1.5, cy = Math.floor(i / 4); const isH = i + 1 === p.hl;
        return <mesh key={i} position={[cx * 0.16, 0.88 - cy * 0.13, 0.025]}><boxGeometry args={[0.13, 0.1, 0.01]} />
          {isH && on ? <Glow c={p.c ?? CYAN} o={blink} /> : <Mat c={'#c9c6bd'} />}</mesh>; })}
    </group>
  );
};

/* ---------- Diario doblado (renglones grises, sin texto) + dos pilas de acciones que se cambian de lugar ----------
   p: swapAt, at */
export const Deal: React.FC<P> = ({ t, p }) => {
  const g = grow(t, p.at, 0.5); if (g <= 0.001) return null;
  const s = p.swapAt !== undefined ? eio((t - p.swapAt) / 1.1) : 0;
  const pile = (x0: number, x1: number, zArc: number, c: string, n: number) => {
    const x = lerp(x0, x1, s), y = Math.sin(s * PI) * 0.18, z = Math.sin(s * PI) * zArc;
    return <group position={[x, y, z]}>{Array.from({ length: n }, (_, i) => <B key={i} s={[0.3, 0.018, 0.22]} pos={[Math.sin(i * 1.9) * 0.01, 0.01 + i * 0.022, 0]} c={i % 2 ? c : '#f4f1e8'} />)}</group>;
  };
  return (
    <group scale={[1, g, 1]}>
      {/* mesa */}
      <B s={[1.6, 0.05, 0.75]} pos={[0, 0.5, 0]} c={'#4a3526'} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <B key={i} s={[0.05, 0.5, 0.05]} pos={[a * 0.74, 0.25, b * 0.32]} c={'#35261b'} />)}
      <group position={[0, 0.525, 0]}>
        {/* diario */}
        <group position={[0, 0, 0.12]} rotation={[0, 0.12, 0]}>
          <B s={[0.44, 0.012, 0.3]} pos={[0, 0.006, 0]} c={'#e9e5da'} />
          <B s={[0.36, 0.004, 0.05]} pos={[0, 0.014, -0.1]} c={'#3b3b3b'} />
          {Array.from({ length: 6 }, (_, i) => <B key={i} s={[0.16, 0.003, 0.012]} pos={[-0.09, 0.014, -0.04 + i * 0.03]} c={'#9a978d'} />)}
          <B s={[0.15, 0.003, 0.12]} pos={[0.1, 0.014, 0.0]} c={'#8f9aa8'} />
        </group>
        {pile(-0.55, 0.55, -0.22, '#8fd3c8', 6)}
        {pile(0.55, -0.55, 0.0, '#f2b6c9', 6)}
      </group>
    </group>
  );
};

/* ---------- 100 acciones en el piso: se encienden hasta pasar la línea del 50 % ----------
   p: litAt, lit (cuántas), dur, at */
export const Shares: React.FC<P> = ({ t, p }) => {
  const g = grow(t, p.at, 0.5); if (g <= 0.001) return null;
  const k = p.litAt !== undefined ? Math.floor((p.lit ?? 51) * clamp((t - p.litAt) / (p.dur ?? 1.2))) : 0;
  const sp = 0.105;
  return (
    <group scale={[1, g, 1]}>
      {Array.from({ length: 100 }, (_, i) => { const col = i % 10, row = Math.floor(i / 10);
        const x = (col - 4.5) * sp + (row >= 5 ? 0.06 : -0.06) * 0, z = (row - 4.5) * sp * 0.8;
        const idx = col * 10 + row; const on = idx < k;
        return <B key={i} s={[0.085, 0.03, 0.07]} pos={[x + (col >= 5 ? 0.04 : -0.04), 0.015, z]} c={on ? GREEN : '#4b4f61'} e={on ? '#1f9a4c' : undefined} ei={0.5} />; })}
      {/* línea del 50 % */}
      <GB s={[0.02, 0.04, 0.9]} pos={[0, 0.02, 0]} c={MAG} o={0.6 + 0.3 * Math.sin(t * 5)} />
    </group>
  );
};

/* ---------- Salto en alto: dos postes y una vara que sube ----------  p: y0, y1, upAt, dur */
export const HighBar: React.FC<P> = ({ t, p }) => {
  const H = p.H ?? 1.45; const y = lerp(p.y0 ?? 0.55, p.y1 ?? 1.3, p.upAt !== undefined ? eio((t - p.upAt) / (p.dur ?? 1.2)) : 0);
  const W = p.W ?? 1.3;
  return (
    <group>
      {[-1, 1].map((s) => <group key={s} position={[s * W / 2, 0, 0]}>
        <B s={[0.18, 0.03, 0.18]} pos={[0, 0.015, 0]} c={'#3b3f4a'} />
        <B s={[0.05, H, 0.05]} pos={[0, H / 2, 0]} c={'#e8e8ea'} />
        <B s={[0.07, 0.03, 0.07]} pos={[-s * 0.035, y - 0.03, 0]} c={'#3b3f4a'} />
      </group>)}
      <mesh position={[0, y, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0.018, 0.018, W - 0.06, 8]} /><Mat c={'#ffcf3a'} e={'#ff9e1a'} ei={0.4} /></mesh>
      {/* colchoneta */}
      <B s={[W * 0.9, 0.16, 0.5]} pos={[0, 0.08, -0.4]} c={'#2f5fd0'} />
    </group>
  );
};

/* ---------- Servidor (rack) ----------  p: at */
export const Server: React.FC<P> = ({ t, p }) => {
  const g = grow(t, p.at, 0.5); if (g <= 0.001) return null;
  return (
    <group scale={[1, g, 1]}>
      <B s={[0.36, 0.7, 0.32]} pos={[0, 0.35, 0]} c={'#262a35'} />
      {Array.from({ length: 6 }, (_, i) => <group key={i}>
        <B s={[0.3, 0.07, 0.01]} pos={[0, 0.1 + i * 0.1, 0.162]} c={'#3a4050'} />
        <GB s={[0.025, 0.02, 0.012]} pos={[0.1, 0.1 + i * 0.1, 0.168]} c={Math.sin(t * 9 + i * 1.7) > 0 ? CYAN : '#1a5f5c'} />
        <GB s={[0.025, 0.02, 0.012]} pos={[0.06, 0.1 + i * 0.1, 0.168]} c={Math.sin(t * 7 + i * 2.3) > 0.3 ? '#7cff8a' : '#2a4a2e'} />
      </group>)}
    </group>
  );
};

/* ---------- Aro luminoso en el piso ----------  p: r, at, c */
export const Ring: React.FC<P> = ({ t, p }) => {
  const g = grow(t, p.at, 0.5); if (g <= 0.001) return null; const r = (p.r ?? 0.6) * g;
  return <group>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, 0]}><ringGeometry args={[r * 0.92, r, 48]} /><meshBasicMaterial color={p.c ?? CYAN} toneMapped={false} transparent opacity={0.85} /></mesh>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.011, 0]}><ringGeometry args={[r * 0.76, r * 0.8, 48]} /><meshBasicMaterial color={p.c ?? CYAN} toneMapped={false} transparent opacity={0.5} /></mesh>
  </group>;
};

/* ---------- Torta: 37 % en color ----------  p: frac, at (se llena), r */
export const Pie: React.FC<P> = ({ t, p }) => {
  const r = p.r ?? 0.5; const f = (p.frac ?? 0.37) * (p.at !== undefined ? eio((t - p.at) / 0.9) : 1);
  return (
    <group>
      <Cyl r={0.04} h={0.5} pos={[0, 0.25, 0]} c={'#4a4f5c'} />
      <group position={[0, 0.55 + r, 0]}>
        <mesh position={[0, 0, -0.03]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[r * 1.04, r * 1.04, 0.05, 40]} /><Mat c={'#1b1d26'} /></mesh>
        <mesh><circleGeometry args={[r, 48]} /><Mat c={'#565b6c'} /></mesh>
        {f > 0.003 && <mesh position={[0, 0, 0.004]}><circleGeometry args={[r, 48, PI / 2 - PI * 2 * f, PI * 2 * f]} /><Mat c={CYAN} e={'#159c96'} ei={0.4} /></mesh>}
      </group>
    </group>
  );
};

/* ---------- Tablero de votos: 100 casillas, n encendidas ----------  p: n, at (se encienden), dur */
export const Votes: React.FC<P> = ({ t, p }) => {
  const k = Math.floor((p.n ?? 56) * (p.at !== undefined ? clamp((t - p.at) / (p.dur ?? 1)) : 1));
  return (
    <group>
      <B s={[0.05, 0.5, 0.05]} pos={[0, 0.25, -0.02]} c={'#4a4f5c'} />
      <B s={[1.0, 1.0, 0.05]} pos={[0, 1.02, -0.02]} c={'#1b1d26'} />
      {Array.from({ length: 100 }, (_, i) => { const cx = i % 10, cy = Math.floor(i / 10); const on = i < k;
        return <mesh key={i} position={[(cx - 4.5) * 0.09, 0.6 + cy * 0.09, 0.01]}><boxGeometry args={[0.07, 0.07, 0.01]} />
          {on ? <Glow c={MAG} /> : <Mat c={'#3c4050'} />}</mesh>; })}
    </group>
  );
};

/* ---------- Mesa de reguladores: papel en blanco sin firma y un sello que queda en el aire ----------  p: stampAt */
export const Stamp: React.FC<P> = ({ t, p }) => {
  const a = p.stampAt !== undefined ? eo((t - p.stampAt) / 0.7) : 1; const TH = p.th ?? 0.3;
  const hover = TH + 0.2 + (1 - a) * 0.08 + Math.sin(t * 2.4) * 0.015;
  return (
    <group>
      <B s={[1.5, 0.05, 0.6]} pos={[0, TH, 0]} c={'#3d4a5c'} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <B key={i} s={[0.05, TH, 0.05]} pos={[x * 0.7, TH / 2, z * 0.25]} c={'#2a3340'} />)}
      <B s={[0.36, 0.006, 0.4]} pos={[0, TH + 0.028, 0.05]} c={'#f6f4ee'} />
      <B s={[0.22, 0.003, 0.008]} pos={[0.03, TH + 0.032, 0.2]} c={'#8a8a8a'} />
      {p.stampAt !== undefined && t >= p.stampAt && <group position={[0, hover, 0.05]} scale={[1, a, 1]}>
        <B s={[0.2, 0.05, 0.14]} pos={[0, 0.025, 0]} c={RED} />
        <Cyl r={0.025} h={0.14} pos={[0, 0.12, 0]} c={'#5b3a26'} />
        <Ball r={0.045} pos={[0, 0.21, 0]} c={'#5b3a26'} d={1} />
      </group>}
    </group>
  );
};

/* ---------- Urna con dos botones (verde y rojo), ninguno encendido ----------  p: at */
export const Ballot: React.FC<P> = ({ t, p }) => {
  const g = grow(t, p.at, 0.5); if (g <= 0.001) return null;
  return (
    <group scale={[1, g, 1]}>
      <B s={[0.5, 0.42, 0.4]} pos={[0, 0.21, 0]} c={'#d8dbe2'} />
      <B s={[0.24, 0.012, 0.04]} pos={[0, 0.425, 0]} c={'#1d2028'} />
      <B s={[0.56, 0.04, 0.3]} pos={[0, 0.5, 0.42]} c={'#2d3240'} />
      <B s={[0.05, 0.5, 0.05]} pos={[0, 0.25, 0.42]} c={'#4a4f5c'} />
      {[[-0.13, GREEN], [0.13, RED]].map(([x, c], i) => <Cyl key={i} r={0.07} h={0.04} pos={[x as number, 0.54, 0.42]} c={c as string} />)}
    </group>
  );
};

const withKey = (Cm: React.FC<P>): React.FC<P> => (props) => <KeyCtx.Provider value={true}><Cm {...props} /></KeyCtx.Provider>;

export const EXTRA = {
  world: World,
  figure: withKey(Figure), rocket: withKey(Rocket), factory: withKey(Factory), ecar: withKey(Car), shareholders: withKey(Crowd),
  stack: withKey(Stack), pedestal: withKey(Pedestal), bigcube: withKey(BigCube), cal: withKey(Calendar), deal: withKey(Deal),
  shares: withKey(Shares), highbar: withKey(HighBar), server: withKey(Server), floorring: Ring, pie: withKey(Pie), votes: withKey(Votes),
  stamp: withKey(Stamp), ballot: withKey(Ballot),
};
