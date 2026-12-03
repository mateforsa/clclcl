import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { getInputProps } from 'remotion';
import { M, useTex } from '../../src/kit/Props';
import { C, clamp, eio, eo, lerp } from '../../src/kit/math';

// Stanford a fines de los 90 y un aeropuerto en low-poly. Galperin y Buffett (y el inversor) son figuras genéricas SIN cara.
// Sin logos ni texto 3D: nombres, citas y fechas van solo en placas 2D (tags) de "## Placas por plano".
// `Shade`: velo pegado a la cámara que oscurece la franja de subtítulos (y 290-390 px) en todos los planos.
// Modo máscara (inputProps {mask:true}): todo objeto 3D sobre el piso sale magenta plano, sin piso ni overlays,
// para medir qué invade la banda de placas (y 1240-1460) o la zona de subtítulos (y < 420).
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
const MASK = !!(getInputProps() as any).mask;

const Bx: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number }> = ({ s, pos, rot, c, e, ei }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><M c={c} e={e} ei={ei} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number }> = ({ r, r2, h, pos, rot, seg = 12, c, e, ei }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><M c={c} e={e} ei={ei} /></mesh>
);

/* ---------- Velo de la franja de subtítulos ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 560, a = 0.9 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(10,6,20,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'gbshade' + y1 + a);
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
  (camera as any).far = camera.position.length() + 3.3; camera.updateProjectionMatrix();
  return null;
};

/* ---------- Mundo: disco de piso (pasto de campus, piso de aula o asfalto) ---------- */
export const World: React.FC<P> = ({ p }) => {
  if (MASK) return <MaskMode />;
  const { floor = '#2d2a5c', ring = C.cyan } = p;
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, 0]}><circleGeometry args={[3.4, 40]} /><M c={floor} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, 0]}><ringGeometry args={[3.3, 3.4, 48]} /><meshBasicMaterial color={ring} toneMapped={false} /></mesh>
      <Shade />
    </group>
  );
};

/* ---------- Figura sin cara. `turn` = [at, rotY final]: gira sobre sí misma desde `at` ---------- */
export const Fig: React.FC<P> = ({ t, tt, p }) => {
  const { shirt = C.cyan, pants = '#2a2350', skin = '#e3b58f', hair = '#2a1a10', pose = 'idle', phase = 0, tie, bag, turn } = p;
  const sw = Math.sin((t + phase) * 2.2);
  let aL: V3 = [0, 0, -0.08 - sw * 0.03]; let aR: V3 = [0, 0, 0.08 + sw * 0.03];
  if (pose === 'talk') { aR = [-0.9 + Math.sin(t * 3) * 0.25, 0, 0.25]; }
  if (pose === 'point') { aR = [-1.5, 0, 0.1]; }
  if (pose === 'shrug') { aL = [0, 0, -1.1 - sw * 0.08]; aR = [0, 0, 1.1 + sw * 0.08]; }
  if (pose === 'wave') { aR = [0, 0, 2.6 + Math.sin(t * 7) * 0.25]; }
  if (pose === 'hold') { aL = [-1.0, 0, -0.2]; aR = [-1.0, 0, 0.2]; }
  const walk = pose === 'walk'; const lg = walk ? Math.sin((t + phase) * 7) * 0.45 : 0;
  if (walk) { aL = [lg, 0, -0.08]; aR = [-lg, 0, 0.08]; }
  const sit = pose === 'sit';
  const ry = turn ? lerp(0, turn[1], eio(clamp((t - turn[0]) / 0.7))) : 0;
  return (
    <group rotation={[0, ry, 0]} position={[0, sit ? -0.3 : 0, 0]}>
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0.12 * sd, 0.7, 0]} rotation={[sit ? -1.5 : lg * sd, 0, 0]}>
          <Bx s={[0.17, 0.7, 0.19]} pos={[0, -0.35, 0]} c={pants} />
          <Bx s={[0.18, 0.09, 0.26]} pos={[0, -0.68, 0.04]} c="#15102b" />
        </group>))}
      <group position={[0, 0.7, 0]} rotation={[0, 0, sw * 0.015]}>
        <Bx s={[0.52, 0.62, 0.29]} pos={[0, 0.32, 0]} c={shirt} />
        {tie && <Bx s={[0.08, 0.4, 0.02]} pos={[0, 0.38, 0.15]} c={tie} />}
        {bag && <Bx s={[0.4, 0.5, 0.16]} pos={[0, 0.3, -0.23]} c={bag} />}
        <group position={[-0.33, 0.58, 0]} rotation={aL}><Bx s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><Bx s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
        <group position={[0.33, 0.58, 0]} rotation={aR}><Bx s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><Bx s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
        <group position={[0, 0.84, 0]}>
          <Bx s={[0.37, 0.36, 0.34]} c={skin} />
          <Bx s={[0.39, 0.13, 0.36]} pos={[0, 0.2, -0.005]} c={hair} />
        </group>
      </group>
    </group>
  );
};

