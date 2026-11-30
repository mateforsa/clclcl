import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, Person, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Look propio (distinto de los GTA anteriores, que eran neón violeta, living de noche o ciudad): tienda de videojuegos de noche.
// Pared verde petróleo con góndolas metálicas llenas de cajas genéricas (sin carátulas, sin logos, sin texto), piso de baldosas
// en damero crema y gris verdoso. Cada juego es una caja genérica de colores sobre una columna-barra que sube o baja A ESCALA.
// Sin carteles 3D con texto: nombres y cifras van solo en placas 2D. La franja de subtítulos queda oscura con `Shade` (velo pegado
// a la cámara). Modo máscara (window.__MASK, lo usa mask-entry.ts para medir): todo lo que no es la tienda se pinta blanco puro.
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
const MASK = () => typeof window !== 'undefined' && !!(window as any).__MASK;

const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><M c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, h, pos, rot, seg = 12, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r, r, h, seg]} /><M c={c} e={e} ei={ei} o={o} /></mesh>
);
/** curva por tramos [[t, v], ...] con easing: continua, sin saltos */
export const curve = (kf: [number, number][], t: number, dur = 0.7) => {
  if (!kf.length) return 0; let v = kf[0][1];
  for (let i = 1; i < kf.length; i++) { const [t1, v1] = kf[i]; v = lerp(v, v1, eio((t - t1) / dur)); }
  return v;
};

export const WALL = '#16393b', METAL = '#55626a', METAL2 = '#3c474e';
export const BOXC = ['#8a3b3b', '#2f5d8a', '#6d4a8c', '#3f7a52', '#a8743a', '#4b5563', '#8c5a2b', '#335c67', '#7a3e62', '#56703a'];

/* ---------- Velo oscuro pegado a la cámara: la franja de subtítulos (y 290-470) nunca queda clara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 640, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 480 ? 1 : 1 - clamp((px - 480) / (y1 - 480)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(5,12,14,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'tiendashade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Modo máscara: material blanco para todo, fondo negro, se oculta el set del motor ---------- */
const MaskCtl: React.FC<{ gref: React.RefObject<THREE.Group> }> = ({ gref }) => {
  const { scene } = useThree();
  const mat = React.useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, toneMapped: false }), []);
  scene.overrideMaterial = mat; scene.background = new THREE.Color('#000000'); scene.fog = null;
  React.useLayoutEffect(() => {
    const g = gref.current; if (!g) return; let top: THREE.Object3D = g; while (top.parent && top.parent !== scene) top = top.parent;
    const i = scene.children.indexOf(top); scene.children.forEach((c, j) => { if (j < i) c.visible = false; });
  });
  return null;
};

/* ---------- Góndola de pared: estantes metálicos con cajas genéricas de lomo (decorado del fondo) ---------- */
const WallShelf: React.FC<{ x: number; w: number; seed: number }> = ({ x, w, seed }) => {
  const r = rnd(seed); const rows = [0.32, 0.86, 1.4, 1.94];
  const items: { x: number; y: number; w: number; h: number; c: string }[] = [];
  rows.forEach((y) => { let cx = -w / 2 + 0.08; while (cx < w / 2 - 0.25) { const bw = 0.2 + r() * 0.05; if (r() > 0.12) items.push({ x: cx + bw / 2, y, w: bw, h: 0.3 + r() * 0.04, c: BOXC[Math.floor(r() * BOXC.length)] }); cx += bw + 0.04; } });
  return (
    <group position={[x, 0, -3.45]}>
      <B s={[w, 2.45, 0.05]} pos={[0, 1.22, -0.2]} c={METAL2} />
      {rows.map((y, i) => <B key={i} s={[w, 0.04, 0.42]} pos={[0, y - 0.02, 0]} c={METAL} />)}
      {[-w / 2, w / 2].map((px, i) => <B key={'p' + i} s={[0.06, 2.45, 0.44]} pos={[px, 1.22, 0]} c={METAL2} />)}
      {items.map((b, i) => <group key={'b' + i} position={[b.x, b.y + b.h / 2, 0.05]} rotation={[-0.12, 0, 0]}><B s={[b.w, b.h, 0.04]} c={b.c} /><B s={[b.w + 0.004, b.h * 0.14, 0.044]} pos={[0, b.h * 0.38, 0]} c="#14181b" /><B s={[b.w * 0.4, b.w * 0.4, 0.046]} pos={[0, -b.h * 0.06, 0]} rot={[0, 0, PI / 4]} c="#e9e1c8" o={0.5} /></group>)}
      <B s={[w, 0.12, 0.06]} pos={[0, 2.5, 0.12]} c="#e9e1c8" e="#e9e1c8" ei={0.35} />
    </group>
  );
};

