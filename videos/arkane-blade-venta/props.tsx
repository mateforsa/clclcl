import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eo, lerp, rnd } from '../../src/kit/math';

// Look propio: un estudio de videojuegos low-poly de noche (patio violeta, ventanas cálidas), un cartel de "en venta" hecho solo
// con formas (tablero rojo colgante con una etiqueta de precio blanca, sin letras) y un cazador sin cara (abrigo largo, espada
// en la espalda). Sin logos ni texto 3D: nombres y datos van en placas 2D. Todas las figuras son sin rasgos.
// La franja de subtítulos (y 290-390 px) siempre queda oscura: `Shade` es un velo pegado a la cámara (como en litio-pileta-salar).
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;

const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><M c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number }> = ({ r, r2, h, pos, rot, seg = 8, c, e, ei }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><M c={c} e={e} ei={ei} /></mesh>
);
const Ball: React.FC<{ r: number; pos?: V3; c: string; e?: string; ei?: number }> = ({ r, pos, c, e, ei }) => (
  <mesh position={pos}><icosahedronGeometry args={[r, 1]} /><M c={c} e={e} ei={ei} /></mesh>
);

export const RED = '#e23a4a', WARM = '#ffb85c', WALL = '#3b2f6e', WALL2 = '#2a2152', DARK = '#120d26';

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 600, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 430 ? 1 : 1 - clamp((px - 430) / (y1 - 430)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(8,5,20,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'arkshade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo: patio de noche con grilla y telón oscuro ---------- */
export const World: React.FC<P> = ({ p }) => {
  const floor = useTex((g, W, H) => {
    g.fillStyle = '#1b1438'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a2a7a'; g.lineWidth = 2;
    for (let i = 0; i <= 24; i++) { const x = (i / 24) * W; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(W, x); g.stroke(); }
  }, 1024, 1024, 'arkfloor');
  const sky = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, H, 0, 0);
    [[0, '#3a2466'], [0.08, '#24164a'], [0.25, '#140c2c'], [1, '#07041a']].forEach(([f, c]) => gr.addColorStop(f as number, c as string));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }, 64, 512, 'arksky');
  const trees = React.useMemo(() => { const r = rnd(p.seed ?? 4); return Array.from({ length: 10 }, (_, i) => ({ x: -4.4 + i * 0.98 + (r() - 0.5) * 0.3, z: -3.3 - r() * 0.3, h: 0.5 + r() * 0.4 })); }, [p.seed]);
  return (
    <group>
      <fog attach="fog" args={['#1a1236', 10, 26]} />
      <mesh position={[0, 6, -3.8]}><planeGeometry args={[12, 12]} /><meshBasicMaterial map={sky} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.002, 2.4]}><planeGeometry args={[12, 12.5]} /><meshStandardMaterial map={floor} roughness={0.95} /></mesh>
      {!p.noTrees && trees.map((h, i) => <group key={i} position={[h.x, 0, h.z]}>
        <Cyl r={0.05} h={0.25} pos={[0, 0.12, 0]} c="#2a1c40" /><mesh position={[0, 0.25 + h.h / 2, 0]}><coneGeometry args={[0.3, h.h, 5]} /><M c="#1f3a4a" /></mesh></group>)}
      <hemisphereLight args={['#b9a8ff', '#2a1d40', 0.55]} />
      <directionalLight position={[-3, 6, 4]} intensity={0.75} color="#fff0e0" />
      <pointLight position={[1.5, 1.2, 2]} intensity={1.2} distance={6} color="#ff5fa8" />
      {!p.noShade && <Shade y1={p.shadeY ?? 600} a={p.shadeA ?? 0.92} />}
    </group>
  );
};