/* ---------- Atril de charla ---------- */
export const Lectern: React.FC<P> = () => (
  <group>
    <Bx s={[0.6, 0.95, 0.4]} pos={[0, 0.475, 0]} c="#6a4a2e" />
    <Bx s={[0.7, 0.06, 0.5]} pos={[0, 0.98, 0.02]} rot={[0.25, 0, 0]} c="#7d5a38" />
    <Cyl r={0.015} h={0.3} pos={[0.15, 1.12, 0.1]} rot={[0.4, 0, 0]} c="#222" />
  </group>
);

/* ---------- Pupitre con silla (aula) ---------- */
export const Desk: React.FC<P> = () => (
  <group>
    <Bx s={[0.7, 0.05, 0.42]} pos={[0, 0.7, 0]} c="#c9a26a" />
    {[[-0.3, -0.17], [0.3, -0.17], [-0.3, 0.17], [0.3, 0.17]].map(([x, z], i) => <Bx key={i} s={[0.04, 0.68, 0.04]} pos={[x, 0.34, z]} c="#5a4a3a" />)}
    <Bx s={[0.42, 0.05, 0.38]} pos={[0, 0.42, 0.42]} c="#3b4a7a" />
    <Bx s={[0.42, 0.42, 0.05]} pos={[0, 0.66, 0.6]} c="#3b4a7a" />
    {[[-0.18, 0.27], [0.18, 0.27], [-0.18, 0.57], [0.18, 0.57]].map(([x, z], i) => <Bx key={'c' + i} s={[0.04, 0.42, 0.04]} pos={[x, 0.21, z]} c="#2a2a3a" />)}
  </group>
);

/* ---------- Pizarrón sin texto: líneas de tiza que se dibujan ---------- */
export const Board: React.FC<P> = ({ tt }) => (
  <group>
    <Bx s={[1.8, 1.0, 0.06]} pos={[0, 1.4, 0]} c="#1f3a2c" />
    <Bx s={[1.9, 0.08, 0.1]} pos={[0, 0.88, 0.02]} c="#7a5a3a" />
    {[0, 1, 2].map((i) => { const k = clamp((tt - i * 0.4) / 0.5); const w = (1.2 - i * 0.25) * k; return (
      <Bx key={i} s={[Math.max(0.001, w), 0.04, 0.01]} pos={[-0.65 + w / 2, 1.65 - i * 0.22, 0.04]} c="#e8eadf" e="#e8eadf" ei={0.3} />); })}
    {[-0.7, 0.7].map((x, i) => <Bx key={'l' + i} s={[0.05, 0.9, 0.05]} pos={[x, 0.45, 0]} c="#5a4028" />)}
  </group>
);

/* ---------- Edificio de campus genérico: arcos y techo de tejas ---------- */
export const Campus: React.FC<P> = () => (
  <group>
    <Bx s={[3.0, 1.1, 0.8]} pos={[0, 0.55, 0]} c="#e0c79a" />
    <mesh position={[0, 1.3, 0]} rotation={[0, PI / 4, 0]} scale={[2.2, 1, 0.6]}><coneGeometry args={[1.0, 0.45, 4]} /><M c="#b24a32" /></mesh>
    {[-1.1, -0.55, 0, 0.55, 1.1].map((x, i) => <group key={i}>
      <Bx s={[0.32, 0.6, 0.02]} pos={[x, 0.3, 0.41]} c="#5a3f2a" />
      <Cyl r={0.16} h={0.02} pos={[x, 0.6, 0.41]} rot={[PI / 2, 0, 0]} c="#5a3f2a" seg={10} />
    </group>)}
    <Bx s={[0.5, 0.9, 0.5]} pos={[0, 1.6, 0]} c="#e0c79a" />
    <mesh position={[0, 2.25, 0]} rotation={[0, PI / 4, 0]}><coneGeometry args={[0.42, 0.45, 4]} /><M c="#b24a32" /></mesh>
  </group>
);

