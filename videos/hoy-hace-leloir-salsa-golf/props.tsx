import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Look propio: laboratorio low-poly de los años 60-70 (mesada blanca, azulejos verde agua, estantes con frascos de vidrio sin
// rótulos), un restaurante frente al mar (Mar del Plata, ventana con el mar) y una mesa oscura para la comida.
// Escala única: 1 u = 4 m (muñeco 0,43 u, mesa 0,19 u, mesada 0,23 u).
// Sin carteles 3D con texto, sin logos. Muñecos sin rasgos (cabeza lisa). La medalla es un disco dorado liso, sin grabados.
// La franja de subtítulos (y 290-390 px) siempre queda oscura: `Shade` (de litio-pileta-salar) es un velo pegado a la cámara.
// QC (solo en el bundle de control, nunca en el render): window.__QCF pinta los objetos móviles en magenta plano.
// Nada entra con `pop`: lo que aparece crece o se funde dentro del prop (enter 'none' en beats.ts) y siempre sobre su soporte.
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
const Ball: React.FC<{ r: number; pos?: V3; sc?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ r, pos, sc, c, e, ei, o }) => (
  <mesh position={pos} scale={sc}><sphereGeometry args={[r, 10, 8]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
/** curva por tramos [[t, v], ...] con easing: continua, sin saltos */
const curve = (kf: [number, number][], t: number) => {
  if (!kf.length) return 0; if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};
/** crecimiento suave: 0 antes de `at`, 1 a los d s */
const grow = (t: number, at?: number, d = 0.5) => (at === undefined ? 1 : eo(clamp((t - at) / d)));
const mix = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp(k)).getHexString();

export const GOLD = '#ffb52e', MAYO = '#f3ecc8', KETCHUP = '#c8322a', GOLF = '#f08a6c', CELESTE = '#8fd0ea', SHRIMP = '#ff8a5c';
export const TABLE_H = 0.19, BENCH_H = 0.23;

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 660, a = 0.93 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 450 ? 1 : 1 - clamp((px - 450) / (y1 - 450)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(6,8,14,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'lel-shade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo. p.mode: 'lab' | 'resto' (frente al mar) | 'mesa' (fondo oscuro) | 'calle'. p.dim = luz baja ---------- */
export const World: React.FC<P> = ({ p }) => {
  const mode = p.mode ?? 'lab'; const dim = p.dim ? 0.45 : 1;
  const tiles = useTex((g, W, H) => { g.fillStyle = '#9fc9bd'; g.fillRect(0, 0, W, H); g.strokeStyle = '#86b0a4'; g.lineWidth = 3;
    for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo((i * W) / 16, 0); g.lineTo((i * W) / 16, H); g.stroke(); g.beginPath(); g.moveTo(0, (i * H) / 16); g.lineTo(W, (i * H) / 16); g.stroke(); } }, 512, 512, 'lel-azulejo');
  const floor = useTex((g, W, H) => { const n = 12;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#d9d4c7' : '#5b5f66'; g.fillRect((i * W) / n, (j * H) / n, W / n, H / n); } }, 512, 512, 'lel-damero');
  const wood = useTex((g, W, H) => { g.fillStyle = '#7a4f2e'; g.fillRect(0, 0, W, H); const r = rnd(3);
    for (let y = 0; y < H; y += 32) { g.fillStyle = r() > 0.5 ? '#86593a' : '#6f4628'; g.fillRect(0, y + 1, W, 30); } }, 512, 512, 'lel-madera');
  const sea = useTex((g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H);
    [[0, '#f2c58c'], [0.45, '#f7dcb0'], [0.5, '#2f6f9a'], [1, '#1d4c70']].forEach(([f, c]) => gr.addColorStop(f as number, c as string)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 40; i++) g.fillRect(((i * 37) % W), H * 0.55 + ((i * 53) % (H * 0.4)), 18, 2); }, 256, 256, 'lel-mar');
  return (
    <group>
      <hemisphereLight args={['#f1f4ff', '#4a3b2c', 0.65 * dim]} />
      <directionalLight position={[-2, 6, 5]} intensity={0.95 * dim} color="#fff3e0" />
      <pointLight position={[0, 1.4, 1.4]} intensity={5 * dim} color="#ffe6c2" distance={6} />
      {p.spot && <pointLight position={[0, 0.9, 0.4]} intensity={4} color="#ffd9a0" distance={2.2} />}
      <fog attach="fog" args={['#0b0d14', p.fogNear ?? 5, p.fogFar ?? 12]} />
      <mesh position={[0, 3, -3.2]}><planeGeometry args={[14, 9]} /><meshBasicMaterial color="#0b0d14" toneMapped={false} fog={false} /></mesh>
      {mode === 'lab' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 1.6]}><planeGeometry args={[10, 6]} /><meshStandardMaterial map={floor} roughness={0.9} /></mesh>
        <mesh position={[0, 0.8, -0.9]}><boxGeometry args={[8, 1.6, 0.1]} /><meshStandardMaterial map={tiles} roughness={0.8} /></mesh>
        {/* estante con frascos de vidrio sin rótulo */}
        <mesh position={[0.2, 0.62, -0.8]}><boxGeometry args={[2.4, 0.02, 0.12]} /><meshStandardMaterial color="#8a6a48" /></mesh>
        {[-0.8, -0.6, -0.42, -0.2, 0.05, 0.3, 0.5, 0.75, 0.98, 1.2].map((x, i) => <mesh key={x} position={[x, 0.63 + 0.05 + (i % 3) * 0.01, -0.8]}>
          <cylinderGeometry args={[0.035, 0.04, 0.1 + (i % 3) * 0.02, 10]} /><meshStandardMaterial color={['#7fc6d6', '#c9e7a8', '#e6c07a', '#b9a6e0'][i % 4]} transparent opacity={0.85} emissive={['#7fc6d6', '#c9e7a8', '#e6c07a', '#b9a6e0'][i % 4]} emissiveIntensity={0.15} /></mesh>)}
        {/* ventana */}
        <mesh position={[-1.3, 0.95, -0.84]}><boxGeometry args={[0.5, 0.36, 0.02]} /><meshStandardMaterial color="#c9e2f2" emissive="#c9e2f2" emissiveIntensity={0.35} /></mesh>
      </group>}
      {mode === 'resto' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 1.6]}><planeGeometry args={[10, 6]} /><meshStandardMaterial map={wood} roughness={0.9} /></mesh>
        <mesh position={[0, 0.8, -0.9]}><boxGeometry args={[8, 1.6, 0.1]} /><meshStandardMaterial color="#e9e0cf" roughness={0.9} /></mesh>
        {[-0.75, 0.75].map((x) => <group key={x} position={[x, 0.62, -0.84]}>
          <mesh><planeGeometry args={[0.9, 0.5]} /><meshBasicMaterial map={sea} toneMapped={false} /></mesh>
          <mesh position={[0, 0, 0.005]}><boxGeometry args={[0.92, 0.02, 0.02]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
          <mesh position={[0, 0, 0.005]}><boxGeometry args={[0.02, 0.52, 0.02]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
        </group>)}
      </group>}
      {mode === 'mesa' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.003, 2]}><planeGeometry args={[14, 10]} /><meshStandardMaterial map={wood} roughness={0.9} /></mesh>
        <mesh position={[0, 1.4, -1.6]}><planeGeometry args={[12, 2.8]} /><meshStandardMaterial color="#20222c" roughness={0.9} /></mesh>
      </group>}
      {mode === 'calle' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 1.6]}><planeGeometry args={[12, 6]} /><meshStandardMaterial color="#8b8d90" roughness={0.95} /></mesh>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 0.75]}><planeGeometry args={[12, 0.9]} /><meshStandardMaterial color="#3a3c42" roughness={0.95} /></mesh>
        <mesh position={[0, 1.4, -1.6]}><planeGeometry args={[12, 2.8]} /><meshStandardMaterial color="#8ab4d6" roughness={0.9} /></mesh>
        {[-1.6, -0.9, 1.0, 1.7].map((x, i) => <mesh key={x} position={[x, 0.18 + (i % 2) * 0.05, -1.2]}><coneGeometry args={[0.16, 0.36 + (i % 2) * 0.1, 6]} /><meshStandardMaterial color="#4f8a4a" /></mesh>)}
      </group>}
      <Shade />
    </group>
  );
};