/* ---------- Mundo: pared verde petróleo con góndolas, piso de damero ---------- */
export const World: React.FC<P> = ({ p }) => {
  const g = React.useRef<THREE.Group>(null!);
  const wall = useTex((c, W, H) => {
    const gr = c.createLinearGradient(0, H, 0, 0);
    [[0, '#1f4a4b'], [0.25, WALL], [0.45, '#0d2324'], [1, '#050c0d']].forEach(([f, col]) => gr.addColorStop(f as number, col as string));
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
  }, 64, 512, 'tiendawall');
  const floor = useTex((c, W, H) => {
    const n = 16; const s = W / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? '#b9b29e' : '#6f817c'; c.fillRect(i * s, j * s, s, s); }
    c.strokeStyle = 'rgba(30,40,40,.35)'; c.lineWidth = 2; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, H); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(W, i * s); c.stroke(); }
  }, 1024, 1024, 'tiendafloor');
  if (MASK()) return <group ref={g}><MaskCtl gref={g} /></group>;
  return (
    <group ref={g}>
      <fog attach="fog" args={['#0e2224', p.fogNear ?? 10, p.fogFar ?? 24]} />
      <mesh position={[0, 6, -3.76]}><planeGeometry args={[12, 12]} /><meshBasicMaterial map={wall} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 2.4]}><planeGeometry args={[12, 12.4]} /><meshStandardMaterial map={floor} roughness={0.8} /></mesh>
      {!p.noShelves && <>
        <WallShelf x={-2.2} w={2.1} seed={3} />
        <WallShelf x={0} w={2.1} seed={7} />
        <WallShelf x={2.2} w={2.1} seed={11} />
      </>}
      <hemisphereLight args={['#e8f2ee', '#3a3a30', 0.35]} />
      <directionalLight position={[2, 5, 5]} intensity={0.5} color="#fff6e6" />
      {!p.noShade && <Shade y1={p.shadeY ?? 640} a={p.shadeA ?? 0.92} />}
    </group>
  );
};

/* ---------- Caja de juego genérica: sin texto ni carátula; color, franja y un emblema geométrico ---------- */
const Emblem: React.FC<{ kind: string; w: number; h: number; c2: string; c3: string }> = ({ kind, w, h, c2, c3 }) => {
  const z = 0.038;
  if (kind === 'ring') return <group position={[0, -0.03 * h, z]}>
    <mesh rotation={[PI / 2, 0, 0]}><torusGeometry args={[w * 0.24, w * 0.045, 6, 20]} /><M c={c2} e={c2} ei={0.25} /></mesh>
    <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[w * 0.09, w * 0.09, 0.01, 14]} /><M c={c3} /></mesh></group>;
  if (kind === 'stripes') return <group position={[0, -0.05 * h, z]}>
    {[-1, 1].map((s) => <B key={s} s={[w * 0.12, h * 0.62, 0.01]} pos={[s * w * 0.09, 0, 0]} c={s < 0 ? c2 : c3} />)}</group>;
  if (kind === 'sun') return <group position={[0, -0.02 * h, z]}>
    <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[w * 0.26, w * 0.26, 0.01, 18]} /><M c={c2} e={c2} ei={0.3} /></mesh>
    {[0, 1, 2].map((i) => <B key={i} s={[w * 0.62, h * 0.025, 0.012]} pos={[0, -h * 0.03 - i * h * 0.06, 0.004]} c={c3} />)}</group>;
  return <group position={[0, -0.04 * h, z]}><B s={[w * 0.5, w * 0.5, 0.01]} rot={[0, 0, PI / 4]} c={c2} /></group>;
};
export const Case: React.FC<P> = ({ t, p }) => {
  const { w = 0.5, h = 0.68, c = '#2f5d8a', c2 = '#e9e1c8', c3 = '#111', kind = 'diamond', sticker, sway = 0.12 } = p;
  const sk = sticker === undefined ? 0 : eo((t - sticker) / 0.3);
  return (
    <group position={[0, h / 2, 0]} rotation={[0, Math.sin(t * 1.1 + (p.ph ?? 0)) * sway, 0]}>
      <B s={[w, h, 0.07]} c={c} />
      <B s={[w + 0.004, h * 0.12, 0.072]} pos={[0, h * 0.4, 0]} c={p.band ?? '#14181b'} />
      <Emblem kind={kind} w={w} h={h} c2={c2} c3={c3} />
      {sk > 0.001 && <group position={[w * 0.3, h * 0.28, 0.046]} scale={[sk, sk, 1]}>
        <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[w * 0.2, w * 0.2, 0.012, 16]} /><M c="#e8322f" e="#e8322f" ei={0.35} /></mesh>
        <B s={[w * 0.22, w * 0.05, 0.014]} pos={[0, 0, 0.004]} c="#fff" /></group>}
    </group>
  );
};

