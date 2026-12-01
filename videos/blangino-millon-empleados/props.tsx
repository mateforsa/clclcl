import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Look propio: fábrica de pisos y su fiesta de fin de año. Piso de mosaico calcáreo, pared oscura arriba (ahí van los subtítulos),
// guirnaldas de lamparitas. Figuras sin rostro (cabeza lisa, sin ojos). Billetes y fajos sin texto ni dibujos. Sin logos, sin texto 3D.
// `Shade`: velo pegado a la cámara que oscurece la franja de subtítulos (y 290-390 px) en todos los planos.
// Control de calidad (fuera del bundle): si window.__QCF, todo lo que no es el mundo se pinta magenta plano (máscara de objetos clave).
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
const QCF = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const Key = React.createContext(true);
const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = (q) => {
  const key = React.useContext(Key);
  if (QCF()) return key ? <meshBasicMaterial color="#ff00ff" toneMapped={false} /> : <meshBasicMaterial color="#202020" toneMapped={false} />;
  return <M {...q} />;
};
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 12, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>);
const Ball: React.FC<{ r: number; pos?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ r, pos, c, e, ei, o }) => (
  <mesh position={pos}><icosahedronGeometry args={[r, 1]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>);
const curve = (kf: [number, number][], t: number) => {
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};
export const BILL = '#6fae8c', BILL2 = '#9fd0b2', BAND = '#f1ecdc', TILE = ['#c9b79a', '#8a3b2e', '#e8e0cf', '#2f4f5e'];

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 600, a = 0.9 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(8,6,18,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'blshade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo: 'hall' (fiesta en la nave), 'plant' (nave de producción), 'old' (1966, patio de la casa al atardecer) ---------- */
export const World: React.FC<P> = ({ t, p }) => {
  const th = p.theme ?? 'hall';
  const floor = useTex((g, W, H) => {
    const s = 64; const cols = th === 'old' ? ['#b99a73', '#a8875f'] : th === 'plant' ? ['#8e8a84', '#7d7973'] : ['#c9b79a', '#6e2f26'];
    for (let y = 0; y < H / s; y++) for (let x = 0; x < W / s; x++) {
      g.fillStyle = cols[(x + y) % 2]; g.fillRect(x * s, y * s, s, s);
      if (th === 'hall') { g.fillStyle = '#e8e0cf'; g.beginPath(); g.moveTo(x * s + s / 2, y * s + 10); g.lineTo(x * s + s - 10, y * s + s / 2); g.lineTo(x * s + s / 2, y * s + s - 10); g.lineTo(x * s + 10, y * s + s / 2); g.fill(); }
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.strokeRect(x * s, y * s, s, s); }
  }, 1024, 1024, 'blfloor' + th);
  const wall = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, H, 0, 0);
    const st: [number, string][] = th === 'old' ? [[0, '#c98a52'], [0.12, '#7a4a3a'], [0.35, '#2a1a2a'], [1, '#0d0812']]
      : th === 'plant' ? [[0, '#5a5f66'], [0.12, '#3a3f48'], [0.35, '#1a1d24'], [1, '#0a0b10']] : [[0, '#4a2a5a'], [0.14, '#2a1840'], [0.35, '#140c24'], [1, '#08060e']];
    st.forEach(([f, c]) => gr.addColorStop(f, c)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (th === 'plant') { g.fillStyle = 'rgba(160,190,220,.18)'; for (let i = 0; i < 6; i++) g.fillRect(10 + i * 42, H * 0.78, 30, H * 0.08); }
  }, 256, 1024, 'blwall' + th);
  const bulbs = th === 'hall' ? Array.from({ length: 2 }, (_, r) => Array.from({ length: 15 }, (_, i) => ({ x: -3.5 + i * 0.5, y: 2.75 - r * 0.35 - Math.sin((i / 14) * PI) * 0.35, z: -2.6 + r * 0.5, c: ['#ffd36b', '#ff6bb0', '#6bd8ff', '#9dff6b'][(i + r) % 4] }))).flat() : [];
  return (
    <group>
      <Key.Provider value={false}>
        <fog attach="fog" args={[th === 'old' ? '#3a2a2a' : '#1a1428', 10, 26]} />
        <mesh position={[0, 6, -3.3]}><planeGeometry args={[12, 12]} /><meshBasicMaterial map={wall} toneMapped={false} fog={false} /></mesh>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.001, 2.7]}><planeGeometry args={[12, 12]} /><meshStandardMaterial map={floor} roughness={0.9} /></mesh>
        {bulbs.map((b, i) => <Ball key={i} r={0.045} pos={[b.x, b.y, b.z]} c={b.c} e={b.c} ei={0.9 + 0.3 * Math.sin(t * 3 + i)} />)}
        <hemisphereLight args={[th === 'old' ? '#ffd9b0' : '#e8e0ff', '#5a4a3a', 0.6]} />
        <directionalLight position={[-3, 6, 4]} intensity={0.7} color={th === 'old' ? '#ffcf9a' : '#fff3e0'} />
        <pointLight position={[0, 2.4, 1.5]} intensity={th === 'hall' ? 0.8 : 0.3} distance={8} color="#ffcf8a" />
        {!QCF() && !p.noShade && <Shade y1={p.shadeY ?? 600} a={p.shadeA ?? 0.92} />}
      </Key.Provider>
    </group>
  );
};