/* ---------- Palmera low-poly ---------- */
export const Palm: React.FC<P> = ({ t, p }) => (
  <group>
    <Cyl r={0.06} r2={0.04} h={1.3} pos={[0, 0.65, 0]} c="#7a5a3a" />
    {[0, 1, 2, 3, 4].map((i) => <group key={i} position={[0, 1.3, 0]} rotation={[0, i * 1.26, 0.9 + Math.sin(t * 1.5 + i + (p.phase ?? 0)) * 0.05]}>
      <Bx s={[0.08, 0.6, 0.16]} pos={[0, 0.3, 0]} c="#2f8a4a" /></group>)}
  </group>
);

/* ---------- Celular con un posteo (bloques sin texto) ---------- */
export const Smart: React.FC<P> = ({ tt, p }) => {
  const { n = 4 } = p;
  return (
    <group>
      <Bx s={[0.62, 1.2, 0.06]} pos={[0, 0.6, 0]} c="#15102b" />
      <Bx s={[0.54, 1.08, 0.01]} pos={[0, 0.6, 0.035]} c="#20305a" e="#20305a" ei={0.4} />
      <mesh position={[-0.17, 0.98, 0.045]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.01, 12]} /><M c="#8a96c8" /></mesh>
      {Array.from({ length: n }, (_, i) => { const k = clamp((tt - 0.2 - i * 0.3) / 0.25); const w = (i === n - 1 ? 0.24 : 0.42) * k; return (
        <Bx key={i} s={[Math.max(0.001, w), 0.05, 0.01]} pos={[-0.21 + w / 2, 0.82 - i * 0.11, 0.045]} c="#e8e4f4" e="#e8e4f4" ei={0.3} />); })}
    </group>
  );
};

/* ---------- Taco de calendario sin texto: hojas que se arrancan ---------- */
export const Pad: React.FC<P> = ({ tt, p }) => {
  const { flips = 3, rate = 0.5, c = C.red } = p;
  return (
    <group>
      <Bx s={[0.9, 0.9, 0.18]} pos={[0, 0.45, 0]} c="#f1ece0" />
      <Bx s={[0.9, 0.22, 0.2]} pos={[0, 0.84, 0]} c={c} />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((cc) => <Bx key={r * 4 + cc} s={[0.12, 0.1, 0.01]} pos={[-0.27 + cc * 0.18, 0.55 - r * 0.15, 0.095]} c={r === 1 && cc === 1 ? c : '#b9b2a2'} />))}
      {Array.from({ length: flips }, (_, i) => { const f = clamp((tt - i * rate) / 0.45); if (f <= 0 || f >= 1) return null; return (
        <group key={i} position={[0, 0.3 + f * 0.7, 0.12 + f * 0.4]} rotation={[-f * 1.2, 0, f * 0.6]}><Bx s={[0.86, 0.5, 0.01]} c="#f1ece0" /></group>); })}
    </group>
  );
};

/* ---------- Reloj de pared sin números: agujas que giran `rate` vueltas por segundo ---------- */
export const Clock: React.FC<P> = ({ t, p }) => {
  const { rate = 0.5, c = C.gold } = p;
  return (
    <group>
      <Cyl r={0.5} h={0.08} rot={[PI / 2, 0, 0]} c="#f1ece0" seg={24} />
      <mesh rotation={[0, 0, 0]} position={[0, 0, 0.0]}><torusGeometry args={[0.5, 0.04, 6, 24]} /><M c={c} e={c} ei={0.4} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <Bx key={i} s={[0.03, 0.07, 0.01]} pos={[Math.sin(i * PI / 6) * 0.42, Math.cos(i * PI / 6) * 0.42, 0.045]} rot={[0, 0, -i * PI / 6]} c="#3a3a4a" />)}
      <group rotation={[0, 0, -t * rate * 2 * PI]}><Bx s={[0.03, 0.38, 0.01]} pos={[0, 0.17, 0.055]} c="#15102b" /></group>
      <group rotation={[0, 0, -t * rate * 2 * PI / 12 - 1]}><Bx s={[0.05, 0.26, 0.01]} pos={[0, 0.11, 0.06]} c="#15102b" /></group>
    </group>
  );
};

