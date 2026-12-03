import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Look propio: estadio low-poly de noche (base: boca-copa-quinta-supera-river). Trofeos dorados genéricos, sin texto.
// Camisetas lisas sin escudo: azul con franja amarilla horizontal contra blanca con franja roja en diagonal. Sin caras, sin texto 3D.
// `Shade` = velo pegado a la cámara: la franja de subtítulos (y 290-390 px) siempre queda oscura.
// Todo entra con animación propia (crece desde el piso o camina): nada usa el `pop` del kit.
// QC (solo en un bundle de control fuera del repo): window.__QCF pinta todas las figuras y objetos en magenta plano.
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const QM: React.FC<{ c: string; e?: string; ei?: number; map?: THREE.Texture }> = ({ c, e, ei, map }) =>
  qc() ? <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} />
    : map ? <meshStandardMaterial map={map} flatShading roughness={0.85} /> : <M c={c} e={e} ei={ei} />;
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><M c={c} e={e} ei={ei} o={o} /></mesh>
);
const QB: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; map?: THREE.Texture }> = ({ s, pos, rot, c, e, ei, map }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><QM c={c} e={e} ei={ei} map={map} /></mesh>
);
const lin = (kf: number[][], t: number, j: number) => {
  if (t <= kf[0][0]) return kf[0][j];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const a = kf[i - 1], b = kf[i]; return lerp(a[j], b[j], (t - a[0]) / (b[0] - a[0])); }
  return kf[kf.length - 1][j];
};
/** 0 -> 1 suave entre `at` y `at + d` (undefined = ya está) */
const grow = (t: number, at: number | undefined, d = 0.45) => (at === undefined ? 1 : eo(clamp((t - at) / d)));
export const GOLD = '#f2b630', GOLDE = '#d08a10';
export const BOCA = '#1840b8', YEL = '#f6c21c', RIV = '#f2f3f7', RED = '#d8202c';

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 560, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(4,7,16,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'bcshade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Estadio de noche ---------- */
export const World: React.FC<P> = ({ p }) => {
  const sky = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, H, 0, 0);
    [[0, '#1c2a4a'], [0.12, '#101a33'], [0.3, '#070c1a'], [1, '#03050c']].forEach(([f, c]) => gr.addColorStop(f as number, c as string));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }, 64, 512, 'bcsky');
  const grass = useTex((g, W, H) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2f7a3a' : '#2a6e34'; g.fillRect(0, (i * H) / 16, W, H / 16 + 1); }
    g.strokeStyle = 'rgba(235,240,235,.8)'; g.lineWidth = 6;
    g.strokeRect(W * 0.06, H * 0.04, W * 0.88, H * 0.92);
    g.beginPath(); g.moveTo(W * 0.06, H * 0.5); g.lineTo(W * 0.94, H * 0.5); g.stroke();
    g.beginPath(); g.arc(W / 2, H / 2, W * 0.12, 0, PI * 2); g.stroke();
  }, 512, 1024, 'bcgrass');
  const fans = useTex((g, W, H) => {
    g.fillStyle = '#141a2a'; g.fillRect(0, 0, W, H); const r = rnd(7);
    const cols = ['#e9edf5', '#2f5bd6', '#f6c21c', '#3a466a', '#c9d2e6'];
    for (let y = 4; y < H; y += 9) for (let x = 3; x < W; x += 7) { if (r() < 0.25) continue; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = 0.3 + r() * 0.35; g.fillRect(x, y, 4, 5); }
    g.globalAlpha = 1;
  }, 512, 128, 'bcfans');
  return (
    <group>
      <fog attach="fog" args={['#0a1022', p.fogNear ?? 9, p.fogFar ?? 22]} />
      <ambientLight intensity={0.25} />
      <mesh position={[0, 6, -4.6]}><planeGeometry args={[14, 12]} /><meshBasicMaterial map={sky} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.003, 0.5]}><planeGeometry args={[10, 12]} /><meshStandardMaterial map={grass} roughness={0.95} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.2 + i * 0.32, -3.3 - i * 0.35]}><boxGeometry args={[12, 0.4, 0.35]} /><meshStandardMaterial map={fans} roughness={1} /></mesh>)}
      <B s={[12, 0.18, 0.1]} pos={[0, 0.09, -3.05]} c="#3a4560" />
      {[-3.2, -1.1, 1.1, 3.2].map((x, i) => <mesh key={i} position={[x, 1.35, -4.3]}><sphereGeometry args={[0.09, 8, 6]} /><meshBasicMaterial color="#fff6d8" toneMapped={false} /></mesh>)}
      <hemisphereLight args={['#b9c8ff', '#1d3a22', 0.65]} />
      <directionalLight position={[2, 6, 5]} intensity={1.1} color="#f4f6ff" />
      <directionalLight position={[-4, 5, 2]} intensity={0.45} color="#c9d6ff" />
      {!p.noShade && <Shade y1={p.shadeY ?? 560} />}
    </group>
  );
};

