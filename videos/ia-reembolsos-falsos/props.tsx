import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { getInputProps } from 'remotion';
import { M, useTex } from '../../src/kit/Props';
import { C, clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Comercio low-poly: mostrador, cajas de envío, tazas de cerámica, maple de huevos y un celular con "la foto".
// La foto falsa se marca con pixelado (bloques que cambian de tamaño) y un barrido de brillo; la real se ve nítida.
// Sin logos, sin texto 3D, muñecos sin cara (Person del kit). Toda animación es función pura de t/tt.
// `Shade`: velo pegado a la cámara que oscurece la franja de subtítulos (y 290-390 px) en todos los planos.
// Modo máscara (inputProps {mask:true}): todo objeto 3D sobre el piso sale magenta plano, sin piso, paredes ni overlays,
// para medir qué invade la banda de placas (y 1240-1460) o la zona de subtítulos (y < 420).
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
const MASK = !!(getInputProps() as any).mask;

const Bx: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><M c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number }> = ({ r, r2, h, pos, rot, seg = 14, c, e, ei }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><M c={c} e={e} ei={ei} /></mesh>
);

export const CARD = '#c8955a', CARD2 = '#a8773f', TAPE = '#e9d6a8', WOOD = '#7a4e33', WOOD2 = '#5c3a26';
export const CERAMIC = '#e9e2d4', GLAZE = '#3aa0c8', EGG = '#f3e3c6', YOLK = '#ffb52e', TRAY = '#b9a98c';
export const CASH = '#3fae6a', CASH2 = '#2e8a52';

/* ---------- Velo de la franja de subtítulos ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 560, a = 0.9 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(10,6,20,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'rfshade' + y1 + a);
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

/* ---------- Mundo: local chico (piso de madera, pared del fondo con estantes bajos y luz cálida) ---------- */
export const World: React.FC<P> = ({ p }) => {
  if (MASK) return <MaskMode />;
  const floor = useTex((g, W, H) => {
    g.fillStyle = '#6a4330'; g.fillRect(0, 0, W, H); const r = rnd(4);
    for (let y = 0; y < H; y += 32) { g.fillStyle = r() > 0.5 ? '#74493a' : '#62402c'; g.fillRect(0, y, W, 30); g.fillStyle = '#4a2f20'; g.fillRect(0, y + 30, W, 2);
      for (let x = (y / 32) % 2 ? 0 : 128; x < W; x += 256) g.fillRect(x, y, 2, 30); }
  }, 512, 512, 'rffloor');
  const z = p.wallZ ?? -2.6;
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 0]}><planeGeometry args={[12, 12]} /><meshStandardMaterial map={floor} roughness={0.9} /></mesh>
      <mesh position={[0, 3, z]}><boxGeometry args={[12, 6, 0.1]} /><M c="#3a2850" /></mesh>
      <mesh position={[0, 0.06, z + 0.06]}><boxGeometry args={[12, 0.12, 0.04]} /><M c="#2a1c3c" /></mesh>
      {!p.noShelf && [-2.4, 2.4].map((x, i) => (
        <group key={i} position={[x, 0, z + 0.25]}>
          {[0.45, 0.95].map((y, j) => <Bx key={j} s={[1.6, 0.05, 0.4]} pos={[0, y, 0]} c={WOOD} />)}
          {[-0.5, 0, 0.5].map((xx, j) => <Bx key={'b' + j} s={[0.34, 0.3, 0.3]} pos={[xx, 0.62, 0]} c={j % 2 ? CARD : CARD2} />)}
          {[-0.45, 0.05, 0.5].map((xx, j) => <Cyl key={'m' + j} r={0.09} h={0.2} pos={[xx, 1.08, 0]} c={j === 1 ? GLAZE : CERAMIC} />)}
        </group>))}
      <pointLight position={[0, 2.2, 1.5]} intensity={14} color="#ffd9a0" distance={9} />
      <Shade />
    </group>
  );
};

/* ---------- Mostrador ---------- */
export const Counter: React.FC<P> = ({ p }) => {
  const { w = 2.2, h = 0.85, d = 0.6 } = p;
  return (
    <group>
      <Bx s={[w, h - 0.06, d]} pos={[0, (h - 0.06) / 2, 0]} c={WOOD2} />
      <Bx s={[w + 0.08, 0.06, d + 0.08]} pos={[0, h - 0.03, 0]} c={WOOD} />
      <Bx s={[w - 0.2, 0.04, 0.01]} pos={[0, h * 0.55, d / 2 + 0.005]} c={C.gold} e={C.gold} ei={0.4} />
    </group>
  );
};