/* ---------- Figura sin rostro. seq = [[t, pose], ...] con transición de 0,3 s (sin saltos). sit = sentada (silla de ruedas) ---------- */
const armsOf = (pose: string, t: number, ph: number): { aL: V3; aR: V3 } => {
  const sway = Math.sin((t + ph) * 2.2), w = Math.sin((t + ph) * 8);
  if (pose === 'cheer') return { aL: [0, 0, -2.6 - w * 0.15], aR: [0, 0, 2.6 + w * 0.15] };
  if (pose === 'clap') return { aL: [-1.25, 0, -0.35 + w * 0.25], aR: [-1.25, 0, 0.35 - w * 0.25] };
  if (pose === 'mic') return { aL: [0, 0, -0.1 - sway * 0.03], aR: [-2.2, 0, 0.35] };
  if (pose === 'point') return { aL: [0, 0, -0.1], aR: [-1.45 + sway * 0.04, 0, 0.15] };
  if (pose === 'hold') return { aL: [-1.0, 0, -0.25], aR: [-1.0, 0, 0.25] };
  if (pose === 'build') return { aL: [-0.9 + w * 0.3, 0, -0.2], aR: [-0.9 - w * 0.3, 0, 0.2] };
  if (pose === 'sad') return { aL: [0.1, 0, -0.05], aR: [0.1, 0, 0.05] };
  if (pose === 'wave') return { aL: [0, 0, -0.1], aR: [0, 0, 2.5 + w * 0.3] };
  if (pose === 'phone') return { aL: [-1.3, 0, -0.1], aR: [0, 0, 0.1 + sway * 0.03] };
  return { aL: [0, 0, -0.1 - sway * 0.03], aR: [0, 0, 0.1 + sway * 0.03] };
};
export const Fig: React.FC<P> = ({ t, p }) => {
  const seq: [number, string][] = p.seq ?? [[0, p.pose ?? 'idle']]; const ph = p.ph ?? 0;
  let i = 0; for (let j = 0; j < seq.length; j++) if (t >= seq[j][0]) i = j;
  let q = armsOf(seq[i][1], t, ph);
  if (i > 0) { const k = eio((t - seq[i][0]) / 0.3); const a = armsOf(seq[i - 1][1], t, ph); const m = (x: V3, y: V3): V3 => [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)]; q = { aL: m(a.aL, q.aL), aR: m(a.aR, q.aR) }; }
  const { shirt = '#3a7bd5', pants = '#2a2a3a', skin = '#d6a77f', hair = '#3a2a1a', sit = false, tie, mic, fajo } = p;
  const hop = seq[i][1] === 'cheer' ? Math.abs(Math.sin((t + ph) * 7)) * 0.08 * (sit ? 0 : 1) : 0;
  const legR = sit ? -1.5 : 0; const y0 = sit ? -0.25 : 0;
  return (
    <group position={[0, y0 + hop, 0]}>
      {[-1, 1].map((sd) => <group key={sd} position={[0.12 * sd, 0.7, 0]} rotation={[legR, 0, 0]}>
        <B s={[0.17, 0.7, 0.19]} pos={[0, -0.35, 0]} c={pants} /><B s={[0.18, 0.09, 0.26]} pos={[0, -0.68, 0.04]} c="#1a1410" /></group>)}
      <group position={[0, 0.7, 0]}>
        <B s={[0.52, 0.62, 0.29]} pos={[0, 0.32, 0]} c={shirt} />
        {tie && <B s={[0.08, 0.4, 0.02]} pos={[0, 0.38, 0.15]} c={tie} />}
        <group position={[-0.33, 0.58, 0]} rotation={q.aL}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} />
          {seq[i][1] === 'phone' && <B s={[0.1, 0.2, 0.02]} pos={[0, -0.62, 0.06]} rot={[PI / 2, 0, 0]} c="#1c1f26" />}</group>
        <group position={[0.33, 0.58, 0]} rotation={q.aR}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} />
          {mic && <group position={[0, -0.6, 0.02]}><Cyl r={0.025} h={0.16} c="#222" /><Ball r={0.045} pos={[0, -0.1, 0]} c="#555" /></group>}
          {fajo && <group position={[0, -0.6, 0.1]} rotation={[0, 0, PI / 2]}><Fajo t={t} tt={1} p={{}} /></group>}</group>
        <group position={[0, 0.84, 0]}>
          <B s={[0.37, 0.36, 0.34]} c={skin} />
          <B s={[0.39, 0.12, 0.36]} pos={[0, 0.2, -0.005]} c={hair} />
        </group>
      </group>
    </group>
  );
};

