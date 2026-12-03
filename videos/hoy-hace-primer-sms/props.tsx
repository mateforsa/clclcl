import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { getInputProps } from 'remotion';
import { M, useTex } from '../../src/kit/Props';
import { C, clamp, eo } from '../../src/kit/math';

// Oficina de 1992 en low-poly: computadora CRT, celular tipo valija, fiesta de Navidad con figuras SIN cara. Sin logos ni texto 3D.
// `Shade`: velo pegado a la cámara que oscurece la franja de subtítulos (y 290-390 px) en todos los planos.
// Modo máscara (inputProps {mask:true}): todo objeto 3D sobre el piso sale magenta plano, sin piso, paredes ni overlays,
// (far = distancia al centro + 3,3: las paredes del set quedan fuera) para medir qué invade la banda de placas (y 1240-1460) o la zona de subtítulos (y < 420).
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
  }, 4, 256, 'smsshade' + y1 + a);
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

/* ---------- Mundo: piso de oficina con alfombra (sin paredes que tapen) ---------- */
export const World: React.FC<P> = ({ p }) => {
  if (MASK) return <MaskMode />;
  const { floor = '#3a2c5c', rug = '#4a2f2a' } = p;
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, 0]}><circleGeometry args={[3.4, 40]} /><M c={floor} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, 0]}><ringGeometry args={[3.3, 3.4, 48]} /><meshBasicMaterial color={C.cyan} toneMapped={false} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.012, 0.2]}><planeGeometry args={[3.2, 2.0]} /><M c={rug} /></mesh>
      <Shade />
    </group>
  );
};

/* ---------- Figura sin cara (sin ojos, sin boca) ---------- */
export const Fig: React.FC<P> = ({ t, p }) => {
  const { shirt = C.cyan, pants = '#2a2350', skin = '#e3b58f', hair = '#2a1a10', pose = 'idle', phase = 0, hat } = p;
  const sw = Math.sin((t + phase) * 2.2);
  let aL: V3 = [0, 0, -0.08 - sw * 0.03]; let aR: V3 = [0, 0, 0.08 + sw * 0.03];
  if (pose === 'type') { aL = [-1.1 + Math.sin(t * 9) * 0.08, 0, -0.12]; aR = [-1.1 - Math.sin(t * 9) * 0.08, 0, 0.12]; }
  if (pose === 'call') { aR = [-0.4, 0, 2.5]; }
  if (pose === 'hold') { aL = [-1.0, 0, -0.2]; aR = [-1.0, 0, 0.2]; }
  if (pose === 'cheer') { aL = [0, 0, -2.5 - sw * 0.12]; aR = [0, 0, 2.5 + sw * 0.12]; }
  if (pose === 'shrug') { aL = [0, 0, -1.1 - sw * 0.08]; aR = [0, 0, 1.1 + sw * 0.08]; }
  if (pose === 'toast') { aR = [-1.3 + sw * 0.05, 0, 0.2]; }
  const sit = pose === 'type';
  const bob = pose === 'cheer' ? Math.abs(Math.sin((t + phase) * 6)) * 0.08 : 0;
  return (
    <group position={[0, (sit ? -0.32 : 0) + bob, 0]}>
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0.12 * sd, 0.7, 0]} rotation={[sit ? -1.5 : 0, 0, 0]}>
          <Bx s={[0.17, 0.7, 0.19]} pos={[0, -0.35, 0]} c={pants} />
          <Bx s={[0.18, 0.09, 0.26]} pos={[0, -0.68, 0.04]} c="#15102b" />
        </group>))}
      <group position={[0, 0.7, 0]} rotation={[0, 0, sw * 0.015]}>
        <Bx s={[0.52, 0.62, 0.29]} pos={[0, 0.32, 0]} c={shirt} />
        <group position={[-0.33, 0.58, 0]} rotation={aL}><Bx s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><Bx s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
        <group position={[0.33, 0.58, 0]} rotation={aR}><Bx s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><Bx s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} />
          {pose === 'toast' && <Cyl r={0.06} r2={0.08} h={0.16} pos={[0, -0.64, 0]} c="#f4e9c8" e="#f4e9c8" ei={0.3} />}</group>
        <group position={[0, 0.84, 0]}>
          <Bx s={[0.37, 0.36, 0.34]} c={skin} />
          <Bx s={[0.39, 0.13, 0.36]} pos={[0, 0.2, -0.005]} c={hair} />
          {hat && <mesh position={[0, 0.42, 0]}><coneGeometry args={[0.15, 0.34, 8]} /><M c={C.red} /></mesh>}
        </group>
      </group>
    </group>
  );
};