/* ---------- Estudio: bloque de oficinas con ventanas cálidas; `off` = desde cuándo se apagan; `alarm` = parpadeo rojo ---------- */
export const Studio: React.FC<P> = ({ t, p }) => {
  const { w = 2.4, h = 1.25, d = 1.3, off, alarm } = p;
  const cols = Math.round(w / 0.36), rows = 2;
  return (
    <group>
      <B s={[w, h, d]} pos={[0, h / 2, 0]} c={WALL} />
      <B s={[w + 0.12, 0.08, d + 0.12]} pos={[0, h + 0.04, 0]} c={WALL2} />
      <B s={[0.7, 0.5, 0.6]} pos={[w * 0.28, h + 0.33, -0.1]} c={WALL2} />
      <B s={[0.5, 0.18, 0.4]} pos={[-w * 0.3, h + 0.17, 0.05]} c="#4a3d82" />
      {Array.from({ length: cols * rows }, (_, i) => {
        const cx = i % cols, ry = Math.floor(i / cols); const x = -w / 2 + (cx + 0.5) * (w / cols);
        if (ry === 0 && Math.abs(x) < 0.25) return null;
        const r = rnd(i + 3)(); const out = off !== undefined && t > off + r * 0.9;
        const blink = alarm !== undefined && t > alarm && Math.sin(t * 9 + i) > 0.2;
        const col = blink ? RED : WARM;
        return <B key={i} s={[w / cols - 0.12, 0.26, 0.02]} pos={[x, 0.32 + ry * 0.48, d / 2 + 0.011]} c={out ? '#1a1430' : col} e={out ? undefined : col} ei={out ? 0 : 0.9} />;
      })}
      <B s={[0.36, 0.5, 0.02]} pos={[0, 0.25, d / 2 + 0.011]} c="#5fd8ff" e="#2a8fc0" ei={0.6} />
    </group>
  );
};