/* ---------- Grupo de figuras: n en área, poses por grupo; `win` = índices que festejan desde `winAt` ---------- */
const SHIRTS = ['#3a7bd5', '#d94f4f', '#e0a93a', '#3fae6b', '#8a5ad6', '#e0e0e0', '#2fb3b3', '#d0703a'];
const HAIRS = ['#2a1a10', '#4a3020', '#1a1410', '#7a5a3a', '#bfbfbf'];
const SKINS = ['#d6a77f', '#c08a60', '#e2b896', '#a8744e'];
export const Party: React.FC<P> = ({ t, p }) => {
  const { n = 12, area = [3, 1.5], seed = 3, seq = [[0, 'idle']], face = 0, sc = 0.8, win = [], winSeq, cols, gap } = p;
  const list = React.useMemo(() => { const r = rnd(seed); return Array.from({ length: n }, (_, i) => {
    const x = cols ? ((i % cols) - (cols - 1) / 2) * gap[0] + (r() - 0.5) * 0.06 : (r() - 0.5) * area[0];
    const z = cols ? -Math.floor(i / cols) * gap[1] + (r() - 0.5) * 0.06 : (r() - 0.5) * area[1];
    return { x, z, sh: SHIRTS[Math.floor(r() * 8)], h: HAIRS[Math.floor(r() * 5)], sk: SKINS[Math.floor(r() * 4)], ph: r() * 3, k: 0.94 + r() * 0.1 }; }); }, [n, seed]);
  return <group>{list.map((q, i) => <group key={i} position={[q.x, 0, q.z]} rotation={[0, face, 0]} scale={sc * q.k}>
    <Fig t={t} tt={t} p={{ shirt: q.sh, hair: q.h, skin: q.sk, ph: q.ph, seq: win.includes(i) && winSeq ? winSeq : seq }} /></group>)}</group>;
};

