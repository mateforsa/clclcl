import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Look propio, sobrio: oficina low-poly de Omaha (piso de madera oscura, pared gris azulada con ventana) y, para la textil y las
// fundaciones, un patio de ladrillo al atardecer. Figuras sin rasgos (cabeza lisa, sin ojos), sin logos, sin texto 3D: nombres y
// cifras solo en placas 2D. Toda animación es función pura de t. Nada aparece con pop: crece, sube o se apila.
// Control de calidad: con window.__QCF todo lo que no es el mundo se pinta magenta y el velo `Shade` no se dibuja (máscara).
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;

const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = ({ c, e, ei, o }) =>
  qc() ? <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} /> : <M c={c} e={e} ei={ei} o={o} />;
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number }> = ({ r, r2, h, pos, rot, seg = 10, c, e, ei }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} /></mesh>
);
const Ball: React.FC<{ r: number; pos?: V3; c: string; e?: string; ei?: number; d?: number }> = ({ r, pos, c, e, ei, d = 1 }) => (
  <mesh position={pos}><icosahedronGeometry args={[r, d]} /><Mat c={c} e={e} ei={ei} /></mesh>
);
const curve = (kf: [number, number][], t: number) => {
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};

export const WOOD = '#5a3c28', WOOD2 = '#3e2a1c', PAPER = '#ece7da', GOLD = '#d9a441', GOLD2 = '#a97a26', BILL = '#7fa36b', BILL2 = '#5c7d4d';
export const BRICK = '#8c4a35', BRICK2 = '#6e3a2a', STONE = '#cfc8b8', GLASS = '#7d97ad', SUIT = '#2f3a4a', SKIN = '#b49a86';

/* ---------- Velo oscuro pegado a la cámara: la franja de subtítulos (y 290-390) siempre queda oscura ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 600, a = 0.9 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(8,10,16,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'omahashade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  if (qc()) return null;
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo: p.kind 'office' (piso de madera, pared con ventana) | 'yard' (patio de ladrillo, cielo de atardecer) ---------- */
export const World: React.FC<P> = ({ p }) => {
  const yard = p.kind === 'yard';
  const floor = useTex((g, W, H) => {
    g.fillStyle = '#4a3324'; g.fillRect(0, 0, W, H); const r = rnd(4);
    for (let y = 0; y < H; y += 32) { for (let x = -((y / 32) % 3) * 70; x < W; x += 210) { g.fillStyle = `rgba(${30 + r() * 30},${18 + r() * 16},${10 + r() * 10},.5)`; g.fillRect(x, y, 206, 30); } }
  }, 512, 512, 'omahafloor');
  const pave = useTex((g, W, H) => {
    g.fillStyle = '#6d6259'; g.fillRect(0, 0, W, H); g.strokeStyle = '#5a5049'; g.lineWidth = 3;
    for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 40) % 2 ? 0 : 40; x < W; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 40); g.stroke(); } }
  }, 512, 512, 'omahapave');
  const wall = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, H, 0, 0);
    (yard ? [[0, '#c98f6a'], [0.12, '#8a6a7c'], [0.3, '#3a3450'], [0.55, '#151826'], [1, '#090b12']] : [[0, '#3b4350'], [0.35, '#262c36'], [0.6, '#151a22'], [1, '#0a0d12']])
      .forEach(([f, c]) => gr.addColorStop(f as number, c as string));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }, 64, 512, 'omahawall' + (yard ? 'y' : 'o'));
  floor.wrapS = floor.wrapT = THREE.RepeatWrapping; floor.repeat.set(3, 3);
  return (
    <group>
      <fog attach="fog" args={[yard ? '#3a3450' : '#1a1f27', 10, 26]} />
      <mesh position={[0, 6, -3.8]}><planeGeometry args={[12, 12]} /><meshBasicMaterial map={wall} toneMapped={false} fog={false} /></mesh>
      {!yard && !p.noWindow && <group position={[p.winX ?? 1.9, 1.7, -3.75]}>
        <mesh><planeGeometry args={[1.3, 1.6]} /><meshBasicMaterial color="#6f8aa3" toneMapped={false} fog={false} /></mesh>
        {[-0.33, 0.33].map((x) => <mesh key={x} position={[x, 0, 0.01]}><planeGeometry args={[0.05, 1.6]} /><meshBasicMaterial color="#1c222b" /></mesh>)}
        <mesh position={[0, 0, 0.01]}><planeGeometry args={[1.3, 0.05]} /><meshBasicMaterial color="#1c222b" /></mesh>
      </group>}
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.003, 2]}><planeGeometry args={[12, 12]} /><meshStandardMaterial map={yard ? pave : floor} roughness={0.95} /></mesh>
      <hemisphereLight args={[yard ? '#ffd3b0' : '#dfe6f0', '#3a2a20', 0.35]} />
      {!p.noShade && <Shade y1={p.shadeY ?? 600} a={p.shadeA ?? 0.9} />}
    </group>
  );
};

