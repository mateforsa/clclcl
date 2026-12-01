import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Look propio: Buenos Aires, diciembre de 2001, de noche. Vereda con frente de banco (piedra gris, columnas, persiana metálica,
// cajero automático sin marca), interior de sucursal (mostrador con ventanillas) y una mesa oscura para las barras.
// Escala única con gente: 1 u = 4 m (muñeco 0,43 u, cajero 0,45 u, frente 1,25 u).
// Sin carteles 3D con texto, sin logos. Muñecos sin rasgos. El cartel de tope es un disco rojo con una barra blanca, sin texto.
// La franja de subtítulos (y 290-390 px) siempre queda oscura: `Shade` (de litio-pileta-salar) es un velo pegado a la cámara.
// QC (solo en el bundle de control, nunca en el render): window.__QCF pinta los objetos clave en magenta plano.
// Nada entra con `pop`: lo que aparece crece o se funde dentro del prop (enter 'none' en beats.ts).
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;

const KeyCtx = React.createContext(false);
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const Key: React.FC<{ children: React.ReactNode }> = ({ children }) => <KeyCtx.Provider value={true}>{children}</KeyCtx.Provider>;
const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = ({ c, e, ei, o }) => {
  const key = React.useContext(KeyCtx);
  if (key && qc()) return <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} transparent={o !== undefined && o < 0.05} opacity={o !== undefined && o < 0.05 ? 0 : 1} />;
  return <M c={c} e={e} ei={ei} o={o} />;
};
const Bx: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 16, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
/** curva por tramos [[t, v], ...] con easing: continua, sin saltos */
const curve = (kf: [number, number][], t: number) => {
  if (!kf.length) return 0; if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};
/** aparición suave: 0 antes de `at`, 1 a los 0,45 s */
const fade = (t: number, at?: number, d = 0.45) => (at === undefined ? 1 : clamp((t - at) / d));

