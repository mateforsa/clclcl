import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp } from '../../src/kit/math';

// Look propio: sala de juegos de noche (piso oscuro, pared violeta con tira de luz baja). Consolas GENÉRICAS (losas sin marca ni
// logo), tortas y barras de tiempo de juego, jugadores sin cara (cabeza lisa). Sin carteles 3D con texto: cifras y nombres solo en
// placas 2D. Todo entra con crecimiento o fundido (nunca pop) y es función pura de t/tt.
// La franja de subtítulos (y 290-390 px) queda oscura con `Shade` (velo pegado a la cámara, igual que litio-pileta-salar).
// QC (solo en el bundle de control, nunca en el render): window.__QCF pinta los objetos clave en magenta plano.
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;

const KeyCtx = React.createContext(false);
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const Key: React.FC<{ children: React.ReactNode }> = ({ children }) => <KeyCtx.Provider value={true}>{children}</KeyCtx.Provider>;
const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = ({ c, e, ei, o }) => {
  const key = React.useContext(KeyCtx);
  if (key && qc()) return <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} />;
  return <M c={c} e={e} ei={ei} o={o} />;
};
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 12, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const k01 = (t: number, at: number | undefined, dur = 0.5) => (at === undefined ? 1 : eo(clamp((t - at) / dur)));
const mix = (a: string, b: string, k: number) => (k <= 0 ? a : k >= 1 ? b : '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString());

export const GOLD = '#ffb52e', CYAN = '#27e0d8', GRAY = '#4a4f5e', GRAY2 = '#626878', MAG = '#ff3ea5', VIO = '#8a6bff';

/* ---------- Velo oscuro pegado a la cámara (de litio-pileta-salar) ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 600, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(6,4,16,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'gtashade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo: sala de juegos de noche ---------- */
export const World: React.FC<P> = ({ p }) => {
  const wall = p.wall ?? '#2a1d55';
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.02, 0]}><planeGeometry args={[40, 40]} /><M c={p.floor ?? '#1a1236'} /></mesh>
      <B s={[40, 12, 0.2]} pos={[0, 6, -3.6]} c={wall} />
      <B s={[40, 0.06, 0.05]} pos={[0, 0.5, -3.48]} c={p.strip ?? MAG} e={p.strip ?? MAG} ei={1.6} />
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.025, -0.4]}><circleGeometry args={[2.6, 32]} /><M c="#241850" /></mesh>
      {!p.noShade && <Shade y1={p.shadeY ?? 600} a={p.shadeA ?? 0.92} />}
    </group>
  );
};

/* ---------- Torta de tiempo de juego: disco gris desde el cuadro 0; las porciones barren desde su `at` ---------- */
export const Pie: React.FC<P> = ({ t, p }) => {
  const { r = 1, h = 0.22, slices = [] } = p; let a0 = p.start ?? PI / 2;
  return (<Key><group>
    <Cyl r={r} h={h} seg={48} pos={[0, h / 2, 0]} c={p.base ?? GRAY} />
    {slices.map((s: any, i: number) => {
      const k = k01(t, s.at, s.dur ?? 0.7); const len = Math.max(0.001, s.f * PI * 2 * k); const st = a0; a0 += s.f * PI * 2;
      const lift = (s.lift ?? 0) * k; const mid = st + len / 2;
      return <mesh key={i} position={[Math.sin(mid) * lift, h / 2 + 0.03, Math.cos(mid) * lift]}>
        <cylinderGeometry args={[r * 1.0, r * 1.0, h + 0.06, 48, 1, false, st, len]} /><Mat c={s.c} e={s.c} ei={0.35} /></mesh>;
    })}
  </group></Key>);
};

/* ---------- Consola genérica: losa oscura sin marca, una línea de luz ---------- */
export const Console: React.FC<P> = ({ t, p }) => {
  const c = p.c ?? '#d9dbe4', led = p.led ?? CYAN; const on = p.on === undefined ? 1 : k01(t, p.on, 0.4);
  return (<Key><group>
    <B s={[1.1, 0.26, 0.78]} pos={[0, 0.15, 0]} c={c} />
    <B s={[1.0, 0.04, 0.7]} pos={[0, 0.3, 0]} c={p.top ?? '#2b2f3a'} />
    <B s={[0.7, 0.03, 0.02]} pos={[0, 0.15, 0.4]} c={mix('#333', led, on)} e={led} ei={1.6 * on} />
    <B s={[0.9, 0.02, 0.6]} pos={[0, 0.01, 0]} c="#0c0a18" />
  </group></Key>);
};