/* ---------- Camisetas lisas ---------- */
const KITS: Record<string, { a: string; b: string; st: 'h' | 'v' | 'd'; sh: string }> = {
  boca: { a: BOCA, b: YEL, st: 'h', sh: BOCA }, river: { a: RIV, b: RED, st: 'd', sh: '#15171c' },
  central: { a: '#1a4fd0', b: YEL, st: 'v', sh: '#0c1630' }, estu: { a: '#f2f3f7', b: RED, st: 'v', sh: '#15171c' },
  plat: { a: '#f2f3f7', b: '#6b3b1c', st: 'v', sh: '#15171c' },
};
const useKit = (kit: string) => useTex((g, W, H) => { const k = KITS[kit] ?? KITS.boca;
  g.fillStyle = k.a; g.fillRect(0, 0, W, H); g.fillStyle = k.b;
  if (k.st === 'h') g.fillRect(0, H * 0.38, W, H * 0.24);
  else if (k.st === 'v') for (let i = 1; i < 5; i += 2) g.fillRect((i * W) / 5, 0, W / 5, H);
  else { g.strokeStyle = k.b; g.lineWidth = W * 0.2; g.beginPath(); g.moveTo(-W * 0.1, -H * 0.1); g.lineTo(W * 1.1, H * 1.1); g.stroke(); }
}, 128, 128, 'rckit' + kit);

const poseAt = (seq: [number, string][] | undefined, pose: string, t: number) => {
  if (!seq) return pose; let r = seq[0][1]; for (const [a, ps] of seq) if (t >= a) r = ps; return r;
};

/** Jugador sin cara. p: kit 'boca' | 'river', pose / seq, path [[t,x,z]], face, kick */
export const Player: React.FC<P> = ({ t, p }) => {
  const kit = p.kit ?? 'boca'; const tex = useKit(kit);
  const pose = poseAt(p.seq, p.pose ?? 'idle', t);
  const run = pose === 'run'; const ph = t * 11 + (p.ph ?? 0);
  const sw = run ? Math.sin(ph) * 0.7 : pose === 'walk' ? Math.sin(t * 6) * 0.35 : 0;
  const kickT = p.kick !== undefined ? clamp((t - p.kick) / 0.35) : 0;
  const kickA = p.kick !== undefined && t >= p.kick - 0.3 ? (t < p.kick ? 0.8 * eio((t - p.kick + 0.3) / 0.3) : lerp(0.8, -1.2, eio(kickT)) * (1 - clamp((t - p.kick - 0.5) / 0.4))) : 0;
  const cheer = pose === 'cheer';
  const x = p.path ? lin(p.path, t, 1) : 0, z = p.path ? lin(p.path, t, 2) : 0;
  const bob = run ? Math.abs(Math.sin(ph)) * 0.04 : cheer ? Math.abs(Math.sin(t * 7 + (p.ph ?? 0))) * 0.06 : Math.sin(t * 2.2) * 0.006;
  const K = KITS[kit] ?? KITS.boca; const shirt = K.a; const shorts = K.sh; const socks = K.a;
  const hip = 0.46; const armA = cheer ? -2.7 : -sw * 0.8; const armB = cheer ? -2.7 : sw * 0.8;
  return (
    <group position={[x, bob, z]} rotation={[0, p.face ?? 0, 0]}>
      {[-1, 1].map((sd) => { const a = sd === 1 ? sw + kickA : -sw;
        return <group key={sd} position={[sd * 0.075, hip, 0]} rotation={[a, 0, 0]}>
          <QB s={[0.1, 0.2, 0.11]} pos={[0, -0.09, 0]} c={shorts} />
          <QB s={[0.08, 0.26, 0.09]} pos={[0, -0.3, 0]} c={socks} />
          <QB s={[0.09, 0.05, 0.15]} pos={[0, -0.44, 0.03]} c="#101010" />
        </group>; })}
      <QB s={[0.3, 0.36, 0.17]} pos={[0, hip + 0.2, 0]} c={shirt} map={tex} />
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.19, hip + 0.35, 0]} rotation={[sd === -1 ? armA : armB, 0, sd * (cheer ? -0.25 : 0.12)]}>
        <QB s={[0.08, 0.3, 0.09]} pos={[0, -0.14, 0]} c={shirt} />
        <mesh position={[0, -0.31, 0]}><boxGeometry args={[0.07, 0.07, 0.07]} /><QM c="#c99a74" /></mesh>
      </group>)}
      <mesh position={[0, hip + 0.5, 0]}><icosahedronGeometry args={[0.11, 1]} /><QM c="#c99a74" /></mesh>
      <mesh position={[0, hip + 0.555, -0.015]}><sphereGeometry args={[0.105, 8, 6, 0, PI * 2, 0, PI / 2]} /><QM c="#2a1d14" /></mesh>
    </group>
  );
};