/* ---------- Figura sin rasgos: p.c traje, p.hair, p.pose 'stand' | 'sit' | 'write' | 'look', p.ph ---------- */
export const Fig: React.FC<P> = ({ t, p }) => {
  const c = p.c ?? SUIT; const pose = p.pose ?? 'stand'; const sit = pose === 'sit' || pose === 'write';
  const br = Math.sin(t * 1.5 + (p.ph ?? 0)) * 0.008; const w = pose === 'write' ? Math.sin(t * 7) * 0.05 : 0;
  const head = pose === 'look' ? 0.25 : pose === 'write' ? 0.3 : 0;
  return (
    <group position={[0, sit ? -0.1 : 0, 0]}>
      {[-1, 1].map((s) => <group key={s} position={[s * 0.09, 0.62, 0]} rotation={[sit ? -1.5 : 0, 0, 0]}>
        <B s={[0.13, 0.62, 0.15]} pos={[0, -0.31, 0]} c="#22262d" /></group>)}
      {sit && [-1, 1].map((s) => <B key={'l' + s} s={[0.12, 0.34, 0.13]} pos={[s * 0.09, 0.45, 0.56]} c="#22262d" />)}
      <group position={[0, br, 0]}>
        <B s={[0.4, 0.55, 0.24]} pos={[0, 0.9, 0]} c={c} />
        <B s={[0.1, 0.12, 0.02]} pos={[0, 1.08, 0.125]} c={p.shirt ?? '#e9e6df'} />
        {[-1, 1].map((s) => <group key={s} position={[s * 0.26, 1.13, 0]} rotation={[sit ? (pose === 'write' ? -1.15 : -0.5) + (s > 0 ? w : -w) : 0, 0, s * 0.06]}>
          <B s={[0.1, 0.46, 0.11]} pos={[0, -0.22, 0]} c={c} /><B s={[0.08, 0.08, 0.09]} pos={[0, -0.48, 0]} c={SKIN} /></group>)}
        <group position={[0, 1.33, 0]} rotation={[head, 0, 0]}>
          <Ball r={0.15} c={SKIN} d={1} />
          <Ball r={0.152} pos={[0, 0.035, -0.02]} c={p.hair ?? '#d8d6d0'} d={0} />
        </group>
      </group>
    </group>
  );
};

/* ---------- Silla de oficina ---------- */
export const Chair: React.FC<P> = ({ p }) => (
  <group>
    <B s={[0.46, 0.08, 0.44]} pos={[0, 0.46, 0]} c={p.c ?? '#2b2420'} />
    <B s={[0.46, 0.62, 0.08]} pos={[0, 0.8, -0.2]} c={p.c ?? '#2b2420'} />
    <Cyl r={0.04} h={0.42} pos={[0, 0.22, 0]} c="#555" />
    {[0, 1, 2, 3, 4].map((i) => <B key={i} s={[0.32, 0.03, 0.05]} pos={[Math.cos(i * 1.256) * 0.14, 0.03, Math.sin(i * 1.256) * 0.14]} rot={[0, -i * 1.256, 0]} c="#444" />)}
  </group>
);

