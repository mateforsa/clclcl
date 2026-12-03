import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Look propio: tambo de burras en el campo de Córdoba. Pasto verde parejo, lomas suaves, cielo que se oscurece arriba
// (ahí van los subtítulos). Burras, vacas y personas low-poly SIN cara (ni ojos ni boca). Sin texto 3D ni logos:
// nombres y cifras van solo en placas 2D. `Shade` (copiado de litio-pileta-salar) oscurece la franja de subtítulos.
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;

const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><M c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 10, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><M c={c} e={e} ei={ei} o={o} /></mesh>
);
const Ball: React.FC<{ r: number; pos?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ r, pos, c, e, ei, o }) => (
  <mesh position={pos}><icosahedronGeometry args={[r, 0]} /><M c={c} e={e} ei={ei} o={o} /></mesh>
);
/** aparición suave (crece desde el piso) a partir de `at`; 0 antes */
const gk = (t: number, at: number | undefined, d = 0.5) => (at === undefined ? 1 : clamp((t - at) / d));

export const GRASS = '#5f8f3e', GRASS2 = '#6c9c48', DIRT = '#a27a4f';
export const MILK = '#f6f4ec', STEEL = '#c9cfd6', WOOD = '#8a5a34', ROOF = '#b5452f';

/* ---------- Velo oscuro pegado a la cámara: la franja de subtítulos (y 290-390) nunca queda clara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 640, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 430 ? 1 : 1 - clamp((px - 430) / (y1 - 430)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(6,12,10,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'burrashade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo: cielo + lomas verdes + piso de pasto parejo ---------- */
export const World: React.FC<P> = ({ p }) => {
  const sky = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, H, 0, 0);
    [[0, '#e9e1c8'], [0.04, '#b9d2e0'], [0.1, '#6f9ec4'], [0.2, '#2b5579'], [0.32, '#122638'], [1, '#08111a']].forEach(([f, c]) => gr.addColorStop(f as number, c as string));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }, 256, 1024, 'burrasky');
  const ground = useTex((g, W, H) => {
    g.fillStyle = GRASS; g.fillRect(0, 0, W, H);
    const r = rnd(4); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? GRASS2 : '#588637'; g.fillRect(r() * W, r() * H, 6 + r() * 10, 3); }
  }, 1024, 1024, 'burrasground');
  const hills = React.useMemo(() => { const r = rnd(p.seed ?? 2); return Array.from({ length: 9 }, (_, i) => ({ x: -4.4 + i * 1.1 + (r() - 0.5) * 0.4, z: -3.4 - r() * 0.3, h: 0.25 + r() * 0.3, w: 0.9 + r() * 0.5, c: ['#4f7d35', '#5a8a3b', '#47702f'][i % 3] })); }, [p.seed]);
  return (
    <group>
      <fog attach="fog" args={['#b9c9b6', p.fogNear ?? 9, p.fogFar ?? 24]} />
      <mesh position={[0, 6, -3.76]}><planeGeometry args={[9.6, 12]} /><meshBasicMaterial map={sky} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 2.49]}><planeGeometry args={[9.6, 12.5]} /><meshStandardMaterial map={ground} roughness={0.95} /></mesh>
      {hills.map((h, i) => <mesh key={i} position={[h.x, 0, h.z]} scale={[h.w, h.h, 0.6]}><sphereGeometry args={[1, 10, 5, 0, PI * 2, 0, PI / 2]} /><M c={h.c} /></mesh>)}
      <hemisphereLight args={['#eef4f8', '#5a6b3a', 0.55]} />
      <directionalLight position={[-3, 6, 4]} intensity={0.6} color="#fff3e0" />
      {!p.noShade && <Shade y1={p.shadeY ?? 640} a={p.shadeA ?? 0.92} />}
    </group>
  );
};