/* ---------- Puntos suspensivos (silencio) en una burbuja ---------- */
export const Dots: React.FC<P> = ({ t, tt }) => {
  const k = eo(clamp(tt / 0.4));
  return (
    <group scale={[k || 0.001, k || 0.001, 1]}>
      <Bx s={[0.6, 0.3, 0.05]} c="#e8e4f4" />
      {[-0.15, 0, 0.15].map((x, i) => <mesh key={i} position={[x, 0, 0.04]} scale={0.8 + 0.3 * Math.max(0, Math.sin(t * 5 - i))}><sphereGeometry args={[0.04, 6, 4]} /><M c="#3a3a4a" /></mesh>)}
    </group>
  );
};

/* ---------- Valija/maletín ---------- */
export const Case: React.FC<P> = ({ p }) => (
  <group>
    <Bx s={[0.6, 0.42, 0.16]} pos={[0, 0.21, 0]} c={p.c ?? '#5a3a24'} />
    <Bx s={[0.2, 0.06, 0.04]} pos={[0, 0.46, 0]} c="#2a1a10" />
    <Bx s={[0.6, 0.03, 0.17]} pos={[0, 0.3, 0]} c={C.gold} />
  </group>
);

/* ---------- Globo terráqueo con una mancha que se enciende sobre América Latina ---------- */
export const Globe: React.FC<P> = ({ t, tt, p }) => {
  const lit = clamp((tt - (p.lit ?? 0)) / 0.5);
  return (
    <group>
      <Cyl r={0.25} r2={0.1} h={0.12} pos={[0, 0.06, 0]} c="#5a4028" />
      <Cyl r={0.03} h={0.3} pos={[0, 0.25, 0]} c="#5a4028" />
      <group position={[0, 0.95, 0]} rotation={[0.35, -0.9 + Math.sin(t * 0.6) * 0.15, 0]}>
        <mesh><icosahedronGeometry args={[0.62, 1]} /><M c="#2a5fb0" /></mesh>
        <mesh position={[0.12, -0.18, 0.56]} rotation={[0.3, 0.2, 0]} scale={[0.17, 0.32, 0.06]}><icosahedronGeometry args={[1, 0]} />
          <M c={lit > 0 ? C.gold : '#3aa060'} e={lit > 0 ? C.gold : undefined} ei={lit * 0.9} /></mesh>
        <mesh position={[-0.05, 0.3, 0.53]} rotation={[0.2, 0, 0.3]} scale={[0.26, 0.2, 0.06]}><icosahedronGeometry args={[1, 0]} /><M c="#3aa060" /></mesh>
      </group>
    </group>
  );
};

/* ---------- Bandera celeste y blanca genérica (sin sol, sin texto) que sube ---------- */
export const Flag: React.FC<P> = ({ t, tt }) => {
  const up = eo(clamp(tt / 0.8));
  return (
    <group>
      <Cyl r={0.025} h={1.5} pos={[0, 0.75, 0]} c="#cfd3da" />
      <group position={[0.37, 0.75 + up * 0.5, 0]} rotation={[0, Math.sin(t * 3) * 0.12, 0]}>
        <Bx s={[0.7, 0.14, 0.02]} pos={[0, 0.14, 0]} c="#74acdf" />
        <Bx s={[0.7, 0.14, 0.02]} pos={[0, 0, 0]} c="#f4f4f4" />
        <Bx s={[0.7, 0.14, 0.02]} pos={[0, -0.14, 0]} c="#74acdf" />
      </group>
    </group>
  );
};