/** Pelota. p.path [[t,x,y,z]] */
export const Ball: React.FC<P> = ({ t, p }) => {
  const path: number[][] = p.path ?? [[0, 0, 0.09, 0]];
  const x = lin(path, t, 1), y = lin(path, t, 2), z = lin(path, t, 3);
  return <mesh position={[x, Math.max(0.09, y), z]} rotation={[t * 6, t * 3, 0]}><icosahedronGeometry args={[0.09, 1]} /><QM c="#f6f6f6" /></mesh>;
};

/** Arco con red. p.shake = instantes de gol (la red se infla) */
export const Goal: React.FC<P> = ({ t, p }) => {
  const w = p.w ?? 1.8, h = 0.7, d = 0.5; const sh: number[] = p.shake ?? [];
  const k = sh.reduce((acc, s) => acc + (t > s ? Math.sin((t - s) * 18) * Math.exp(-(t - s) * 3) * 0.08 : 0), 0);
  const net = qc() ? <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} wireframe /> : <meshStandardMaterial color="#dfe6ee" wireframe transparent opacity={0.5} />;
  return (
    <group>
      <QB s={[0.06, h, 0.06]} pos={[-w / 2, h / 2, 0]} c="#f4f4f4" e="#ffffff" ei={0.2} />
      <QB s={[0.06, h, 0.06]} pos={[w / 2, h / 2, 0]} c="#f4f4f4" e="#ffffff" ei={0.2} />
      <QB s={[w + 0.06, 0.06, 0.06]} pos={[0, h, 0]} c="#f4f4f4" e="#ffffff" ei={0.2} />
      <mesh position={[0, h / 2, -d - k]}><planeGeometry args={[w, h, 12, 5]} />{net}</mesh>
      <mesh position={[0, h, -d / 2]} rotation={[PI / 2, 0, 0]}><planeGeometry args={[w, d, 12, 3]} />{net}</mesh>
    </group>
  );
};

/** Trofeo dorado genérico, sin texto. p.at = cuándo crece desde la base; p.spin */
const CupBody: React.FC<{ t: number; spin?: number }> = ({ t, spin = 0.6 }) => (
  <group rotation={[0, t * spin, 0]}>
    <QB s={[0.36, 0.14, 0.36]} pos={[0, 0.07, 0]} c="#2a2a30" />
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.06, 0.12, 0.32, 8]} /><QM c={GOLD} e={GOLDE} ei={0.35} /></mesh>
    <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.22, 0.1, 0.34, 8]} /><QM c={GOLD} e={GOLDE} ei={0.35} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.24, 0.62, 0]} rotation={[0, 0, PI / 2]}><torusGeometry args={[0.08, 0.025, 6, 10]} /><QM c={GOLD} e={GOLDE} ei={0.35} /></mesh>)}
  </group>
);
export const Cup: React.FC<P> = ({ t, p }) => { const k = grow(t, p.at, 0.5);
  return <group scale={[Math.max(0.001, k), Math.max(0.001, k), Math.max(0.001, k)]}><CupBody t={t} spin={p.spin} /></group>; };

/** Columna de la tabla: n trofeos apilados sobre bloques del color del club. p.at[i] = cuándo crece el nivel i; p.hl = nivel que brilla */
export const Stack: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 3; const ats: (number | undefined)[] = p.at ?? []; const lh = 0.52; const c = p.c ?? BOCA; const c2 = p.c2 ?? YEL;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => { const k = grow(t, ats[i], 0.4); if (k <= 0.001) return null; const hl = p.hl === i && t > (ats[i] ?? 0);
        return <group key={i} position={[0, i * lh, 0]} scale={[1, Math.max(0.001, k), 1]}>
          <QB s={[0.5, 0.12, 0.5]} pos={[0, 0.06, 0]} c={c} />
          <QB s={[0.52, 0.03, 0.52]} pos={[0, 0.125, 0]} c={c2} />
          <group position={[0, 0.14, 0]} scale={0.42}><CupBody t={0} spin={0} /></group>
          {hl && <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.26, 10, 8]} /><QM c="#fff1b0" e="#ffd24a" ei={1.4} /></mesh>}
        </group>; })}
    </group>
  );
};