/* ---------- Burra low-poly sin cara. p: c (pelaje), walk (patas en movimiento), graze (cabeza baja), nod ---------- */
export const Donkey: React.FC<P> = ({ t, p }) => {
  const { c = '#8b8580', belly = '#d9d3c8', mane = '#3b3632', walk = false, graze = false, ph = 0 } = p;
  const w = walk ? Math.sin((t + ph) * 7) * 0.35 : 0;
  const neck = graze ? 0.9 + Math.sin((t + ph) * 1.6) * 0.08 : 0.15 + Math.sin((t + ph) * 1.3) * 0.06;
  return (
    <group>
      <B s={[0.95, 0.42, 0.4]} pos={[0, 0.78, 0]} c={c} />
      <B s={[0.8, 0.08, 0.36]} pos={[0, 0.56, 0]} c={belly} />
      {[[-0.36, -0.13], [-0.36, 0.13], [0.36, -0.13], [0.36, 0.13]].map(([x, z], i) => (
        <group key={i} position={[x, 0.6, z]} rotation={[0, 0, (i % 2 ? 1 : -1) * (x > 0 ? 1 : -1) * w]}>
          <B s={[0.1, 0.56, 0.1]} pos={[0, -0.28, 0]} c={c} /><B s={[0.11, 0.07, 0.12]} pos={[0, -0.56, 0]} c="#2a2522" />
        </group>))}
      <group position={[0.48, 0.92, 0]} rotation={[0, 0, -0.55 - neck]}>
        <B s={[0.16, 0.42, 0.18]} pos={[0, 0.2, 0]} c={c} />
        <B s={[0.05, 0.4, 0.06]} pos={[-0.08, 0.22, 0]} c={mane} />
        <group position={[0, 0.42, 0]} rotation={[0, 0, 0.55 + neck - (0.25 + neck * 0.9)]}>
          <B s={[0.36, 0.2, 0.2]} pos={[0.12, 0, 0]} c={c} />
          <B s={[0.12, 0.17, 0.18]} pos={[0.32, -0.01, 0]} c={belly} />
          {[-0.06, 0.06].map((z) => <B key={z} s={[0.06, 0.28, 0.05]} pos={[-0.04, 0.2, z]} rot={[z * 3, 0, 0.25 + neck * 0.9 + 0.3]} c={c} />)}
        </group>
      </group>
      <group position={[-0.48, 0.9, 0]} rotation={[0, 0, -0.35 + Math.sin(t * 2.5 + ph) * 0.15]}><B s={[0.04, 0.36, 0.04]} pos={[0, -0.18, 0]} c={c} /><B s={[0.07, 0.1, 0.07]} pos={[0, -0.38, 0]} c={mane} /></group>
    </group>
  );
};

/* ---------- Vaca low-poly sin cara (manchas negras) ---------- */
export const Cow: React.FC<P> = ({ t }) => (
  <group>
    <B s={[1.05, 0.5, 0.48]} pos={[0, 0.85, 0]} c="#f1efe8" />
    <B s={[0.35, 0.3, 0.49]} pos={[-0.15, 0.92, 0]} c="#222" />
    <B s={[0.2, 0.22, 0.49]} pos={[0.3, 0.8, 0]} c="#222" />
    {[[-0.4, -0.16], [-0.4, 0.16], [0.4, -0.16], [0.4, 0.16]].map(([x, z], i) => <B key={i} s={[0.12, 0.6, 0.12]} pos={[x, 0.3, z]} c="#f1efe8" />)}
    <B s={[0.2, 0.1, 0.2]} pos={[-0.05, 0.56, 0]} c="#f2a7b4" />
    <group position={[0.6, 1.0, 0]} rotation={[0, 0, -0.2 + Math.sin(t * 1.4) * 0.05]}>
      <B s={[0.32, 0.3, 0.3]} pos={[0.08, 0, 0]} c="#f1efe8" />
      <B s={[0.12, 0.18, 0.28]} pos={[0.26, -0.05, 0]} c="#e8b4a8" />
      {[-0.19, 0.19].map((z) => <B key={z} s={[0.06, 0.06, 0.12]} pos={[0, 0.12, z]} c="#222" />)}
    </group>
  </group>
);