/* ---------- Control de juego (sin marca) ---------- */
export const Pad: React.FC<{ c?: string }> = ({ c = '#2b2f3a' }) => (
  <group><B s={[0.36, 0.08, 0.18]} c={c} /><B s={[0.1, 0.07, 0.16]} pos={[-0.16, -0.02, 0.06]} rot={[0, 0.3, 0]} c={c} /><B s={[0.1, 0.07, 0.16]} pos={[0.16, -0.02, 0.06]} rot={[0, -0.3, 0]} c={c} />
    <B s={[0.05, 0.02, 0.05]} pos={[0.09, 0.05, -0.02]} c={CYAN} e={CYAN} ei={1} /></group>
);

/* ---------- Televisor con juego abstracto (franjas de color en movimiento, sin texto) ---------- */
export const Tv: React.FC<P> = ({ t, p }) => {
  const w = p.w ?? 2.0, h = p.h ?? 1.15; const tex = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ff7a3d'); gr.addColorStop(0.45, '#ff3ea5'); gr.addColorStop(0.46, '#2a1d55'); gr.addColorStop(1, '#14b8c8');
    g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(W * 0.7, H * 0.3, H * 0.12, 0, PI * 2); g.fill();
    g.fillStyle = '#1a1236'; for (let i = 0; i < 12; i++) { const x = i * W / 12, hh = H * (0.08 + ((i * 37) % 11) / 40); g.fillRect(x, H * 0.46 - hh, W / 14, hh); }
  }, 256, 160, 'tvgame');
  tex.wrapS = THREE.RepeatWrapping; tex.offset.x = (t * 0.05) % 1;
  return (<Key><group>
    <B s={[w + 0.08, h + 0.08, 0.06]} c="#0d0b16" />
    <mesh position={[0, 0, 0.032]}><planeGeometry args={[w, h]} />{qc() ? <meshBasicMaterial color="#ff00ff" /> : <meshBasicMaterial map={tex} toneMapped={false} />}</mesh>
    {p.stand !== false && <><B s={[0.1, 0.5, 0.1]} pos={[0, -h / 2 - 0.25, -0.05]} c="#0d0b16" /><B s={[0.7, 0.04, 0.35]} pos={[0, -h / 2 - 0.5, -0.05]} c="#0d0b16" /></>}
  </group></Key>);
};

/* ---------- Estuche de juego genérico: tapa con atardecer abstracto, sin texto ---------- */
export const Case: React.FC<P> = ({ t, p }) => {
  const tex = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a0f4a'); gr.addColorStop(0.55, '#ff3ea5'); gr.addColorStop(0.8, '#ff9a3d'); gr.addColorStop(1, '#14b8c8');
    g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(W / 2, H * 0.66, W * 0.22, PI, 0); g.fill();
    g.fillStyle = '#1a0a2e'; [[0.22, 0.5], [0.8, 0.42]].forEach(([x, hh]) => { g.fillRect(W * x - 3, H * (0.8 - hh * 0.5), 6, H * hh * 0.5); g.beginPath(); g.ellipse(W * x, H * (0.8 - hh * 0.5), 26, 8, 0, 0, PI * 2); g.fill(); });
    g.fillRect(0, H * 0.8, W, H * 0.2);
  }, 160, 220, 'gamecase');
  const glow = p.glow === undefined ? 0 : k01(t, p.glow, 0.5);
  return (<Key><group>
    <B s={[1.0, 1.36, 0.12]} c="#e8e8f0" e={GOLD} ei={glow * 0.25} />
    <mesh position={[0, 0, 0.062]}><planeGeometry args={[0.92, 1.28]} />{qc() ? <meshBasicMaterial color="#ff00ff" /> : <meshBasicMaterial map={tex} toneMapped={false} />}</mesh>
  </group></Key>);
};