/* ---------- Columna-barra a escala con una caja encima: `kf` = [[t, valor]] (100 = semana anterior) ---------- */
export const Riser: React.FC<P> = (a) => {
  const { t, p } = a; const { k = 0.009, kf = [[0, 100]], c = '#c9c2ad', ghost, box = {} } = p;
  const v = curve(kf, t, p.dur ?? 0.7); const h = Math.max(0.02, v * k);
  return (
    <group>
      <B s={[0.7, 0.06, 0.5]} pos={[0, 0.03, 0]} c="#2b3236" />
      <B s={[0.5, h, 0.3]} pos={[0, 0.06 + h / 2, 0]} c={c} e={c} ei={0.12} />
      {ghost !== undefined && ghost <= v - 2 && <B s={[0.58, 0.018, 0.36]} pos={[0, 0.06 + ghost * k, 0]} c="#f4f1e6" o={0.55} />}
      <group position={[0, 0.06 + h, 0]}><Case {...a} p={{ ...box, sway: 0 }} /></group>
    </group>
  );
};

/* ---------- Barras simples a escala: bars = [{ x, v, c, at, dur }] ---------- */
export const Bars2: React.FC<P> = ({ t, p }) => {
  const { k = 0.009, w = 0.42, d = 0.3 } = p;
  return (
    <group>
      {p.bars.map((b: any, i: number) => { const g = b.at === undefined ? 1 : eo((t - b.at) / (b.dur ?? 0.6)); const h = Math.max(0.001, b.v * k * g);
        if (b.at !== undefined && t < b.at) return null;
        return <group key={i} position={[b.x, 0, 0]}><B s={[w + 0.1, 0.05, d + 0.1]} pos={[0, 0.025, 0]} c="#2b3236" />
          <B s={[w, h, d]} pos={[0, 0.05 + h / 2, 0]} c={b.c} e={b.c} ei={0.12} /></group>; })}
    </group>
  );
};

/* ---------- Mueble bajo con N cajas paradas en fila; `hi` = índice destacado que sale hacia adelante ---------- */
export const Rack: React.FC<P> = ({ t, p }) => {
  const { n = 11, w = 3.2, seed = 4, hi, hiAt = 0, stag, out, base = 0.5 } = p; const r = rnd(seed); const bw = (w - 0.1) / n - 0.03;
  const cols = Array.from({ length: n }, () => BOXC[Math.floor(r() * BOXC.length)]);
  return (
    <group>
      <B s={[w, base, 0.5]} pos={[0, base / 2, 0]} c="#2a3236" />
      <B s={[w + 0.04, 0.03, 0.54]} pos={[0, base + 0.015, 0]} c={METAL} />
      {cols.map((c, i) => { const x = -w / 2 + 0.05 + (i + 0.5) * (bw + 0.03); const isH = i === hi;
        const appear = stag === undefined ? 1 : eo((t - stag - i * 0.07) / 0.25); if (appear <= 0) return null;
        const f = isH ? eio((t - hiAt) / 0.6) : 0; const o = out !== undefined && isH ? 1 - clamp((t - out) / 0.3) : 1; if (o <= 0) return null;
        return <group key={i} position={[x, base + 0.03, lerp(0, 0.35, f)]} scale={[1, appear, 1]}>
          <Case t={t} tt={0} p={{ w: bw, h: bw * 1.36, c: isH ? '#9a9aa5' : c, c2: '#e9e1c8', kind: ['ring', 'diamond', 'stripes', 'sun'][i % 4], sway: 0 }} /></group>; })}
    </group>
  );
};