/* ---------- Tambo: galpón abierto con techo a dos aguas (sin carteles) ---------- */
export const Shed: React.FC<P> = ({ p }) => {
  const { w = 2.6, d = 1.4, h = 1.25, roof = ROOF } = p;
  return (
    <group>
      <B s={[w, 0.06, d]} pos={[0, 0.03, 0]} c="#9a958a" />
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <B key={sx + ':' + sz} s={[0.1, h, 0.1]} pos={[sx * (w / 2 - 0.05), h / 2, sz * (d / 2 - 0.05)]} c={WOOD} />))}
      <B s={[w, h * 0.75, 0.06]} pos={[0, h * 0.375, -d / 2 + 0.03]} c="#e2d9c4" />
      {[-1, 1].map((sz) => <B key={sz} s={[w + 0.2, 0.06, d * 0.6]} pos={[0, h + 0.17, sz * d * 0.26]} rot={[sz * 0.42, 0, 0]} c={roof} />)}
    </group>
  );
};

/* ---------- Tacho de leche que se llena (`at`) ---------- */
export const Pail: React.FC<P> = ({ t, p }) => {
  const k = p.at === undefined ? 0.8 : clamp((t - p.at) / (p.dur ?? 1.6)) * 0.8;
  return (<group>
    <Cyl r={0.15} r2={0.18} h={0.34} pos={[0, 0.17, 0]} c={STEEL} />
    <Cyl r={0.165} h={0.02} pos={[0, 0.02 + 0.3 * k, 0]} c={MILK} e={MILK} ei={0.2} />
  </group>);
};

/* ---------- Mamadera/biberón con leche ---------- */
export const Bottle: React.FC<P> = () => (
  <group>
    <Cyl r={0.12} h={0.4} pos={[0, 0.2, 0]} c="#e8eef2" o={0.85} />
    <Cyl r={0.11} h={0.3} pos={[0, 0.16, 0]} c={MILK} />
    <Cyl r={0.13} h={0.06} pos={[0, 0.43, 0]} c="#7cc6e8" />
    <mesh position={[0, 0.53, 0]}><coneGeometry args={[0.06, 0.14, 8]} /><M c="#e9c07a" /></mesh>
  </group>
);

/* ---------- Persona sin cara. p: shirt, kid, seq de poses [[t,'idle'|'wave'|'point'|'hold']] ---------- */
const poseOf = (pose: string, t: number): { aL: V3; aR: V3 } => {
  const sway = Math.sin(t * 2.2); const w = Math.sin(t * 7);
  if (pose === 'wave') return { aL: [0, 0, -0.1], aR: [0, 0, 2.5 + w * 0.3] };
  if (pose === 'point') return { aL: [0, 0, -0.1], aR: [-1.45 + sway * 0.04, 0, 0.15] };
  if (pose === 'hold') return { aL: [-1.1, 0, 0.2], aR: [-1.1, 0, -0.2] };
  return { aL: [0, 0, -0.1 - sway * 0.03], aR: [0, 0, 0.1 + sway * 0.03] };
};
export const Folk: React.FC<P> = ({ t, p }) => {
  const seq: [number, string][] = p.seq ?? [[0, p.pose ?? 'idle']];
  let i = 0; for (let j = 0; j < seq.length; j++) if (t >= seq[j][0]) i = j;
  let q = poseOf(seq[i][1], t);
  if (i > 0) { const k = eio((t - seq[i][0]) / 0.3); const a = poseOf(seq[i - 1][1], t); const m = (x: V3, y: V3): V3 => [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)]; q = { aL: m(a.aL, q.aL), aR: m(a.aR, q.aR) }; }
  const shirt = p.shirt ?? '#2f6bff', pants = p.pants ?? '#2e3a4a', skin = p.skin ?? '#c99a72', hair = p.hair ?? '#3a2a1e';
  const s = p.kid ? 0.62 : 1;
  return (
    <group scale={[s, s, s]}>
      {[-1, 1].map((sd) => <group key={sd} position={[0.12 * sd, 0.7, 0]}><B s={[0.17, 0.7, 0.19]} pos={[0, -0.35, 0]} c={pants} /><B s={[0.18, 0.09, 0.26]} pos={[0, -0.68, 0.04]} c="#1a1410" /></group>)}
      <group position={[0, 0.7, 0]}>
        <B s={[0.52, 0.62, 0.29]} pos={[0, 0.32, 0]} c={shirt} />
        <group position={[-0.33, 0.58, 0]} rotation={q.aL}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
        <group position={[0.33, 0.58, 0]} rotation={q.aR}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
        <group position={[0, 0.84, 0]}>
          <B s={[0.37, 0.36, 0.34]} c={skin} />
          <B s={[0.39, 0.1, 0.36]} pos={[0, 0.2, 0]} c={hair} />
          <B s={[0.39, 0.22, 0.08]} pos={[0, 0.06, -0.15]} c={hair} />
        </group>
      </group>
    </group>
  );
};