/** Tablero de 25 días (5x5 bloques bajos en el piso) que se encienden uno por uno. p.from, p.dur */
export const Days: React.FC<P> = ({ t, p }) => {
  const from = p.from ?? 0, dur = p.dur ?? 1.5; const lit = Math.floor(clamp((t - from) / dur) * 25 + (t >= from ? 1 : 0));
  return (
    <group>
      {Array.from({ length: 25 }, (_, i) => { const on = i < lit; const x = (i % 5) - 2, z = Math.floor(i / 5) - 2;
        return <QB key={i} s={[0.3, on ? 0.08 : 0.04, 0.3]} pos={[x * 0.36, on ? 0.04 : 0.02, z * 0.36]} c={on ? '#2f6bff' : '#2a3242'} e={on ? '#2f6bff' : undefined} ei={0.6} />; })}
    </group>
  );
};

/** Vitrina de 77 trofeos chicos (7 filas x 11) que se llenan en orden. p.from, p.dur */
export const Shelf: React.FC<P> = ({ t, p }) => {
  const from = p.from ?? 0, dur = p.dur ?? 2; const n = p.n ?? 77; const cols = 11;
  const shown = t < from ? (p.base ?? 0) : Math.max(p.base ?? 0, Math.ceil(clamp((t - from) / dur) * n));
  return (
    <group>
      {Array.from({ length: 7 }, (_, r) => <B key={'s' + r} s={[cols * 0.2 + 0.1, 0.025, 0.2]} pos={[0, r * 0.24, 0]} c="#3a4560" />)}
      {Array.from({ length: Math.min(n, shown) }, (_, i) => { const r = Math.floor(i / cols), cI = i % cols;
        return <group key={i} position={[(cI - (cols - 1) / 2) * 0.2, r * 0.24 + 0.012, 0]} scale={0.24}><CupBody t={0} spin={0} /></group>; })}
    </group>
  );
};

/** Llave de eliminación: bloques bajos en el piso, el de Boca brilla. p.on = cuándo se enciende */
export const Bracket: React.FC<P> = ({ t, p }) => {
  const on = p.on === undefined || t >= p.on;
  const pad = (x: number, z: number, hl: boolean, k: string) => <QB key={k} s={[0.5, 0.06, 0.3]} pos={[x, 0.03, z]} c={hl && on ? YEL : '#3a4560'} e={hl && on ? YEL : undefined} ei={0.7} />;
  return (
    <group>
      {pad(-0.9, -0.5, true, 'a')}{pad(-0.9, 0.3, false, 'b')}{pad(0.9, -0.5, false, 'c')}{pad(0.9, 0.3, false, 'd')}
      <B s={[0.5, 0.03, 0.05]} pos={[-0.55, 0.015, -0.1]} c="#7a86a6" /><B s={[0.5, 0.03, 0.05]} pos={[0.55, 0.015, -0.1]} c="#7a86a6" />
      <QB s={[0.5, 0.06, 0.3]} pos={[0, 0.03, -0.1]} c="#5a6378" />
    </group>
  );
};

/** Aro de color en el piso (crece suave) */
export const Spot: React.FC<P> = ({ t, p }) => { const k = grow(t, p.at, 0.4);
  return <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={Math.max(0.001, 0.6 + 0.4 * k)} visible={k > 0.01}>
    <ringGeometry args={[(p.r ?? 0.5) * 0.85, p.r ?? 0.5, 32]} /><meshBasicMaterial color={p.c ?? '#27e0d8'} toneMapped={false} transparent opacity={0.85 * k} />
  </mesh>; };

/** Columna de puntos: n casilleros; los primeros `on` se encienden en p.at[i] (undefined = ya encendido). p.c */
export const Points: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 3; const on = p.on ?? 0; const ats: (number | undefined)[] = p.at ?? []; const c = p.c ?? YEL;
  return (<group>{Array.from({ length: n }, (_, i) => { const lit = i < on ? grow(t, ats[i], 0.35) : 0;
    return <group key={i} position={[0, 0.08 + i * 0.26, 0]}>
      <QB s={[0.42, 0.2, 0.42]} c="#2a3242" />
      {lit > 0.001 && <group scale={[1, Math.max(0.001, lit), 1]}><QB s={[0.44, 0.22, 0.44]} c={c} e={c} ei={0.7} /></group>}
    </group>; })}</group>);
};

export const EXTRA = { points: Points, world: World, player: Player, ball: Ball, goal: Goal, cup: Cup, stack: Stack, days: Days, shelf: Shelf, bracket: Bracket, spot: Spot };
