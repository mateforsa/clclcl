import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, lerp, rnd } from '../../src/kit/math';

// Look propio: estadio low-poly de noche. Césped con franjas, tribunas oscuras con público de puntos, luces de torre bajas
// (nunca en la franja de subtítulos). Jugadores sin cara: camiseta blanca con V azul (sin escudo) contra rojinegra a rayas.
// Sin escudos, sin logos, sin texto 3D. `Shade` = velo pegado a la cámara que deja oscura la franja de subtítulos (y 290-390 px).
// QC (solo en el bundle de control, nunca en el render): window.__QCF pinta jugadores, DT y pelota en magenta plano.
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
const QB: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; map?: THREE.Texture }> = ({ s, pos, rot, c, map }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><QM c={c} map={map} /></mesh>
);
/** curva por tramos [[t, v], ...] con easing */
export const curve = (kf: [number, number][], t: number) => {
  if (!kf.length) return 0; if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};
const lin = (kf: number[][], t: number, j: number) => {
  if (t <= kf[0][0]) return kf[0][j];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const a = kf[i - 1], b = kf[i]; return lerp(a[j], b[j], (t - a[0]) / (b[0] - a[0])); }
  return kf[kf.length - 1][j];
};

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 620, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 430 ? 1 : 1 - clamp((px - 430) / (y1 - 430)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(4,7,16,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'stshade' + y1 + a);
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
  }, 64, 512, 'stsky');
  const grass = useTex((g, W, H) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2f7a3a' : '#2a6e34'; g.fillRect(0, (i * H) / 16, W, H / 16 + 1); }
    g.strokeStyle = 'rgba(235,240,235,.85)'; g.lineWidth = 6;
    g.strokeRect(W * 0.06, H * 0.04, W * 0.88, H * 0.92);
    g.beginPath(); g.moveTo(W * 0.06, H * 0.5); g.lineTo(W * 0.94, H * 0.5); g.stroke();
    g.beginPath(); g.arc(W / 2, H / 2, W * 0.12, 0, PI * 2); g.stroke();
    g.strokeRect(W * 0.3, H * 0.04, W * 0.4, H * 0.12); g.strokeRect(W * 0.3, H * 0.84, W * 0.4, H * 0.12);
  }, 512, 1024, 'stgrass');
  const fans = useTex((g, W, H) => {
    g.fillStyle = '#141a2a'; g.fillRect(0, 0, W, H); const r = rnd(4);
    const cols = ['#e9edf5', '#2f6bff', '#c9d2e6', '#3a466a', '#e23b3b'];
    for (let y = 4; y < H; y += 9) for (let x = 3; x < W; x += 7) { if (r() < 0.25) continue; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = 0.35 + r() * 0.35; g.fillRect(x, y, 4, 5); }
    g.globalAlpha = 1;
  }, 512, 128, 'stfans');
  return (
    <group>
      <fog attach="fog" args={['#0a1022', p.fogNear ?? 9, p.fogFar ?? 22]} />
      <ambientLight intensity={0.25} />
      <mesh position={[0, 6, -4.6]}><planeGeometry args={[14, 12]} /><meshBasicMaterial map={sky} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.003, 0.5]}><planeGeometry args={[10, 12]} /><meshStandardMaterial map={grass} roughness={0.95} /></mesh>
      {/* tribuna escalonada al fondo */}
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.2 + i * 0.32, -3.3 - i * 0.35]}><boxGeometry args={[12, 0.4, 0.35]} /><meshStandardMaterial map={fans} roughness={1} /></mesh>)}
      <B s={[12, 0.18, 0.1]} pos={[0, 0.09, -3.05]} c="#3a4560" />
      {/* luces bajas sobre la tribuna (y < 1.4) */}
      {[-3.2, -1.1, 1.1, 3.2].map((x, i) => <mesh key={i} position={[x, 1.35, -4.3]}><sphereGeometry args={[0.09, 8, 6]} /><meshBasicMaterial color="#fff6d8" toneMapped={false} /></mesh>)}
      <hemisphereLight args={['#b9c8ff', '#1d3a22', 0.65]} />
      <directionalLight position={[2, 6, 5]} intensity={1.1} color="#f4f6ff" />
      <directionalLight position={[-4, 5, 2]} intensity={0.45} color="#c9d6ff" />
      {!p.noShade && <Shade y1={p.shadeY ?? 620} />}
    </group>
  );
};