/* ---------- Avión sin marcas que cruza en arco (p.from, p.to en x, `at`, dur) ---------- */
export const Plane: React.FC<P> = ({ t, p }) => {
  const k = eio(clamp((t - (p.at ?? 0)) / (p.dur ?? 3)));
  const x = lerp(p.x0 ?? -1.6, p.x1 ?? 1.6, k), y = Math.sin(k * PI) * (p.hgt ?? 0.5);
  return (<group position={[x, y, 0]} rotation={[0, 0, Math.cos(k * PI) * 0.25]}>
    <Cyl r={0.08} r2={0.1} h={0.9} rot={[0, 0, PI / 2]} c="#eef1f5" />
    <B s={[0.24, 0.02, 0.9]} c="#d5dbe3" />
    <B s={[0.12, 0.2, 0.02]} pos={[-0.4, 0.1, 0]} c="#2f6bff" />
    <B s={[0.1, 0.02, 0.32]} pos={[-0.4, 0.02, 0]} c="#d5dbe3" />
  </group>);
};

/* ---------- Mapa simple en el piso: dos manchas de tierra y una línea punteada que crece (sin nombres) ---------- */
export const Trip: React.FC<P> = ({ t, p }) => {
  const k = clamp((t - (p.at ?? 0)) / (p.dur ?? 2)); const n = 14;
  return (<group>
    <B s={[3.4, 0.02, 1.8]} pos={[0, 0.01, 0]} c="#3b6f9a" />
    <B s={[0.7, 0.03, 1.0]} pos={[-1.1, 0.02, 0.1]} c="#c9b27a" />
    <B s={[1.1, 0.03, 0.8]} pos={[1.0, 0.02, -0.2]} c="#c9b27a" />
    {Array.from({ length: Math.floor(n * k) }, (_, i) => { const u = i / (n - 1); return <B key={i} s={[0.08, 0.02, 0.04]} pos={[lerp(-1.0, 0.9, u), 0.05 + Math.sin(u * PI) * 0.02, lerp(0.15, -0.15, u) - Math.sin(u * PI) * 0.45]} c="#ffd34a" e="#ffd34a" ei={0.6} />; })}
    <Cyl r={0.07} h={0.3} pos={[-1.0, 0.16, 0.15]} c="#e24a3a" />
    {k >= 1 && <Cyl r={0.07} h={0.3} pos={[0.9, 0.16, -0.15]} c="#e24a3a" />}
  </group>);
};

/* ---------- Edificio universitario con columnas (sin texto) ---------- */
export const Uni: React.FC<P> = ({ p }) => {
  const c = p.c ?? '#e6dccb';
  return (<group>
    <B s={[1.3, 0.1, 0.8]} pos={[0, 0.05, 0]} c="#bdb3a2" />
    <B s={[1.1, 0.8, 0.55]} pos={[0, 0.5, -0.1]} c={c} />
    {[-0.45, -0.15, 0.15, 0.45].map((x) => <Cyl key={x} r={0.05} h={0.8} pos={[x, 0.5, 0.25]} c="#f3ede2" />)}
    <B s={[1.2, 0.08, 0.75]} pos={[0, 0.94, 0]} c="#d4c8b4" />
    <mesh position={[0, 1.1, 0.05]} rotation={[0, PI / 4, 0]} scale={[1, 1, 1]}><coneGeometry args={[0.8, 0.26, 4]} /><M c={p.roof ?? '#8b3d2f'} /></mesh>
  </group>);
};

