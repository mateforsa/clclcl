import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Look propio: Buenos Aires de noche. Tres mundos: andén de subte (vía dibujada desde el cuadro 0), calle porteña (asfalto, vereda,
// edificios oscuros con ventanas, boca de subte sin cartel) y plaza de peaje. Escala única en planos con gente: 1 u = 4 m
// (muñeco 0,43 u, vagón 4,3 x 0,9 u, colectivo 3 x 0,75 u, auto 1,1 x 0,38 u).
// Sin carteles 3D con texto, sin logos (ni SUBE ni subte). Muñecos sin rasgos. La tarjeta es un rectángulo azul liso.
// La franja de subtítulos (y 290-390 px) siempre queda oscura: `Shade` (de litio-pileta-salar) es un velo pegado a la cámara.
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
const Bx: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 12, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
/** curva por tramos [[t, v], ...] con easing: continua, sin saltos */
const curve = (kf: [number, number][], t: number) => {
  if (!kf.length) return 0; if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};

export const GOLD = '#ffb52e', GREEN = '#3ee07a', CYAN = '#27e0d8', GRAY = '#7d8491';

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 640, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 440 ? 1 : 1 - clamp((px - 440) / (y1 - 440)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(5,8,16,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'subte-shade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo. p.mode: 'subte' (andén + vía) | 'calle' | 'peaje' | 'mesa' (fondo neutro para barras) ---------- */
export const RAIL_Z = -1.0, PLAT_Y = 0.25;
export const World: React.FC<P> = ({ p }) => {
  const mode = p.mode ?? 'calle';
  const tiles = useTex((g, W, H) => { g.fillStyle = '#4a4740'; g.fillRect(0, 0, W, H); const n = 16;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#57534a' : '#4e4a42'; g.fillRect((i * W) / n + 1, (j * H) / n + 1, W / n - 2, H / n - 2); } }, 512, 512, 'subte-baldosa');
  const wall = useTex((g, W, H) => { g.fillStyle = '#20355a'; g.fillRect(0, 0, W, H); g.fillStyle = '#29426c';
    for (let y = 0; y < H; y += 16) for (let x = (y / 16) % 2 ? 0 : 16; x < W; x += 32) g.fillRect(x + 1, y + 1, 30, 14);
    g.fillStyle = '#c8a24a'; g.fillRect(0, H * 0.62, W, 10); }, 512, 512, 'subte-pared');
  const asphalt = useTex((g, W, H) => { g.fillStyle = '#26282d'; g.fillRect(0, 0, W, H); const r = rnd(4);
    for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? '#2c2e34' : '#222428'; g.fillRect(r() * W, r() * H, 3, 3); } }, 512, 512, 'subte-asfalto');
  const facade = useTex((g, W, H) => { g.fillStyle = '#1a1d2a'; g.fillRect(0, 0, W, H); const r = rnd(7);
    for (let y = 12; y < H - 10; y += 34) for (let x = 10; x < W - 10; x += 28) { const on = r() > 0.55; g.fillStyle = on ? (r() > 0.5 ? '#ffd58a' : '#f3c46a') : '#2a2f40'; g.fillRect(x, y, 16, 20); } }, 256, 512, 'subte-fachada');
  const bld = React.useMemo(() => { const r = rnd(12); return Array.from({ length: 9 }, (_, i) => ({ x: -4.4 + i * 1.1, h: 1.6 + r() * 1.6, w: 1.0 + r() * 0.12, z: -2.9 - r() * 0.3 })); }, []);
  return (
    <group>
      <hemisphereLight args={['#c9d4ff', '#3a3024', 0.55]} />
      <directionalLight position={[-2, 6, 5]} intensity={0.9} color="#fff1dc" />
      <pointLight position={[0, 2.6, 1.6]} intensity={9} color="#ffe2b8" distance={9} />
      <fog attach="fog" args={['#0b0f1c', 7, 16]} />
      <mesh position={[0, 4, -4.2]}><planeGeometry args={[14, 9]} /><meshBasicMaterial color="#0b0f1c" toneMapped={false} fog={false} /></mesh>
      {mode === 'subte' && <group>
        {/* andén */}
        <mesh position={[0, PLAT_Y / 2, 4.7]}><boxGeometry args={[14, PLAT_Y, 10.6]} /><meshStandardMaterial color="#4e4a42" roughness={0.9} /></mesh>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, PLAT_Y + 0.002, 4.7]}><planeGeometry args={[14, 10.6]} /><meshStandardMaterial map={tiles} roughness={0.9} /></mesh>
        <mesh position={[0, PLAT_Y + 0.004, -0.56]}><boxGeometry args={[12, 0.006, 0.08]} /><meshStandardMaterial color="#e8c23a" emissive="#5a4a10" /></mesh>
        {/* foso con vía (desde el cuadro 0) */}
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.001, RAIL_Z]}><planeGeometry args={[12, 1.0]} /><meshStandardMaterial color="#1c1a18" roughness={1} /></mesh>
        {Array.from({ length: 40 }, (_, i) => <mesh key={i} position={[-6 + i * 0.3, 0.012, RAIL_Z]}><boxGeometry args={[0.07, 0.024, 0.62]} /><meshStandardMaterial color="#3d3128" /></mesh>)}
        {[-0.18, 0.18].map((dz) => <mesh key={dz} position={[0, 0.04, RAIL_Z + dz]}><boxGeometry args={[12, 0.03, 0.03]} /><meshStandardMaterial color="#9aa3ad" metalness={0.5} roughness={0.4} /></mesh>)}
        {/* pared del túnel, azulejos */}
        <mesh position={[0, 1.4, -1.62]}><planeGeometry args={[12, 2.8]} /><meshStandardMaterial map={wall} roughness={0.9} /></mesh>
        {[-2, 0, 2].map((x) => <mesh key={x} position={[x, 1.55, -0.2]}><boxGeometry args={[0.9, 0.04, 0.08]} /><meshStandardMaterial color="#fff6dc" emissive="#fff0c8" emissiveIntensity={0.8} /></mesh>)}
      </group>}
      {mode === 'calle' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, -0.4]}><planeGeometry args={[12, 2.0]} /><meshStandardMaterial map={asphalt} roughness={0.95} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-5.5 + i, 0.004, -0.4]}><boxGeometry args={[0.5, 0.004, 0.04]} /><meshStandardMaterial color="#d9d4c4" /></mesh>)}
        <mesh position={[0, 0.04, 5.3]}><boxGeometry args={[14, 0.08, 9.4]} /><meshStandardMaterial color="#5b5852" roughness={0.9} /></mesh>
        <mesh position={[0, 0.04, -2.0]}><boxGeometry args={[12, 0.08, 1.2]} /><meshStandardMaterial color="#4b4843" roughness={0.9} /></mesh>
        {bld.map((b, i) => <mesh key={i} position={[b.x, b.h / 2, b.z]}><boxGeometry args={[b.w, b.h, 0.8]} /><meshStandardMaterial map={facade} color="#c8c8d8" roughness={0.9} /></mesh>)}
        {[-2.2, 0.6, 3.2].map((x) => <group key={x} position={[x, 0, 0.75]}><mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.02, 0.02, 1.1, 6]} /><meshStandardMaterial color="#3a3d44" /></mesh>
          <mesh position={[0, 1.1, -0.12]}><boxGeometry args={[0.08, 0.04, 0.26]} /><meshStandardMaterial color="#fff2cc" emissive="#ffe3a0" emissiveIntensity={1} /></mesh></group>)}
      </group>}
      {mode === 'peaje' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, -0.2]}><planeGeometry args={[12, 2.6]} /><meshStandardMaterial map={asphalt} roughness={0.95} /></mesh>
        {[-0.85, 0.45].map((z) => <mesh key={z} position={[0, 0.004, z]}><boxGeometry args={[12, 0.004, 0.03]} /><meshStandardMaterial color="#d9d4c4" /></mesh>)}
        <mesh position={[0, 0.04, 5.6]}><boxGeometry args={[14, 0.08, 9.6]} /><meshStandardMaterial color="#4b4843" roughness={0.9} /></mesh>
        <mesh position={[0, 0.04, -2.2]}><boxGeometry args={[12, 0.08, 1.4]} /><meshStandardMaterial color="#3e3c38" roughness={0.9} /></mesh>
        {bld.map((b, i) => <mesh key={i} position={[b.x, b.h * 0.45, b.z - 0.3]}><boxGeometry args={[b.w, b.h * 0.9, 0.8]} /><meshStandardMaterial map={facade} color="#a8a8bc" roughness={0.9} /></mesh>)}
      </group>}
      {mode === 'mesa' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.003, 3]}><planeGeometry args={[14, 14]} /><meshStandardMaterial map={tiles} roughness={0.9} /></mesh>
        <mesh position={[0, 1.4, -1.9]}><planeGeometry args={[12, 2.8]} /><meshStandardMaterial map={wall} roughness={0.9} /></mesh>
      </group>}
      {!p.noShade && <Shade y1={p.shadeY ?? 640} a={p.shadeA ?? 0.92} />}
    </group>
  );
};