/* ---------- Mesa (restaurante) o mesada (laboratorio). p.w, p.d, p.h, p.c (tapa), p.cloth ---------- */
export const Table: React.FC<P> = ({ p }) => {
  const { w = 0.6, d = 0.4, h = TABLE_H, c = '#f2efe8', leg = '#6b4a2e' } = p;
  return (<group>
    <Bx s={[w, 0.02, d]} pos={[0, h - 0.01, 0]} c={c} />
    {p.cabinet ? <Bx s={[w - 0.02, h - 0.02, d - 0.04]} pos={[0, (h - 0.02) / 2, 0]} c={leg} />
      : [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <Bx key={i} s={[0.02, h - 0.02, 0.02]} pos={[(sx * (w - 0.05)) / 2, (h - 0.02) / 2, (sz * (d - 0.05)) / 2]} c={leg} />)}
  </group>);
};

/* ---------- Muñeco sin rasgos, 0,43 u. p.face = rotación y; p.seq = [[t, 'idle'|'hand'|'talk'|'push'|'sit']]; p.fade = aparición ---------- */
export const Person: React.FC<P> = ({ t, p }) => {
  const face = p.face ?? 0; const sh = p.shirt ?? '#f2f2ee', pa = p.pants ?? '#2a2e3a', sk = p.skin ?? '#d2a37c';
  const ph = p.phase ?? 0; const sway = Math.sin((t + ph) * 2.0);
  const sit = p.sit ?? false;
  const pose = (name: string): [number, number] => name === 'hand' ? [0, -1.2] : name === 'talk' ? [-0.5 + Math.sin(t * 5) * 0.15, -0.2] : name === 'push' ? [-1.45, -1.45]
    : name === 'eat' ? [-0.9 + Math.sin(t * 3) * 0.2, -0.3] : sit ? [-0.35, -0.35] : [sway * 0.04, -sway * 0.04];
  const seq: [number, string][] = p.seq ?? [[0, p.pose ?? 'idle']];
  let i = 0; for (let j = 0; j < seq.length; j++) if (t >= seq[j][0]) i = j;
  let q = pose(seq[i][1]);
  if (i > 0) { const k = eio((t - seq[i][0]) / 0.3); const a = pose(seq[i - 1][1]); q = [lerp(a[0], q[0], k), lerp(a[1], q[1], k)]; }
  const lean = seq[i][1] === 'push' ? 0.25 : 0;
  const k = grow(t, p.fade, 0.45);
  const body = (<group rotation={[lean, 0, sway * 0.012]}>
    <Bx s={[0.13, 0.15, 0.08]} pos={[0, 0.275, 0]} c={sh} />
    <group position={[-0.085, 0.345, 0]} rotation={[q[0], 0, -0.06]}><Bx s={[0.035, 0.14, 0.04]} pos={[0, -0.07, 0]} c={sh} /></group>
    <group position={[0.085, 0.345, 0]} rotation={[q[1], 0, 0.06]}><Bx s={[0.035, 0.14, 0.04]} pos={[0, -0.07, 0]} c={sh} /></group>
    <mesh position={[0, 0.39, 0]}><sphereGeometry args={[0.045, 10, 8]} /><Mat c={sk} /></mesh>
    <mesh position={[0, 0.405, -0.005]}><sphereGeometry args={[0.047, 10, 6, 0, PI * 2, 0, PI / 2]} /><Mat c={p.hair ?? '#9a9a9a'} /></mesh>
  </group>);
  return (<Key><group rotation={[0, face, 0]} scale={[k, k, k]}>
    {sit ? <group position={[0, -0.03, 0]}>
      {[-1, 1].map((s) => <group key={s}>
        <Bx s={[0.055, 0.06, 0.12]} pos={[0.035 * s, 0.205, 0.05]} c={pa} />
        <Bx s={[0.055, 0.145, 0.06]} pos={[0.035 * s, 0.1025, 0.1]} c={pa} />
      </group>)}
      {body}
    </group> : <group>
      {[-1, 1].map((s) => { const wl = seq[i][1] === 'push' ? Math.sin(t * 7 + (s > 0 ? PI : 0)) * 0.35 : 0;
        return <group key={s} position={[0.035 * s, 0.2, 0]} rotation={[wl, 0, 0]}><Bx s={[0.055, 0.2, 0.06]} pos={[0, -0.1, 0]} c={pa} /></group>; })}
      {body}
    </group>}
  </group></Key>);
};