/* ---------- Caja de envío; `openAt`: las solapas se abren ---------- */
export const Parcel: React.FC<P> = ({ t, p }) => {
  const { w = 0.7, h = 0.5, d = 0.55, openAt } = p;
  const k = openAt === undefined ? 0 : eio((t - openAt) / 0.6);
  return (
    <group>
      <Bx s={[w, h, d]} pos={[0, h / 2, 0]} c={CARD} />
      <Bx s={[w + 0.002, 0.06, 0.12]} pos={[0, h * 0.55, d / 2 - 0.05]} c={TAPE} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * w / 2, h, 0]} rotation={[0, 0, s * k * 2.1]}>
          <Bx s={[w / 2, 0.02, d]} pos={[-s * w / 4, 0.01, 0]} c={CARD2} />
        </group>))}
      {k < 0.1 && <Bx s={[0.1, 0.022, d + 0.004]} pos={[0, h + 0.012, 0]} c={TAPE} />}
    </group>
  );
};

/* ---------- Taza; `brokeAt`: se parte en pedazos que se separan (sin atravesar el piso) ---------- */
export const Mug: React.FC<P> = ({ t, p }) => {
  const { c = GLAZE, brokeAt } = p;
  const k = brokeAt === undefined ? 0 : eo((t - brokeAt) / 0.5);
  if (k <= 0) return (
    <group>
      <Cyl r={0.17} r2={0.19} h={0.36} pos={[0, 0.18, 0]} seg={14} c={CERAMIC} />
      <Cyl r={0.19} h={0.12} pos={[0, 0.3, 0]} seg={14} c={c} />
      <mesh position={[0.21, 0.19, 0]} rotation={[0, 0, PI / 2]}><torusGeometry args={[0.08, 0.025, 5, 10]} /><M c={CERAMIC} /></mesh>
    </group>);
  const sh = [[-0.22, 0.04, 0.12, 0.4], [0.18, 0.05, -0.08, -0.6], [0.02, 0.04, 0.24, 1.2], [-0.08, 0.06, -0.2, 2.1], [0.3, 0.035, 0.18, -1.4]];
  return (
    <group>
      {sh.map(([x, y, z, r], i) => (
        <group key={i} position={[x * k, y, z * k]} rotation={[0, r * k, (i % 2 ? 0.3 : -0.3) * k]}>
          <Bx s={[0.16, 0.07, 0.12]} c={i % 2 ? CERAMIC : c} />
        </group>))}
      <mesh position={[0.36 * k, 0.03, -0.18 * k]} rotation={[PI / 2, 0, 0.6]}><torusGeometry args={[0.08, 0.025, 5, 10, PI]} /><M c={CERAMIC} /></mesh>
    </group>);
};

/* ---------- Maple de 24 huevos (4 x 6); `broken`: índices rotos desde el inicio; `fake` + `fakeAt`: rotos agregados con brillo ---------- */
const Egg: React.FC<{ broken?: boolean; glow?: number }> = ({ broken, glow = 0 }) => broken ? (
  <group>
    <mesh position={[0, 0.03, 0]} scale={[1, 0.25, 1]}><sphereGeometry args={[0.1, 8, 5]} /><M c="#fff6e0" e={glow ? C.magenta : undefined} ei={glow} /></mesh>
    <mesh position={[0, 0.055, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.05, 8, 5]} /><M c={YOLK} e={YOLK} ei={0.3 + glow} /></mesh>
    <Bx s={[0.07, 0.05, 0.03]} pos={[0.07, 0.07, 0.03]} rot={[0, 0.5, 0.6]} c={EGG} />
  </group>) : (
  <mesh position={[0, 0.1, 0]} scale={[1, 1.3, 1]}><sphereGeometry args={[0.075, 9, 7]} /><M c={EGG} /></mesh>);
export const Eggs: React.FC<P> = ({ t, p }) => {
  const { broken = [], fake = [], fakeAt = 0 } = p;
  const gap = 0.2;
  return (
    <group>
      <Bx s={[6 * gap + 0.06, 0.06, 4 * gap + 0.06]} pos={[0, 0.03, 0]} c={TRAY} />
      {Array.from({ length: 24 }, (_, i) => {
        const x = ((i % 6) - 2.5) * gap, z = (Math.floor(i / 6) - 1.5) * gap;
        const isF = fake.includes(i) && t >= fakeAt; const g = isF ? 0.9 * (0.5 + 0.5 * Math.sin((t - fakeAt) * 9 + i)) : 0;
        return <group key={i} position={[x, 0.06, z]}><Cyl r={0.08} r2={0.09} h={0.05} pos={[0, 0.0, 0]} seg={8} c="#a8977a" /><Egg broken={broken.includes(i) || isF} glow={g} /></group>;
      })}
    </group>
  );
};