/* ---------- Formación de subte: n coches de 4,3 u con 0,2 u de separación (no se superponen). p.kf = [[t, x del frente], ...] ---------- */
const CAR_L = 4.3, CAR_GAP = 0.2;
const Coach: React.FC<{ lit: number }> = ({ lit }) => (
  <group>
    <Bx s={[CAR_L, 0.78, 0.7]} pos={[0, 0.53, 0]} c="#d7dbe0" />
    <Bx s={[CAR_L, 0.06, 0.71]} pos={[0, 0.3, 0]} c="#2f6bff" />
    <Bx s={[CAR_L - 0.1, 0.06, 0.66]} pos={[0, 0.95, 0]} c="#aeb4bc" />
    {Array.from({ length: 6 }, (_, i) => <Bx key={i} s={[0.46, 0.24, 0.712]} pos={[-1.75 + i * 0.7, 0.62, 0]} c="#1b2a44" e="#ffe9b0" ei={0.35 * lit} />)}
    {[-1.4, 0, 1.4].map((x) => <Bx key={x} s={[0.26, 0.5, 0.714]} pos={[x + 0.35, 0.5, 0]} c="#9ea6b0" />)}
    {[-1.6, 1.6].map((x) => <group key={x}>{[-0.24, 0.24].map((z) => <Cyl key={z} r={0.07} h={0.05} pos={[x, 0.11, z]} rot={[PI / 2, 0, 0]} c="#22262c" />)}</group>)}
  </group>
);
export const Train: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 3; const x = p.kf ? curve(p.kf, t) : (p.x ?? 0);
  return (<Key><group position={[x, 0.04, RAIL_Z]}>
    {Array.from({ length: n }, (_, i) => <group key={i} position={[-CAR_L / 2 - i * (CAR_L + CAR_GAP), 0, 0]}><Coach lit={1} /></group>)}
    <Bx s={[0.04, 0.12, 0.3]} pos={[0.01, 0.4, 0]} c="#fff4d0" e="#fff4d0" ei={1} />
  </group></Key>);
};