/* ---------- Escritorio con computadora CRT y teclado; `on` = segundos en que se escriben las líneas ---------- */
export const Crt: React.FC<P> = ({ tt, t, p }) => {
  const { lines = 4, on = 0, send = 99, c = '#6dff8a' } = p;
  const blink = Math.floor(t * 2.5) % 2 === 0;
  return (
    <group>
      <Bx s={[1.6, 0.08, 0.8]} pos={[0, 0.74, 0]} c="#7a5a3a" />
      {[[-0.72, -0.32], [0.72, -0.32], [-0.72, 0.32], [0.72, 0.32]].map(([x, z], i) => <Bx key={i} s={[0.07, 0.72, 0.07]} pos={[x, 0.36, z]} c="#5a4028" />)}
      <Bx s={[0.62, 0.52, 0.5]} pos={[0, 1.08, -0.12]} c="#d9d2bd" />
      <Bx s={[0.46, 0.38, 0.3]} pos={[0, 1.1, -0.48]} c="#c9c1aa" />
      <Bx s={[0.5, 0.4, 0.02]} pos={[0, 1.1, 0.135]} c="#0c1a10" />
      {Array.from({ length: lines }, (_, i) => { const k = clamp((tt - on - i * 0.35) / 0.3); const w = (i === lines - 1 ? 0.18 : 0.34 - (i % 2) * 0.08) * k; return (
        <Bx key={i} s={[Math.max(0.001, w), 0.035, 0.01]} pos={[-0.19 + w / 2, 1.24 - i * 0.07, 0.15]} c={c} e={c} ei={tt >= send ? 1.6 : 0.9} />); })}
      {blink && <Bx s={[0.03, 0.04, 0.01]} pos={[-0.19, 1.24 - lines * 0.07, 0.15]} c={c} e={c} ei={1} />}
      <Bx s={[0.66, 0.04, 0.22]} pos={[0, 0.8, 0.22]} c="#cfc8b2" />
      <Bx s={[0.16, 0.04, 0.12]} pos={[0.48, 0.8, 0.22]} c="#cfc8b2" />
    </group>
  );
};

/* ---------- Celular tipo valija (Orbitel genérico): maletín + tubo con cable + pantallita ---------- */
export const Brick: React.FC<P> = ({ t, tt, p }) => {
  const { lit = 99, ring = 99, open = 1, env = 99, xs = 99 } = p;
  const on = tt >= lit; const rg = tt >= ring && tt < ring + 1.6 ? Math.sin(t * 40) * 0.03 : 0;
  return (
    <group rotation={[0, 0, rg]}>
      <Bx s={[1.0, 0.62, 0.34]} pos={[0, 0.31, 0]} c="#2b2b30" />
      <Bx s={[1.02, 0.05, 0.36]} pos={[0, 0.5, 0]} c="#1a1a1e" />
      <Bx s={[0.3, 0.06, 0.06]} pos={[0, 0.7, 0]} c="#1a1a1e" />
      <Bx s={[0.06, 0.12, 0.06]} pos={[-0.13, 0.65, 0]} c="#1a1a1e" />
      <Bx s={[0.06, 0.12, 0.06]} pos={[0.13, 0.65, 0]} c="#1a1a1e" />
      {open > 0 && <group position={[0, 0.62, 0.02]}>
        <Bx s={[0.7, 0.1, 0.16]} pos={[0, 0, 0.06]} c="#3a3a42" />
        <Bx s={[0.14, 0.12, 0.18]} pos={[-0.3, 0.02, 0.06]} c="#3a3a42" />
        <Bx s={[0.14, 0.12, 0.18]} pos={[0.3, 0.02, 0.06]} c="#3a3a42" />
      </group>}
      <Bx s={[0.34, 0.14, 0.02]} pos={[-0.2, 0.33, 0.175]} c={on ? '#9fe870' : '#2e3a2a'} e={on ? '#9fe870' : undefined} ei={0.9} />
      {tt >= env && <group position={[-0.2, 0.33, 0.19]} scale={eo((tt - env) / 0.3) || 0.001}>
        <Bx s={[0.16, 0.1, 0.01]} c="#203018" />
      </group>}
      {[0, 1, 2].map((r) => [0, 1, 2].map((cc) => <Bx key={r * 3 + cc} s={[0.07, 0.05, 0.02]} pos={[0.12 + cc * 0.1, 0.4 - r * 0.08, 0.175]} c="#5a5a66" />))}
      {tt >= xs && <group position={[0.22, 0.32, 0.19]} scale={eo((tt - xs) / 0.3) || 0.001}>
        <Bx s={[0.3, 0.06, 0.02]} rot={[0, 0, PI / 4]} c={C.red} e={C.red} ei={0.7} />
        <Bx s={[0.3, 0.06, 0.02]} rot={[0, 0, -PI / 4]} c={C.red} e={C.red} ei={0.7} />
      </group>}
      <Cyl r={0.02} h={1.0} pos={[0.42, 0.9, -0.1]} c="#111" />
    </group>
  );
};