/* ---------- Fajo de billetes sin texto: billetes verdes con faja blanca ---------- */
export const Fajo: React.FC<P> = () => (
  <group>
    <B s={[0.32, 0.07, 0.15]} pos={[0, 0.035, 0]} c={BILL} />
    <B s={[0.3, 0.004, 0.13]} pos={[0, 0.072, 0]} c={BILL2} />
    <B s={[0.06, 0.074, 0.152]} pos={[0, 0.035, 0]} c={BAND} />
  </group>
);
/* pila de fajos: `n` en filas de cols x rows, aparecen creciendo uno tras otro desde `at` en `dur` */
export const Cash: React.FC<P> = ({ t, p }) => {
  const { n = 12, cols = 3, rows = 2, at = -9, dur = 1, from = 0 } = p;
  const f = lerp(from, n, eo((t - at) / dur));
  return <group>{Array.from({ length: n }, (_, i) => { const k = clamp(f - i); if (k <= 0) return null;
    const lay = Math.floor(i / (cols * rows)), j = i % (cols * rows); const x = (j % cols - (cols - 1) / 2) * 0.34, z = (Math.floor(j / cols) - (rows - 1) / 2) * 0.17;
    return <group key={i} position={[x, lay * 0.074, z]} scale={[1, Math.max(0.01, eo(k)), 1]}><Fajo t={t} tt={0} p={{}} /></group>; })}</group>;
};
/* grilla plana de fajos (300 x 1.000.000): aparecen fila por fila */
export const Grid: React.FC<P> = ({ t, p }) => {
  const { cols = 20, rows = 15, at = 0, dur = 2, from = 0, gx = 0.36, gz = 0.2 } = p; const n = cols * rows;
  const f = lerp(from, n, eio((t - at) / dur));
  return <group>{Array.from({ length: n }, (_, i) => { const k = clamp(f - i); if (k <= 0) return null;
    return <group key={i} position={[((i % cols) - (cols - 1) / 2) * gx, 0, -Math.floor(i / cols) * gz]} scale={[1, Math.max(0.01, eo(k)), 1]}><Fajo t={t} tt={0} p={{}} /></group>; })}</group>;
};
/* montaña escalonada de fajos (300 millones): capas que crecen desde abajo */
export const Pile: React.FC<P> = ({ t, p }) => {
  const { layers = 8, base = 9, at = 0, dur = 2 } = p; const f = lerp(p.from ?? 0, layers, eo((t - at) / dur));
  return <group>{Array.from({ length: layers }, (_, l) => { const k = clamp(f - l); if (k <= 0) return null; const w = base - l;
    return <group key={l} position={[0, l * 0.074, 0]} scale={[1, Math.max(0.01, eo(k)), 1]}>
      {Array.from({ length: w * Math.max(1, Math.round(w * 0.9)) }, (_, j) => { const rw = Math.max(1, Math.round(w * 0.9)); const cx = j % w, cz = Math.floor(j / w);
        return <group key={j} position={[(cx - (w - 1) / 2) * 0.33, 0, (cz - (rw - 1) / 2) * 0.16]}><Fajo t={t} tt={0} p={{}} /></group>; })}</group>; })}</group>;
};
/* columnas a escala: sueldo (2,5 M) y el millón (1 M). k = metros por millón. hl = desde cuándo se marca el 40 % en la columna del sueldo */
export const Ratio: React.FC<P> = ({ t, p }) => {
  const { k = 0.9, bars = [] } = p;
  return <group>{bars.map((b: any, i: number) => { const g = b.grow === undefined ? 1 : eo((t - b.grow) / (b.dur ?? 1)); const h = Math.max(0.005, b.v * k * g);
    const hl = b.hl !== undefined && t >= b.hl ? eo((t - b.hl) / 0.4) : 0;
    return <group key={i} position={[b.x, 0, 0]}>
      <B s={[0.5, 0.04, 0.32]} pos={[0, 0.02, 0]} c="#3b3448" />
      <B s={[0.36, h, 0.17]} pos={[0, 0.04 + h / 2, 0]} c={BILL} />
      <B s={[0.07, h, 0.175]} pos={[0, 0.04 + h / 2, 0]} c={BAND} />
      {Array.from({ length: Math.floor(h / 0.074) }, (_, j) => <B key={j} s={[0.362, 0.004, 0.172]} pos={[0, 0.04 + (j + 1) * 0.074, 0]} c="#4c8a69" />)}
      {hl > 0 && <B s={[0.36 + 0.08 * hl, 1 * k, 0.17 + 0.08 * hl]} pos={[0, 0.04 + (1 * k) / 2, 0]} c="#ffd34a" e="#ffd34a" ei={0.45 + 0.15 * Math.sin(t * 5)} o={0.55} />}
    </group>; })}</group>;
};