/* ---------- Colectivo (3 x 0,75 u). p.kf = [[t, x], ...]; p.c color ---------- */
export const Bus: React.FC<P> = ({ t, p }) => {
  const x = p.kf ? curve(p.kf, t) : 0; const c = p.c ?? '#f2c230'; const c2 = p.c2 ?? '#1f8a5a';
  const v = p.kf ? (curve(p.kf, t + 0.02) - curve(p.kf, t - 0.02)) / 0.04 : 0;
  return (<Key><group position={[x, 0, 0]} rotation={[0, p.dir === -1 ? PI : 0, 0]}>
    <Bx s={[3.0, 0.62, 0.62]} pos={[0, 0.44, 0]} c={c} />
    <Bx s={[3.0, 0.14, 0.63]} pos={[0, 0.2, 0]} c={c2} />
    <Bx s={[2.5, 0.2, 0.632]} pos={[-0.15, 0.56, 0]} c="#1b2533" e="#ffe2a0" ei={0.3} />
    <Bx s={[0.02, 0.3, 0.5]} pos={[1.505, 0.52, 0]} c="#1b2533" e="#cfe2ff" ei={0.2} />
    {[-1, 1].map((s) => <Bx key={s} s={[0.02, 0.05, 0.08]} pos={[1.51, 0.22, s * 0.22]} c="#fff6d8" e="#fff6d8" ei={1} />)}
    {[-0.95, 0.95].map((xx) => [-0.31, 0.31].map((z) => <Cyl key={xx + ':' + z} r={0.12} h={0.06} pos={[xx, 0.12, z]} rot={[PI / 2, 0, -t * v * 8]} c="#1a1d22" />))}
  </group></Key>);
};