export const GOLD = '#ffb52e', PESO = '#6f9fd8', DOLAR = '#4f9a5a', RED = '#e0453a', CYAN = '#27e0d8';

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 660, a = 0.93 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 450 ? 1 : 1 - clamp((px - 450) / (y1 - 450)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(5,7,14,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'corr-shade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo. p.mode: 'calle' (vereda + frente de banco) | 'interior' (sucursal) | 'mesa' (fondo neutro) ---------- */
export const FACADE_Z = -0.55;
export const World: React.FC<P> = ({ p }) => {
  const mode = p.mode ?? 'calle';
  const stone = useTex((g, W, H) => { g.fillStyle = '#8b8a86'; g.fillRect(0, 0, W, H); g.strokeStyle = '#74736f'; g.lineWidth = 3;
    for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 32) % 2 ? 0 : 48; x < W; x += 96) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } }, 512, 512, 'corr-piedra');
  const tiles = useTex((g, W, H) => { g.fillStyle = '#5a5650'; g.fillRect(0, 0, W, H); const n = 16;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#66615a' : '#5d5952'; g.fillRect((i * W) / n + 1, (j * H) / n + 1, W / n - 2, H / n - 2); } }, 512, 512, 'corr-baldosa');
  const asphalt = useTex((g, W, H) => { g.fillStyle = '#25272c'; g.fillRect(0, 0, W, H); const r = rnd(4);
    for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? '#2b2d33' : '#212328'; g.fillRect(r() * W, r() * H, 3, 3); } }, 512, 512, 'corr-asfalto');
  return (
    <group>
      <hemisphereLight args={['#c9d4ff', '#3a3024', 0.6]} />
      <directionalLight position={[-2, 6, 5]} intensity={0.9} color="#fff1dc" />
      <pointLight position={[0, 1.6, 1.4]} intensity={6} color="#ffe2b8" distance={6} />
      <fog attach="fog" args={['#0b0f1c', p.fogNear ?? 5, p.fogFar ?? 12]} />
      <mesh position={[0, 3, -3.2]}><planeGeometry args={[14, 9]} /><meshBasicMaterial color="#0b0f1c" toneMapped={false} fog={false} /></mesh>
      {mode === 'calle' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.003, 2.6]}><planeGeometry args={[12, 6]} /><meshStandardMaterial map={tiles} roughness={0.9} /></mesh>
        <mesh position={[0, 0.02, 2.6]}><boxGeometry args={[12, 0.03, 6]} /><meshStandardMaterial color="#5a5650" /></mesh>
        {/* frente del banco */}
        <mesh position={[0, 0.7, FACADE_Z - 0.1]}><boxGeometry args={[8, 1.4, 0.2]} /><meshStandardMaterial map={stone} roughness={0.9} /></mesh>
        <mesh position={[0, 1.16, FACADE_Z + 0.03]}><boxGeometry args={[8, 0.06, 0.08]} /><meshStandardMaterial color="#6e6d69" /></mesh>
        {[-2.2, -1.55, 0.25, 1.85, 2.5].map((x) => <mesh key={x} position={[x, 0.55, FACADE_Z + 0.02]}><boxGeometry args={[0.09, 1.1, 0.07]} /><meshStandardMaterial color="#a2a19c" /></mesh>)}
        {/* ventanas con reja */}
        {[-1.9, 2.2].map((x) => <group key={x} position={[x, 0.66, FACADE_Z + 0.005]}>
          <mesh><boxGeometry args={[0.44, 0.36, 0.02]} /><meshStandardMaterial color="#2a3242" emissive="#ffcf86" emissiveIntensity={0.18} /></mesh>
          {[-0.15, -0.05, 0.05, 0.15].map((dx) => <mesh key={dx} position={[dx, 0, 0.02]}><boxGeometry args={[0.012, 0.36, 0.012]} /><meshStandardMaterial color="#222" /></mesh>)}
        </group>)}
        {/* calle y vereda de enfrente para dar profundidad */}
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.001, 6.5]}><planeGeometry args={[14, 2]} /><meshStandardMaterial map={asphalt} /></mesh>
        {[-1.3, 1.3].map((x) => <group key={x} position={[x, 0, 1.15]}><mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.012, 0.012, 0.6, 6]} /><meshStandardMaterial color="#3a3d44" /></mesh>
          <mesh position={[0, 0.6, -0.05]}><boxGeometry args={[0.04, 0.02, 0.12]} /><meshStandardMaterial color="#fff2cc" emissive="#ffe3a0" emissiveIntensity={1} /></mesh></group>)}
      </group>}
      {mode === 'interior' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.003, 2]}><planeGeometry args={[12, 8]} /><meshStandardMaterial map={tiles} roughness={0.9} /></mesh>
        <mesh position={[0, 0.7, -0.9]}><boxGeometry args={[8, 1.4, 0.1]} /><meshStandardMaterial color="#b9ad93" roughness={0.9} /></mesh>
        <mesh position={[0, 0.12, -0.84]}><boxGeometry args={[8, 0.24, 0.04]} /><meshStandardMaterial color="#6b5a44" /></mesh>
        {[-1.2, 0, 1.2].map((x) => <mesh key={x} position={[x, 1.0, -0.84]}><boxGeometry args={[0.5, 0.03, 0.04]} /><meshStandardMaterial color="#fff6dc" emissive="#fff0c8" emissiveIntensity={0.8} /></mesh>)}
      </group>}
      {mode === 'mesa' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.003, 2]}><planeGeometry args={[14, 10]} /><meshStandardMaterial color="#2c2a33" roughness={0.9} /></mesh>
        <mesh position={[0, 1.4, -1.6]}><planeGeometry args={[12, 2.8]} /><meshStandardMaterial color="#1d2030" roughness={0.9} /></mesh>
      </group>}
      <Shade />
    </group>
  );
};