/* ---------- Bombo de sorteo: jaula que gira con bolillas. stop = cuándo frena; cross = cuándo crece una cruz roja delante ---------- */
export const Bombo: React.FC<P> = ({ t, p }) => {
  const { stop, cross, ball } = p; const ang = stop === undefined || t < stop ? t * 3 : stop * 3 + (1 - Math.exp(-(t - stop) * 3)) * 0.6;
  const ck = cross === undefined ? 0 : eo((t - cross) / 0.35); const bk = ball === undefined ? 0 : eio((t - ball) / 0.6);
  return (
    <group>
      {[-0.42, 0.42].map((x) => <B key={x} s={[0.06, 0.9, 0.06]} pos={[x, 0.45, 0]} c="#7a5a2a" />)}
      <B s={[1.0, 0.06, 0.4]} pos={[0, 0.03, 0]} c="#5a3f1e" />
      <group position={[0, 0.9, 0]} rotation={[ang, 0, 0]}>
        <Cyl r={0.36} h={0.7} rot={[0, 0, PI / 2]} seg={8} c="#e6c35a" e="#e6c35a" ei={0.15} o={0.35} />
        {[-0.35, 0.35].map((x) => <Cyl key={x} r={0.37} h={0.03} rot={[0, 0, PI / 2]} pos={[x, 0, 0]} seg={8} c="#c9a23a" />)}
        {Array.from({ length: 7 }, (_, i) => <Ball key={i} r={0.06} pos={[-0.2 + (i % 4) * 0.13, -0.2 + Math.floor(i / 4) * 0.12, (i % 2) * 0.1 - 0.05]} c={['#ff5a5a', '#5ab0ff', '#ffffff', '#ffd34a'][i % 4]} />)}
      </group>
      {ball !== undefined && t >= ball && <Ball r={0.07} pos={[lerp(0.42, 0.9, bk), 0.9 - Math.sin(bk * PI) * -0.25 - bk * 0.83, 0.2]} c="#ffd34a" e="#ffd34a" ei={0.6} />}
      {ck > 0 && [1, -1].map((s) => <B key={s} s={[1.25 * ck, 0.13, 0.06]} pos={[0, 0.9, 0.5]} rot={[0, 0, s * 0.78]} c="#ff3b4e" e="#ff3b4e" ei={0.5} />)}
    </group>
  );
};

/* ---------- Escenario con mesa larga y torta con velas (sin números) ---------- */
export const Stage: React.FC<P> = ({ t, p }) => (
  <group>
    <B s={[p.w ?? 3.2, 0.3, p.d ?? 1.4]} pos={[0, 0.15, 0]} c="#3a2a4a" />
    <B s={[p.w ?? 3.2, 0.04, 0.05]} pos={[0, 0.3, (p.d ?? 1.4) / 2]} c="#ffd36b" e="#ffd36b" ei={0.8} />
    {p.stand && <group position={p.stand}><Cyl r={0.15} h={0.03} pos={[0, 0.315, 0]} c="#222" /><Cyl r={0.018} h={1.2} pos={[0, 0.9, 0]} c="#333" /></group>}
  </group>
);
export const Cake: React.FC<P> = ({ t }) => (
  <group>
    <Cyl r={0.08} h={0.75} pos={[0, 0.375, 0]} c="#e0d6c8" /><Cyl r={0.5} h={0.04} pos={[0, 0.77, 0]} c="#d8d0c0" />
    <Cyl r={0.38} h={0.22} pos={[0, 0.9, 0]} c="#f4e6d0" /><Cyl r={0.28} h={0.18} pos={[0, 1.1, 0]} c="#e8b0c8" />
    {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * PI * 2; return <group key={i} position={[Math.cos(a) * 0.18, 1.19, Math.sin(a) * 0.18]}>
      <Cyl r={0.018} h={0.14} pos={[0, 0.07, 0]} c="#ffffff" /><Ball r={0.03 + 0.006 * Math.sin(t * 12 + i)} pos={[0, 0.17, 0]} c="#ffb52e" e="#ffb52e" ei={1.2} /></group>; })}
  </group>
);
export const Tables: React.FC<P> = ({ p }) => (
  <group>{(p.xs ?? [-1.2, 1.2]).map((x: number, i: number) => <group key={i} position={[x, 0, 0]}>
    <B s={[1.1, 0.05, 0.6]} pos={[0, 0.74, 0]} c="#f2efe6" /><B s={[1.12, 0.4, 0.62]} pos={[0, 0.53, 0]} c="#e6e0d0" />
    {[-0.3, 0, 0.3].map((z, j) => <Cyl key={j} r={0.035} h={0.16} pos={[-0.35 + j * 0.35, 0.85, 0.05]} c={['#c0392b', '#f5d76e', '#7fb3d5'][j]} o={0.85} />)}</group>)}</group>
);