/* ---------- Auto genérico ---------- */
export const Car: React.FC<P> = ({ t, p }) => {
  const { c = '#d04a3a' } = p;
  return (
    <group>
      <Bx s={[1.3, 0.32, 0.62]} pos={[0, 0.3, 0]} c={c} />
      <Bx s={[0.72, 0.28, 0.56]} pos={[-0.06, 0.58, 0]} c={c} />
      <Bx s={[0.66, 0.22, 0.58]} pos={[-0.06, 0.58, 0]} c="#9fd3ea" e="#9fd3ea" ei={0.2} />
      {[[-0.42, 0.3], [0.42, 0.3], [-0.42, -0.3], [0.42, -0.3]].map(([x, z], i) => (
        <group key={i} position={[x, 0.15, z]} rotation={[PI / 2, 0, -t * 8]}><Cyl r={0.15} h={0.1} c="#15102b" seg={10} /></group>))}
      <Bx s={[0.04, 0.08, 0.14]} pos={[0.66, 0.34, 0.2]} c="#fff6c8" e="#fff6c8" ei={1} />
      <Bx s={[0.04, 0.08, 0.14]} pos={[0.66, 0.34, -0.2]} c="#fff6c8" e="#fff6c8" ei={1} />
    </group>
  );
};

/* ---------- Ruta / pista: franja con líneas que avanzan ---------- */
export const Strip: React.FC<P> = ({ t, p }) => {
  const { len = 6, w = 1.4, c = '#2a2a33', line = '#f4f4f4', speed = 0 } = p;
  const off = (t * speed) % 0.8;
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.015, 0]}><planeGeometry args={[len, w]} /><M c={c} /></mesh>
      {Array.from({ length: Math.floor(len / 0.8) }, (_, i) => { const x = -len / 2 + 0.4 + i * 0.8 - off; if (x < -len / 2 + 0.2) return null; return (
        <mesh key={i} rotation={[-PI / 2, 0, 0]} position={[x, 0.02, 0]}><planeGeometry args={[0.4, 0.06]} /><meshBasicMaterial color={line} toneMapped={false} /></mesh>); })}
    </group>
  );
};

/* ---------- Torre de control genérica ---------- */
export const Tower: React.FC<P> = ({ t }) => (
  <group>
    <Cyl r={0.2} r2={0.16} h={1.6} pos={[0, 0.8, 0]} c="#c9cfd6" seg={8} />
    <Cyl r={0.36} r2={0.3} h={0.34} pos={[0, 1.77, 0]} c="#7fd6ff" e="#7fd6ff" ei={0.5} seg={8} />
    <Cyl r={0.4} r2={0.4} h={0.06} pos={[0, 1.97, 0]} c="#8d96a1" seg={8} />
    <mesh position={[0, 2.06, 0]}><sphereGeometry args={[0.05, 6, 4]} /><M c={C.red} e={C.red} ei={Math.sin(t * 4) > 0 ? 1.5 : 0.1} /></mesh>
  </group>
);

/* ---------- Avión chico (jet privado genérico, sin marcas) ---------- */
export const Jet: React.FC<P> = ({ t }) => (
  <group>
    <Cyl r={0.2} r2={0.22} h={2.0} rot={[0, 0, PI / 2]} pos={[0, 0.55, 0]} c="#eef0f4" seg={10} />
    <mesh position={[1.12, 0.55, 0]} rotation={[0, 0, -PI / 2]}><coneGeometry args={[0.2, 0.3, 10]} /><M c="#eef0f4" /></mesh>
    <mesh position={[-1.1, 0.6, 0]} rotation={[0, 0, PI / 2]}><coneGeometry args={[0.2, 0.35, 10]} /><M c="#eef0f4" /></mesh>
    <Bx s={[0.5, 0.04, 2.0]} pos={[0.05, 0.45, 0]} c="#c9cfd6" />
    <Bx s={[0.3, 0.45, 0.04]} pos={[-1.05, 0.9, 0]} rot={[0, 0, 0.35]} c="#c9cfd6" />
    <Bx s={[0.25, 0.03, 0.7]} pos={[-1.05, 0.62, 0]} c="#c9cfd6" />
    {[-0.5, -0.25, 0, 0.25, 0.5].map((x, i) => <Bx key={i} s={[0.1, 0.07, 0.02]} pos={[x, 0.62, 0.205]} c="#20305a" e="#7fd6ff" ei={0.4} />)}
    <Bx s={[0.3, 0.3, 0.02]} pos={[0.55, 0.45, 0.21]} c="#c9cfd6" />
    {[[0.7, 0], [-0.3, 0.3], [-0.3, -0.3]].map(([x, z], i) => <Cyl key={'w' + i} r={0.02} h={0.3} pos={[x, 0.2, z]} c="#555" />)}
    {[[0.7, 0], [-0.3, 0.3], [-0.3, -0.3]].map(([x, z], i) => <group key={'r' + i} position={[x, 0.07, z]} rotation={[PI / 2, 0, 0]}><Cyl r={0.07} h={0.06} c="#15102b" /></group>)}
    <mesh position={[0.05, 0.47, 1.0]}><sphereGeometry args={[0.04, 6, 4]} /><M c={C.red} e={C.red} ei={Math.sin(t * 5) > 0 ? 1.5 : 0.1} /></mesh>
    <mesh position={[0.05, 0.47, -1.0]}><sphereGeometry args={[0.04, 6, 4]} /><M c={C.green} e={C.green} ei={Math.sin(t * 5) > 0 ? 1.5 : 0.1} /></mesh>
  </group>
);