/* ---------- Silla de paja: asiento tejido, patas de madera atadas con alambre (aros grises). p.wire = cuándo brillan los alambres ---------- */
export const Chair: React.FC<P> = ({ t, p }) => {
  const h = 0.13, w = 0.15; const wk = p.wire === undefined ? 0 : grow(t, p.wire, 0.4);
  return (<group>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => <group key={i} position={[(sx * (w - 0.02)) / 2, 0, (sz * (w - 0.02)) / 2]}>
      <Bx s={[0.016, h, 0.016]} pos={[0, h / 2, 0]} c="#8a5a32" />
      {[0.04, 0.075].map((y) => <Cyl key={y} r={0.013} h={0.008} pos={[0, y, 0]} seg={8} c={mix('#8d9299', '#e9eef5', wk)} e="#ffffff" ei={0.6 * wk} />)}
    </group>)}
    {/* travesaño atado con alambre entre dos patas */}
    <Bx s={[w - 0.02, 0.01, 0.01]} pos={[0, 0.045, (w - 0.02) / 2]} c="#8a5a32" />
    <Bx s={[w, 0.016, w]} pos={[0, h + 0.008, 0]} c="#d9b45a" />
    {[-0.045, -0.015, 0.015, 0.045].map((x) => <Bx key={x} s={[0.006, 0.018, w]} pos={[x, h + 0.009, 0]} c="#b8923e" />)}
    {[-1, 1].map((s) => <Bx key={s} s={[0.016, 0.2, 0.016]} pos={[(s * (w - 0.02)) / 2, h + 0.1, -(w - 0.02) / 2]} c="#8a5a32" />)}
    <Bx s={[w, 0.03, 0.012]} pos={[0, h + 0.17, -(w - 0.02) / 2]} c="#8a5a32" />
  </group>);
};