/* ---------- Jugador sin cara: cabeza lisa. `seq` = [[t, pose], ...] con transición de 0,3 s (sin saltos) ---------- */
type Pose = { aL: V3; aR: V3; legs: number; y: number };
const poseOf = (pose: string, t: number): Pose => {
  const s = Math.sin(t * 2.2), w = Math.sin(t * 8);
  if (pose === 'sit') return { aL: [-1.0 + w * 0.03, 0, -0.2], aR: [-1.0 - w * 0.03, 0, 0.2], legs: -1.5, y: -0.3 };
  if (pose === 'point') return { aL: [0, 0, -0.1], aR: [0, 0, 1.45 + s * 0.04], legs: 0, y: 0 };
  if (pose === 'pad') return { aL: [-1.0 + w * 0.03, 0, -0.2], aR: [-1.0 - w * 0.03, 0, 0.2], legs: 0, y: 0 };
  if (pose === 'cheer') return { aL: [0, 0, -2.5], aR: [0, 0, 2.5], legs: 0, y: 0 };
  return { aL: [0, 0, -0.1 - s * 0.03], aR: [0, 0, 0.1 + s * 0.03], legs: 0, y: 0 };
};
const blend = (a: Pose, b: Pose, k: number): Pose => {
  const m = (x: V3, y: V3): V3 => [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)];
  return { aL: m(a.aL, b.aL), aR: m(a.aR, b.aR), legs: lerp(a.legs, b.legs, k), y: lerp(a.y, b.y, k) };
};
export const Gamer: React.FC<P> = ({ t, p }) => {
  const seq: [number, string][] = p.seq ?? [[0, p.pose ?? 'idle']];
  let i = 0; for (let j = 0; j < seq.length; j++) if (t >= seq[j][0]) i = j;
  let q = poseOf(seq[i][1], t);
  if (i > 0) q = blend(poseOf(seq[i - 1][1], t), q, eio(clamp((t - seq[i][0]) / 0.3)));
  const shirt = p.shirt ?? VIO, pants = p.pants ?? '#22263a', skin = p.skin ?? '#c99a72', hair = p.hair ?? '#1a1210';
  const holding = seq[i][1] === 'pad' || seq[i][1] === 'sit';
  return (<Key><group position={[0, q.y, 0]}>
    {[-1, 1].map((sd) => <group key={sd} position={[0.12 * sd, 0.7, 0]} rotation={[q.legs, 0, 0]}><B s={[0.17, 0.7, 0.19]} pos={[0, -0.35, 0]} c={pants} /><B s={[0.18, 0.09, 0.26]} pos={[0, -0.68, 0.04]} c="#15102b" /></group>)}
    <group position={[0, 0.7, 0]}>
      <B s={[0.52, 0.62, 0.29]} pos={[0, 0.32, 0]} c={shirt} />
      <group position={[-0.33, 0.58, 0]} rotation={q.aL}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
      <group position={[0.33, 0.58, 0]} rotation={q.aR}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
      {holding && p.pad !== false && <group position={[0, 0.2, 0.5]}><Pad /></group>}
      <group position={[0, 0.84, 0]}><B s={[0.37, 0.36, 0.34]} c={skin} /><B s={[0.39, 0.12, 0.36]} pos={[0, 0.2, -0.01]} c={hair} /></group>
    </group>
  </group></Key>);
};

/* ---------- Semana: 7 hojas de calendario sin números; `lit` = [[índice, t], ...] se encienden con fundido de color ---------- */
export const Week: React.FC<P> = ({ t, p }) => {
  const lit: [number, number, string?][] = p.lit ?? []; const gap = p.gap ?? 0.5;
  return (<Key><group>{Array.from({ length: 7 }, (_, i) => {
    const L = lit.find((x) => x[0] === i); const k = L ? k01(t, L[1], 0.35) : 0; const c = mix('#e6e3f2', L?.[2] ?? GOLD, k);
    return <group key={i} position={[(i - 3) * gap, 0, 0]}>
      <B s={[0.42, 0.5, 0.06]} pos={[0, 0.25, 0]} c={c} e={L ? (L[2] ?? GOLD) : undefined} ei={0.4 * k} />
      <B s={[0.42, 0.1, 0.07]} pos={[0, 0.48, 0]} c="#ff3b4e" />
    </group>; })}
    <B s={[7 * gap + 0.1, 0.04, 0.3]} pos={[0, -0.02, 0]} c="#2b2f3a" />
  </group></Key>);
};

/* ---------- Barras verticales a escala: `bars` = [{x, v, c, grow, dur}], `k` = unidades por unidad de valor ---------- */
export const VBars: React.FC<P> = ({ t, p }) => {
  const { bars = [], k = 0.05, w = 0.5 } = p;
  return (<Key><group>{bars.map((b: any, i: number) => {
    const g = b.grow === undefined ? 1 : eo(clamp((t - b.grow) / (b.dur ?? 0.9))); const h = Math.max(0.03, b.v * k * g);
    return <group key={i} position={[b.x, 0, b.z ?? 0]}>
      <B s={[w + 0.1, 0.05, w + 0.1]} pos={[0, 0.025, 0]} c="#2b2f3a" />
      <B s={[w, h, w]} pos={[0, 0.05 + h / 2, 0]} c={b.c} e={b.c} ei={0.3} />
      {b.ticks && Array.from({ length: Math.floor(h / (b.ticks * k)) }, (_, j) => <B key={j} s={[w + 0.01, 0.01, w + 0.01]} pos={[0, 0.05 + (j + 1) * b.ticks * k, 0]} c="#00000055" o={0.4} />)}
    </group>; })}</group></Key>);
};