/* ---------- Árbol de Navidad low-poly con luces que titilan ---------- */
export const Tree: React.FC<P> = ({ t }) => (
  <group>
    <Cyl r={0.1} h={0.3} pos={[0, 0.15, 0]} c="#5a3a20" />
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.55 + i * 0.38, 0]}><coneGeometry args={[0.6 - i * 0.15, 0.6, 8]} /><M c={i % 2 ? '#1f7a3c' : '#258a45'} /></mesh>)}
    {Array.from({ length: 9 }, (_, i) => { const a = i * 2.4; const y = 0.45 + (i % 3) * 0.38; const r = 0.5 - (i % 3) * 0.14; const on = Math.sin(t * 5 + i * 1.7) > -0.2;
      const col = [C.gold, C.red, C.cyan][i % 3]; return <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]}><sphereGeometry args={[0.05, 6, 4]} /><M c={col} e={on ? col : undefined} ei={1.2} /></mesh>; })}
    <mesh position={[0, 1.62, 0]}><octahedronGeometry args={[0.1]} /><M c={C.gold} e={C.gold} ei={1} /></mesh>
  </group>
);

/* ---------- Mesa de fiesta con bebidas y regalos ---------- */
export const Party: React.FC<P> = () => (
  <group>
    <Bx s={[1.2, 0.06, 0.6]} pos={[0, 0.72, 0]} c="#e8e0cc" />
    <Bx s={[0.08, 0.7, 0.08]} pos={[0, 0.35, 0]} c="#6a5a44" />
    {[-0.4, -0.15, 0.1].map((x, i) => <Cyl key={i} r={0.05} r2={0.07} h={0.16} pos={[x, 0.83, 0.05]} c="#f4e9c8" e="#f4e9c8" ei={0.25} />)}
    <Bx s={[0.22, 0.18, 0.22]} pos={[0.38, 0.84, 0]} c={C.red} />
    <Bx s={[0.24, 0.03, 0.05]} pos={[0.38, 0.94, 0]} c={C.gold} />
  </group>
);

/* ---------- Señal que viaja de a hacia b (puntos y arco), desde `at` segundos ---------- */
export const Signal: React.FC<P> = ({ tt, p }) => {
  const { to = [2, 0, 0], h = 0.6, n = 6, c = C.cyan, dur = 1.2 } = p as { to: V3; h: number; n: number; c: string; dur: number };
  return (
    <group>
      {Array.from({ length: n }, (_, i) => { const f = ((tt / dur) + i / n) % 1; const k = clamp(tt / 0.4);
        const x = to[0] * f, y = to[1] * f + Math.sin(f * PI) * h, z = to[2] * f; return (
          <mesh key={i} position={[x, y, z]} scale={k * (0.6 + 0.4 * Math.sin(f * PI)) || 0.001}><sphereGeometry args={[0.06, 6, 4]} />
            <meshBasicMaterial color={c} toneMapped={false} /></mesh>); })}
    </group>
  );
};

/* ---------- Ondas (aros verticales que se expanden) ---------- */
export const Waves: React.FC<P> = ({ t, p }) => {
  const { c = C.cyan, n = 3, max = 0.6 } = p;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => { const f = ((t * 0.8 + i / n) % 1); const r = 0.15 + f * max; return (
        <mesh key={i} scale={[r, r, 1]}><torusGeometry args={[1, 0.04 / r, 4, 28]} />
          <meshBasicMaterial color={c} transparent opacity={(1 - f) * 0.9} toneMapped={false} /></mesh>); })}
    </group>
  );
};

