import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { getInputProps } from 'remotion';
import { M, useTex } from '../../src/kit/Props';
import { C, clamp, eo, eio } from '../../src/kit/math';

// Estudio de videojuegos low-poly + ciudad absurda de colores. Sin logos, sin caras, sin texto 3D.
// `Shade`: velo pegado a la cámara que oscurece la franja de subtítulos (y 290-390 px) en todos los planos.
// Modo máscara (inputProps {mask:true}): todo objeto 3D sobre el piso sale magenta plano, sin piso, cielo ni overlays,
// para medir qué invade la banda de placas (y 1240-1460) o la zona de subtítulos (y < 420).
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
const MASK = !!(getInputProps() as any).mask;

const Bx: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number }> = ({ s, pos, rot, c, e, ei }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><M c={c} e={e} ei={ei} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number }> = ({ r, r2, h, pos, rot, seg = 16, c, e, ei }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><M c={c} e={e} ei={ei} /></mesh>
);

/* ---------- Velo de la franja de subtítulos ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 560, a = 0.88 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(8,4,22,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'dhshade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

const MaskMode: React.FC = () => {
  const { gl, scene, camera } = useThree();
  gl.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.025)];
  scene.overrideMaterial = React.useMemo(() => new THREE.MeshBasicMaterial({ color: '#ff00ff', fog: false, toneMapped: false } as any), []);
  (camera as any).far = 22; camera.updateProjectionMatrix();
  return null;
};

/* ---------- Figura sin cara (Person del kit sin ojos) ---------- */
export const Fig: React.FC<P> = ({ t, p }) => {
  const { shirt = C.cyan, pants = '#2a2350', skin = '#f2c39b', hair = '#3a2a1a', pose = 'idle', cap, phase = 0 } = p;
  const w = Math.sin((t + phase) * 9);
  const sway = Math.sin((t + phase) * 2.2);
  const sit = pose === 'sit' || pose === 'sitType';
  const legRot = (side: number) => (sit ? -1.5 : pose === 'walk' ? w * 0.6 * side : 0);
  let aL: V3 = [0, 0, -0.1 - sway * 0.03], aR: V3 = [0, 0, 0.1 + sway * 0.03];
  if (pose === 'walk') { aL = [-w * 0.5, 0, -0.1]; aR = [w * 0.5, 0, 0.1]; }
  if (pose === 'point') aR = [-1.45 + sway * 0.04, 0, 0.15];
  if (pose === 'cheer') { aL = [0, 0, -2.6 - w * 0.15]; aR = [0, 0, 2.6 + w * 0.15]; }
  if (pose === 'type' || pose === 'sitType') { aL = [-1.1 + w * 0.07, 0, -0.15]; aR = [-1.1 - w * 0.07, 0, 0.15]; }
  if (pose === 'hold') { aL = [-1.0, 0, -0.25]; aR = [-1.0, 0, 0.25]; }
  if (pose === 'sad') { aL = [0.1, 0, -0.05]; aR = [0.1, 0, 0.05]; }
  if (pose === 'shrug') { aL = [0, 0, -1.2 - sway * 0.1]; aR = [0, 0, 1.2 + sway * 0.1]; }
  const y0 = (sit ? -0.3 : 0) + (pose === 'cheer' ? Math.abs(Math.sin((t + phase) * 7)) * 0.12 : sway * 0.012);
  return (
    <group position={[0, y0, 0]}>
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0.12 * sd, 0.7, 0]} rotation={[legRot(sd), 0, 0]}>
          <Bx s={[0.17, 0.7, 0.19]} pos={[0, -0.35, 0]} c={pants} />
          <Bx s={[0.18, 0.09, 0.26]} pos={[0, -0.68, 0.04]} c="#15102b" />
        </group>
      ))}
      <group rotation={[pose === 'sad' ? 0.25 : 0, 0, sway * 0.015]} position={[0, 0.7, 0]}>
        <Bx s={[0.52, 0.62, 0.29]} pos={[0, 0.32, 0]} c={shirt} />
        <group position={[-0.33, 0.58, 0]} rotation={aL}><Bx s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><Bx s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
        <group position={[0.33, 0.58, 0]} rotation={aR}><Bx s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><Bx s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
        <group position={[0, 0.84, 0]} rotation={[pose === 'sad' ? 0.3 : 0, sway * 0.05, 0]}>
          <Bx s={[0.37, 0.36, 0.34]} c={skin} />
          <Bx s={[0.39, 0.13, 0.36]} pos={[0, 0.2, -0.005]} c={cap ?? hair} />
          {cap && <Bx s={[0.39, 0.04, 0.2]} pos={[0, 0.15, 0.24]} c={cap} />}
        </group>
      </group>
    </group>
  );
};