/* ---------- Consola genérica en su caja (sin logo): caja azul noche con la silueta clara de una consola ---------- */
export const ConsoleBox: React.FC<P> = () => (
  <group>
    <B s={[0.46, 0.34, 0.3]} pos={[0, 0.17, 0]} c="#1d2f5c" />
    <B s={[0.3, 0.2, 0.01]} pos={[-0.03, 0.17, 0.152]} c="#dfe6ef" />
    <B s={[0.06, 0.2, 0.012]} pos={[-0.03, 0.17, 0.155]} c="#1b2230" />
    <B s={[0.46, 0.05, 0.302]} pos={[0, 0.31, 0]} c="#27e0d8" e="#27e0d8" ei={0.3} />
  </group>
);

/* ---------- Carrito con lo que se va cargando: items = [{ kind: 'console' | 'case', at, c, kind2 }] ---------- */
export const Cart: React.FC<P> = ({ t, p }) => {
  const wire = '#c3ccd2'; const spin = (p.roll ?? 0) * t * 6;
  return (
    <group>
      {[[-0.32, 0.22], [0.32, 0.22], [-0.32, -0.22], [0.32, -0.22]].map(([x, z], i) => <group key={i} position={[x, 0.07, z]} rotation={[spin, 0, 0]}>
        <Cyl r={0.07} h={0.05} rot={[0, 0, PI / 2]} c="#1a1d20" /></group>)}
      <B s={[0.8, 0.04, 0.5]} pos={[0, 0.16, 0]} c={wire} />
      {[[-0.38, 0.22], [0.38, 0.22], [-0.38, -0.22], [0.38, -0.22]].map(([x, z], i) => <B key={'l' + i} s={[0.03, 0.4, 0.03]} pos={[x, 0.36, z]} c={wire} />)}
      <B s={[0.84, 0.03, 0.56]} pos={[0, 0.42, 0]} c="#9aa5ad" o={0.6} />
      <B s={[0.84, 0.3, 0.02]} pos={[0, 0.72, 0.27]} c={wire} o={0.45} />
      <B s={[0.84, 0.3, 0.02]} pos={[0, 0.72, -0.27]} c={wire} o={0.45} />
      <B s={[0.02, 0.3, 0.56]} pos={[-0.42, 0.72, 0]} c={wire} o={0.45} />
      <B s={[0.02, 0.3, 0.56]} pos={[0.42, 0.72, 0]} c={wire} o={0.45} />
      {[0.58, 0.87].map((y) => <B key={y} s={[0.86, 0.025, 0.58]} pos={[0, y, 0]} c={wire} o={0.0} />)}
      {[[0, 0.87, 0.28], [0, 0.87, -0.28]].map((q, i) => <B key={'r' + i} s={[0.86, 0.025, 0.025]} pos={q as V3} c={wire} />)}
      {[[-0.43, 0.87, 0], [0.43, 0.87, 0]].map((q, i) => <B key={'s' + i} s={[0.025, 0.025, 0.58]} pos={q as V3} c={wire} />)}
      <B s={[0.03, 0.03, 0.6]} pos={[-0.62, 1.0, 0]} c="#e8322f" />
      <B s={[0.22, 0.03, 0.03]} pos={[-0.52, 0.94, 0.27]} rot={[0, 0, -0.5]} c={wire} />
      <B s={[0.22, 0.03, 0.03]} pos={[-0.52, 0.94, -0.27]} rot={[0, 0, -0.5]} c={wire} />
      {(p.items ?? []).map((it: any, i: number) => { if (t < it.at) return null; const k = eo((t - it.at) / 0.35);
        return <group key={i} position={[it.x ?? 0, 0.44 + (1 - k) * 0.7, it.z ?? 0]} rotation={[0, it.ry ?? 0, it.rz ?? 0]}>
          {it.kind === 'console' ? <ConsoleBox t={t} tt={0} p={{}} /> : <Case t={t} tt={0} p={{ w: 0.3, h: 0.4, c: it.c, c2: it.c2 ?? '#e9e1c8', c3: it.c3 ?? '#111', band: it.band, kind: it.k ?? 'diamond', sway: 0 }} />}
        </group>; })}
    </group>
  );
};