/* ---------- Auto (1,1 x 0,38 u). p.kf = [[t, x], ...] ---------- */
export const Car: React.FC<P> = ({ t, p }) => {
  const x = p.kf ? curve(p.kf, t) : 0; const c = p.c ?? '#c8482f';
  return (<Key><group position={[x, 0, 0]}>
    <Bx s={[1.1, 0.2, 0.46]} pos={[0, 0.17, 0]} c={c} />
    <Bx s={[0.6, 0.16, 0.42]} pos={[-0.05, 0.35, 0]} c={c} />
    <Bx s={[0.62, 0.11, 0.425]} pos={[-0.05, 0.35, 0]} c="#1b2533" e="#cfe2ff" ei={0.15} />
    {[-1, 1].map((s) => <Bx key={s} s={[0.02, 0.04, 0.08]} pos={[0.555, 0.18, s * 0.15]} c="#fff6d8" e="#fff6d8" ei={1} />)}
    {[-0.34, 0.34].map((xx) => [-0.23, 0.23].map((z) => <Cyl key={xx + ':' + z} r={0.08} h={0.05} pos={[xx, 0.08, z]} rot={[PI / 2, 0, 0]} c="#1a1d22" />))}
  </group></Key>);
};

/* ---------- Muñeco sin rasgos, 0,43 u. p.kf = [[t, x], ...] para caminar en x (gira suave según el sentido); p.face = rotación y quieto ---------- */
export const Person: React.FC<P> = ({ t, p }) => {
  const x = p.kf ? curve(p.kf, t) : 0; const v = p.kf ? (curve(p.kf, t + 0.03) - curve(p.kf, t - 0.03)) / 0.06 : 0;
  const walk = clamp(Math.abs(v) / 0.15); const ph = t * 9;
  const face = p.turn ? curve(p.turn, t) : (p.face ?? 0);
  const sh = p.shirt ?? '#3a7bd5', pa = p.pants ?? '#2a2e3a', sk = '#c99a72';
  const leg = Math.sin(ph) * 0.5 * walk, arm = Math.sin(ph) * 0.45 * walk;
  return (<Key><group position={[x, 0, 0]} rotation={[0, face, 0]}>
    {[-1, 1].map((s) => <group key={s} position={[0.035 * s, 0.2, 0]} rotation={[s * leg, 0, 0]}><Bx s={[0.055, 0.2, 0.06]} pos={[0, -0.1, 0]} c={pa} /></group>)}
    <Bx s={[0.13, 0.15, 0.08]} pos={[0, 0.28, 0]} c={sh} />
    {[-1, 1].map((s) => <group key={s} position={[0.085 * s, 0.35, 0]} rotation={[-s * arm, 0, s * 0.06]}><Bx s={[0.035, 0.14, 0.04]} pos={[0, -0.07, 0]} c={sh} /></group>)}
    <mesh position={[0, 0.39, 0]}><sphereGeometry args={[0.045, 10, 8]} /><Mat c={sk} /></mesh>
    <mesh position={[0, 0.405, -0.005]}><sphereGeometry args={[0.047, 10, 6, 0, PI * 2, 0, PI / 2]} /><Mat c={p.hair ?? '#2b1d14'} /></mesh>
  </group></Key>);
};

/* ---------- Pila de monedas: n monedas que aparecen de a una entre at y at+dur ---------- */
export const Coins: React.FC<P> = ({ t, p }) => {
  const { n = 6, at = 0, dur = 1, r = 0.12, h = 0.035 } = p; const vis = n * eo((t - at) / dur);
  return (<Key><group>{Array.from({ length: n }, (_, i) => { const k = clamp(vis - i); if (k <= 0) return null;
    return <Cyl key={i} r={r} h={h} pos={[0, h / 2 + i * h * 1.02 + (1 - k) * 0.15, 0]} seg={14} c={GOLD} e="#6a4a08" ei={0.4} o={k < 1 ? k : undefined} />; })}</group></Key>);
};