/* ---------- Cartel de "en venta" sin letras: poste + brazo + tablero rojo colgante con etiqueta de precio blanca ---------- */
export const Sale: React.FC<P> = ({ t, p }) => {
  const sw = Math.sin(t * 2.1) * (p.swing ?? 0.06);
  return (
    <group>
      <Cyl r={0.045} h={1.5} pos={[0, 0.75, 0]} c="#d9d4e8" />
      <B s={[0.8, 0.06, 0.06]} pos={[0.37, 1.47, 0]} c="#d9d4e8" />
      <group position={[0.45, 1.44, 0]} rotation={[0, 0, sw]}>
        <B s={[0.015, 0.14, 0.015]} pos={[-0.25, -0.07, 0]} c="#bbb" />
        <B s={[0.015, 0.14, 0.015]} pos={[0.25, -0.07, 0]} c="#bbb" />
        <B s={[0.7, 0.46, 0.05]} pos={[0, -0.37, 0]} c={RED} e={RED} ei={0.35} />
        <B s={[0.64, 0.4, 0.01]} pos={[0, -0.37, 0.03]} c="#c42a3a" />
        {/* etiqueta de precio blanca: cuerpo + punta + agujero */}
        <group position={[0.03, -0.37, 0.045]} rotation={[0, 0, -0.35]}>
          <B s={[0.26, 0.16, 0.02]} pos={[0.04, 0, 0]} c="#fff" e="#fff" ei={0.5} />
          <mesh position={[-0.13, 0, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[0, 0.113, 0.08, 4]} /><M c="#fff" e="#fff" ei={0.5} /></mesh>
          <mesh position={[-0.1, 0, 0.012]}><circleGeometry args={[0.022, 10]} /><M c={RED} /></mesh>
        </group>
      </group>
    </group>
  );
};

/* ---------- Figura sin cara (cabeza lisa); `pose`: idle | walk | type | point | sad; `c` ropa ---------- */
export const Fig: React.FC<P> = ({ t, p }) => {
  const { c = '#5fd8ff', pants = '#241a48', skin = '#c99a7a', pose = 'idle', phase = 0, dark } = p;
  const w = Math.sin((t + phase) * 8), sway = Math.sin((t + phase) * 2.2);
  const col = dark ? '#0b0818' : c, sk = dark ? '#0b0818' : skin, pa = dark ? '#0b0818' : pants;
  let aL: V3 = [0, 0, -0.1 - sway * 0.03], aR: V3 = [0, 0, 0.1 + sway * 0.03];
  if (pose === 'type') { aL = [-1.1 + w * 0.06, 0, -0.15]; aR = [-1.1 - w * 0.06, 0, 0.15]; }
  if (pose === 'point') aR = [-1.4 + sway * 0.04, 0, 0.15];
  if (pose === 'sad') { aL = [0.1, 0, -0.04]; aR = [0.1, 0, 0.04]; }
  return (
    <group position={[0, sway * 0.01, 0]}>
      {[-1, 1].map((sd) => <B key={sd} s={[0.17, 0.7, 0.19]} pos={[0.12 * sd, 0.35, 0]} c={pa} />)}
      <group position={[0, 0.7, 0]} rotation={[pose === 'sad' ? 0.2 : 0, 0, sway * 0.015]}>
        <B s={[0.52, 0.62, 0.29]} pos={[0, 0.32, 0]} c={col} e={dark ? '#3a2a80' : undefined} ei={dark ? 0.25 : 1} />
        <group position={[-0.33, 0.58, 0]} rotation={aL}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={col} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={sk} /></group>
        <group position={[0.33, 0.58, 0]} rotation={aR}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={col} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={sk} /></group>
        <B s={[0.36, 0.36, 0.33]} pos={[0, 0.84, 0]} c={sk} e={dark ? '#3a2a80' : undefined} ei={dark ? 0.25 : 1} />
      </group>
    </group>
  );
};

/* ---------- Cazador sin cara: abrigo largo, cabeza lisa oscura, espada en la espalda ---------- */
export const Hunter: React.FC<P> = ({ t, p }) => {
  const sway = Math.sin((t + (p.phase ?? 0)) * 1.8); const coat = p.coat ?? '#1a1a22';
  return (
    <group position={[0, sway * 0.008, 0]}>
      {[-1, 1].map((sd) => <B key={sd} s={[0.17, 0.72, 0.2]} pos={[0.12 * sd, 0.36, 0]} c="#0e0e14" />)}
      {/* abrigo largo: tronco de pirámide de 4 caras */}
      <mesh position={[0, 0.95, 0]} rotation={[0, PI / 4, sway * 0.01]}><cylinderGeometry args={[0.36, 0.5, 1.1, 4]} /><M c={coat} /></mesh>
      <B s={[0.5, 0.06, 0.3]} pos={[0, 0.88, 0.02]} c="#6b1a24" e="#6b1a24" ei={0.4} />
      {[-1, 1].map((sd) => <group key={sd} position={[0.34 * sd, 1.38, 0]} rotation={[0, 0, (0.14 + sway * 0.02) * sd]}>
        <B s={[0.14, 0.55, 0.15]} pos={[0, -0.25, 0]} c={coat} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.57, 0]} c="#3a2a22" /></group>)}
      <B s={[0.18, 0.1, 0.18]} pos={[0, 1.53, 0]} c="#3a2a22" />
      <B s={[0.36, 0.38, 0.34]} pos={[0, 1.76, 0]} c="#3a2a22" />
      <B s={[0.38, 0.08, 0.36]} pos={[0, 1.96, 0]} c="#0e0e14" />
      {/* espada cruzada en la espalda */}
      <group position={[0, 1.25, -0.24]} rotation={[0, 0, 0.55]}>
        <B s={[0.06, 1.1, 0.03]} pos={[0, 0.1, 0]} c="#dfe6f0" e="#9fb6d0" ei={0.5} />
        <B s={[0.24, 0.05, 0.05]} pos={[0, 0.68, 0]} c="#b8902a" />
        <B s={[0.05, 0.2, 0.05]} pos={[0, 0.81, 0]} c="#2a1a12" />
      </group>
    </group>
  );
};

/* ---------- Grupo de figuras que aparecen de a una (stagger) ---------- */
export const Staff: React.FC<P> = ({ t, tt, p }) => {
  const { n = 12, cols = 6, gap = 0.5, at = 0, dur = 1.6, colors = ['#5fd8ff', '#ff5fa8', '#ffb85c', '#9b7bff'], s = 0.5 } = p;
  return (<group>{Array.from({ length: n }, (_, i) => {
    const k = eo((tt - at - (i / n) * dur) / 0.3); if (k <= 0.001) return null;
    const x = (i % cols - (cols - 1) / 2) * gap, z = -Math.floor(i / cols) * gap * 0.9;
    return <group key={i} position={[x, 0, z]} scale={[s, s * k, s]}><Fig t={t} tt={tt} p={{ c: colors[i % colors.length], phase: i * 0.7 }} /></group>;
  })}</group>);
};