/* ---------- Plato con langostinos. p.n; p.at = aparecen de a uno sobre el plato ---------- */
export const Shrimp: React.FC<P> = ({ t, p }) => {
  const { n = 5, at, r = 0.085 } = p;
  return (<group>
    <Cyl r={r} r2={r + 0.01} h={0.01} pos={[0, 0.005, 0]} c="#f7f7f2" />
    <Key>{Array.from({ length: n }, (_, i) => { const k = at === undefined ? 1 : grow(t, at + i * 0.12, 0.35); if (k <= 0) return null; const a = (i / n) * PI * 2;
      return <group key={i} position={[Math.cos(a) * r * 0.5, 0.018, Math.sin(a) * r * 0.5]} rotation={[0, -a, 0]} scale={[k, k, k]}>
        {[0, 1, 2, 3].map((j) => { const b = (j / 3) * PI * 0.9; return <Ball key={j} r={0.014 - j * 0.002} pos={[Math.cos(b) * 0.025, 0, Math.sin(b) * 0.025]} c={j === 3 ? '#e2553a' : SHRIMP} />; })}
      </group>; })}</Key>
  </group>);
};

/* ---------- Bol con salsa. p.c color inicial; p.kf = [[t, 0..1]] mezcla hacia p.c2; p.fill = [[t, nivel 0..1]]; p.stir = desde cuándo gira la cuchara ---------- */
export const Bowl: React.FC<P> = ({ t, p }) => {
  const { r = 0.05, c = MAYO, c2 = GOLF } = p; const m = p.kf ? curve(p.kf, t) : 0; const lvl = p.fill ? curve(p.fill, t) : 1;
  const col = m > 0 ? mix(c, c2, m) : c;
  const sk = p.stir === undefined ? -1 : t - p.stir;
  return (<group>
    <Cyl r={r * 0.7} r2={r} h={r * 0.7} pos={[0, r * 0.35, 0]} c="#eef2f5" />
    <Key><group>
      {lvl > 0.02 && <Cyl r={r * 0.68 + (r * 0.28) * lvl} h={0.004} pos={[0, 0.006 + r * 0.66 * lvl, 0]} c={col} e={col} ei={0.15} />}
      {sk >= 0 && <group position={[0, r * 0.7, 0]} rotation={[0, sk * 5, 0]}><Cyl r={0.004} h={0.11} pos={[r * 0.35, 0.03, 0]} rot={[0, 0, 0.35]} c="#c9ced6" /></group>}
    </group></Key>
  </group>);
};