/* ---------- Camisetas ---------- */
const useKit = (kit: string) => useTex((g, W, H) => {
  if (kit === 'm') { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#141414' : '#d3202a'; g.fillRect((i * W) / 8, 0, W / 8 + 1, H); } return; }
  g.fillStyle = '#f2f3f7'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#1f4fd6'; g.lineWidth = W * 0.13; g.beginPath(); g.moveTo(W * 0.08, H * 0.02); g.lineTo(W * 0.5, H * 0.62); g.lineTo(W * 0.92, H * 0.02); g.stroke();
}, 128, 128, 'kit' + kit);

const poseAt = (seq: [number, string][] | undefined, pose: string, t: number) => {
  if (!seq) return pose; let r = seq[0][1]; for (const [a, ps] of seq) if (t >= a) r = ps; return r;
};

/** Jugador sin cara. p: kit 'v' | 'm' | 'dt', pose / seq, path [[t,x,z]] (se mueve), face (giro y) */
export const Player: React.FC<P> = ({ t, p }) => {
  const kit = p.kit ?? 'v'; const tex = useKit(kit === 'm' ? 'm' : 'v');
  const pose = poseAt(p.seq, p.pose ?? 'idle', t);
  const run = pose === 'run'; const ph = t * 11 + (p.ph ?? 0);
  const sw = run ? Math.sin(ph) * 0.7 : pose === 'walk' ? Math.sin(t * 6) * 0.35 : 0;
  const kickT = p.kick !== undefined ? clamp((t - p.kick) / 0.35) : 0;
  const kickA = p.kick !== undefined && t >= p.kick - 0.3 ? (t < p.kick ? 0.8 * eio((t - p.kick + 0.3) / 0.3) : lerp(0.8, -1.2, eio(kickT)) * (1 - clamp((t - p.kick - 0.5) / 0.4))) : 0;
  const cheer = pose === 'cheer'; const sit = pose === 'sit'; const head = pose === 'head';
  const x = p.path ? lin(p.path, t, 1) : 0, z = p.path ? lin(p.path, t, 2) : 0;
  const bob = run ? Math.abs(Math.sin(ph)) * 0.04 : cheer ? Math.abs(Math.sin(t * 7)) * 0.06 : Math.sin(t * 2.2) * 0.006;
  const isDt = kit === 'dt'; const shirt = isDt ? '#2b3140' : kit === 'm' ? '#d3202a' : '#f2f3f7';
  const shorts = isDt ? '#22262f' : kit === 'm' ? '#f2f3f7' : '#1f3d9e'; const socks = isDt ? '#151820' : kit === 'm' ? '#141414' : '#f2f3f7';
  const legY = sit ? 0.28 : 0.42; const hip = sit ? 0.3 : 0.46;
  const armL = cheer ? -2.7 : head ? -2.4 : -sw * 0.8; const armR = cheer ? -2.7 : head ? -2.4 : sw * 0.8;
  return (
    <group position={[x, bob, z]} rotation={[0, p.face ?? 0, 0]}>
      {/* piernas */}
      {[-1, 1].map((sd) => { const a = sit ? -1.45 : sd === 1 ? sw + kickA : -sw;
        return <group key={sd} position={[sd * 0.075, hip, 0]} rotation={[a, 0, 0]}>
          <QB s={[0.1, 0.2, 0.11]} pos={[0, -0.09, 0]} c={shorts} />
          <QB s={[0.08, 0.26, 0.09]} pos={[0, -0.3, 0]} c={socks} />
          <QB s={[0.09, 0.05, 0.15]} pos={[0, -0.44, 0.03]} c="#101010" />
        </group>; })}
      {/* torso */}
      <QB s={[0.3, 0.36, 0.17]} pos={[0, hip + 0.2, 0]} c={shirt} map={isDt ? undefined : tex} />
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.19, hip + 0.35, 0]} rotation={[sd === -1 ? armL : armR, 0, sd * (cheer ? -0.25 : 0.12)]}>
        <QB s={[0.08, 0.3, 0.09]} pos={[0, -0.14, 0]} c={shirt} />
        <mesh position={[0, -0.31, 0]}><boxGeometry args={[0.07, 0.07, 0.07]} /><QM c="#c99a74" /></mesh>
      </group>)}
      {/* cabeza sin cara */}
      <mesh position={[0, hip + 0.5, 0]}><icosahedronGeometry args={[0.11, 1]} /><QM c="#c99a74" /></mesh>
      <mesh position={[0, hip + 0.555, -0.015]}><sphereGeometry args={[0.105, 8, 6, 0, PI * 2, 0, PI / 2]} /><QM c={isDt ? '#cfcfcf' : '#2a1d14'} /></mesh>
    </group>
  );
};