/* ---------- Puerta de salida: marco con luz; `c` color ---------- */
export const Door: React.FC<P> = ({ t, p }) => {
  const c = p.c ?? '#5fd8ff'; const g = 0.8 + Math.sin(t * 3) * 0.15;
  return (<group>
    <B s={[0.08, 0.9, 0.08]} pos={[-0.3, 0.45, 0]} c="#2a2152" /><B s={[0.08, 0.9, 0.08]} pos={[0.3, 0.45, 0]} c="#2a2152" />
    <B s={[0.68, 0.08, 0.08]} pos={[0, 0.94, 0]} c="#2a2152" />
    <B s={[0.52, 0.86, 0.02]} pos={[0, 0.45, 0]} c={c} e={c} ei={g} />
  </group>);
};

/* ---------- Signo de pregunta hecho con formas (arco de toro + tallo + punto) ---------- */
export const Ask: React.FC<P> = ({ t, p }) => {
  const c = p.c ?? '#ffd23a';
  return (<group rotation={[0, Math.sin(t * 1.5) * 0.3, 0]}>
    <mesh position={[0, 0.42, 0]} rotation={[0, 0, -PI / 2]}><torusGeometry args={[0.16, 0.045, 6, 16, PI * 1.5]} /><M c={c} e={c} ei={0.9} /></mesh>
    <B s={[0.09, 0.14, 0.09]} pos={[0, 0.2, 0]} c={c} e={c} ei={0.9} />
    <Ball r={0.06} pos={[0, 0.04, 0]} c={c} e={c} ei={0.9} />
  </group>);
};

/* ---------- Balanza (la ley): base, columna, brazo, dos platos ---------- */
export const Scale: React.FC<P> = ({ t, p }) => {
  const a = Math.sin(t * 1.6) * 0.08; const c = p.c ?? '#d8b44a';
  return (<group>
    <Cyl r={0.3} r2={0.22} h={0.08} pos={[0, 0.04, 0]} c={c} />
    <Cyl r={0.04} h={1.0} pos={[0, 0.58, 0]} c={c} />
    <group position={[0, 1.08, 0]} rotation={[0, 0, a]}>
      <B s={[1.0, 0.05, 0.05]} c={c} />
      {[-1, 1].map((sd) => <group key={sd} position={[0.48 * sd, 0, 0]} rotation={[0, 0, -a]}>
        <B s={[0.012, 0.3, 0.012]} pos={[0, -0.15, 0]} c="#aaa" />
        <Cyl r={0.17} r2={0.2} h={0.04} pos={[0, -0.31, 0]} c={c} />
      </group>)}
    </group>
  </group>);
};

/* ---------- Reloj de arena: la arena baja entre `at` y `at + dur` ---------- */
export const Glass: React.FC<P> = ({ t, p }) => {
  const k = clamp((t - (p.at ?? 0)) / (p.dur ?? 3)); const sand = '#ffcf5a';
  return (<group>
    <B s={[0.7, 0.06, 0.7]} pos={[0, 0.03, 0]} c="#5a3a2a" /><B s={[0.7, 0.06, 0.7]} pos={[0, 1.27, 0]} c="#5a3a2a" />
    {[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([x, z], i) => <Cyl key={i} r={0.025} h={1.2} pos={[x, 0.65, z]} c="#5a3a2a" />)}
    <mesh position={[0, 0.95, 0]} rotation={[PI, 0, 0]}><coneGeometry args={[0.26, 0.56, 8]} /><meshStandardMaterial color="#bfe6ff" transparent opacity={0.25} /></mesh>
    <mesh position={[0, 0.35, 0]}><coneGeometry args={[0.26, 0.56, 8]} /><meshStandardMaterial color="#bfe6ff" transparent opacity={0.25} /></mesh>
    {k < 0.99 && <mesh position={[0, 0.7 + 0.26 * (1 - k) * 0.5 + 0.02, 0]} rotation={[PI, 0, 0]}><coneGeometry args={[0.2 * (1 - k) + 0.02, 0.4 * (1 - k) + 0.02, 8]} /><M c={sand} e={sand} ei={0.3} /></mesh>}
    {k > 0.01 && <mesh position={[0, 0.08 + 0.2 * k, 0]}><coneGeometry args={[0.22 * Math.sqrt(k) + 0.02, 0.4 * k, 8]} /><M c={sand} e={sand} ei={0.3} /></mesh>}
    {k > 0 && k < 0.99 && <B s={[0.02, 0.6, 0.02]} pos={[0, 0.4, 0]} c={sand} e={sand} ei={0.6} />}
  </group>);
};