/* ---------- Matraz de laboratorio ---------- */
export const Flask: React.FC<P> = ({ t }) => (
  <group>
    <mesh position={[0, 0.16, 0]}><coneGeometry args={[0.18, 0.3, 10]} /><M c="#dfeef5" o={0.8} /></mesh>
    <Cyl r={0.05} h={0.14} pos={[0, 0.36, 0]} c="#dfeef5" o={0.8} />
    <mesh position={[0, 0.08, 0]}><coneGeometry args={[0.15, 0.15, 10]} /><M c={MILK} e="#fff" ei={0.1 + 0.1 * Math.sin(t * 3)} /></mesh>
  </group>
);

/* ---------- Liofilizadora: máquina con ventana, escarcha que sube; sale polvo hacia la lata ---------- */
export const Dryer: React.FC<P> = ({ t, p }) => {
  const fr = gk(t, p.frost, 0.6);
  return (<group>
    <B s={[1.0, 1.0, 0.7]} pos={[0, 0.5, 0]} c="#d7dde3" />
    <B s={[0.6, 0.5, 0.04]} pos={[-0.08, 0.58, 0.36]} c="#8fd3f0" e="#8fd3f0" ei={0.2 + 0.3 * fr} />
    <B s={[0.1, 0.1, 0.04]} pos={[0.37, 0.82, 0.36]} c="#3ee07a" e="#3ee07a" ei={1} />
    {fr > 0 && Array.from({ length: 10 }, (_, i) => { const ph = ((t * 0.4 + i / 10) % 1); return <Ball key={i} r={0.03} pos={[-0.35 + (i % 5) * 0.14, 0.38 + ph * 0.38, 0.39]} c="#ffffff" o={fr * (1 - ph)} />; })}
  </group>);
};

/* ---------- Lata de leche en polvo (sin marca) y montoncito de polvo que crece ---------- */
export const Can: React.FC<P> = ({ t, p }) => {
  const k = p.at === undefined ? 1 : eo(clamp((t - p.at) / 0.8));
  return (<group>
    <Cyl r={0.2} h={0.42} pos={[0, 0.21, 0]} c="#f3f0e6" />
    <Cyl r={0.205} h={0.14} pos={[0, 0.22, 0]} c={p.band ?? '#7cc6e8'} />
    <Cyl r={0.21} h={0.04} pos={[0, 0.44, 0]} c={STEEL} />
    {k > 0 && <mesh position={[0.42, 0, 0.1]} scale={[k, k, k]}><coneGeometry args={[0.2, 0.18, 10]} /><M c="#fbf7ea" /></mesh>}
  </group>);
};

/* ---------- Proteína: cadena de esferas que se pliega; `break` = se rompe (solo para mostrar lo que se evita) ---------- */
export const Protein: React.FC<P> = ({ t, p }) => {
  const n = 9;
  return (<group>{Array.from({ length: n }, (_, i) => { const a = i * 0.8 + t * 0.6; return <Ball key={i} r={0.09} pos={[Math.cos(a) * 0.25, 0.3 + i * 0.07, Math.sin(a) * 0.25]} c={i % 2 ? '#ff7ab8' : '#ffd34a'} e={i % 2 ? '#ff7ab8' : '#ffd34a'} ei={0.3} />; })}</group>);
};

/* ---------- 130 bloques en grilla; los 12 primeros (`hl`) suben y brillan a partir de `at` ---------- */
export const Field: React.FC<P> = ({ t, p }) => {
  const { n = 130, cols = 13, gap = 0.2, hl = 12, at = 0, grow = 0 } = p; const r = rnd(7);
  const pick = new Set<number>(); while (pick.size < hl) pick.add(Math.floor(r() * n));
  const vis = Math.round(lerp(p.from ?? n, n, eo(clamp((t - grow) / 1.2))));
  return (<group>{Array.from({ length: vis }, (_, i) => {
    const x = (i % cols - (cols - 1) / 2) * gap, z = (Math.floor(i / cols) - 4.5) * gap; const h = pick.has(i) ? 0.1 + 0.35 * eo(clamp((t - at - (i % 5) * 0.05) / 0.6)) : 0.1;
    const on = pick.has(i) && t >= at;
    return <B key={i} s={[0.14, h, 0.14]} pos={[x, h / 2, z]} c={on ? '#ffd34a' : '#8fa3a8'} e={on ? '#ffb52e' : undefined} ei={on ? 0.6 : 0} />; })}</group>);
};