/** Pelota. p.path [[t,x,y,z]] lineal por tramos (posiciones absolutas del actor) */
export const Ball: React.FC<P> = ({ t, p }) => {
  const path: number[][] = p.path ?? [[0, 0, 0.09, 0]];
  const x = lin(path, t, 1), y = lin(path, t, 2), z = lin(path, t, 3);
  return <mesh position={[x, Math.max(0.09, y), z]} rotation={[t * 6, t * 3, 0]}><icosahedronGeometry args={[0.09, 1]} /><QM c="#f6f6f6" /></mesh>;
};

/** Arco con red. p.w ancho, p.shake = instante del gol (la red se infla) */
export const Goal: React.FC<P> = ({ t, p }) => {
  const w = p.w ?? 1.8, h = 0.7, d = 0.5; const k = p.shake !== undefined && t > p.shake ? Math.sin((t - p.shake) * 18) * Math.exp(-(t - p.shake) * 3) * 0.08 : 0;
  return (
    <group>
      <B s={[0.06, h, 0.06]} pos={[-w / 2, h / 2, 0]} c="#f4f4f4" e="#ffffff" ei={0.2} />
      <B s={[0.06, h, 0.06]} pos={[w / 2, h / 2, 0]} c="#f4f4f4" e="#ffffff" ei={0.2} />
      <B s={[w + 0.06, 0.06, 0.06]} pos={[0, h, 0]} c="#f4f4f4" e="#ffffff" ei={0.2} />
      <mesh position={[0, h / 2, -d - k]}><planeGeometry args={[w, h, 12, 5]} /><meshStandardMaterial color="#dfe6ee" wireframe transparent opacity={0.55} /></mesh>
      <mesh position={[0, h, -d / 2]} rotation={[PI / 2, 0, 0]}><planeGeometry args={[w, d, 12, 3]} /><meshStandardMaterial color="#dfe6ee" wireframe transparent opacity={0.4} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * w / 2, h / 2, -d / 2]} rotation={[0, PI / 2, 0]}><planeGeometry args={[d, h, 3, 5]} /><meshStandardMaterial color="#dfe6ee" wireframe transparent opacity={0.4} /></mesh>)}
    </group>
  );
};

/** Banco de suplentes: techo bajo, banco, el DT sentado al frente y suplentes (n) sentados atrás */
export const Bench: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 5;
  return (
    <group>
      <B s={[2.6, 0.05, 0.7]} pos={[0, 0.95, -0.15]} c="#2b3446" />
      <B s={[2.6, 0.9, 0.05]} pos={[0, 0.47, -0.5]} c="#1d2433" />
      <B s={[2.4, 0.1, 0.32]} pos={[0, 0.25, -0.28]} c="#5a6378" />
      {Array.from({ length: n }, (_, i) => <group key={i} position={[(p.span ?? 0.6) * (-1 + i * (2 / Math.max(1, n - 1))), 0, -0.3]}>
        <Player t={i === p.dt ? t : t + i * 0.3} tt={0} p={{ kit: i === p.dt ? 'dt' : 'v', pose: 'sit', seq: i === p.dt ? p.dtSeq : undefined }} />
      </group>)}
    </group>
  );
};

/** Casa low-poly (hincha que hipotecó la casa). p.lit = instante en que se prende la ventana */
export const House: React.FC<P> = ({ t, p }) => {
  const on = p.lit !== undefined && t >= p.lit;
  return (
    <group>
      <B s={[1.0, 0.7, 0.8]} pos={[0, 0.35, 0]} c="#c7b8a2" />
      <mesh position={[0, 0.9, 0]} rotation={[0, PI / 4, 0]}><coneGeometry args={[0.8, 0.45, 4]} /><M c="#8a3b2c" /></mesh>
      <B s={[0.22, 0.4, 0.02]} pos={[-0.2, 0.2, 0.41]} c="#4b3426" />
      <B s={[0.24, 0.2, 0.02]} pos={[0.25, 0.42, 0.41]} c={on ? '#ffd27a' : '#2a3242'} e={on ? '#ffb84a' : undefined} ei={1.2} />
    </group>
  );
};