/* ---------- Escritorio con pila de papeles, lámpara. p: pile (hojas), pileAt/pileDur (crece), lamp (0-1), lampTo {at, v} ---------- */
export const Desk: React.FC<P> = ({ t, p }) => {
  const w = p.w ?? 1.6, d = p.d ?? 0.75, H = 0.74;
  const n = Math.round(p.pileAt !== undefined ? lerp(p.from ?? 0, p.pile ?? 0, eo((t - p.pileAt) / (p.pileDur ?? 2))) : p.pile ?? 0);
  const lamp = p.lampTo ? curve([[p.lampTo.at, p.lamp ?? 1], [p.lampTo.at + 1.2, p.lampTo.v]], t) : p.lamp ?? 1;
  return (
    <group>
      <B s={[w, 0.06, d]} pos={[0, H, 0]} c={WOOD} />
      <B s={[0.42, H - 0.03, d - 0.06]} pos={[-w / 2 + 0.24, (H - 0.03) / 2, 0]} c={WOOD2} />
      <B s={[0.42, H - 0.03, d - 0.06]} pos={[w / 2 - 0.24, (H - 0.03) / 2, 0]} c={WOOD2} />
      {[0.18, 0.4].map((y) => <B key={y} s={[0.3, 0.012, 0.01]} pos={[w / 2 - 0.24, y, d / 2 - 0.02]} c={GOLD2} />)}
      {Array.from({ length: n }, (_, i) => <B key={i} s={[0.3, 0.018, 0.38]} pos={[(p.pileX ?? -0.35) + Math.sin(i * 2.3) * 0.015, H + 0.04 + i * 0.02, Math.cos(i * 1.9) * 0.015]} rot={[0, Math.sin(i * 3.1) * 0.08, 0]} c={i % 2 ? PAPER : '#e2dccc'} />)}
      {p.lamp !== undefined && <group position={[w / 2 - 0.25, H + 0.03, -0.15]}>
        <Cyl r={0.08} h={0.03} c="#2c3a2e" /><Cyl r={0.015} h={0.38} pos={[0, 0.2, 0]} c="#b08d4a" />
        <Cyl r={0.05} r2={0.13} h={0.12} pos={[0, 0.4, 0.02]} c="#2f5a3a" e="#ffd58a" ei={0.6 * lamp} />
        {!qc() && <pointLight position={[0, 0.3, 0.2]} intensity={3 * lamp} distance={3} color="#ffd8a0" />}
      </group>}
    </group>
  );
};

/* ---------- Edificio de oficinas genérico (sin cartel): p.w, h, d, floors, lit {at} (se encienden ventanas) ---------- */
export const Tower: React.FC<P> = ({ t, p }) => {
  const w = p.w ?? 1.2, h = p.h ?? 1.8, d = p.d ?? 0.9, fl = p.floors ?? 6; const fh = h / fl;
  const lit = p.lit !== undefined ? eo((t - p.lit) / 1.5) : 1;
  const g = p.grow !== undefined ? eio((t - p.grow) / (p.growDur ?? 1.4)) : 1; if (g <= 0.001) return null;
  return (
    <group scale={[1, g, 1]}>
      <B s={[w, h, d]} pos={[0, h / 2, 0]} c={p.c ?? '#a9a59b'} />
      {Array.from({ length: fl }, (_, f) => Array.from({ length: p.cols ?? 4 }, (_, i) => { const on = (f * 7 + i * 3) % 5 < 4 * lit;
        return <B key={f + '-' + i} s={[w / (p.cols ?? 4) * 0.6, fh * 0.5, 0.01]} pos={[-w / 2 + (i + 0.5) * w / (p.cols ?? 4), f * fh + fh * 0.55, d / 2 + 0.006]} c={on ? '#e9d79b' : '#3c4552'} e={on ? '#e9c870' : undefined} ei={0.35} />; }))}
      <B s={[w + 0.06, 0.05, d + 0.06]} pos={[0, h + 0.025, 0]} c="#6e6a62" />
    </group>
  );
};

/* ---------- Fábrica textil vieja: ladrillo, techo en diente de sierra, chimenea apagada, ventanas rotas.
   p.up {at, dur, n}: la fábrica se transforma: le crecen pisos de oficina encima, uno por uno ---------- */
export const Mill: React.FC<P> = ({ t, p }) => {
  const W = 1.9, H = 0.7, D = 0.9; const k = p.up ? clamp((t - p.up.at) / p.up.dur) : 0; const n = p.up?.n ?? 4;
  const fade = p.up ? eio(k * 1.5) : 0;
  return (
    <group>
      <B s={[W, H, D]} pos={[0, H / 2, 0]} c={fade > 0.5 ? '#9a8f84' : BRICK} />
      {[-0.7, -0.35, 0, 0.35, 0.7].map((x, i) => <group key={x}>
        <B s={[0.2, 0.28, 0.01]} pos={[x, 0.38, D / 2 + 0.006]} c={i % 2 && fade < 0.5 ? '#1c1a18' : '#4c5866'} />
        {i % 2 === 1 && fade < 0.5 && <B s={[0.12, 0.02, 0.01]} pos={[x + 0.02, 0.4, D / 2 + 0.012]} rot={[0, 0, 0.6]} c="#8a8a80" />}
      </group>)}
      {[-0.66, -0.22, 0.22, 0.66].map((x) => <B key={x} s={[0.44, 0.04, D]} pos={[x, H + 0.12, 0]} rot={[0, 0, 0.5]} c={fade > 0.5 ? '#7d7a74' : BRICK2} />)}
      <Cyl r={0.09} r2={0.07} h={0.5} pos={[-0.72, H + 0.25, -0.25]} c={BRICK2} seg={8} />
      {Array.from({ length: n }, (_, i) => { const a = eio(clamp(k * n - i)); if (a <= 0.001) return null; const fw = W - 0.3 - i * 0.12;
        return <group key={i} position={[0.1, H + 0.3 + i * 0.3, 0]} scale={[1, a, 1]}>
          <B s={[fw, 0.28, D - 0.1]} pos={[0, 0, 0]} c={i % 2 ? '#b7b2a6' : '#a9a49a'} />
          {Array.from({ length: 5 }, (_, j) => <B key={j} s={[fw / 5 * 0.62, 0.13, 0.01]} pos={[-fw / 2 + (j + 0.5) * fw / 5, 0.01, (D - 0.1) / 2 + 0.006]} c={GLASS} e="#9fb6c8" ei={0.15} />)}
        </group>; })}
    </group>
  );
};