/* ---------- Barras a escala (pesos). bars: [{x, v, c, grow, dur, cap: {v, at, c}}]; p.k u por peso; p.target = línea fina a ese valor ---------- */
export const Bars: React.FC<P> = ({ t, p }) => {
  const { bars = [], k = 0.0011, w = 0.6 } = p;
  return (<Key><group>{bars.map((b: any, i: number) => {
    const g = b.grow === undefined ? 1 : eo((t - b.grow) / (b.dur ?? 1)); const h = Math.max(0.002, b.v * k * g);
    const cap = b.cap ? eo((t - b.cap.at) / 0.5) : 0; const ch = b.cap ? b.cap.v * k * cap : 0;
    return <group key={i} position={[b.x, 0, b.z ?? 0]}>
      <Bx s={[w + 0.08, 0.04, w + 0.08]} pos={[0, 0.02, 0]} c="#2e3240" />
      <Bx s={[w, h, w]} pos={[0, 0.04 + h / 2, 0]} c={b.c} e={b.c} ei={0.2} />
      {Array.from({ length: Math.floor(h / (200 * k)) }, (_, j) => <Bx key={j} s={[w + 0.01, 0.008, w + 0.01]} pos={[0, 0.04 + (j + 1) * 200 * k, 0]} c="#000000" o={0.25} />)}
      {ch > 0.001 && <Bx s={[w + 0.04, ch, w + 0.04]} pos={[0, 0.04 + h + ch / 2, 0]} c={b.cap.c} e={b.cap.c} ei={0.7} />}
    </group>; })}
    {p.target !== undefined && t >= (p.targetAt ?? 0) && (() => { const o = eo((t - (p.targetAt ?? 0)) / 0.5); const y = 0.04 + p.target * k; const xs = bars.map((b: any) => b.x); const x0 = Math.min(...xs) - w / 2 - 0.15, x1 = Math.max(...xs) + w / 2 + 0.15;
      return <Bx s={[x1 - x0, 0.016, w + 0.2]} pos={[(x0 + x1) / 2, y, 0]} c="#ffffff" e="#ffffff" ei={0.6} o={0.85 * o} />; })()}
  </group></Key>);
};

/* ---------- Flecha de subida ---------- */
export const Up: React.FC<P> = ({ tt, p }) => {
  const { len = 0.9, c = GREEN, r = 0.06 } = p; const k = Math.max(0.001, eo(tt / 0.5));
  return (<Key><group><Bx s={[r * 2, len * k, r * 2]} pos={[0, (len * k) / 2, 0]} c={c} e={c} ei={0.6} />
    <mesh position={[0, len * k + r * 2, 0]}><coneGeometry args={[r * 3.3, r * 4.4, 4]} /><Mat c={c} e={c} ei={0.6} /></mesh></group></Key>);
};

/* ---------- Validador (poste con pantalla lisa, sin logo) + tarjeta azul lisa que se acerca en p.tap ---------- */
export const Reader: React.FC<P> = ({ t, p }) => {
  const tap = p.tap ?? 0.5; const k = eio((t - (tap - 0.6)) / 0.6); const lit = t >= tap ? 1 - clamp((t - tap - 1.2) / 0.6) * 0.3 : 0;
  const cx = lerp(0.55, 0.0, k), cy = lerp(0.62, 0.92, k), cz = lerp(0.35, 0.16, k);
  return (<Key><group>
    <Cyl r={0.05} h={0.75} pos={[0, 0.375, 0]} c="#5a606b" />
    <Bx s={[0.34, 0.44, 0.22]} pos={[0, 0.95, 0]} c="#2c313b" />
    <Bx s={[0.26, 0.16, 0.01]} pos={[0, 1.04, 0.115]} c="#0f1a2a" e="#3a6fff" ei={0.3 + lit * 0.4} />
    <Bx s={[0.22, 0.12, 0.01]} pos={[0, 0.86, 0.115]} c="#1a1f28" e={GREEN} ei={lit * 1.2} />
    <group position={[cx, cy, cz]} rotation={[0, 0, lerp(-0.5, 0, k)]}>
      <Bx s={[0.3, 0.19, 0.012]} c="#2f6bff" e="#1f4bd0" ei={0.3} />
    </group>
  </group></Key>);
};

/* ---------- Boca de subte (escalera que baja, baranda; sin cartel) ---------- */
export const Entrance: React.FC<P> = () => (
  <Key><group>
    <Bx s={[0.55, 0.06, 1.0]} pos={[0, 0.03, 0]} c="#2a2a2e" />
    {Array.from({ length: 5 }, (_, i) => <Bx key={i} s={[0.42, 0.02, 0.18]} pos={[0, 0.06 - i * 0.002, -0.4 + i * 0.2]} c="#6a6660" />)}
    {[-1, 1].map((s) => <group key={s}>
      <Bx s={[0.04, 0.22, 1.0]} pos={[s * 0.27, 0.17, 0]} c="#2e5a3c" />
      <Bx s={[0.03, 0.03, 1.0]} pos={[s * 0.27, 0.3, 0]} c="#c9b25a" />
    </group>)}
    <Bx s={[0.58, 0.22, 0.04]} pos={[0, 0.17, -0.5]} c="#2e5a3c" />
  </group></Key>
);