/* ---------- Celular con una foto (huevos o tazas); `fake`: pixelado que cambia + barrido de brillo desde `fakeAt` ---------- */
const drawPhoto = (kind: string, broken: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#d9c7a6'); gr.addColorStop(1, '#9c7f5c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const r = rnd(7);
  if (kind === 'eggs') {
    g.fillStyle = '#b9a98c'; g.fillRect(W * 0.08, H * 0.2, W * 0.84, H * 0.6);
    for (let i = 0; i < 24; i++) { const cx = W * (0.2 + (i % 4) * 0.2), cy = H * (0.26 + Math.floor(i / 4) * 0.09);
      const isB = i < broken; g.fillStyle = isB ? '#fff6e0' : '#f3e3c6'; g.beginPath(); g.ellipse(cx, cy, W * 0.075, H * 0.035, 0, 0, PI * 2); g.fill();
      if (isB) { g.fillStyle = '#ffb52e'; g.beginPath(); g.arc(cx + (r() - 0.5) * 6, cy, W * 0.035, 0, PI * 2); g.fill(); } }
  } else {
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#e9e2d4' : '#3aa0c8'; g.save(); g.translate(W * (0.2 + r() * 0.6), H * (0.3 + r() * 0.45)); g.rotate(r() * 3);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.14, H * 0.01); g.lineTo(W * 0.08, H * 0.06); g.closePath(); g.fill(); g.restore(); }
  }
};
const PixPhoto: React.FC<{ kind: string; broken: number; px: number; w: number; h: number }> = ({ kind, broken, px, w, h }) => {
  const tx = useTex((g, W, H) => { const sm = document.createElement('canvas'); sm.width = W; sm.height = H; drawPhoto(kind, broken)(sm.getContext('2d')!, W, H);
    g.imageSmoothingEnabled = false; const cw = Math.max(1, Math.round(W / px)), ch = Math.max(1, Math.round(H / px));
    const tmp = document.createElement('canvas'); tmp.width = cw; tmp.height = ch; const tg = tmp.getContext('2d')!; tg.drawImage(sm, 0, 0, cw, ch); g.drawImage(tmp, 0, 0, W, H); },
    256, 512, 'rfphoto' + kind + broken + px);
  tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.NearestFilter;
  return <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tx} toneMapped={false} /></mesh>;
};
export const Pic: React.FC<P> = ({ t, p }) => {
  const { kind = 'eggs', broken = 1, fake = false, fakeAt = 0 } = p;
  const on = fake && t >= fakeAt; const ft = t - fakeAt;
  const levels = [256, 40, 22, 30, 16, 26];
  const px = on ? levels[1 + (Math.floor(ft * 5) % (levels.length - 1))] : 256;
  const sw = on ? ((ft * 0.8) % 1) : -1;
  const w = 0.62, h = 1.18;
  return (
    <group rotation={[0, 0, Math.sin(t * 1.3) * 0.03]}>
      <Bx s={[w + 0.08, h + 0.12, 0.06]} c="#15102b" />
      <group position={[0, 0, 0.032]}><PixPhoto kind={kind} broken={broken} px={px} w={w} h={h} /></group>
      {on && <mesh position={[0, lerp(h / 2 - 0.06, -h / 2 + 0.06, sw), 0.036]}><planeGeometry args={[w, 0.12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} toneMapped={false} /></mesh>}
      {on && <mesh position={[0, 0, 0.034]}><planeGeometry args={[w, h]} /><meshBasicMaterial color={C.magenta} transparent opacity={0.12 + 0.08 * Math.sin(ft * 10)} toneMapped={false} /></mesh>}
    </group>
  );
};

/* ---------- Fajo de billetes ---------- */
export const Cash: React.FC<P> = ({ t, p }) => {
  const { n = 4 } = p;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[0, 0.04 + i * 0.07, 0]} rotation={[0, i * 0.12, 0]}>
          <Bx s={[0.6, 0.06, 0.3]} c={i % 2 ? CASH : CASH2} />
          <Bx s={[0.08, 0.062, 0.31]} c="#e8e0c0" />
        </group>))}
    </group>
  );
};