/* ---------- Mundo: tarima del estudio (disco + aro) ---------- */
export const World: React.FC<P> = ({ p }) => {
  if (MASK) return <MaskMode />;
  const { c = '#24124f', ring = C.cyan } = p;
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, 0]}><circleGeometry args={[3.2, 40]} /><M c={c} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, 0]}><ringGeometry args={[3.1, 3.2, 48]} /><meshBasicMaterial color={ring} toneMapped={false} /></mesh>
      <Shade />
    </group>
  );
};

/* ---------- Mesa larga del estudio ---------- */
export const Table: React.FC<P> = ({ p }) => {
  const { w = 2.4, d = 1.0, c = '#c58a4a', glow = C.cyan } = p;
  return (
    <group>
      <Bx s={[w, 0.08, d]} pos={[0, 0.74, 0]} c={c} />
      <Bx s={[w - 0.1, 0.02, 0.04]} pos={[0, 0.79, d / 2 - 0.05]} c={glow} e={glow} ei={0.8} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Bx key={i} s={[0.08, 0.72, 0.08]} pos={[x * (w / 2 - 0.1), 0.36, z * (d / 2 - 0.1)]} c="#5c3a26" />)}
    </group>
  );
};

/* ---------- Edificio absurdo: caja de color + techo raro (cono, esfera, cubo girado) ---------- */
const PAL = [C.cyan, C.magenta, C.gold, '#8a6bff', '#3ee07a', '#ff7a3d', '#6fc8ff'];
const Odd: React.FC<{ x: number; z: number; w: number; h: number; i: number; k: number; t: number }> = ({ x, z, w, h, i, k, t }) => {
  const c = PAL[i % PAL.length]; const c2 = PAL[(i + 3) % PAL.length]; const hh = Math.max(0.001, h * k); const kind = i % 4;
  return (
    <group position={[x, 0, z]}>
      <Bx s={[w, hh, w]} pos={[0, hh / 2, 0]} c={c} />
      {[0.3, 0.6].map((f, j) => <Bx key={j} s={[w * 1.01, 0.06 * k, w * 1.01]} pos={[0, hh * f, 0]} c="#fff3c4" e="#fff3c4" ei={0.5} />)}
      {k > 0.95 && (kind === 0 ? <mesh position={[0, hh + 0.25, 0]}><coneGeometry args={[w * 0.62, 0.5, 4]} /><M c={c2} /></mesh>
        : kind === 1 ? <mesh position={[0, hh + w * 0.38, 0]}><icosahedronGeometry args={[w * 0.42, 0]} /><M c={c2} e={c2} ei={0.3} /></mesh>
        : kind === 2 ? <Bx s={[w * 0.6, w * 0.6, w * 0.6]} pos={[0, hh + w * 0.35, 0]} rot={[0.6, t * 0.8 + i, 0.6]} c={c2} />
        : <Cyl r={w * 0.12} h={0.5} pos={[w * 0.2, hh + 0.25, 0]} seg={6} c={c2} />)}
    </group>
  );
};
export const City: React.FC<P> = ({ t, tt, p }) => {
  const { n = 7, span = 3.0, hmax = 1.6, depth = 0.8, seed = 1, stagger = 0.08 } = p;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const f = n === 1 ? 0.5 : i / (n - 1); const q = Math.sin((i + 1) * 12.9898 * seed) * 43758.5453; const r = q - Math.floor(q);
        const k = eo((tt - i * stagger) / 0.5);
        return <Odd key={i} x={(f - 0.5) * span} z={-(r * depth)} w={0.34 + r * 0.16} h={hmax * (0.45 + 0.55 * ((r * 7) % 1))} i={i + seed} k={k} t={t} />;
      })}
    </group>
  );
};