/* ---------- 100 jugadores sin cara (10 x 10); `n` se encienden en ola desde `at` ---------- */
export const Waffle: React.FC<P> = ({ t, p }) => {
  const { n = 50, at = 0, c = GOLD, gap = 0.32, dur = 1.0 } = p;
  return (<Key><group>{Array.from({ length: 100 }, (_, i) => {
    const r = Math.floor(i / 10), col = i % 10; const on = i < n ? k01(t, at + (i / Math.max(1, n)) * dur, 0.25) : 0;
    const cc = mix('#5a6072', c, on);
    return <group key={i} position={[(col - 4.5) * gap, 0, (r - 4.5) * gap]}>
      <Cyl r={0.08} r2={0.06} h={0.22} pos={[0, 0.11 + on * 0.04, 0]} c={cc} e={on ? c : undefined} ei={0.4 * on} seg={8} />
      <mesh position={[0, 0.29 + on * 0.04, 0]}><icosahedronGeometry args={[0.07, 1]} /><Mat c={cc} e={on ? c : undefined} ei={0.4 * on} /></mesh>
    </group>; })}</group></Key>);
};

/* ---------- Podio de dos puestos (1.º y 2.º) con estuches genéricos ---------- */
export const Podium: React.FC<P> = ({ t, p }) => {
  const hl = p.hl === undefined ? 0 : k01(t, p.hl, 0.4);
  return (<Key><group>
    <B s={[0.9, 1.0, 0.8]} pos={[-0.5, 0.5, 0]} c={GOLD} e={GOLD} ei={0.25} />
    <B s={[0.9, 0.6, 0.8]} pos={[0.45, 0.3, 0]} c={mix('#9aa0ae', CYAN, hl)} e={hl ? CYAN : undefined} ei={0.5 * hl} />
    <group position={[-0.5, 1.45, 0]} scale={0.6}><Case t={t} tt={t} p={{}} /></group>
    <group position={[0.45, 1.05, 0]} scale={0.6}><Case t={t} tt={t} p={{}} /></group>
  </group></Key>);
};

/* ---------- Escritorio de analista: monitor con gráfico de barras dibujado (sin texto) ---------- */
export const Desk: React.FC<P> = ({ t, p }) => {
  const g0 = p.grow ?? 0; const vals = [0.35, 0.5, 0.42, 0.62, 0.55, 0.8];
  return (<Key><group>
    <B s={[1.8, 0.06, 0.8]} pos={[0, 0.78, 0]} c="#3a2f5e" />
    {[-0.8, 0.8].map((x) => <B key={x} s={[0.06, 0.78, 0.7]} pos={[x, 0.39, 0]} c="#2b2440" />)}
    <B s={[1.3, 0.8, 0.05]} pos={[0, 1.4, -0.2]} c="#0d0b16" />
    <B s={[1.2, 0.7, 0.01]} pos={[0, 1.4, -0.17]} c="#101a2e" e="#101a2e" ei={0.3} />
    {vals.map((v, i) => { const h = Math.max(0.01, v * 0.6 * eo(clamp((t - g0 - i * 0.12) / 0.5))); return <B key={i} s={[0.12, h, 0.01]} pos={[-0.45 + i * 0.18, 1.08 + h / 2, -0.16]} c={i === 5 ? GOLD : CYAN} e={i === 5 ? GOLD : CYAN} ei={1} />; })}
    <B s={[0.1, 0.25, 0.1]} pos={[0, 0.93, -0.2]} c="#0d0b16" />
  </group></Key>);
};

/* ---------- Sillón para el cierre ---------- */
export const Couch: React.FC<P> = () => (
  <group><B s={[1.8, 0.42, 0.8]} pos={[0, 0.21, 0]} c="#3b3470" /><B s={[1.8, 0.6, 0.2]} pos={[0, 0.6, -0.32]} c="#3b3470" />
    {[-0.95, 0.95].map((x) => <B key={x} s={[0.2, 0.6, 0.8]} pos={[x, 0.3, 0]} c="#332c63" />)}</group>
);

/* ---------- Aro de luz en el piso con fundido ---------- */
export const Halo: React.FC<P> = ({ t, p }) => {
  const k = k01(t, p.at ?? 0, 0.4); const c = p.c ?? CYAN;
  return <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.035, 0]} scale={0.85 + 0.15 * k}><ringGeometry args={[(p.r ?? 1) - 0.06, p.r ?? 1, 48]} />
    <meshBasicMaterial color={c} transparent opacity={0.9 * k} toneMapped={false} /></mesh>;
};

export const EXTRA = { world: World, pie: Pie, gconsole: Console, tv: Tv, gcase: Case, gamer: Gamer, week: Week, vbars: VBars, waffle: Waffle, podium: Podium, desk: Desk, couch: Couch, halo: Halo };