/* ---------- Persiana metálica de la puerta. p.w, p.h; p.kf = [[t, fracción baja 0..1]]. La caja va siempre arriba (soporte) ---------- */
export const Shutter: React.FC<P> = ({ t, p }) => {
  const { w = 0.9, h = 0.8 } = p; const d = clamp(p.kf ? curve(p.kf, t) : (p.down ?? 0.3), 0.04, 1);
  const hh = h * d; const n = Math.max(1, Math.round(hh / 0.035));
  return (<group>
    <Bx s={[w + 0.12, 0.07, 0.1]} pos={[0, h + 0.035, 0.03]} c="#5e6168" />
    {[-1, 1].map((s) => <Bx key={s} s={[0.04, h, 0.06]} pos={[(s * (w + 0.04)) / 2, h / 2, 0.02]} c="#5e6168" />)}
    <Bx s={[w, h, 0.01]} pos={[0, h / 2, -0.01]} c="#1b1f28" e="#ffcf86" ei={0.12} />
    <Key><group position={[0, h - hh / 2, 0.03]}>
      <Bx s={[w, hh, 0.02]} c="#9aa0a8" />
      {Array.from({ length: n }, (_, i) => <Bx key={i} s={[w, 0.006, 0.026]} pos={[0, hh / 2 - (i + 0.5) * (hh / n), 0]} c="#6d737c" />)}
    </group></Key>
  </group>);
};

/* ---------- Cajero automático sin marca (0,45 u). p.cash = cuándo sale un billete por la ranura ---------- */
export const Atm: React.FC<P> = ({ t, p }) => {
  const k = p.cash === undefined ? 0 : eo(clamp((t - p.cash) / 0.6));
  return (<Key><group>
    <Bx s={[0.3, 0.45, 0.14]} pos={[0, 0.225, 0]} c="#7d838c" />
    <Bx s={[0.2, 0.12, 0.01]} pos={[0, 0.34, 0.071]} c="#1a3a52" e="#3aa7d8" ei={0.55} />
    <Bx s={[0.12, 0.06, 0.03]} pos={[0, 0.22, 0.08]} rot={[-0.5, 0, 0]} c="#3b3f46" />
    <Bx s={[0.12, 0.01, 0.02]} pos={[0, 0.16, 0.075]} c="#111" />
    {k > 0 && <Bx s={[0.09, 0.005, 0.05 * k]} pos={[0, 0.16, 0.075 + 0.025 * k]} c={p.cashC ?? PESO} />}
  </group></Key>);
};

/* ---------- Muñeco sin rasgos, 0,43 u. p.face = rotación y; p.seq = [[t, 'idle'|'hand'|'talk'|'arms']] ---------- */
export const Person: React.FC<P> = ({ t, p }) => {
  const face = p.face ?? 0; const sh = p.shirt ?? '#3a7bd5', pa = p.pants ?? '#2a2e3a', sk = p.skin ?? '#c99a72';
  const ph = p.phase ?? 0; const sway = Math.sin((t + ph) * 2.0);
  const pose = (name: string): [number, number] => name === 'hand' ? [0, -1.2] : name === 'talk' ? [-0.5 + Math.sin(t * 5) * 0.15, -0.2] : name === 'arms' ? [-0.9, -0.9] : [sway * 0.04, -sway * 0.04];
  const seq: [number, string][] = p.seq ?? [[0, p.pose ?? 'idle']];
  let i = 0; for (let j = 0; j < seq.length; j++) if (t >= seq[j][0]) i = j;
  let q = pose(seq[i][1]);
  if (i > 0) { const k = eio((t - seq[i][0]) / 0.3); const a = pose(seq[i - 1][1]); q = [lerp(a[0], q[0], k), lerp(a[1], q[1], k)]; }
  return (<Key><group rotation={[0, face, 0]}>
    {[-1, 1].map((s) => <Bx key={s} s={[0.055, 0.2, 0.06]} pos={[0.035 * s, 0.1, 0]} c={pa} />)}
    <group rotation={[0, 0, sway * 0.012]}>
      <Bx s={[0.13, 0.15, 0.08]} pos={[0, 0.275, 0]} c={sh} />
      <group position={[-0.085, 0.345, 0]} rotation={[q[0], 0, -0.06]}><Bx s={[0.035, 0.14, 0.04]} pos={[0, -0.07, 0]} c={sh} /></group>
      <group position={[0.085, 0.345, 0]} rotation={[q[1], 0, 0.06]}><Bx s={[0.035, 0.14, 0.04]} pos={[0, -0.07, 0]} c={sh} /></group>
      <mesh position={[0, 0.39, 0]}><sphereGeometry args={[0.045, 10, 8]} /><Mat c={sk} /></mesh>
      <mesh position={[0, 0.405, -0.005]}><sphereGeometry args={[0.047, 10, 6, 0, PI * 2, 0, PI / 2]} /><Mat c={p.hair ?? '#2b1d14'} /></mesh>
    </group>
  </group></Key>);
};