/* ---------- Frasco de aderezo: botella con tapa. p.c, p.at = crece desde la mesa ---------- */
export const Bottle: React.FC<P> = ({ t, p }) => {
  const k = Math.max(0.001, grow(t, p.at, 0.4)); const c = p.c ?? KETCHUP; const h = p.h ?? 0.09;
  return (<Key><group scale={[1, k, 1]}>
    <Cyl r={0.022} h={h} pos={[0, h / 2, 0]} c={c} e={c} ei={0.1} />
    <Cyl r={0.01} r2={0.008} h={0.03} pos={[0, h + 0.015, 0]} c={p.cap ?? '#f4f4f4'} />
  </group></Key>);
};

/* ---------- Chorro: gotas en arco desde (from) hasta el bol en el origen. p.at, p.dur, p.c ---------- */
export const Pour: React.FC<P> = ({ t, p }) => {
  const { at = 0, dur = 1, c = KETCHUP, from = [0.12, 0.1, 0] } = p; if (t < at || t > at + dur + 0.7) return null;
  return (<Key><group>{Array.from({ length: 6 }, (_, i) => { const u0 = (t - at) * 1.6 - i / 6; if (u0 < 0 || t - at - (u0 % 1) / 1.6 > dur) return null; const u = u0 % 1;
    return <Ball key={i} r={0.008} pos={[lerp(from[0], 0, u), lerp(from[1], 0.04, u) + Math.sin(u * PI) * 0.06, lerp(from[2], 0, u)]} c={c} />; })}</group></Key>);
};

/* ---------- Hoja de patente (sin texto: renglones grises) y cruz roja que se dibuja encima. p.cross ---------- */
export const Paper: React.FC<P> = ({ t, p }) => {
  const k = p.cross === undefined ? 0 : grow(t, p.cross, 0.4);
  return (<group rotation={[-PI / 2, 0, 0]}>
    <Bx s={[0.2, 0.26, 0.004]} pos={[0, 0, 0.002]} c="#f4efe2" />
    {Array.from({ length: 8 }, (_, i) => <Bx key={i} s={[i === 0 ? 0.1 : 0.15, 0.008, 0.005]} pos={[i === 0 ? -0.02 : 0, 0.1 - i * 0.026, 0.003]} c={i === 0 ? '#556' : '#b8b4aa'} />)}
    <Cyl r={0.025} h={0.004} pos={[0.055, -0.095, 0.004]} rot={[PI / 2, 0, 0]} c="#d4a84a" />
    {k > 0 && <Key>{[1, -1].map((s) => <Bx key={s} s={[0.3 * k, 0.025, 0.006]} pos={[0, 0, 0.007]} rot={[0, 0, s * 0.9]} c="#e0302a" e="#e0302a" ei={0.4} />)}</Key>}
  </group>);
};