/* ---------- Cabina de peaje con techo y barrera. p.up = [[t, 0..1], ...] (1 = barrera arriba); p.lanes z de los carriles ---------- */
export const Toll: React.FC<P> = ({ t, p }) => {
  const lanes: number[] = p.lanes ?? [-0.45]; const up = p.up ? curve(p.up, t) : 0;
  return (<Key><group>
    {lanes.map((z) => <group key={z}>
      <Bx s={[0.5, 0.08, 0.16]} pos={[0, 0.04, z - 0.36]} c="#7a7468" />
      <Bx s={[0.34, 0.42, 0.14]} pos={[0, 0.29, z - 0.36]} c="#d8d2c4" />
      <Bx s={[0.26, 0.12, 0.145]} pos={[0, 0.38, z - 0.36]} c="#1b2533" e="#ffe2a0" ei={0.5} />
      <group position={[0.2, 0.22, z - 0.3]} rotation={[-up * 1.3, 0, 0]}>
        <Bx s={[0.04, 0.04, 0.62]} pos={[0, 0, 0.31]} c="#f2f2f2" />
        {[0.15, 0.45].map((d) => <Bx key={d} s={[0.042, 0.042, 0.1]} pos={[0, 0, d]} c="#d23a2a" />)}
      </group>
    </group>)}
    <Bx s={[1.0, 0.06, Math.abs(lanes[lanes.length - 1] - lanes[0]) + 1.3]} pos={[0, 0.95, (lanes[0] + lanes[lanes.length - 1]) / 2 - 0.1]} c="#c9cdd3" />
    {lanes.map((z) => <Cyl key={z} r={0.03} h={0.95} pos={[-0.3, 0.475, z - 0.42]} c="#8f96a0" />)}
  </group></Key>);
};

/* ---------- Grilla de colectivos chicos que crecen (27 líneas) ---------- */
export const Fleet: React.FC<P> = ({ t, p }) => {
  const { n = 27, cols = 9, at = 0, step = 0.05, gx = 0.36, gz = 0.5 } = p; const rows = Math.ceil(n / cols);
  const pal = ['#f2c230', '#2f9bd6', '#e2513a', '#3fae6a', '#e8e2d0', '#8e5bd6'];
  return (<Key><group>{Array.from({ length: n }, (_, i) => { const k = eo((t - at - i * step) / 0.4); if (k <= 0) return null;
    const c = i % cols, r = Math.floor(i / cols);
    return <group key={i} position={[(c - (cols - 1) / 2) * gx, 0, (r - (rows - 1) / 2) * gz]} scale={[1, Math.max(0.01, k), 1]}>
      <Bx s={[0.3, 0.16, 0.14]} pos={[0, 0.1, 0]} c={pal[i % pal.length]} />
      <Bx s={[0.24, 0.05, 0.142]} pos={[-0.02, 0.13, 0]} c="#1b2533" e="#ffe2a0" ei={0.3} />
    </group>; })}</group></Key>);
};

/* ---------- Poste de distancia (sin números) ---------- */
export const Post: React.FC<P> = ({ p }) => (
  <Key><group><Cyl r={0.025} h={0.5} pos={[0, 0.25, 0]} c="#d9d4c4" /><Bx s={[0.14, 0.1, 0.03]} pos={[0, 0.5, 0]} c={p.c ?? '#3ee07a'} e={p.c ?? '#3ee07a'} ei={0.5} /></group></Key>
);

/* ---------- Aro en el piso ---------- */
export const Ring: React.FC<P> = ({ tt, p }) => {
  const k = eo(tt / 0.5); const r = (p.r ?? 0.5) * k;
  return <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, 0]}><ringGeometry args={[Math.max(0.001, r - 0.04), Math.max(0.002, r), 40]} /><meshBasicMaterial color={p.color ?? CYAN} transparent opacity={0.85 * k} toneMapped={false} /></mesh>;
};

export const EXTRA = { world: World, train: Train, bus: Bus, car: Car, person: Person, coins: Coins, bars: Bars, up: Up, reader: Reader, entrance: Entrance, toll: Toll, fleet: Fleet, post: Post, ring: Ring };