/* ---------- Columna que crece hasta `h` (para el +15 %) con flecha ---------- */
export const Rise: React.FC<P> = ({ tt, p }) => {
  const { h = 1.0, base = 0.85, c = C.red, at = 0 } = p; const k = eo((tt - at) / 0.9);
  const hh = lerp(base, h, k);
  return (
    <group>
      <Bx s={[0.5, base, 0.5]} pos={[-0.4, base / 2, 0]} c="#5a4a8a" />
      <Bx s={[0.5, hh, 0.5]} pos={[0.4, hh / 2, 0]} c={c} e={c} ei={0.35} />
      {k > 0.02 && <mesh position={[0.4, hh + 0.2, 0]}><coneGeometry args={[0.2, 0.3, 4]} /><M c={c} e={c} ei={0.5} /></mesh>}
    </group>
  );
};

/* ---------- Globo de chat sin texto: tres puntos que titilan y se apagan (sin respuesta) ---------- */
export const Dots: React.FC<P> = ({ t, p }) => {
  const { offAt = 99 } = p; const off = t >= offAt;
  return (
    <group>
      <Bx s={[0.9, 0.42, 0.08]} c={off ? '#4a4260' : '#e8e4f4'} />
      <mesh position={[-0.28, -0.24, 0]} rotation={[0, 0, 0.6]}><coneGeometry args={[0.08, 0.16, 3]} /><M c={off ? '#4a4260' : '#e8e4f4'} /></mesh>
      {[-0.22, 0, 0.22].map((x, i) => { const a = off ? 0.2 : 0.5 + 0.5 * Math.sin(t * 6 - i * 0.9); return (
        <mesh key={i} position={[x, 0, 0.05]}><sphereGeometry args={[0.06, 8, 6]} /><M c={off ? '#2a2440' : '#2d1a6e'} e={off ? undefined : C.cyan} ei={a * 0.6} /></mesh>); })}
    </group>
  );
};

/* ---------- Escudo genérico (preocupación) que late ---------- */
export const Alert: React.FC<P> = ({ t, p }) => {
  const { c = C.gold } = p; const s = 1 + Math.sin(t * 4) * 0.04;
  return (
    <group scale={[s, s, s]}>
      <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.36, 0.36, 0.08, 3]} /><M c={c} e={c} ei={0.4} /></mesh>
      <Bx s={[0.07, 0.24, 0.1]} pos={[0, 0.04, 0.02]} c="#15102b" />
      <Bx s={[0.07, 0.07, 0.1]} pos={[0, -0.17, 0.02]} c="#15102b" />
    </group>
  );
};

/* ---------- Fila de casillas: `n` de `of` encendidas (9 de cada 10) ---------- */
export const Row: React.FC<P> = ({ tt, p }) => {
  const { n = 9, of = 10, gap = 0.3, stagger = 0.12, c = C.gold } = p;
  return (
    <group position={[-((of - 1) * gap) / 2, 0, 0]}>
      {Array.from({ length: of }, (_, i) => { const on = i < n && tt >= i * stagger; return (
        <group key={i} position={[i * gap, 0, 0]}>
          <Bx s={[0.22, 0.34, 0.22]} pos={[0, 0.17, 0]} c={on ? c : '#4b3a8f'} e={on ? c : undefined} ei={0.4} />
          <mesh position={[0, 0.46, 0]}><sphereGeometry args={[0.1, 8, 6]} /><M c={on ? c : '#4b3a8f'} e={on ? c : undefined} ei={0.4} /></mesh>
        </group>); })}
    </group>
  );
};

/* ---------- Flecha curva de devolución (caja que vuelve antes del pago) ---------- */
export const Back: React.FC<P> = ({ tt, p }) => {
  const { c = C.cyan, r = 0.7 } = p; const k = Math.max(0.001, eo(tt / 0.8));
  return (
    <group rotation={[0, 0, 0]}>
      <mesh rotation={[0, 0, 0]}><torusGeometry args={[r, 0.06, 5, 24, PI * k]} /><M c={c} e={c} ei={0.6} /></mesh>
      {k > 0.95 && <mesh position={[-r, 0, 0]} rotation={[0, 0, PI]}><coneGeometry args={[0.14, 0.26, 4]} /><M c={c} e={c} ei={0.6} /></mesh>}
    </group>
  );
};

/* ---------- Figura sin cara (copia de Person del kit, sin ojos) ---------- */
export const Figure: React.FC<P> = ({ t, p }) => {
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

export const EXTRA = { figure: Figure, world: World, counter: Counter, parcel: Parcel, mug: Mug, eggs: Eggs, pic: Pic, cash: Cash, rise: Rise, dots: Dots, alert: Alert, row: Row, back: Back };