/* ---------- Gamepad genérico sin marcas ---------- */
export const Pad: React.FC<P> = ({ t, p }) => {
  const { c = '#2b2740' } = p; const b = Math.sin(t * 2) * 0.08;
  return (
    <group rotation={[0.9, b, 0]}>
      <Bx s={[0.9, 0.42, 0.16]} c={c} />
      <Bx s={[0.3, 0.5, 0.16]} pos={[-0.38, -0.12, 0]} rot={[0, 0, 0.35]} c={c} />
      <Bx s={[0.3, 0.5, 0.16]} pos={[0.38, -0.12, 0]} rot={[0, 0, -0.35]} c={c} />
      <Bx s={[0.2, 0.06, 0.05]} pos={[-0.22, 0.04, 0.09]} c="#e8e4f4" /><Bx s={[0.06, 0.2, 0.05]} pos={[-0.22, 0.04, 0.09]} c="#e8e4f4" />
      {[[0.2, 0.1, C.cyan], [0.3, 0.0, C.magenta], [0.1, 0.0, C.gold], [0.2, -0.1, '#3ee07a']].map(([x, y, col], i) => (
        <mesh key={i} position={[x as number, y as number, 0.09]}><sphereGeometry args={[0.045, 8, 6]} /><M c={col as string} e={col as string} ei={0.6} /></mesh>))}
    </group>
  );
};

/* ---------- Radio vieja con ondas ---------- */
export const Radio: React.FC<P> = ({ t, p }) => {
  const { c = C.magenta } = p;
  return (
    <group>
      <Bx s={[1.1, 0.7, 0.4]} pos={[0, 0.35, 0]} c={c} />
      <Cyl r={0.22} h={0.04} pos={[-0.22, 0.37, 0.2]} rot={[PI / 2, 0, 0]} seg={14} c="#1a1030" />
      <Bx s={[0.34, 0.12, 0.04]} pos={[0.28, 0.48, 0.2]} c="#fff3c4" e="#fff3c4" ei={0.6} />
      {[0.18, 0.38].map((x, i) => <Cyl key={i} r={0.05} h={0.06} pos={[x, 0.24, 0.2]} rot={[PI / 2, 0, 0]} seg={8} c="#e8e4f4" />)}
      <Cyl r={0.015} h={0.7} pos={[0.4, 0.95, 0]} rot={[0, 0, -0.4]} seg={6} c="#e8e4f4" />
      {[0, 1, 2].map((i) => { const f = (t * 0.8 + i / 3) % 1; const r = 0.15 + f * 0.5; return (
        <mesh key={i} position={[0.55, 1.3, 0]} scale={[r, r, 1]}><torusGeometry args={[1, 0.05 / r, 4, 24, PI]} />
          <meshBasicMaterial color={C.cyan} transparent opacity={(1 - f) * 0.9} toneMapped={false} /></mesh>); })}
    </group>
  );
};

/* ---------- Pantalla de cine (panel luminoso sin texto) + butacas ---------- */
export const Cinema: React.FC<P> = ({ t, p }) => {
  const { c = C.gold } = p; const fl = 0.7 + 0.3 * Math.sin(t * 9) * Math.sin(t * 3.3);
  return (
    <group>
      <Bx s={[2.2, 1.25, 0.08]} pos={[0, 1.15, 0]} c="#15102b" />
      <mesh position={[0, 1.15, 0.05]}><planeGeometry args={[2.0, 1.08]} /><meshBasicMaterial color={c} transparent opacity={fl} toneMapped={false} /></mesh>
      {[-0.4, 0, 0.4].map((x, i) => <Bx key={i} s={[0.3, 0.3, 0.3]} pos={[x + 0.1 * i, 0.15 + 0.32 * ((i + 1) % 2) * 0 + 0.0, 0.0]} c={['#ff7a3d', '#8a6bff', '#3ee07a'][i]} />)}
    </group>
  );
};

/* ---------- Butacas en fila ---------- */
export const Seats: React.FC<P> = ({ p }) => {
  const { n = 5, gap = 0.42, c = C.red } = p;
  return (
    <group position={[-((n - 1) * gap) / 2, 0, 0]}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[i * gap, 0, 0]}>
          <Bx s={[0.34, 0.12, 0.34]} pos={[0, 0.3, 0]} c={c} /><Bx s={[0.34, 0.4, 0.08]} pos={[0, 0.5, -0.15]} c={c} />
          <Bx s={[0.06, 0.24, 0.3]} pos={[0, 0.12, 0]} c="#2b2740" />
        </group>))}
    </group>
  );
};