/* ---------- Pila de monedas a escala: p.v (miles de millones), p.k (m por mil millones), at, dur; p.drain {at, dur, to} baja ---------- */
export const Stack: React.FC<P> = ({ t, p }) => {
  const Hf = p.v * p.k; let f = p.at !== undefined ? lerp(p.from ?? 0, 1, eio((t - p.at) / (p.dur ?? 1.2))) : 1;
  if (p.drain) f = lerp(f, p.drain.to, eio((t - p.drain.at) / p.drain.dur));
  const H = Hf * f; if (H <= 0.001) return null; const n = Math.ceil(H / 0.05), R = p.r ?? 0.3;
  return <group>{Array.from({ length: n }, (_, i) => { const h = Math.min(0.05, H - i * 0.05); if (h <= 0) return null;
    return <group key={i} position={[Math.sin(i * 2.1) * 0.006, i * 0.05 + h / 2, Math.cos(i * 1.7) * 0.006]}>
      <Cyl r={R} h={h * 0.84} seg={16} c={GOLD} /><Cyl r={R * 0.96} h={h} seg={16} c={GOLD2} /></group>; })}</group>;
};

/* ---------- Pila de billetes (fajos, sin texto): p.n fajos, p.cols ---------- */
export const Bills: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 24, cols = p.cols ?? 4, rows = p.rows ?? 3; const vis = Math.round(lerp(p.from ?? n, n, eo((t - (p.at ?? 0)) / (p.dur ?? 1))));
  return <group>{Array.from({ length: vis }, (_, i) => { const lay = Math.floor(i / (cols * rows)), j = i % (cols * rows);
    const x = (j % cols - (cols - 1) / 2) * 0.36, z = (Math.floor(j / cols) - (rows - 1) / 2) * 0.2;
    return <group key={i} position={[x, lay * 0.13 + 0.065, z]} rotation={[0, (i % 3 - 1) * 0.03, 0]}>
      <B s={[0.34, 0.12, 0.18]} c={i % 2 ? BILL : BILL2} /><B s={[0.06, 0.122, 0.182]} c="#e6e1cf" /></group>; })}</group>;
};

/* ---------- 100 baldosas: se encienden `on` (99) desde p.at, de a una, en p.dur ---------- */
export const Grid100: React.FC<P> = ({ t, p }) => {
  const on = Math.floor(lerp(0, p.on ?? 99, eio((t - (p.at ?? 0)) / (p.dur ?? 2)))); const gap = p.gap ?? 0.15;
  return <group>{Array.from({ length: 100 }, (_, i) => { const x = (i % 10 - 4.5) * gap, z = (Math.floor(i / 10) - 4.5) * gap; const lit = i < on;
    return <B key={i} s={[gap * 0.82, lit ? 0.06 : 0.03, gap * 0.82]} pos={[x, lit ? 0.03 : 0.015, z]} c={lit ? GOLD : '#4a4f58'} e={lit ? '#f0c060' : undefined} ei={0.3} />; })}</group>;
};

/* ---------- Monedas que viajan en arco de `a` a `b` (posiciones locales), n monedas, desde p.at, cada p.gap s ---------- */
export const Flow: React.FC<P> = ({ t, p }) => {
  const a: V3 = p.a, b: V3 = p.b, n = p.n ?? 10, dur = p.dur ?? 0.9, gap = p.gap ?? 0.18, hh = p.h ?? 0.5;
  return <group>{Array.from({ length: n }, (_, i) => { const k = (t - (p.at ?? 0) - i * gap) / dur; if (k <= 0 || k >= 1) return null; const e = eio(k);
    return <group key={i} position={[lerp(a[0], b[0], e), lerp(a[1], b[1], e) + Math.sin(e * PI) * hh, lerp(a[2], b[2], e)]} rotation={[PI / 2, 0, t * 4 + i]}>
      <Cyl r={0.07} h={0.02} seg={12} c={GOLD} /></group>; })}</group>;
};