/* ---------- Reloj de pared sin números: agujas que llegan a las 12 en `at` ---------- */
export const Clock: React.FC<P> = ({ t, p }) => {
  const k = eio((t - (p.from ?? 0)) / ((p.at ?? 1) - (p.from ?? 0))); const mn = lerp(-0.9, 0, k), hr = lerp(-0.08, 0, k); const glow = t >= (p.at ?? 1) ? 0.6 : 0;
  return (
    <group>
      <Cyl r={0.62} h={0.08} rot={[PI / 2, 0, 0]} seg={24} c="#f4efe2" e="#ffd36b" ei={glow} />
      <Cyl r={0.66} h={0.06} rot={[PI / 2, 0, 0]} pos={[0, 0, -0.02]} seg={24} c="#2a2a3a" />
      {Array.from({ length: 12 }, (_, i) => <B key={i} s={[0.04, i % 3 ? 0.07 : 0.13, 0.02]} pos={[Math.sin((i / 12) * PI * 2) * 0.52, Math.cos((i / 12) * PI * 2) * 0.52, 0.05]} rot={[0, 0, -(i / 12) * PI * 2]} c="#2a2a3a" />)}
      <group rotation={[0, 0, -hr * PI * 2]} position={[0, 0, 0.06]}><B s={[0.06, 0.3, 0.02]} pos={[0, 0.15, 0]} c="#1a1a24" /></group>
      <group rotation={[0, 0, -mn * PI * 2]} position={[0, 0, 0.08]}><B s={[0.04, 0.46, 0.02]} pos={[0, 0.23, 0]} c="#d93a3a" /></group>
      <Ball r={0.04} pos={[0, 0, 0.1]} c="#1a1a24" />
    </group>
  );
};
/* ---------- Celular grande: barra de saldo que se llena en `at` y tilde verde (sin texto) ---------- */
export const Phone: React.FC<P> = ({ t, p }) => {
  const k = eo((t - (p.at ?? 0)) / 0.8); const ok = p.ok !== undefined && t >= p.ok ? eo((t - p.ok) / 0.3) : 0;
  return (
    <group>
      <B s={[0.9, 1.7, 0.08]} c="#1c1f26" />
      <B s={[0.8, 1.55, 0.01]} pos={[0, 0, 0.045]} c="#10243a" e="#10243a" ei={0.4} />
      <B s={[0.6, 0.12, 0.01]} pos={[0, 0.5, 0.052]} c="#2a4058" />
      <B s={[0.6 * Math.max(0.02, k), 0.12, 0.012]} pos={[-0.3 + 0.3 * Math.max(0.02, k), 0.5, 0.056]} c="#3ee07a" e="#3ee07a" ei={0.7} />
      {[0.25, 0.08, -0.09].map((y, i) => <B key={i} s={[0.6, 0.05, 0.01]} pos={[0, y, 0.052]} c="#22364c" />)}
      {ok > 0 && <group position={[0, -0.38, 0.06]} scale={[ok, ok, ok]}><Cyl r={0.2} h={0.02} rot={[PI / 2, 0, 0]} c="#3ee07a" e="#3ee07a" ei={0.6} />
        <B s={[0.06, 0.13, 0.02]} pos={[-0.05, -0.02, 0.02]} rot={[0, 0, 0.8]} c="#fff" /><B s={[0.06, 0.24, 0.02]} pos={[0.05, 0.02, 0.02]} rot={[0, 0, -0.6]} c="#fff" /></group>}
    </group>
  );
};