/* ---------- Puerta de salida (marco + hoja que se abre) ---------- */
export const Door: React.FC<P> = ({ tt, p }) => {
  const { c = C.gold, at = 0 } = p; const k = eio((tt - at) / 0.8);
  return (
    <group>
      <Bx s={[0.12, 1.7, 0.16]} pos={[-0.5, 0.85, 0]} c="#e8e4f4" /><Bx s={[0.12, 1.7, 0.16]} pos={[0.5, 0.85, 0]} c="#e8e4f4" />
      <Bx s={[1.12, 0.12, 0.16]} pos={[0, 1.76, 0]} c="#e8e4f4" />
      <mesh position={[0, 0.82, -0.02]}><planeGeometry args={[0.88, 1.62]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>
      <group position={[-0.44, 0, 0.02]} rotation={[0, -k * 1.4, 0]}><Bx s={[0.88, 1.62, 0.05]} pos={[0.44, 0.82, 0]} c="#5c3a26" /></group>
    </group>
  );
};

/* ---------- Claqueta de director (sin texto) ---------- */
export const Clap: React.FC<P> = ({ t }) => {
  const a = 0.35 * Math.max(0, Math.sin(t * 3));
  return (
    <group>
      <Bx s={[0.8, 0.55, 0.06]} pos={[0, 0.28, 0]} c="#15102b" />
      {[-0.27, 0, 0.27].map((x, i) => <Bx key={i} s={[0.03, 0.4, 0.065]} pos={[x, 0.28, 0]} c="#e8e4f4" />)}
      <group position={[-0.4, 0.58, 0]} rotation={[0, 0, a]}>
        <Bx s={[0.8, 0.12, 0.06]} pos={[0.4, 0.06, 0]} c="#e8e4f4" />
        {[0.1, 0.3, 0.5, 0.7].map((x, i) => <Bx key={i} s={[0.09, 0.122, 0.065]} pos={[x, 0.06, 0]} rot={[0, 0, 0.5]} c="#15102b" />)}
      </group>
    </group>
  );
};

/* ---------- Pluma (guionista): pluma inclinada que escribe sobre hojas ---------- */
export const Quill: React.FC<P> = ({ t }) => {
  const x = Math.sin(t * 4) * 0.2;
  return (
    <group>
      {[0, 1, 2].map((i) => <Bx key={i} s={[0.7, 0.02, 0.9]} pos={[i * 0.04, 0.01 + i * 0.02, -i * 0.03]} rot={[0, i * 0.1, 0]} c="#f4f1ff" />)}
      {[0, 1, 2, 3].map((i) => <Bx key={i} s={[0.45, 0.005, 0.03]} pos={[-0.02, 0.07, -0.25 + i * 0.13]} c="#6b5aa0" />)}
      <group position={[x, 0.07, 0.15]} rotation={[0, 0, -0.5]}>
        <Cyl r={0.02} r2={0.04} h={0.9} pos={[0, 0.45, 0]} seg={6} c={C.gold} e={C.gold} ei={0.3} />
        <mesh position={[0.05, 0.75, 0]} rotation={[0, 0, 0.2]}><coneGeometry args={[0.12, 0.6, 4]} /><M c="#e8e4f4" /></mesh>
      </group>
    </group>
  );
};

/* ---------- Cohete de ciencia ficción, flota ---------- */
export const Rocket: React.FC<P> = ({ t, p }) => {
  const { c = '#e8e4f4' } = p; const b = Math.sin(t * 2.4) * 0.06;
  return (
    <group position={[0, b, 0]} rotation={[0, t * 0.6, 0]}>
      <Cyl r={0.22} h={1.0} pos={[0, 0.7, 0]} seg={10} c={c} />
      <mesh position={[0, 1.42, 0]}><coneGeometry args={[0.22, 0.45, 10]} /><M c={C.red} /></mesh>
      <Cyl r={0.08} h={0.03} pos={[0, 0.9, 0.21]} rot={[PI / 2, 0, 0]} seg={10} c={C.cyan} e={C.cyan} ei={0.8} />
      {[0, 1, 2].map((i) => <Bx key={i} s={[0.04, 0.3, 0.22]} pos={[Math.sin(i * 2.09) * 0.24, 0.3, Math.cos(i * 2.09) * 0.24]} rot={[0, i * 2.09, 0]} c={C.red} />)}
      <mesh position={[0, 0.06, 0]} rotation={[PI, 0, 0]} scale={[1, 0.8 + 0.2 * Math.sin(t * 20), 1]}><coneGeometry args={[0.14, 0.3, 8]} /><M c={C.gold} e={C.gold} ei={1.2} /></mesh>
    </group>
  );
};

/* ---------- Reloj de arena (sin fecha) ---------- */
export const Hourglass: React.FC<P> = ({ t }) => {
  const f = (t * 0.25) % 1;
  return (
    <group rotation={[0, t * 0.4, 0]}>
      <Cyl r={0.45} h={0.08} pos={[0, 0.04, 0]} seg={8} c="#5c3a26" /><Cyl r={0.45} h={0.08} pos={[0, 1.36, 0]} seg={8} c="#5c3a26" />
      {[0, 1, 2].map((i) => <Cyl key={i} r={0.03} h={1.32} pos={[Math.sin(i * 2.09) * 0.38, 0.7, Math.cos(i * 2.09) * 0.38]} seg={6} c="#5c3a26" />)}
      <mesh position={[0, 1.0, 0]} rotation={[PI, 0, 0]}><coneGeometry args={[0.3, 0.6, 8]} /><meshStandardMaterial color="#cfe8ff" transparent opacity={0.35} flatShading /></mesh>
      <mesh position={[0, 0.4, 0]}><coneGeometry args={[0.3, 0.6, 8]} /><meshStandardMaterial color="#cfe8ff" transparent opacity={0.35} flatShading /></mesh>
      <mesh position={[0, 1.0 - 0.1 * f, 0]} rotation={[PI, 0, 0]} scale={Math.max(0.05, 1 - f)}><coneGeometry args={[0.24, 0.45, 8]} /><M c={C.gold} e={C.gold} ei={0.3} /></mesh>
      <mesh position={[0, 0.18 + 0.1 * f, 0]} scale={Math.max(0.05, f)}><coneGeometry args={[0.26, 0.35, 8]} /><M c={C.gold} e={C.gold} ei={0.3} /></mesh>
    </group>
  );
};

/* ---------- Caja de juego misteriosa (signo de pregunta hecho con cajas, no texto) ---------- */
export const Mystery: React.FC<P> = ({ t, p }) => {
  const { c = C.magenta } = p; const r = Math.sin(t * 1.5) * 0.25;
  return (
    <group rotation={[0, r, 0]}>
      <Bx s={[0.9, 0.9, 0.9]} pos={[0, 0.45, 0]} c={c} />
      <Bx s={[0.95, 0.1, 0.95]} pos={[0, 0.7, 0]} c={C.gold} e={C.gold} ei={0.4} />
      <Bx s={[0.1, 0.95, 0.95]} pos={[0, 0.45, 0]} c={C.gold} e={C.gold} ei={0.4} />
      <mesh position={[0, 1.0, 0]}><torusGeometry args={[0.12, 0.04, 6, 12]} /><M c={C.gold} /></mesh>
      <mesh position={[0, 1.0, 0]} rotation={[0, PI / 2, 0]}><torusGeometry args={[0.12, 0.04, 6, 12]} /><M c={C.gold} /></mesh>
    </group>
  );
};

/* ---------- Barco carguero chico (publica desde Corea del Sur: entrega cajas) ---------- */
export const Ship: React.FC<P> = ({ t, p }) => {
  const { c = C.red } = p; const r = Math.sin(t * 1.8) * 0.05;
  return (
    <group rotation={[r, 0, r * 0.6]}>
      <Bx s={[2.0, 0.35, 0.7]} pos={[0, 0.18, 0]} c={c} />
      <Bx s={[1.8, 0.06, 0.66]} pos={[0, 0.38, 0]} c="#2b2740" />
      <Bx s={[0.4, 0.5, 0.5]} pos={[-0.7, 0.66, 0]} c="#e8e4f4" />
      {[[0, C.cyan], [0.4, C.gold], [0.2, C.magenta]].map(([x, col], i) => <Bx key={i} s={[0.36, 0.28, 0.5]} pos={[(x as number) - 0.05 + (i === 2 ? 0 : 0), 0.55 + (i === 2 ? 0.28 : 0), 0]} c={col as string} />)}
    </group>
  );
};

export const EXTRA = { fig: Fig, world: World, table: Table, city: City, pad: Pad, radio: Radio, cinema: Cinema, seats: Seats, door: Door,
  clap: Clap, quill: Quill, rocket: Rocket, hourglass: Hourglass, mystery: Mystery, ship: Ship };