/* ---------- Fundación: edificio clásico chico, columnas y frontón, sin texto. p.c acento, p.glow {at} se ilumina ---------- */
export const Fund: React.FC<P> = ({ t, p }) => {
  const g = p.glow !== undefined ? eo((t - p.glow) / 0.6) : 0;
  return (
    <group>
      <B s={[0.7, 0.08, 0.5]} pos={[0, 0.04, 0]} c="#bdb6a6" />
      <B s={[0.62, 0.06, 0.44]} pos={[0, 0.11, 0]} c="#c9c2b2" />
      {[-0.24, -0.08, 0.08, 0.24].map((x) => <Cyl key={x} r={0.035} h={0.42} pos={[x, 0.35, 0.16]} c={STONE} seg={8} />)}
      <B s={[0.5, 0.42, 0.26]} pos={[0, 0.35, -0.06]} c="#a9a293" e={p.c ?? '#e8c070'} ei={0.35 * g} />
      <B s={[0.64, 0.06, 0.46]} pos={[0, 0.59, 0]} c={STONE} />
      <mesh position={[0, 0.68, 0]} rotation={[0, PI / 4, 0]} scale={[1, 0.4, 0.66]}><coneGeometry args={[0.47, 0.3, 4]} /><Mat c="#d6cfbf" /></mesh>
    </group>
  );
};

/* ---------- Mesa de directorio con sillas ---------- */
export const Board: React.FC<P> = ({ p }) => {
  const L = p.L ?? 2.2;
  return (
    <group>
      <B s={[0.9, 0.06, L]} pos={[0, 0.74, 0]} c={WOOD} />
      <B s={[0.5, 0.7, L - 0.5]} pos={[0, 0.36, 0]} c={WOOD2} />
      {[-1, 1].map((s) => [-0.6, 0, 0.6].map((z) => <group key={s + ':' + z} position={[s * 0.72, 0, z]} rotation={[0, -s * PI / 2, 0]}><Chair t={0} tt={0} p={{ c: '#2e2a28' }} /></group>))}
    </group>
  );
};

/* ---------- Carta: hoja sobre el escritorio; las líneas se escriben desde p.at; lapicera que avanza ---------- */
export const Letter: React.FC<P> = ({ t, p }) => {
  const rows = 9; const k = clamp((t - (p.at ?? 0)) / (p.dur ?? 3)) * rows; const r = Math.min(rows - 1, Math.floor(k)), f = k - Math.floor(k);
  return (
    <group rotation={[0, 0, 0]}>
      <B s={[0.5, 0.008, 0.66]} pos={[0, 0.004, 0]} c={PAPER} />
      {Array.from({ length: rows }, (_, i) => { const L = i < Math.floor(k) ? 1 : i === Math.floor(k) ? f : 0; if (L <= 0) return null; const ww = 0.38 * L * (i === rows - 1 ? 0.5 : 1);
        return <B key={i} s={[ww, 0.004, 0.014]} pos={[-0.19 + ww / 2, 0.01, -0.26 + i * 0.06]} c="#3a3f55" />; })}
      <group position={[-0.19 + 0.38 * (k >= rows ? 0.5 : f), 0.07, -0.26 + r * 0.06 + 0.05]} rotation={[0.55, 0, -0.35]}><Cyl r={0.014} h={0.22} c="#1d1f24" seg={6} /><Cyl r={0.015} h={0.04} pos={[0, 0.1, 0]} c={GOLD} seg={6} /></group>
    </group>
  );
};

/* ---------- La bondad se acumula: cubos tibios que se apilan de a uno, desde p.at ---------- */
export const Kind: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 12; const per = p.per ?? 0.28;
  return <group>{Array.from({ length: n }, (_, i) => { const a = eo((t - (p.at ?? 0) - i * per) / 0.4); if (a <= 0) return null; const lay = Math.floor(i / 4), j = i % 4;
    return <B key={i} s={[0.16, 0.16 * a, 0.16]} pos={[(j % 2 - 0.5) * 0.18, lay * 0.18 + 0.08 * a, (Math.floor(j / 2) - 0.5) * 0.18]} c="#f1c37a" e="#ffb85a" ei={0.45} />; })}</group>;
};

export const EXTRA = { world: World, fig: Fig, chair: Chair, desk: Desk, tower: Tower, mill: Mill, stack: Stack, bills: Bills, grid100: Grid100, flow: Flow, fund: Fund, board: Board, letter: Letter, kind: Kind };
