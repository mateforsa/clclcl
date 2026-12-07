import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Apolo 17. Mundos propios: plataforma de noche (Florida), superficie lunar, espacio y océano.
// Astronautas genéricos con visor dorado (sin caras), cohete y módulos low-poly sin texto ni logos. Sin texto 3D.
// `Shade` = velo pegado a la cámara: la franja de subtítulos (y 290-390 px) siempre queda oscura.
// Nada usa el `pop` del kit: todo está desde el cuadro 0 y lo que cambia crece, se mueve o se enciende con animación propia.
// QC (bundle de control fuera del repo): window.__QCF pinta las figuras en magenta plano y apaga mundo y velo.
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const QM: React.FC<{ c: string; e?: string; ei?: number }> = ({ c, e, ei }) =>
  qc() ? <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} /> : <M c={c} e={e} ei={ei} />;
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number }> = ({ s, pos, rot, c, e, ei }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><QM c={c} e={e} ei={ei} /></mesh>
);
const Cy: React.FC<{ r: number; r2?: number; h: number; n?: number; pos?: V3; rot?: V3; c: string; e?: string; ei?: number }> = ({ r, r2, h, n = 12, pos, rot, c, e, ei }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, n]} /><QM c={c} e={e} ei={ei} /></mesh>
);
const Co: React.FC<{ r: number; h: number; n?: number; pos?: V3; rot?: V3; c: string; e?: string; ei?: number }> = ({ r, h, n = 12, pos, rot, c, e, ei }) => (
  <mesh position={pos} rotation={rot}><coneGeometry args={[r, h, n]} /><QM c={c} e={e} ei={ei} /></mesh>
);
const Ball: React.FC<{ r: number; pos?: V3; sc?: V3; c: string; e?: string; ei?: number; d?: number }> = ({ r, pos, sc, c, e, ei, d = 1 }) => (
  <mesh position={pos} scale={sc}><icosahedronGeometry args={[r, d]} /><QM c={c} e={e} ei={ei} /></mesh>
);
/** 0 -> 1 suave entre `at` y `at + d` (undefined = ya está) */
const grow = (t: number, at: number | undefined, d = 0.45) => (at === undefined ? 1 : eo(clamp((t - at) / d)));
const WHITE = '#eef0f6', GREY = '#9a9cab', DARK = '#26283a', GOLD = '#e0a82a', GOLDE = '#7a4e08';

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 560, a = 0.93 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(3,4,10,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'a17shade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundos: p.kind = pad | moon | space | ocean ---------- */
export const World: React.FC<P> = ({ t, p }) => {
  const kind: string = p.kind ?? 'moon';
  const sky = useTex((g, W, H) => {
    const cols: Record<string, [number, string][]> = {
      pad: [[0, '#1b2546'], [0.15, '#0f1530'], [0.4, '#070a18'], [1, '#03040b']],
      moon: [[0, '#05060c'], [1, '#010103']],
      space: [[0, '#03040a'], [1, '#010103']],
      ocean: [[0, '#3c6e9c'], [0.2, '#24507e'], [0.5, '#122a4c'], [1, '#081226']],
    };
    const gr = g.createLinearGradient(0, H, 0, 0); cols[kind].forEach(([f, c]) => gr.addColorStop(f, c));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (kind !== 'ocean') { const r = rnd(5); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(220,225,255,${0.15 + r() * 0.35})`; g.fillRect(r() * W, r() * H * (kind === 'pad' ? 0.9 : 1), 1.4, 1.4); } }
  }, 256, 512, 'a17sky' + kind);
  const moonTex = useTex((g, W, H) => {
    g.fillStyle = '#6e6f78'; g.fillRect(0, 0, W, H); const r = rnd(11);
    for (let i = 0; i < 900; i++) { const v = 90 + Math.floor(r() * 40); g.fillStyle = `rgba(${v},${v},${v + 6},.5)`; g.fillRect(r() * W, r() * H, 3, 3); }
  }, 256, 256, 'a17moonground');
  if (qc()) return <group><ambientLight intensity={1} /></group>;
  const r = rnd(p.seed ?? 3);
  return (
    <group>
      <fog attach="fog" args={[kind === 'ocean' ? '#1a3a62' : '#05060e', p.fogNear ?? 10, p.fogFar ?? 26]} />
      <mesh position={[0, 6, -7]}><planeGeometry args={[26, 18]} /><meshBasicMaterial map={sky} toneMapped={false} fog={false} /></mesh>
      {kind === 'moon' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 0]}><circleGeometry args={[14, 28]} /><meshStandardMaterial map={moonTex} flatShading roughness={1} /></mesh>
        {Array.from({ length: p.craters ?? 7 }, (_, i) => { const x = (r() - 0.5) * 8, z = -0.8 - r() * 6, s = 0.3 + r() * 0.6;
          return <group key={i} position={[x, 0, z]}><mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, 0]}><circleGeometry args={[s, 12]} /><meshStandardMaterial color="#55565f" roughness={1} /></mesh>
            <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, 0]}><torusGeometry args={[s, 0.05, 4, 14]} /><meshStandardMaterial color="#8a8b95" flatShading roughness={1} /></mesh></group>; })}
        {Array.from({ length: p.rocks ?? 10 }, (_, i) => { const x = (r() - 0.5) * 9, z = -1.4 - r() * 7, s = 0.06 + r() * 0.16;
          return <mesh key={'r' + i} position={[x, s * 0.35, z]} rotation={[r() * 3, r() * 3, 0]} scale={[s * 1.3, s * 0.8, s]}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#5c5d66" flatShading /></mesh>; })}
        {[[-7, -13, 4, 0.9], [2, -15, 6, 1.3], [8, -12, 4, 0.8]].map(([x, z, w, h], i) => (
          <mesh key={'m' + i} position={[x, h * 0.25, z]} scale={[w, h, w * 0.5]}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#4c4d56" flatShading /></mesh>))}
        <hemisphereLight args={['#c9ccdf', '#2a2a30', 0.45]} />
        <directionalLight position={[4, 5, 3]} intensity={1.6} color="#fff8ec" />
      </group>}
      {kind === 'pad' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 0]}><circleGeometry args={[14, 28]} /><meshStandardMaterial color="#1d2a24" roughness={1} /></mesh>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, -0.2]}><circleGeometry args={[2.1, 16]} /><meshStandardMaterial color="#4a4c58" roughness={1} /></mesh>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, -11]}><planeGeometry args={[40, 6]} /><meshStandardMaterial color="#0c1a33" roughness={0.4} /></mesh>
        {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-6 + i * 1.5 + r() * 0.4, 0.05, -5.5 - r() * 2]}><boxGeometry args={[0.06, 0.06, 0.06]} /><meshBasicMaterial color="#ffcf7a" toneMapped={false} /></mesh>)}
        <hemisphereLight args={['#8ea0e0', '#18201c', 0.5]} />
        <directionalLight position={[3, 6, 5]} intensity={0.8} color="#cdd6ff" />
        <pointLight position={[1.6, 1.2, 1.6]} intensity={14} distance={6} color="#ffd9a0" />
        <pointLight position={[-1.6, 1.0, 1.4]} intensity={9} distance={6} color="#a9c4ff" />
      </group>}
      {kind === 'space' && <group>
        <hemisphereLight args={['#c9ccdf', '#101018', 0.4]} />
        <directionalLight position={[4, 4, 4]} intensity={1.7} color="#fff8ec" />
      </group>}
      {kind === 'ocean' && <group>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0, 0]}><circleGeometry args={[30, 32]} /><meshStandardMaterial color="#1c4f86" flatShading roughness={0.5} /></mesh>
        {Array.from({ length: 26 }, (_, i) => { const x = (r() - 0.5) * 10, z = 1 - r() * 12, ph = r() * 6;
          return <mesh key={i} position={[x, 0.02 + Math.sin(t * 1.6 + ph) * 0.02, z]} rotation={[-PI / 2, 0, r() * 3]} scale={[0.5 + r() * 0.5, 0.06, 1]}><circleGeometry args={[0.6, 6]} /><meshStandardMaterial color="#3d78b4" roughness={0.6} /></mesh>; })}
        <hemisphereLight args={['#bcd6ff', '#0e2a4a', 0.7]} />
        <directionalLight position={[3, 6, 4]} intensity={1.2} color="#fff6e0" />
      </group>}
      {!p.noShade && <Shade y1={p.shadeY ?? 560} />}
    </group>
  );
};

/* ---------- Astronauta: traje blanco, mochila, visor dorado (sin cara). Frente hacia +z. ---------- */
export const Astro: React.FC<P> = ({ t, p }) => {
  const { pose = 'idle', ph = 0, stripe } = p;
  const w = pose === 'walk' ? Math.sin(t * 6 + ph) * 0.45 : 0;
  const br = pose === 'idle' ? Math.sin(t * 1.6 + ph) * 0.04 : 0;
  const kneel = pose === 'kneel' || pose === 'write';
  const climb = pose === 'climb';
  const cl = climb ? Math.sin(t * 5 + ph) * 0.35 : 0;
  const armR = pose === 'point' ? -1.35 : pose === 'write' ? -0.9 - Math.max(0, Math.sin(t * 5)) * 0.25 : pose === 'hammer' ? -1.6 + Math.abs(Math.sin(t * 5)) * 1.1 : climb ? -2.6 + cl : pose === 'wave' ? -2.7 + Math.sin(t * 7) * 0.25 : -w * 0.8;
  const armL = climb ? -2.6 - cl : pose === 'hold' ? -0.8 : w * 0.8;
  const hipY = kneel ? 0.42 : 0.66;
  return (
    <group position={[0, br * 0.1, 0]}>
      {/* piernas */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0.11 * sd, hipY, 0]} rotation={[kneel ? (sd < 0 ? -1.4 : 0.1) : climb ? (sd < 0 ? cl : -cl) - 0.2 : w * sd, 0, 0]}>
          <Cy r={0.085} h={kneel && sd > 0 ? 0.36 : 0.5} n={8} pos={[0, kneel && sd > 0 ? -0.18 : -0.25, 0]} c={WHITE} />
          {kneel && sd > 0 && <group position={[0, -0.34, 0]} rotation={[1.5, 0, 0]}><Cy r={0.08} h={0.34} n={8} pos={[0, -0.17, 0]} c={WHITE} /><B s={[0.16, 0.1, 0.22]} pos={[0, -0.36, 0.0]} c={GREY} /></group>}
          {!(kneel && sd > 0) && <B s={[0.17, 0.12, 0.26]} pos={[0, -0.5, 0.04]} c={GREY} />}
        </group>))}
      {/* torso */}
      <group position={[0, hipY, 0]}>
        <B s={[0.42, 0.52, 0.3]} pos={[0, 0.3, 0]} c={WHITE} />
        <B s={[0.43, 0.05, 0.31]} pos={[0, 0.08, 0]} c={GREY} />
        {stripe && <B s={[0.44, 0.06, 0.32]} pos={[0, 0.42, 0]} c={stripe} e={stripe} ei={0.3} />}
        <B s={[0.18, 0.12, 0.04]} pos={[0, 0.3, 0.16]} c={DARK} />
        <B s={[0.36, 0.5, 0.2]} pos={[0, 0.34, -0.24]} c="#d8dae4" />
        {/* brazos */}
        {[[-1, armL], [1, armR]].map(([sd, a]) => (
          <group key={sd} position={[0.27 * sd, 0.5, 0]} rotation={[a, 0, 0.12 * sd]}>
            <Cy r={0.07} h={0.44} n={8} pos={[0, -0.21, 0]} c={WHITE} />
            <Ball r={0.075} pos={[0, -0.46, 0]} c={GREY} d={0} />
            {pose === 'hammer' && sd > 0 && <group position={[0, -0.5, 0.05]}><B s={[0.04, 0.04, 0.3]} pos={[0, 0, 0.12]} c={DARK} /><B s={[0.14, 0.08, 0.08]} pos={[0, 0, 0.28]} c={GREY} /></group>}
          </group>))}
        {/* casco */}
        <Ball r={0.2} pos={[0, 0.72, 0]} c={WHITE} />
        <Ball r={0.15} pos={[0, 0.72, 0.08]} sc={[1.05, 0.8, 0.9]} c={GOLD} e={GOLDE} ei={0.6} />
      </group>
    </group>
  );
};

/* ---------- Saturn V: parado sobre y=0, ~4.4 de alto. p.lift = {at, dur, h}: despega con llama y humo ---------- */
export const Saturn: React.FC<P> = ({ t, p }) => {
  const L = p.lift; const k = L ? eio(clamp((t - L.at) / (L.dur ?? 3))) : 0; const on = L ? t >= L.at - 0.3 : false;
  const y = k * k * (L?.h ?? 0); const fl = on ? eo(clamp((t - (L.at - 0.3)) / 0.35)) * (1 + Math.sin(t * 40) * 0.1) : 0;
  const lift = on ? eo(clamp((t - (L.at - 0.3)) / 1.4)) : 0;
  const R = 0.3;
  return (
    <group>
      <group position={[0, y, 0]}>
        <Cy r={R} h={1.6} pos={[0, 0.9, 0]} c={WHITE} />
        {[0.35, 0.75, 1.3].map((yy, i) => <Cy key={i} r={R + 0.004} h={0.12} pos={[0, yy, 0]} c={DARK} />)}
        {[0, 1, 2, 3].map((i) => <B key={i} s={[0.05, 0.36, 0.22]} pos={[Math.cos(i * PI / 2) * (R + 0.08), 0.28, Math.sin(i * PI / 2) * (R + 0.08)]} rot={[0, -i * PI / 2, 0]} c={DARK} />)}
        {[0, 1, 2, 3, 4].map((i) => <Cy key={'n' + i} r={0.07} r2={0.04} h={0.12} pos={[i === 4 ? 0 : Math.cos(i * PI / 2 + PI / 4) * 0.16, 0.06, i === 4 ? 0 : Math.sin(i * PI / 2 + PI / 4) * 0.16]} c="#3a3c4c" />)}
        <Cy r={R} r2={0.26} h={0.2} pos={[0, 1.8, 0]} c={WHITE} />
        <Cy r={0.26} h={1.0} pos={[0, 2.4, 0]} c={WHITE} />
        <Cy r={0.265} h={0.1} pos={[0, 2.2, 0]} c={DARK} />
        <Cy r={0.26} r2={0.2} h={0.18} pos={[0, 2.99, 0]} c={WHITE} />
        <Cy r={0.2} h={0.5} pos={[0, 3.33, 0]} c={WHITE} />
        <Cy r={0.2} r2={0.12} h={0.28} pos={[0, 3.72, 0]} c="#c8cad6" />
        <Co r={0.12} h={0.22} pos={[0, 3.97, 0]} c={WHITE} />
        <Cy r={0.012} h={0.3} pos={[0, 4.23, 0]} c={GREY} />
        {fl > 0 && !qc() && <group scale={[1, fl, 1]}>
          <mesh position={[0, -0.6, 0]} rotation={[PI, 0, 0]}><coneGeometry args={[0.32, 1.2, 10]} /><meshBasicMaterial color="#ff7a1a" toneMapped={false} /></mesh>
          <mesh position={[0, -0.36, 0]} rotation={[PI, 0, 0]}><coneGeometry args={[0.2, 0.72, 10]} /><meshBasicMaterial color="#ffe9a0" toneMapped={false} /></mesh>
          <pointLight position={[0, -0.2, 0.8]} intensity={30} color="#ffa04a" distance={7} />
        </group>}
      </group>
      {lift > 0 && !qc() && <Smoke t={t} tt={0} p={{ k: lift, n: 12, seed: 4, spread: 1.4, sz: 0.5 }} />}
    </group>
  );
};
/* Humo que se abre en el piso (k = 0..1) */
const Smoke: React.FC<P> = ({ p }) => {
  const { n = 9, seed = 3, spread = 1.5, sz: SZ = 1, k: K = 1 } = p; const r = rnd(seed);
  return (<group>{Array.from({ length: n }, (_, i) => { const a = r() * 6.28, d = 0.35 + r() * spread, sz = (0.18 + r() * 0.24) * SZ, dl = r() * 0.4; const k = clamp((K - dl) / (1 - dl)); if (k <= 0) return null;
    return <mesh key={i} position={[Math.cos(a) * d * k, sz * 0.6 * k + 0.05, Math.sin(a) * d * k * 0.5 - 0.1]} scale={sz * (0.4 + k)}><icosahedronGeometry args={[1, 0]} /><M c="#b9b6c8" e="#4a4660" ei={0.35} /></mesh>; })}</group>);
};
/* Torre de lanzamiento con brazo */
export const Tower: React.FC<P> = ({ p }) => { const { h = 4.4 } = p; return (
  <group>
    {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], i) => <B key={i} s={[0.05, h, 0.05]} pos={[x, h / 2, z]} c="#a8432c" />)}
    {Array.from({ length: Math.floor(h / 0.35) }, (_, i) => <B key={i} s={[0.44, 0.03, 0.44]} pos={[0, 0.2 + i * 0.35, 0]} c="#8a3824" />)}
    <B s={[0.7, 0.05, 0.08]} pos={[-0.5, h * 0.78, 0]} c="#8a3824" />
    <B s={[0.07, 0.07, 0.07]} pos={[0, h + 0.05, 0]} c="#ff3b3b" e="#ff3b3b" ei={3} />
  </group>); };

/* ---------- Módulo lunar: base dorada con patas (apoya en y=0) + etapa de ascenso. p.base = solo la base ---------- */
export const Lem: React.FC<P> = ({ p }) => (
  <group>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
      <group key={i}>
        <B s={[0.05, 0.75, 0.05]} pos={[x * 0.58, 0.38, z * 0.58]} rot={[z * 0.35, 0, -x * 0.35]} c={GREY} />
        <Cy r={0.12} r2={0.1} h={0.04} pos={[x * 0.7, 0.02, z * 0.7]} c={GREY} />
      </group>))}
    <Cy r={0.5} h={0.5} n={8} pos={[0, 0.85, 0]} c={GOLD} e={GOLDE} ei={0.5} />
    {/* escalera hacia +z */}
    {[-0.1, 0.1].map((x) => <B key={x} s={[0.025, 0.72, 0.025]} pos={[x, 0.45, 0.62]} rot={[-0.35, 0, 0]} c={GREY} />)}
    {[0, 1, 2, 3, 4].map((i) => <B key={i} s={[0.2, 0.02, 0.02]} pos={[0, 0.15 + i * 0.14, 0.72 - i * 0.05]} c={GREY} />)}
    <B s={[0.3, 0.04, 0.2]} pos={[0, 0.84, 0.56]} c={GREY} />
    {!p.base && <group>
      <B s={[0.8, 0.5, 0.7]} pos={[0, 1.35, 0]} c="#c8cad6" />
      <Cy r={0.34} h={0.5} n={8} pos={[0, 1.55, -0.1]} c="#b4b6c4" />
      <B s={[0.3, 0.3, 0.06]} pos={[0, 1.35, 0.36]} c={DARK} />
      <B s={[0.12, 0.08, 0.02]} pos={[0, 1.45, 0.39]} c="#3a5a8a" e="#3a5a8a" ei={0.4} />
      <Cy r={0.015} h={0.4} pos={[0.3, 1.9, -0.1]} c={GREY} />
      <Ball r={0.06} pos={[0.3, 2.1, -0.1]} c={WHITE} d={0} />
    </group>}
  </group>
);

/* Módulo de mando y servicio (eje x). */
export const Csm: React.FC<P> = () => (
  <group rotation={[0, 0, PI / 2]}>
    <Cy r={0.22} h={0.7} pos={[0, -0.1, 0]} c="#d4d6e0" />
    <Co r={0.24} h={0.34} pos={[0, 0.42, 0]} c="#c0c2ce" />
    <Cy r={0.1} r2={0.16} h={0.2} pos={[0, -0.55, 0]} c={DARK} />
    <B s={[0.05, 0.06, 0.5]} pos={[0.24, 0.1, 0]} c={GREY} />
  </group>
);

/* Esfera de Luna y de Tierra */
export const MoonBall: React.FC<P> = ({ t, p }) => (
  <group rotation={[0.2, t * (p.spin ?? 0.08), 0]}>
    <Ball r={1} d={2} c="#a3a4ad" e="#2a2a30" ei={0.4} />
    {[[0.5, 0.5, 0.7, 0.22], [-0.6, 0.2, 0.75, 0.3], [0.1, -0.5, 0.85, 0.2], [-0.2, 0.7, -0.6, 0.26], [0.8, -0.2, -0.5, 0.28], [0.6, 0.1, 0.8, 0.14]].map(([x, y, z, s], i) => (
      <mesh key={i} position={[x * 0.9, y * 0.9, z * 0.9]} scale={s}><icosahedronGeometry args={[1, 0]} /><QM c="#7c7d87" /></mesh>))}
  </group>
);
export const Earth: React.FC<P> = ({ t }) => (
  <group rotation={[0.3, t * 0.15, 0]}>
    <Ball r={1} d={2} c="#2b6cc4" e="#0c2a5a" ei={0.6} />
    {[[0.5, 0.5, 0.7, 0.4], [-0.6, 0.1, 0.8, 0.35], [0.2, -0.6, 0.75, 0.3], [-0.3, 0.6, -0.7, 0.35]].map(([x, y, z, s], i) => (
      <mesh key={i} position={[x * 0.82, y * 0.82, z * 0.82]} scale={[s, s * 0.7, s * 0.5]}><icosahedronGeometry args={[1, 0]} /><QM c="#3f9a4a" e="#123a18" ei={0.5} /></mesh>))}
    <mesh position={[0, 0.85, 0]} scale={[0.5, 0.18, 0.5]}><icosahedronGeometry args={[1, 0]} /><QM c="#f2f4fa" /></mesh>
  </group>
);

/* Huellas en el polvo. p.n, p.dx paso, p.at aparición progresiva, p.glow resalta */
export const Prints: React.FC<P> = ({ t, p }) => {
  const { n = 8, dz = 0.32, at, every = 0.2, glow = 0 } = p;
  return (<group>{Array.from({ length: n }, (_, i) => { const k = at === undefined ? 1 : clamp((t - at - i * every) / 0.2); if (k <= 0) return null;
    return <mesh key={i} rotation={[-PI / 2, 0, 0]} position={[(i % 2 ? 0.09 : -0.09), 0.012, -i * dz]} scale={[0.07, 0.12, 1]}>
      <circleGeometry args={[1, 8]} />{qc() ? <meshBasicMaterial color="#ff00ff" toneMapped={false} /> : <meshStandardMaterial color={glow ? '#cfe6ff' : '#3c3d45'} emissive={glow ? '#5aa8ff' : '#000'} emissiveIntensity={glow * k} transparent opacity={k} />}</mesh>; })}</group>);
};

/* Trazos en el polvo (sin letras legibles): aparecen de a uno */
export const Strokes: React.FC<P> = ({ t, p }) => {
  const { at = 0, every = 0.35 } = p;
  const segs: [number, number, number, number][] = [[-0.5, 0, 0.5, 0], [-0.5, -0.1, -0.5, 0.35], [0.1, -0.1, 0.1, 0.35], [0.2, 0.35, 0.45, -0.1], [0.45, 0.35, 0.6, -0.1]];
  return (<group>{segs.map(([x1, z1, x2, z2], i) => { const k = clamp((t - at - i * every) / 0.3); if (k <= 0) return null;
    const len = Math.hypot(x2 - x1, z2 - z1) * k; const a = Math.atan2(z2 - z1, x2 - x1);
    return <mesh key={i} rotation={[-PI / 2, 0, -a]} position={[x1 + Math.cos(a) * len / 2, 0.012, z1 + Math.sin(a) * len / 2]}>
      <planeGeometry args={[len, 0.05]} /><meshStandardMaterial color="#2c2d33" emissive="#a9c8ff" emissiveIntensity={0.7} /></mesh>; })}</group>);
};

/* Caja de muestras con piedras que se van apilando (p.at, p.dur) */
export const Samples: React.FC<P> = ({ t, p }) => {
  const { at = 0, dur = 2, n = 14 } = p; const r = rnd(9);
  return (<group>
    <B s={[0.9, 0.36, 0.6]} pos={[0, 0.18, 0]} c="#b9bcc8" />
    <B s={[0.92, 0.04, 0.62]} pos={[0, 0.36, 0]} c={GREY} />
    {Array.from({ length: n }, (_, i) => { const k = eo(clamp((t - at - (i / n) * dur) / 0.35)); const x = (r() - 0.5) * 0.7, z = (r() - 0.5) * 0.45, s = 0.08 + r() * 0.06, yy = 0.38 + Math.floor(i / 6) * 0.1 + s * 0.4;
      if (k <= 0) return null; return <mesh key={i} position={[x, yy + (1 - k) * 0.5, z]} rotation={[r() * 3, r() * 3, 0]} scale={[s * 1.2 * k, s * 0.9 * k, s * k]}><icosahedronGeometry args={[1, 0]} /><QM c={i % 3 ? '#6d6e78' : '#8e7a62'} /></mesh>; })}
  </group>);
};
/* Piedra suelta */
export const Rock: React.FC<P> = ({ p }) => <Ball r={1} d={0} sc={[p.sx ?? 1.3, p.sy ?? 0.8, 1]} c={p.c ?? '#6a6b74'} />;

/* Reloj de pie sin números: marcas y agujas que giran hasta las 00:33 */
export const Clock: React.FC<P> = ({ t, p }) => {
  const { at = 0, dur = 1.4 } = p; const k = eio(clamp((t - at) / dur));
  const mm = lerp(-0.25, 33 / 60, k) * 2 * PI; const hh = lerp(-0.02, 33 / 720, k) * 2 * PI;
  return (<group>
    <B s={[0.12, 1.1, 0.12]} pos={[0, 0.55, 0]} c="#3a3c4c" />
    <B s={[0.6, 0.06, 0.4]} pos={[0, 0.03, 0]} c="#3a3c4c" />
    <group position={[0, 1.65, 0]}>
      <Cy r={0.62} h={0.12} n={24} rot={[PI / 2, 0, 0]} c="#1c1e2c" />
      <Cy r={0.55} h={0.13} n={24} rot={[PI / 2, 0, 0]} c="#e9ebf4" />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * PI; return <B key={i} s={[0.04, i % 3 ? 0.07 : 0.13, 0.02]} pos={[Math.sin(a) * 0.46, Math.cos(a) * 0.46, 0.075]} rot={[0, 0, -a]} c="#1c1e2c" />; })}
      <group rotation={[0, 0, -hh]}><B s={[0.05, 0.3, 0.02]} pos={[0, 0.13, 0.09]} c="#1c1e2c" /></group>
      <group rotation={[0, 0, -mm]}><B s={[0.035, 0.44, 0.02]} pos={[0, 0.2, 0.1]} c="#d83a3a" /></group>
      <Cy r={0.04} h={0.05} rot={[PI / 2, 0, 0]} pos={[0, 0, 0.11]} c="#1c1e2c" />
    </group>
  </group>);
};

/* Luz en el piso (aro que se enciende en p.at) */
export const Spot: React.FC<P> = ({ t, p }) => { const k = grow(t, p.at, 0.4);
  return <group scale={[k, 1, k]}><mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.015, 0]}><ringGeometry args={[(p.r ?? 0.35) * 0.82, p.r ?? 0.35, 24]} /><meshBasicMaterial color={p.c ?? '#27e0d8'} toneMapped={false} transparent opacity={0.9 * k} /></mesh></group>; };

/* Fila de 12 astronautas en miniatura: crecen desde el piso de a uno (p.at, p.every). p.hi = índices resaltados */
export const Twelve: React.FC<P> = ({ t, p }) => {
  const { at, every = 0.12, hi = [] } = p;
  return (<group>{Array.from({ length: 12 }, (_, i) => { const row = i < 6 ? 0 : 1; const col = i % 6; const x = (col - 2.5) * 0.4 + (row ? 0.2 : 0), z = row ? -0.55 : 0;
    const k = at === undefined ? 1 : eo(clamp((t - at - i * every) / 0.4)); if (k <= 0.001) return null;
    return <group key={i} position={[x, 0, z]} scale={[0.46, 0.46 * k, 0.46]}><Astro t={t} tt={0} p={{ pose: 'idle', ph: i, stripe: hi.includes(i) ? '#e05050' : undefined }} /></group>; })}</group>);
};

/* Cápsula con tres paracaídas que baja al agua (p.at, p.dur, p.h) */
export const Capsule: React.FC<P> = ({ t, p }) => {
  const { at = 0, dur = 2.6, h = 1.6 } = p; const k = eio(clamp((t - at) / dur)); const y = (1 - k) * h; const sw = Math.sin(t * 1.8) * 0.05 * (1 - k);
  const sp = k > 0.98 ? eo(clamp((t - at - dur) / 0.6)) : 0;
  return (<group>
    <group position={[0, y, 0]} rotation={[0, 0, sw]}>
      <Co r={0.34} h={0.42} pos={[0, 0.21, 0]} c="#d4d6e0" />
      <Cy r={0.34} r2={0.33} h={0.06} pos={[0, 0.0, 0]} c="#8a6a3a" />
      {[-0.5, 0, 0.5].map((x, i) => <group key={i}>
        <B s={[0.01, 1.0, 0.01]} pos={[x * 0.5, 0.92, 0]} rot={[0, 0, -x * 0.5]} c="#dfe2ea" />
        <group position={[x * 1.05, 1.55, i === 1 ? -0.2 : 0]}>
          <mesh scale={[0.42, 0.26, 0.42]}><sphereGeometry args={[1, 10, 6, 0, PI * 2, 0, PI / 2]} /><QM c={i === 1 ? '#f2f2f6' : '#e05a3a'} /></mesh>
          <Cy r={0.42} h={0.02} n={10} c="#c94a2e" />
        </group></group>)}
    </group>
    {sp > 0 && !qc() && <group>{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * PI; return <mesh key={i} position={[Math.cos(a) * 0.5 * sp, 0.05 + Math.sin(sp * PI) * 0.18, Math.sin(a) * 0.5 * sp * 0.6]} scale={0.07 * (1.2 - sp)}><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#e6f2ff" /></mesh>; })}</group>}
  </group>);
};

export const EXTRA = { world: World, astro: Astro, saturn: Saturn, tower: Tower, lem: Lem, csm: Csm, moonball: MoonBall, earth: Earth,
  prints: Prints, strokes: Strokes, samples: Samples, rock: Rock, clock: Clock, spot: Spot, twelve: Twelve, capsule: Capsule };