/* ---------- Caja de juego genérica: tapa roja con silueta de cazador (formas), sin logo ---------- */
export const Case: React.FC<P> = ({ t }) => (
  <group rotation={[0, Math.sin(t * 0.9) * 0.18, 0]}>
    <B s={[0.9, 1.2, 0.12]} pos={[0, 0.6, 0]} c="#1a0d14" />
    <B s={[0.82, 1.12, 0.01]} pos={[0, 0.6, 0.065]} c="#7a0f1e" e="#7a0f1e" ei={0.5} />
    <B s={[0.16, 0.16, 0.01]} pos={[0, 0.88, 0.072]} c="#0b0610" />
    <mesh position={[0, 0.55, 0.072]}><planeGeometry args={[0.3, 0.5]} /><M c="#0b0610" /></mesh>
    <B s={[0.03, 0.6, 0.01]} pos={[0.1, 0.62, 0.075]} rot={[0, 0, 0.55]} c="#dfe6f0" e="#dfe6f0" ei={0.6} />
  </group>
);

/* ---------- Pase (ticket) cian sin logo ---------- */
export const Ticket: React.FC<P> = ({ t }) => (
  <group rotation={[0, 0, Math.sin(t * 1.4) * 0.06]}>
    <B s={[0.8, 0.42, 0.04]} pos={[0, 0.21, 0]} c="#27e0d8" e="#27e0d8" ei={0.5} />
    {[-1, 1].map((sd) => <mesh key={sd} position={[0.4 * sd, 0.21, 0.025]}><circleGeometry args={[0.07, 10]} /><M c={DARK} /></mesh>)}
    <B s={[0.02, 0.32, 0.01]} pos={[0.18, 0.21, 0.025]} c={DARK} />
    <B s={[0.36, 0.05, 0.01]} pos={[-0.08, 0.27, 0.025]} c="#0d5c5a" /><B s={[0.26, 0.05, 0.01]} pos={[-0.13, 0.15, 0.025]} c="#0d5c5a" />
  </group>
);

/* ---------- Bandera tricolor chica, baja (azul, blanco, rojo) ---------- */
export const Flag: React.FC<P> = ({ t }) => (
  <group>
    <Cyl r={0.02} h={0.9} pos={[0, 0.45, 0]} c="#cfcfe0" />
    {['#2a4fc0', '#e8e8f0', '#d42a3a'].map((c, i) => <B key={i} s={[0.14, 0.28, 0.01]} pos={[0.09 + i * 0.14, 0.74 + Math.sin(t * 3 + i) * 0.01, Math.sin(t * 3 + i) * 0.02]} c={c} />)}
  </group>
);

/* ---------- Puente/flecha plana en el piso entre dos puntos: crece entre `at` y `at+0.6` ---------- */
export const Path: React.FC<P> = ({ tt, p }) => {
  const k = Math.max(0.001, eo(tt / 0.6)); const L = p.len ?? 1.5; const c = p.c ?? '#27e0d8';
  return (<group>
    <B s={[L * k, 0.02, 0.18]} pos={[(L * k) / 2, 0.012, 0]} c={c} e={c} ei={0.9} />
    {k > 0.95 && <mesh position={[L + 0.1, 0.012, 0]} rotation={[-PI / 2, 0, -PI / 2]}><circleGeometry args={[0.2, 3]} /><M c={c} e={c} ei={0.9} /></mesh>}
  </group>);
};

export const EXTRA = { world: World, studio: Studio, sale: Sale, fig: Fig, hunter: Hunter, staff: Staff, door: Door, ask: Ask, scale: Scale, glass: Glass, gamecase: Case, ticket: Ticket, flag: Flag, path: Path };
export { lerp };