/** Avión low-poly que cruza (viaje a Japón). p.path [[t,x,y,z]] */
export const Plane: React.FC<P> = ({ t, p }) => {
  const path: number[][] = p.path; const x = lin(path, t, 1), y = lin(path, t, 2), z = lin(path, t, 3);
  return (
    <group position={[x, y, z]} rotation={[0, p.face ?? -PI / 2, 0]}>
      <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.05, 0.8, 8]} /><M c="#e8ecf2" /></mesh>
      <B s={[0.9, 0.02, 0.16]} pos={[0, 0, 0.02]} c="#c9d0db" />
      <B s={[0.3, 0.02, 0.08]} pos={[0, 0, -0.36]} c="#c9d0db" />
      <B s={[0.02, 0.14, 0.1]} pos={[0, 0.08, -0.36]} c="#c9d0db" />
    </group>
  );
};

/** Pantalla de video (sin texto): marco, triángulo de play y un jugador chico dibujado */
export const VideoScreen: React.FC<P> = ({ t, p }) => {
  const tex = useTex((g, W, H) => {
    g.fillStyle = '#1d4a2a'; g.fillRect(0, 0, W, H); g.fillStyle = '#2b6a3a'; for (let i = 0; i < 6; i++) g.fillRect(0, (i * H) / 6, W, H / 12);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(W / 2, H / 2, H * 0.22, 0, PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(W / 2 - H * 0.07, H / 2 - H * 0.11); g.lineTo(W / 2 + H * 0.12, H / 2); g.lineTo(W / 2 - H * 0.07, H / 2 + H * 0.11); g.fill();
  }, 256, 160, 'vscreen');
  const prog = clamp((t - (p.play ?? 0)) / 3);
  return (
    <group>
      <B s={[1.7, 1.06, 0.08]} c="#11151f" />
      <mesh position={[0, 0.03, 0.045]}><planeGeometry args={[1.56, 0.86]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <B s={[1.4, 0.03, 0.01]} pos={[0, -0.45, 0.05]} c="#555b66" />
      <B s={[1.4 * prog + 0.001, 0.03, 0.01]} pos={[-0.7 + 0.7 * prog, -0.45, 0.055]} c="#e23b3b" e="#e23b3b" ei={0.6} />
      <B s={[0.1, 0.55, 0.1]} pos={[0, -0.8, -0.05]} c="#11151f" />
      <B s={[0.7, 0.05, 0.35]} pos={[0, -1.06, 0]} c="#11151f" />
    </group>
  );
};

/** Trofeo dorado genérico (sin texto) */
export const Cup: React.FC<P> = ({ t }) => (
  <group rotation={[0, t * 0.6, 0]}>
    <B s={[0.36, 0.14, 0.36]} pos={[0, 0.07, 0]} c="#2a2a30" />
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.06, 0.12, 0.32, 8]} /><M c="#f2b630" e="#d08a10" ei={0.35} /></mesh>
    <mesh position={[0, 0.62, 0]}><sphereGeometry args={[0.2, 8, 6]} /><M c="#f2b630" e="#d08a10" ei={0.35} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.24, 0.6, 0]} rotation={[0, 0, PI / 2]}><torusGeometry args={[0.08, 0.025, 6, 10]} /><M c="#f2b630" e="#d08a10" ei={0.35} /></mesh>)}
  </group>
);

/** Aro de color en el piso */
export const Spot: React.FC<P> = ({ tt, p }) => (
  <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={0.6 + 0.4 * clamp(tt / 0.4)}>
    <ringGeometry args={[(p.r ?? 0.5) * 0.85, p.r ?? 0.5, 32]} /><meshBasicMaterial color={p.c ?? '#27e0d8'} toneMapped={false} transparent opacity={0.85} />
  </mesh>
);

export const EXTRA = { world: World, player: Player, ball: Ball, goal: Goal, bench: Bench, house: House, plane: Plane, vscreen: VideoScreen, cup: Cup, spot: Spot };