/* ---------- Fila: n muñecos separados p.gap en x (no se tocan). p.inch = [[t, dx]] avance común; p.face ---------- */
const SHIRTS = ['#3a7bd5', '#c2553f', '#6b8f4e', '#8a6bb5', '#d1a03a', '#4a9a9a', '#b5566e', '#7a7f8a'];
const HAIRS = ['#2b1d14', '#5a3a22', '#1a1410', '#8a8a8a', '#3d2a18'];
export const Queue: React.FC<P> = ({ t, p }) => {
  const { n = 5, gap = 0.2, face = -PI / 2, seed = 3 } = p; const r = rnd(seed); const dx = p.inch ? curve(p.inch, t) : 0;
  const ppl = Array.from({ length: n }, (_, i) => ({ sh: SHIRTS[(i + seed) % SHIRTS.length], hr: HAIRS[(i * 2 + seed) % HAIRS.length], dz: (r() - 0.5) * 0.04, ph: r() * 6, sc: 0.94 + r() * 0.1 }));
  return (<group>{ppl.map((q, i) => <group key={i} position={[-i * gap + dx, 0, q.dz]} scale={q.sc}>
    <Person t={t} tt={t} p={{ face, shirt: q.sh, hair: q.hr, phase: q.ph }} /></group>)}</group>);
};

/* ---------- Billetes: pilas de fajos. p.n pilas, p.h fajos por pila, p.c color; p.at + p.dur = crecen de a uno; p.to = [[t, 0..1]] mezcla al color p.c2 ---------- */
export const Bills: React.FC<P> = ({ t, p }) => {
  const { n = 3, h = 6, cols = 3, gap = 0.13, c = DOLAR, at, dur = 0.8 } = p;
  const mix = p.to ? curve(p.to, t) : 0; const col = mix > 0 ? '#' + new THREE.Color(c).lerp(new THREE.Color(p.c2 ?? PESO), mix).getHexString() : c;
  const tot = n * h; const shown = at === undefined ? tot : Math.floor(clamp((t - at) / dur) * tot + 0.0001);
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < h; j++) { const idx = i * h + j; if (idx >= shown) continue;
    const x = ((i % cols) - (cols - 1) / 2) * gap, z = Math.floor(i / cols) * gap;
    items.push(<group key={idx} position={[x, 0.008 + j * 0.016, z]}><Bx s={[0.1, 0.014, 0.05]} c={col} /><Bx s={[0.02, 0.016, 0.052]} c="#e8e2cc" /></group>); }
  return <Key><group>{items}</group></Key>;
};

/* ---------- Corralito: cerco bajo de postes y travesaños alrededor de los billetes. p.w, p.d; p.at = crece desde el piso ---------- */
export const Fence: React.FC<P> = ({ t, p }) => {
  const { w = 0.6, d = 0.5, h = 0.12 } = p; const k = Math.max(0.001, p.at === undefined ? 1 : eo(clamp((t - p.at) / 0.6)));
  const posts: [number, number][] = []; const st = 0.1;
  for (let x = -w / 2; x <= w / 2 + 1e-6; x += st) { posts.push([x, -d / 2]); posts.push([x, d / 2]); }
  for (let z = -d / 2 + st; z < d / 2 - 1e-6; z += st) { posts.push([-w / 2, z]); posts.push([w / 2, z]); }
  return (<Key><group scale={[1, k, 1]}>
    {posts.map(([x, z], i) => <Bx key={i} s={[0.016, h, 0.016]} pos={[x, h / 2, z]} c="#c8a46a" />)}
    {[0.45, 0.85].map((f) => <group key={f}>
      {[-1, 1].map((s) => <Bx key={'x' + s} s={[w, 0.012, 0.012]} pos={[0, h * f, (s * d) / 2]} c="#b08850" />)}
      {[-1, 1].map((s) => <Bx key={'z' + s} s={[0.012, 0.012, d]} pos={[(s * w) / 2, h * f, 0]} c="#b08850" />)}
    </group>)}
  </group></Key>);
};