/* ---------- Casa de 1966 (sin carteles) y galpón de 25 m2 que se levanta hilada por hilada ---------- */
export const House: React.FC<P> = () => (
  <group>
    <B s={[2.2, 1.5, 1.4]} pos={[0, 0.75, 0]} c="#d9c3a0" />
    <mesh position={[0, 1.78, 0]} rotation={[0, PI / 4, 0]}><coneGeometry args={[1.45, 0.6, 4]} /><Mat c="#8a3b2e" /></mesh>
    <B s={[0.42, 0.85, 0.04]} pos={[-0.4, 0.43, 0.71]} c="#5a3a22" />
    <B s={[0.5, 0.42, 0.04]} pos={[0.5, 0.9, 0.71]} c="#ffd38a" e="#ffb04a" ei={0.6} />
  </group>
);
export const Shed: React.FC<P> = ({ t, p }) => {
  // 5 x 5 m a escala de las figuras; muros de 1,8 m en 9 hiladas que suben entre `at` y `at+dur`; techo al final
  const { at = 0, dur = 3, roof } = p; const H = 1.8, N = 9; const f = lerp(p.from ?? 0, N, eio((t - at) / dur));
  const walls: [number, number, number, number][] = [[0, -2.5, 5, 0.2], [-2.5, 0, 0.2, 5], [2.5, 0, 0.2, 5]];
  const rk = roof === undefined ? 0 : eo((t - roof) / 0.5);
  return <group>
    <B s={[5.2, 0.04, 5.2]} pos={[0, 0.02, 0]} c="#9a8f80" />
    {walls.map(([x, z, w, d], i) => <group key={i}>{Array.from({ length: N }, (_, r) => { const k = clamp(f - r); if (k <= 0) return null;
      return <B key={r} s={[w, (H / N) * eo(k) - 0.01, d]} pos={[x, r * (H / N) + ((H / N) * eo(k)) / 2, z]} c={r % 2 ? '#b0553a' : '#c0653f'} />; })}</group>)}
    {rk > 0 && <B s={[5.4, 0.08, 5.4 * rk]} pos={[0, H + 0.04, -2.7 + 2.7 * rk]} c="#8d96a1" />}
  </group>;
};
/* pila de mosaicos (baldosas) sobre una mesa de trabajo, crecen de a una */
export const Tiles: React.FC<P> = ({ t, p }) => {
  const { n = 10, at = 0, dur = 2, cols = 2, table = true } = p; const f = lerp(p.from ?? 0, n, eo((t - at) / dur)); const y0 = table ? 0.78 : 0;
  return <group>
    {table && <><B s={[1.1, 0.06, 0.6]} pos={[0, 0.75, 0]} c="#7a5a3a" />{[[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]].map(([x, z], i) => <B key={i} s={[0.06, 0.72, 0.06]} pos={[x, 0.36, z]} c="#5a3f28" />)}</>}
    {Array.from({ length: n }, (_, i) => { const k = clamp(f - i); if (k <= 0) return null; const c = i % cols, l = Math.floor(i / cols);
      return <group key={i} position={[(c - (cols - 1) / 2) * 0.3, y0 + l * 0.035, 0]} scale={[1, Math.max(0.01, eo(k)), 1]}>
        <B s={[0.26, 0.03, 0.26]} pos={[0, 0.015, 0]} c={TILE[(i + l) % 4]} /><B s={[0.12, 0.002, 0.12]} pos={[0, 0.031, 0]} rot={[0, PI / 4, 0]} c={TILE[(i + l + 2) % 4]} /></group>; })}
  </group>;
};