/* ---------- Grupo de chicos sin cara en filas (cantidad simbólica, no a escala) ---------- */
export const Kids: React.FC<P> = ({ t, p }) => {
  const { rows = 3, cols = 6, gap = 0.42, at = 0, step = 0.05 } = p;
  const sh = ['#ff7ab8', '#3aa7ff', '#ffd34a', '#3ee07a', '#ff8a3a', '#b07aff'];
  return (<group>{Array.from({ length: rows * cols }, (_, i) => { const k = eo(clamp((t - at - i * step) / 0.4)); if (k <= 0) return null;
    return <group key={i} position={[(i % cols - (cols - 1) / 2) * gap + (Math.floor(i / cols) % 2) * gap * 0.5, 0, -Math.floor(i / cols) * gap]} scale={[1, k, 1]}>
      <Folk t={t + i} tt={0} p={{ kid: true, shirt: sh[i % sh.length], hair: i % 3 ? '#3a2a1e' : '#c9a15a' }} /></group>; })}</group>);
};

/* ---------- Escalón/podio para "el salto" ---------- */
export const Step: React.FC<P> = ({ p }) => (
  <group>
    <B s={[1.0, p.h ?? 0.4, 0.8]} pos={[0, (p.h ?? 0.4) / 2, 0]} c={p.c ?? '#ffb52e'} e={p.c ?? '#ffb52e'} ei={0.15} />
  </group>
);

/* ---------- Burra que salta: sube al escalón entre `at` y at+0.7 ---------- */
export const Hop: React.FC<P> = ({ t, p }) => {
  const k = clamp((t - (p.at ?? 0)) / 0.7);
  const x = lerp(p.x0 ?? -1, p.x1 ?? 0, eio(k)), y = Math.sin(k * PI) * 0.3 + lerp(0, p.h ?? 0.4, eio(k));
  return <group position={[x, y, 0]}><Donkey t={t} tt={0} p={{ walk: k > 0 && k < 1 }} /></group>;
};

/* ---------- Camino punteado al fondo con una burra que lo recorre ---------- */
export const Road: React.FC<P> = ({ t, p }) => {
  const k = clamp((t - (p.at ?? 0)) / (p.dur ?? 1.2));
  return (<group>
    <B s={[0.6, 0.02, 4]} pos={[0, 0.01, -1.2]} c={DIRT} />
    {Array.from({ length: 8 }, (_, i) => (i / 8 < k ? <B key={i} s={[0.06, 0.025, 0.22]} pos={[0, 0.02, 0.6 - i * 0.48]} c="#ffd34a" e="#ffd34a" ei={0.6} /> : null))}
  </group>);
};

/* ---------- Pila de monedas (crece) ---------- */
export const Stack: React.FC<P> = ({ t, p }) => {
  const n = Math.round(lerp(0, p.n ?? 10, eo(clamp((t - (p.at ?? 0)) / (p.dur ?? 1)))));
  return (<group>{Array.from({ length: n }, (_, i) => <Cyl key={i} r={0.2} h={0.07} pos={[Math.sin(i * 2.4) * 0.015, 0.04 + i * 0.08, 0]} c="#ffb52e" e="#ffb52e" ei={0.25} seg={14} />)}</group>);
};

/* ---------- Cerco de madera ---------- */
export const Fence: React.FC<P> = ({ p }) => {
  const { len = 3, n = 7 } = p;
  return (<group>
    {Array.from({ length: n }, (_, i) => <B key={i} s={[0.07, 0.5, 0.07]} pos={[-len / 2 + (i * len) / (n - 1), 0.25, 0]} c={WOOD} />)}
    {[0.2, 0.4].map((y) => <B key={y} s={[len, 0.05, 0.04]} pos={[0, y, 0]} c="#a06d42" />)}
  </group>);
};

export const EXTRA = { world: World, donkey: Donkey, cow: Cow, shed: Shed, pail: Pail, bottle: Bottle, folk: Folk, plane: Plane, trip: Trip, uni: Uni,
  flask: Flask, dryer: Dryer, can: Can, protein: Protein, field: Field, kids: Kids, step: Step, hop: Hop, road: Road, stack: Stack, fence: Fence };