/* ---------- Cartel de tope: poste + disco rojo con barra blanca (sin texto). p.at = el disco se funde y el poste crece ---------- */
export const Tope: React.FC<P> = ({ t, p }) => {
  const k = Math.max(0.001, p.at === undefined ? 1 : eo(clamp((t - p.at) / 0.5))); const h = p.h ?? 0.34;
  return (<Key><group scale={[1, k, 1]}>
    <Cyl r={0.008} h={h} pos={[0, h / 2, 0]} c="#9aa0a8" />
    <Cyl r={0.075} h={0.012} pos={[0, h + 0.06, 0.008]} rot={[PI / 2, 0, 0]} c={RED} e={RED} ei={0.3} />
    <Bx s={[0.09, 0.022, 0.006]} pos={[0, h + 0.06, 0.017]} c="#ffffff" e="#ffffff" ei={0.3} />
  </group></Key>);
};

/* ---------- Barras a escala (dólares). bars: [{x, v, c, grow, dur, hl: {v, at, c}}]; p.k u por millón ---------- */
export const Bars: React.FC<P> = ({ t, p }) => {
  const { bars = [], k = 0.00009, w = 0.5 } = p;
  return (<group>{bars.map((b: any, i: number) => {
    const g = b.grow === undefined ? 1 : eo(clamp((t - b.grow) / (b.dur ?? 1))); const h = Math.max(0.002, b.v * k * g);
    const hl = b.hl ? clamp((t - b.hl.at) / 0.5) : 0; const hh = b.hl ? b.hl.v * k : 0;
    return <group key={i} position={[b.x, 0, b.z ?? 0]}>
      <Bx s={[w + 0.08, 0.04, w + 0.08]} pos={[0, 0.02, 0]} c="#3a3e4c" />
      <Key>
        <Bx s={[w, h - (hl > 0 ? hh : 0), w]} pos={[0, 0.04 + (h - (hl > 0 ? hh : 0)) / 2, 0]} c={b.c} e={b.c} ei={0.2} />
        {hl > 0 && <Bx s={[w + 0.03 * hl, hh, w + 0.03 * hl]} pos={[0, 0.04 + h - hh / 2, 0]} c={'#' + new THREE.Color(b.c).lerp(new THREE.Color(b.hl.c), hl).getHexString()} e={b.hl.c} ei={0.5 * hl} />}
      </Key>
      {Array.from({ length: Math.floor(h / (1000 * k)) }, (_, j) => <Bx key={j} s={[w + 0.01, 0.006, w + 0.01]} pos={[0, 0.04 + (j + 1) * 1000 * k, 0]} c="#000000" o={0.25} />)}
    </group>; })}
  </group>);
};

/* ---------- Flecha (p.down = hacia abajo). Crece desde su base ---------- */
export const Arrow: React.FC<P> = ({ tt, p }) => {
  const { len = 0.6, c = RED, r = 0.04, down = false } = p; const k = Math.max(0.001, eo(tt / 0.5));
  return (<Key><group rotation={[0, 0, down ? PI : 0]} position={[0, down ? len + r * 4.4 : 0, 0]}>
    <Bx s={[r * 2, len * k, r * 2]} pos={[0, (len * k) / 2, 0]} c={c} e={c} ei={0.5} />
    <mesh position={[0, len * k + r * 2.2, 0]}><coneGeometry args={[r * 3.2, r * 4.4, 4]} /><Mat c={c} e={c} ei={0.5} /></mesh></group></Key>);
};