/* ---------- Sobre (mensaje) ---------- */
export const Env: React.FC<P> = ({ t, p }) => {
  const { c = '#f2eee2' } = p;
  return (
    <group rotation={[0, Math.sin(t * 1.5) * 0.2, 0]}>
      <Bx s={[0.6, 0.4, 0.04]} c={c} />
      <mesh position={[0, 0.06, 0.025]} rotation={[0, 0, PI / 4]}><boxGeometry args={[0.3, 0.3, 0.01]} /><M c="#d8d2c0" /></mesh>
      <mesh position={[0.3, 0.2, 0.03]}><sphereGeometry args={[0.07, 8, 6]} /><M c={C.red} e={C.red} ei={0.6} /></mesh>
    </group>
  );
};

/* ---------- Celular moderno genérico (pantalla con burbujas de chat sin texto) ---------- */
export const Smart: React.FC<P> = ({ tt, p }) => {
  const { n = 4 } = p;
  return (
    <group>
      <Bx s={[0.5, 0.98, 0.05]} pos={[0, 0.49, 0]} c="#15102b" />
      <Bx s={[0.44, 0.88, 0.01]} pos={[0, 0.49, 0.03]} c="#20305a" e="#20305a" ei={0.4} />
      {Array.from({ length: n }, (_, i) => { const k = clamp((tt - i * 0.4) / 0.25); const left = i % 2 === 0; const w = 0.24 * k; return (
        <Bx key={i} s={[Math.max(0.001, w), 0.1, 0.01]} pos={[(left ? -0.17 + w / 2 : 0.17 - w / 2), 0.8 - i * 0.16, 0.04]} c={left ? '#e8e4f4' : C.cyan} e={left ? undefined : C.cyan} ei={0.5} />); })}
    </group>
  );
};

/* ---------- Taco de calendario sin texto: hojas que se arrancan ---------- */
export const Pad: React.FC<P> = ({ tt, p }) => {
  const { flips = 3, rate = 0.5 } = p;
  return (
    <group>
      <Bx s={[0.9, 0.9, 0.18]} pos={[0, 0.45, 0]} c="#f1ece0" />
      <Bx s={[0.9, 0.22, 0.2]} pos={[0, 0.84, 0]} c={C.red} />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((cc) => <Bx key={r * 4 + cc} s={[0.12, 0.1, 0.01]} pos={[-0.27 + cc * 0.18, 0.55 - r * 0.15, 0.095]} c={r === 0 && cc === 2 ? C.red : '#b9b2a2'} />))}
      {Array.from({ length: flips }, (_, i) => { const f = clamp((tt - i * rate) / 0.45); if (f <= 0 || f >= 1) return null; return (
        <group key={i} position={[0, 0.3 + f * 1.0, 0.12 + f * 0.4]} rotation={[-f * 1.2, 0, f * 0.6]}><Bx s={[0.86, 0.5, 0.01]} c="#f1ece0" /></group>); })}
    </group>
  );
};

/* ---------- Tubo de teléfono (llamada) ---------- */
export const Handset: React.FC<P> = ({ t }) => (
  <group rotation={[0, 0, 0.5 + Math.sin(t * 30) * 0.04]}>
    <Bx s={[0.18, 0.9, 0.16]} c="#2b2b30" />
    <Bx s={[0.3, 0.2, 0.22]} pos={[0, 0.45, 0.04]} c="#2b2b30" />
    <Bx s={[0.3, 0.2, 0.22]} pos={[0, -0.45, 0.04]} c="#2b2b30" />
  </group>
);

/* ---------- Cúpula/aro de "misma compañía": un anillo que encierra dos celulares ---------- */
export const Dome: React.FC<P> = ({ tt, p }) => {
  const { r = 1.1, c = C.cyan } = p; const k = eo(tt / 0.6) || 0.001;
  return (
    <mesh scale={[k, k, k]} rotation={[-PI / 2, 0, 0]} position={[0, 0.03, 0]}><ringGeometry args={[r - 0.06, r, 48]} /><meshBasicMaterial color={c} toneMapped={false} side={THREE.DoubleSide} /></mesh>
  );
};

export const EXTRA = { world: World, fig: Fig, crt: Crt, brick: Brick, tree: Tree, party: Party, signal: Signal, waves: Waves, env: Env, smart: Smart, pad: Pad, handset: Handset, dome: Dome };