/* ---------- Nave de producción: cinta con baldosas que avanzan y pallets que se llenan ---------- */
export const Line: React.FC<P> = ({ t, p }) => {
  const { len = 4, speed = 0.8 } = p; const step = 0.36; const n = Math.ceil(len / step);
  return <group>
    <B s={[len, 0.1, 0.5]} pos={[0, 0.7, 0]} c="#3a3f48" />
    {[-len / 2 + 0.1, 0, len / 2 - 0.1].map((x, i) => <B key={i} s={[0.08, 0.65, 0.4]} pos={[x, 0.33, 0]} c="#2a2e36" />)}
    {Array.from({ length: n }, (_, i) => { const x = (((i * step + t * speed) % len) + len) % len - len / 2; const edge = clamp((len / 2 - Math.abs(x)) / 0.2);
      return <group key={i} position={[x, 0.76, 0]} scale={[edge, Math.max(0.01, edge), edge]}><B s={[0.28, 0.03, 0.28]} c={TILE[i % 4]} /><B s={[0.12, 0.002, 0.12]} pos={[0, 0.016, 0]} rot={[0, PI / 4, 0]} c={TILE[(i + 2) % 4]} /></group>; })}
  </group>;
};
export const Pallets: React.FC<P> = ({ t, p }) => {
  const { n = 6, cols = 3, at = 0, dur = 2, max = 12, gap = [0.9, 0.9] } = p;
  return <group>{Array.from({ length: n }, (_, i) => { const x = ((i % cols) - (cols - 1) / 2) * gap[0], z = -Math.floor(i / cols) * gap[1];
    const h = Math.round(lerp(p.from ?? 2, max, eo((t - at - i * 0.12) / dur)));
    return <group key={i} position={[x, 0, z]}><B s={[0.7, 0.1, 0.7]} pos={[0, 0.05, 0]} c="#9a7a52" />
      <B s={[0.62, Math.max(0.001, h * 0.05), 0.62]} pos={[0, 0.1 + (h * 0.05) / 2, 0]} c={TILE[i % 4]} />
      {Array.from({ length: h }, (_, j) => <B key={j} s={[0.625, 0.004, 0.625]} pos={[0, 0.1 + (j + 1) * 0.05, 0]} c="#00000055" o={0.5} />)}</group>; })}</group>;
};
/* edificio de la fábrica (sin carteles): nave con techo en diente de sierra */
export const Factory: React.FC<P> = ({ t }) => (
  <group>
    <B s={[3.4, 1.6, 1.6]} pos={[0, 0.8, 0]} c="#b9b2a6" />
    {[-1.275, -0.425, 0.425, 1.275].map((x, i) => <group key={i} position={[x, 1.6, 0]}><mesh position={[0, 0.22, 0]} rotation={[0, 0, 0]}><boxGeometry args={[0.85, 0.44, 1.6]} /><Mat c="#8d96a1" /></mesh>
      <B s={[0.02, 0.3, 1.5]} pos={[0.41, 0.2, 0]} c="#ffe6a0" e="#ffd36b" ei={0.5} /></group>)}
    <B s={[0.8, 0.9, 0.04]} pos={[-0.9, 0.45, 0.81]} c="#4a4f57" />
    {[0.3, 1.1].map((x) => <B key={x} s={[0.5, 0.35, 0.04]} pos={[x, 1.0, 0.81]} c="#ffd38a" e="#ffb04a" ei={0.5} />)}
    <Cyl r={0.12} h={1.4} pos={[1.4, 2.3, -0.5]} c="#7a7f88" />
    {[0, 1, 2].map((i) => { const ph = ((t * 0.35 + i / 3) % 1); return <Ball key={i} r={0.1 + ph * 0.12} pos={[1.4 + ph * 0.2, 3.05 + ph * 0.55, -0.5]} c="#d8d8d8" o={0.5 * (1 - ph)} />; })}
  </group>
);
/* silla de ruedas (la figura va sentada encima con sit:true, asiento a 0,45 m) */
export const Chair: React.FC<P> = () => (
  <group>
    <B s={[0.5, 0.06, 0.48]} pos={[0, 0.42, 0.02]} c="#2a2a34" />
    <B s={[0.5, 0.55, 0.05]} pos={[0, 0.72, -0.22]} c="#2a2a34" />
    {[-1, 1].map((s) => <group key={s}><Cyl r={0.3} h={0.04} rot={[0, 0, PI / 2]} pos={[s * 0.29, 0.3, -0.05]} seg={16} c="#8d96a1" />
      <Cyl r={0.07} h={0.03} rot={[0, 0, PI / 2]} pos={[s * 0.22, 0.07, 0.28]} seg={10} c="#444" />
      <B s={[0.04, 0.04, 0.45]} pos={[s * 0.27, 0.62, 0.0]} c="#8d96a1" /></group>)}
    <B s={[0.4, 0.03, 0.14]} pos={[0, 0.1, 0.62]} c="#444" />
    <B s={[0.03, 0.34, 0.03]} pos={[-0.12, 0.27, 0.5]} rot={[0.45, 0, 0]} c="#8d96a1" /><B s={[0.03, 0.34, 0.03]} pos={[0.12, 0.27, 0.5]} rot={[0.45, 0, 0]} c="#8d96a1" />
  </group>
);
/* globo de chat con arroba hecha de anillos (sin letras) que sale de un celular */
export const Bubble: React.FC<P> = ({ t, tt }) => {
  const k = eo(tt / 0.4);
  return <group scale={[1, Math.max(0.01, k), 1]}>
    <B s={[0.9, 0.55, 0.06]} c="#ffffff" />
    <mesh position={[-0.25, -0.32, 0]} rotation={[0, 0, PI / 4]}><boxGeometry args={[0.16, 0.16, 0.06]} /><Mat c="#ffffff" /></mesh>
    {[0, 1, 2].map((i) => <Ball key={i} r={0.05} pos={[-0.2 + i * 0.2, 0.0 + Math.max(0, Math.sin(t * 6 - i)) * 0.05, 0.05]} c="#3a7bd5" />)}
  </group>;
};

export const EXTRA = { world: World, fig: Fig, party: Party, fajo: Fajo, cash: Cash, grid: Grid, pile: Pile, ratio: Ratio, bombo: Bombo, stage: Stage, cake: Cake,
  tables: Tables, clock: Clock, phone: Phone, house: House, shed: Shed, tiles: Tiles, line: Line, pallets: Pallets, factory: Factory, chair: Chair, bubble: Bubble };