/* ---------- Pilas de monedas que crecen (p.at, p.dur) y se hunden (p.gone) ---------- */
export const Coins: React.FC<P> = ({ t, p }) => {
  const { n = 4, h = 8, at = 0, dur = 1, gap = 0.07 } = p; const gone = p.gone === undefined ? 1 : 1 - grow(t, p.gone, 0.5);
  const tot = n * h; const shown = Math.floor(grow(t, at, dur) * tot * gone + 0.0001);
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < h; j++) { const idx = j * n + i; if (idx >= shown) continue;
    items.push(<Cyl key={i + '-' + j} r={0.026} h={0.009} pos={[(i - (n - 1) / 2) * gap, 0.005 + j * 0.01, (i % 2) * 0.02]} c={GOLD} e={GOLD} ei={0.25} />); }
  return <Key><group>{items}</group></Key>;
};

/* ---------- Medalla: disco dorado liso sobre un atril (soporte fijo). p.at = el disco crece; gira despacio ---------- */
export const Medal: React.FC<P> = ({ t, p }) => {
  const k = Math.max(0.001, grow(t, p.at, 0.6)); const spin = p.spin === false ? 0.3 : 0.3 + Math.sin(t * 0.9) * 0.5;
  return (<group>
    <Bx s={[0.12, 0.02, 0.08]} pos={[0, 0.01, 0]} c="#3b2a1e" />
    <Bx s={[0.014, 0.07, 0.014]} pos={[0, 0.055, -0.01]} c="#3b2a1e" />
    <Key><group position={[0, 0.13, 0]} rotation={[0, spin, 0]} scale={[k, k, k]}>
      <Cyl r={0.055} h={0.01} rot={[PI / 2, 0, 0]} seg={24} c={GOLD} e={GOLD} ei={0.35} />
      <Cyl r={0.04} h={0.012} rot={[PI / 2, 0, 0]} seg={24} c="#e9a222" e={GOLD} ei={0.2} />
    </group></Key>
  </group>);
};

/* ---------- Aro luminoso en el piso. p.at, p.r, p.c ---------- */
export const Ring: React.FC<P> = ({ t, p }) => {
  const k = grow(t, p.at, 0.4); if (k <= 0) return null; const r = p.r ?? 0.2; const c = p.c ?? '#27e0d8';
  return <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, 0]} scale={[k, k, 1]}><ringGeometry args={[r * 0.88, r, 40]} /><meshBasicMaterial color={c} transparent opacity={0.9} toneMapped={false} /></mesh>;
};