/* ---------- Escalerita del avión ---------- */
export const Stairs: React.FC<P> = () => (
  <group>
    {Array.from({ length: 5 }, (_, i) => <Bx key={i} s={[0.4, 0.06, 0.14]} pos={[0, 0.08 + i * 0.1, -i * 0.12]} c="#c9cfd6" />)}
    <Bx s={[0.03, 0.75, 0.03]} pos={[0.2, 0.45, -0.25]} rot={[0.7, 0, 0]} c="#8d96a1" />
  </group>
);

/* ---------- Monedas que se apilan desde `at` (n por segundo `rate`) ---------- */
export const Coins: React.FC<P> = ({ tt, p }) => {
  const { n = 8, rate = 5, cols = 3 } = p; const vis = Math.min(n, Math.floor(Math.max(0, tt) * rate) + 1);
  return (
    <group>
      {Array.from({ length: vis }, (_, i) => { const col = i % cols, lev = Math.floor(i / cols); const f = clamp((tt - i / rate) / 0.25); return (
        <Cyl key={i} r={0.16} h={0.08} pos={[(col - (cols - 1) / 2) * 0.36, 0.04 + lev * 0.09 + (1 - eo(f)) * 0.4, 0]} c={C.gold} e={C.gold} ei={0.25} seg={12} />); })}
    </group>
  );
};

/* ---------- Galpón genérico con cajas (sin logo) ---------- */
export const Shed: React.FC<P> = ({ tt, p }) => {
  const { boxes = 4 } = p;
  return (
    <group>
      <Bx s={[1.5, 0.9, 1.0]} pos={[0, 0.45, 0]} c="#d9d2bd" />
      <Bx s={[1.6, 0.08, 1.1]} pos={[0, 0.94, 0]} c="#8d96a1" /><Bx s={[1.6, 0.12, 0.5]} pos={[0, 1.02, 0]} c="#8d96a1" />
      <Bx s={[0.6, 0.6, 0.02]} pos={[0, 0.3, 0.51]} c="#4a4a58" />
      {Array.from({ length: boxes }, (_, i) => { const k = eo(clamp((tt - 0.3 - i * 0.35) / 0.3)); return (
        <Bx key={i} s={[0.28, 0.28 * (k || 0.001), 0.28]} pos={[0.95 + (i % 2) * 0.3, 0.14 * k + Math.floor(i / 2) * 0.29, 0.25 - (i % 2) * 0.05]} c="#c89a5a" />); })}
    </group>
  );
};

/* ---------- Aro luminoso en el piso (destaca a alguien) ---------- */
export const Halo: React.FC<P> = ({ tt, p }) => {
  const { r = 0.5, c = C.gold } = p; const k = eo(clamp(tt / 0.5)) || 0.001;
  return <mesh scale={[k, k, k]} rotation={[-PI / 2, 0, 0]} position={[0, 0.03, 0]}><ringGeometry args={[r - 0.06, r, 40]} /><meshBasicMaterial color={c} toneMapped={false} side={THREE.DoubleSide} /></mesh>;
};

export const EXTRA = { world: World, fig: Fig, lectern: Lectern, desk: Desk, board: Board, campus: Campus, palm: Palm, smart: Smart, pad: Pad, clock: Clock,
  dots: Dots, case: Case, globe: Globe, flag: Flag, car: Car, strip: Strip, tower: Tower, jet: Jet, stairs: Stairs, coins: Coins, shed: Shed, halo: Halo };