/* ---------- Comprador (muñeco genérico) con secuencia de poses sin saltos: cambia de pose solo al detenerse ---------- */
export const Shopper: React.FC<P> = ({ t, p }) => {
  const seq: [number, string][] = p.seq ?? [[0, p.pose ?? 'idle']]; let pose = seq[0][1]; for (const [a, ps] of seq) if (t >= a) pose = ps;
  return <Person t={t} tt={0} p={{ ...p, pose }} />;
};

/* ---------- Pila de copias: capas de cajitas que crecen una tras otra ---------- */
export const Copies: React.FC<P> = ({ t, p }) => {
  const { layers = 8, at = 0, dur = 2, cols = 4, rows = 3, c = '#f07a3a', c2 = '#ff4fa0' } = p; const cw = 0.16, ch = 0.22, cd = 0.16;
  return (
    <group>
      <B s={[cols * cw + 0.12, 0.08, rows * cd + 0.12]} pos={[0, 0.04, 0]} c="#7a5a3a" />
      {Array.from({ length: layers }, (_, L) => { const k = eo((t - at - (L * dur) / layers) / 0.3); if (k <= 0) return null;
        return <group key={L} position={[0, 0.08 + L * ch, 0]} scale={[1, k, 1]}>
          {Array.from({ length: cols * rows }, (_, i) => <B key={i} s={[cw - 0.012, ch - 0.01, cd - 0.012]} pos={[-((cols - 1) * cw) / 2 + (i % cols) * cw, ch / 2, -((rows - 1) * cd) / 2 + Math.floor(i / cols) * cd]} c={(i + L) % 3 ? c : c2} />)}
        </group>; })}
    </group>
  );
};

/* ---------- Tablero de estimación: pantalla con barras punteadas y una curva (sin texto ni números) ---------- */
export const EstBoard: React.FC<P> = ({ t, p }) => {
  const tex = useTex((g, W, H) => {
    g.fillStyle = '#0f1a1c'; g.fillRect(0, 0, W, H);
    const hs = [0.55, 0.72, 0.48, 0.8, 0.62, 0.38]; g.setLineDash([14, 10]); g.lineWidth = 6;
    hs.forEach((h, i) => { const x = 50 + i * 75; g.strokeStyle = i % 2 ? '#27e0d8' : '#ffb52e'; g.strokeRect(x, H - 40 - h * (H - 90), 48, h * (H - 90)); });
    g.setLineDash([]); g.strokeStyle = '#f4f1e6'; g.lineWidth = 4; g.beginPath();
    for (let x = 30; x < W - 30; x += 6) { const y = H * 0.32 + Math.sin(x / 38) * 18 + Math.sin(x / 13) * 6; x === 30 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  }, 512, 384, 'estboard');
  const k = p.reveal === undefined ? 1 : eo((t - p.reveal) / 0.5);
  return (
    <group>
      <B s={[0.08, 1.0, 0.08]} pos={[0, 0.5, 0]} c={METAL2} />
      <B s={[0.5, 0.04, 0.4]} pos={[0, 0.02, 0]} c={METAL2} />
      <B s={[1.36, 1.04, 0.06]} pos={[0, 1.4, 0]} c="#20282c" />
      <mesh position={[0, 1.4, 0.032]}><planeGeometry args={[1.26, 0.94]} /><meshBasicMaterial map={tex} toneMapped={false} transparent opacity={0.25 + 0.75 * k} /></mesh>
    </group>
  );
};

export const EXTRA = { world: World, gcase: Case, riser: Riser, bars2: Bars2, rack: Rack, consolebox: ConsoleBox, cart: Cart, shopper: Shopper, copies: Copies, estboard: EstBoard };