/* ---------- Azúcares: terrones que se achican en orden mientras el matraz se llena y brilla. p.at, p.dur ---------- */
export const Sugar: React.FC<P> = ({ t, p }) => {
  const { at = 0, dur = 2 } = p; const n = 6; const g = grow(t, at, dur);
  return (<group>
    <Key>{Array.from({ length: n }, (_, i) => { const k = 1 - clamp(g * n - i); if (k <= 0.02) return null;
      return <Bx key={i} s={[0.04 * k, 0.04 * k, 0.04 * k]} pos={[-0.2 + (i % 3) * 0.055, 0.02 * k, -0.03 + Math.floor(i / 3) * 0.055]} c="#fbfbf6" />; })}</Key>
    {/* matraz */}
    <group position={[0.12, 0, 0]}>
      <Cyl r={0.025} r2={0.075} h={0.11} pos={[0, 0.055, 0]} c="#cfe9f2" o={0.45} />
      <Cyl r={0.018} h={0.07} pos={[0, 0.145, 0]} c="#cfe9f2" o={0.45} />
      <Key><Cyl r={0.025 + 0.05 * (0.2 + 0.8 * g) * 0.6} r2={0.07} h={0.01 + 0.07 * (0.2 + 0.8 * g)} pos={[0, (0.01 + 0.07 * (0.2 + 0.8 * g)) / 2, 0]} c={mix('#9fd8ff', '#ff6fb0', g)} e={mix('#9fd8ff', '#ff6fb0', g)} ei={0.5} /></Key>
      {/* burbujas dentro del cuello */}
      <Key>{g > 0.05 && [0, 1, 2].map((i) => { const u = ((t * 0.8 + i / 3) % 1); return <Ball key={i} r={0.007} pos={[0, 0.1 + u * 0.08, 0]} c="#ffd1e6" o={0.9 * (1 - u)} />; })}</Key>
    </group>
  </group>);
};

/* ---------- Cámara de fotos antigua sobre trípode; p.flash = destello ---------- */
export const PhotoCam: React.FC<P> = ({ t, p }) => {
  const f = p.flash === undefined ? 0 : Math.max(0, 1 - Math.abs(t - p.flash - 0.12) / 0.15);
  return (<group>
    {[0, 2.1, 4.2].map((a) => <Bx key={a} s={[0.01, 0.3, 0.01]} pos={[Math.cos(a) * 0.04, 0.145, Math.sin(a) * 0.04]} rot={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]} c="#3b2a1e" />)}
    <Bx s={[0.09, 0.07, 0.08]} pos={[0, 0.32, 0]} c="#24262c" />
    <Cyl r={0.022} h={0.04} pos={[0, 0.32, 0.055]} rot={[PI / 2, 0, 0]} c="#111" />
    <Key><Ball r={0.02} pos={[0.03, 0.38, 0.02]} c="#ffffff" e="#ffffff" ei={0.2 + 3 * f} /></Key>
    {f > 0 && <pointLight position={[0.03, 0.38, 0.15]} intensity={8 * f} distance={2} color="#ffffff" />}
  </group>);
};

/* ---------- Casa chica ---------- */
export const House: React.FC<P> = ({ p }) => (
  <group>
    <Bx s={[0.4, 0.26, 0.3]} pos={[0, 0.13, 0]} c={p.c ?? '#e8dcc4'} />
    <mesh position={[0, 0.33, 0]} rotation={[0, PI / 4, 0]}><coneGeometry args={[0.31, 0.14, 4]} /><Mat c="#b5553c" /></mesh>
    <Bx s={[0.07, 0.13, 0.01]} pos={[0.08, 0.065, 0.152]} c="#6b4a2e" />
    <Bx s={[0.08, 0.06, 0.01]} pos={[-0.1, 0.15, 0.152]} c="#ffe1a0" e="#ffcf70" ei={0.4} />
  </group>
);

/* ---------- Auto chiquito celeste empujado por un muñeco. p.kf = [[t, x]] avance común (el muñeco va pegado detrás) ---------- */
export const PushCar: React.FC<P> = ({ t, p }) => {
  const x = p.kf ? curve(p.kf, t) : 0; const vx = p.kf ? (curve(p.kf, t + 0.05) - x) / 0.05 : 0;
  const pushing = p.push !== undefined && t >= p.push; const wr = x / 0.03;
  return (<group position={[x, 0, 0]}>
    <Key><group>
      <Bx s={[0.3, 0.07, 0.15]} pos={[0, 0.065, 0]} c={CELESTE} />
      <mesh position={[0.01, 0.125, 0]} scale={[1, 0.6, 0.85]}><sphereGeometry args={[0.1, 12, 8, 0, PI * 2, 0, PI / 2]} /><Mat c={CELESTE} /></mesh>
      <Bx s={[0.06, 0.035, 0.13]} pos={[0.07, 0.145, 0]} c="#2a3442" />
      {[[-0.09, 1], [0.09, 1], [-0.09, -1], [0.09, -1]].map(([wx, s], i) => <group key={i} position={[wx, 0.03, s * 0.075]} rotation={[PI / 2, 0, 0]}>
        <group rotation={[0, -wr, 0]}><Cyl r={0.03} h={0.02} seg={10} c="#1b1b1e" /><Bx s={[0.04, 0.022, 0.006]} c="#777" /></group></group>)}
    </group></Key>
    <group position={[-0.24, 0, 0]}><Person t={t} tt={t} p={{ face: PI / 2, shirt: '#f2f2ee', hair: '#9a9a9a', seq: pushing && vx > 0.01 ? [[0, 'push']] : pushing ? [[0, 'push']] : [[0, 'idle']] }} /></group>
  </group>);
};