/* ---------- Atril con micrófonos (sin escudo ni logo) ---------- */
export const Podium: React.FC<P> = () => (
  <Key><group>
    <Bx s={[0.26, 0.26, 0.14]} pos={[0, 0.13, 0]} c="#5a3d2a" />
    <Bx s={[0.3, 0.02, 0.18]} pos={[0, 0.27, -0.01]} rot={[0.25, 0, 0]} c="#6b4a33" />
    {[-0.06, 0, 0.06].map((x, i) => <group key={x} position={[x, 0.28, 0.02]} rotation={[-0.4, 0, (i - 1) * 0.25]}>
      <Cyl r={0.004} h={0.09} pos={[0, 0.045, 0]} c="#222" /><Cyl r={0.012} h={0.025} pos={[0, 0.1, 0]} c={['#c23b3b', '#2f6bd0', '#e0c040'][i]} /></group>)}
  </group></Key>
);

/* ---------- Mostrador de sucursal con ventanillas (vidrio) ---------- */
export const Counter: React.FC<P> = ({ p }) => {
  const { w = 2.2 } = p;
  return (<group>
    <Bx s={[w, 0.24, 0.22]} pos={[0, 0.12, 0]} c="#7a5a3e" /><Bx s={[w + 0.04, 0.02, 0.26]} pos={[0, 0.25, 0]} c="#a07a52" />
    {Array.from({ length: Math.round(w / 0.55) + 1 }, (_, i) => <Bx key={i} s={[0.02, 0.28, 0.02]} pos={[-w / 2 + i * (w / Math.round(w / 0.55)), 0.4, -0.05]} c="#5e6168" />)}
    <Bx s={[w, 0.26, 0.006]} pos={[0, 0.39, -0.05]} c="#bfe3ee" o={0.18} />
  </group>);
};

/* ---------- Balanza: brazo nivelado, a un lado una moneda de peso, al otro un billete verde (uno a uno). p.at = se equilibra ---------- */
export const Balance: React.FC<P> = ({ t, p }) => {
  const tilt = p.at === undefined ? 0 : 0.22 * (1 - eo(clamp((t - p.at) / 0.9)));
  const L = 0.32;
  return (<Key><group>
    <Bx s={[0.2, 0.03, 0.12]} pos={[0, 0.015, 0]} c="#6d5a3a" />
    <Cyl r={0.016} h={0.42} pos={[0, 0.24, 0]} c="#c9a24a" />
    <group position={[0, 0.45, 0]} rotation={[0, 0, tilt]}>
      <Bx s={[L * 2, 0.02, 0.03]} c="#c9a24a" />
      {[-1, 1].map((s) => { const yy = -0.13; return <group key={s} position={[s * L, 0, 0]} rotation={[0, 0, -tilt]}>
        <Cyl r={0.003} h={0.12} pos={[0, -0.06, 0]} c="#888" />
        <Cyl r={0.09} r2={0.09} h={0.012} pos={[0, yy, 0]} c="#c9a24a" />
        {s < 0 ? <Cyl r={0.055} h={0.02} pos={[0, yy + 0.016, 0]} c="#d6d6d0" e="#777" ei={0.2} /> : <group position={[0, yy + 0.02, 0]}><Bx s={[0.13, 0.016, 0.065]} c={DOLAR} /><Bx s={[0.026, 0.018, 0.067]} c="#e8e2cc" /></group>}
      </group>; })}
    </group>
  </group></Key>);
};

/* ---------- Calendario de mesa sin texto: encabezado rojo, grilla de días; p.hl = índice de la celda que se ilumina en p.at ---------- */
export const Cal: React.FC<P> = ({ t, p }) => {
  const k = p.at === undefined ? 1 : clamp((t - p.at) / 0.4); const hl = p.hl ?? 8;
  return (<Key><group>
    <Bx s={[0.62, 0.6, 0.03]} pos={[0, 0.3, 0]} c="#eeebe3" />
    <Bx s={[0.62, 0.11, 0.035]} pos={[0, 0.545, 0]} c="#c23b33" />
    {Array.from({ length: 35 }, (_, j) => { const on = j === hl; const c = on ? '#' + new THREE.Color('#cfccc4').lerp(new THREE.Color(RED), k).getHexString() : '#cfccc4';
      return <Bx key={j} s={[0.065, 0.065, on ? 0.02 + 0.03 * k : 0.02]} pos={[-0.24 + (j % 7) * 0.08, 0.43 - Math.floor(j / 7) * 0.08, 0.018 + (on ? 0.015 * k : 0)]} c={c} e={on ? RED : undefined} ei={0.5 * k} />; })}
  </group></Key>);
};