/* ---------- Edificio del instituto (sin texto: frente blanco con ventanas y puerta). p.glow = desde cuándo brillan las ventanas ---------- */
export const Institute: React.FC<P> = ({ t, p }) => {
  const g = p.glow === undefined ? 0 : grow(t, p.glow, 0.6);
  return (<group>
    <Bx s={[0.7, 0.45, 0.35]} pos={[0, 0.225, 0]} c="#efece4" />
    <Bx s={[0.74, 0.03, 0.39]} pos={[0, 0.465, 0]} c="#b9b4a8" />
    {[-0.24, -0.08, 0.08, 0.24].map((x) => [0.3, 0.16].map((y) => <Bx key={x + '-' + y} s={[0.09, 0.08, 0.01]} pos={[x, y, 0.177]} c={mix('#5a6a7a', '#ffe08a', g)} e="#ffd36a" ei={0.6 * g} />))}
    <Bx s={[0.1, 0.12, 0.01]} pos={[0, 0.06, 0.177]} c="#3a2c22" />
  </group>);
};

/* ---------- Fajos de billetes que avanzan por el piso hasta la puerta (x = p.to) y se funden ahí. p.at, p.n ---------- */
export const Packets: React.FC<P> = ({ t, p }) => {
  const { n = 5, at = 0, to = 0.6, from = 0, step = 0.3, dur = 1.2 } = p;
  return (<Key><group>{Array.from({ length: n }, (_, i) => { const u = (t - at - i * step) / dur; if (u >= 1) return null;
    const x = u <= 0 ? from : lerp(from, to, eio(u)); const o = u < 0.85 ? 1 : (1 - u) / 0.15;
    return <group key={i} position={[x, 0.012, (i % 2) * 0.03 - 0.015]}><Bx s={[0.08, 0.02, 0.045]} c="#4f9a5a" o={o} /><Bx s={[0.016, 0.022, 0.047]} c="#e8e2cc" o={o} /></group>; })}</group></Key>);
};

/* ---------- Papas fritas en un plato ---------- */
export const Fries: React.FC<P> = ({ p }) => {
  const r = rnd(7);
  return (<group>
    <Cyl r={0.085} r2={0.095} h={0.01} pos={[0, 0.005, 0]} c="#f7f7f2" />
    {Array.from({ length: 16 }, (_, i) => { const a = r() * PI * 2, d = r() * 0.06;
      return <Bx key={i} s={[0.012, 0.012, 0.07]} pos={[Math.cos(a) * d, 0.018 + (i % 3) * 0.008, Math.sin(a) * d]} rot={[0, r() * PI, 0.1]} c="#f2c14e" />; })}
  </group>);
};

export const EXTRA = { world: World, table: Table, fig: Person, chair: Chair, shrimp: Shrimp, bowl: Bowl, bottle: Bottle, pour: Pour, paper: Paper,
  coins2: Coins, medal: Medal, ring2: Ring, sugar: Sugar, photocam: PhotoCam, house: House, pushcar: PushCar, inst: Institute, packets: Packets, fries: Fries };