/* ---------- Grilla de días: n0 fichas al principio, crece hasta n1 entre p.at y p.at + p.dur. cols columnas ---------- */
export const Days: React.FC<P> = ({ t, p }) => {
  const { n0 = 90, n1 = 90, cols = 15, s = 0.05, c = GOLD, c2 = RED } = p;
  const n = p.at === undefined ? n1 : Math.round(lerp(n0, n1, eo(clamp((t - p.at) / (p.dur ?? 0.8)))));
  return (<Key><group>{Array.from({ length: n }, (_, i) => <Bx key={i} s={[s * 0.82, s * 0.82, 0.02]}
    pos={[((i % cols) - (cols - 1) / 2) * s, s / 2 + Math.floor(i / cols) * s, 0]} c={i < n0 ? c : c2} e={i < n0 ? c : c2} ei={0.25} />)}</group></Key>);
};

/* ---------- Paquetes de transferencia: cajitas que viajan en arco de x0 a x1 sin parar (dentro del sistema). p.at = empiezan ---------- */
export const Packets: React.FC<P> = ({ t, p }) => {
  const { x0 = -0.5, x1 = 0.5, hy = 0.35, n = 6, c = CYAN, speed = 0.5, stop } = p; const st = p.at ?? 0;
  return (<Key><group>{Array.from({ length: n }, (_, i) => { const u = (t - st) * speed - i / n; if (u < 0) return null; const f = u % 1;
    if (stop !== undefined && t - (f / speed) >= stop) return null;
    const x = lerp(x0, x1, f); const y = 0.05 + Math.sin(f * PI) * hy;
    return <Bx key={i} s={[0.05, 0.03, 0.035]} pos={[x, y, 0]} c={c} e={c} ei={0.7} o={clamp(f * 8) * clamp((1 - f) * 8) < 0.05 ? 0.01 : undefined} />; })}</group></Key>);
};

/* ---------- Barrera que baja (giros al exterior restringidos). p.at = baja ---------- */
export const Gate: React.FC<P> = ({ t, p }) => {
  const a = p.at === undefined ? 0 : eio(clamp((t - p.at) / 0.6)); const L = p.len ?? 0.5;
  return (<Key><group>
    <Bx s={[0.07, 0.2, 0.07]} pos={[0, 0.1, 0]} c="#4a4e58" />
    <group position={[0, 0.18, 0.05]} rotation={[0, 0, lerp(PI / 2 - 0.1, 0, a)]}>
      {Array.from({ length: 6 }, (_, i) => <Bx key={i} s={[L / 6, 0.03, 0.02]} pos={[(i + 0.5) * (L / 6), 0, 0]} c={i % 2 ? '#f2f2f2' : RED} />)}
    </group>
  </group></Key>);
};

/* ---------- Frente chico de banco o casa de cambio (para planos generales) ---------- */
export const Front: React.FC<P> = ({ t, p }) => {
  const { w = 0.7, h = 0.55 } = p;
  return (<group>
    <Bx s={[w, h, 0.2]} pos={[0, h / 2, 0]} c={p.c ?? '#8b8a86'} />
    <Bx s={[w + 0.06, 0.05, 0.24]} pos={[0, h, 0]} c="#6e6d69" />
    <group position={[0, 0, 0.105]}><Shutter t={t} tt={t} p={{ w: w * 0.55, h: h * 0.6, kf: p.kf, down: p.down ?? 0.2 }} /></group>
  </group>);
};

export const EXTRA = { world: World, shutter: Shutter, atm: Atm, fig: Person, queue: Queue, bills: Bills, fence: Fence, tope: Tope, xbars: Bars, arrow2: Arrow,
  podium: Podium, counter: Counter, balance: Balance, cal2: Cal, days: Days, packets: Packets, gate: Gate, front: Front };
