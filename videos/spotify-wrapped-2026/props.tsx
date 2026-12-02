import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { getInputProps } from 'remotion';
import { M, useTex } from '../../src/kit/Props';
import { C, clamp, eio, eo, lerp } from '../../src/kit/math';

// Ranking musical low-poly: vinilos, podio, barras, auriculares, ondas. Sin logos ni caras.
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
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; tl?: number }> = ({ r, r2, h, pos, rot, seg = 16, c, e, ei, tl }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg, 1, false, 0, tl ?? PI * 2]} /><M c={c} e={e} ei={ei} /></mesh>
);

/* ---------- Velo de la franja de subtítulos ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 560, a = 0.88 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(8,4,22,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'swshade' + y1 + a);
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

/* ---------- Mundo: escenario de estudio (tarima oscura + paneles de luz al fondo) ---------- */
export const World: React.FC<P> = () => {
  if (MASK) return <MaskMode />;
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.006, 0]}><circleGeometry args={[3.2, 40]} /><M c="#24124f" /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.01, 0]}><ringGeometry args={[3.1, 3.2, 48]} /><meshBasicMaterial color={C.magenta} toneMapped={false} /></mesh>
      <Shade />
    </group>
  );
};

/* ---------- Vinilo parado que gira; `c` = color de la etiqueta ---------- */
export const Vinyl: React.FC<P> = ({ t, p }) => {
  const { r = 0.6, c = C.gold, speed = 2.2 } = p;
  return (
    <group rotation={[0, 0, 0]}>
      <group position={[0, r + 0.12, 0]} rotation={[PI / 2, t * speed, 0]}>
        <Cyl r={r} h={0.04} seg={28} c="#14101c" />
        <Cyl r={r * 0.8} h={0.045} seg={28} c="#221c2e" />
        <Cyl r={r * 0.62} h={0.047} seg={28} c="#14101c" />
        <Cyl r={r * 0.34} h={0.05} seg={20} c={c} e={c} ei={0.35} />
        <Bx s={[r * 0.2, 0.052, 0.05]} pos={[r * 0.16, 0, 0]} c="#fff" />
        <Cyl r={0.03} h={0.06} seg={8} c="#0a0a0a" />
      </group>
      <Bx s={[r * 0.9, 0.12, 0.3]} pos={[0, 0.06, 0]} c="#2d1a6e" />
    </group>
  );
};

/* ---------- Podio de 3 escalones: alturas 1º centro, 2º izquierda, 3º derecha ---------- */
export const Podium: React.FC<P> = ({ tt, p }) => {
  const { hi = [0.9, 1.3, 0.65], w = 0.95, cols = [C.cyan, C.gold, C.magenta], stagger = 0.25 } = p;
  return (
    <group>
      {[-1, 0, 1].map((x, i) => { const k = Math.max(0.001, eo((tt - i * stagger) / 0.45)); const h = hi[i] * k; return (
        <group key={i} position={[x * w, 0, 0]}>
          <Bx s={[w - 0.04, h, 0.85]} pos={[0, h / 2, 0]} c="#2a1d5c" />
          <Bx s={[w - 0.02, 0.06, 0.87]} pos={[0, h - 0.03, 0]} c={cols[i]} e={cols[i]} ei={0.6} />
        </group>); })}
    </group>
  );
};

/* ---------- Ranking de 10 barras (1 a la izquierda), `hl` índices resaltados (0-based), `arg` índices celestes ---------- */
export const Rank: React.FC<P> = ({ tt, p }) => {
  const { hl = [], arg = [], argAt = 99, w = 0.24, gap = 0.08, stagger = 0.06, hlAt = 0 } = p;
  const vals = [2.0, 1.85, 1.72, 1.6, 1.5, 1.4, 1.3, 1.22, 1.14, 1.06];
  return (
    <group position={[-(10 * (w + gap) - gap) / 2 + w / 2, 0, 0]}>
      {vals.map((v, i) => { const k = Math.max(0.001, eo((tt - i * stagger) / 0.5)); const isH = hl.includes(i) && tt >= hlAt; const isA = arg.includes(i) && tt >= argAt;
        const c = isH ? C.gold : isA ? '#6fc8ff' : '#4b3a8f'; const h = v * k; return (
          <group key={i} position={[i * (w + gap), 0, 0]}>
            <Bx s={[w, h, w]} pos={[0, h / 2, 0]} c={c} e={isH || isA ? c : undefined} ei={0.45} />
          </group>); })}
    </group>
  );
};

/* ---------- Auriculares sobre un soporte ---------- */
export const Phones: React.FC<P> = ({ t, p }) => {
  const { c = C.magenta } = p; const b = Math.sin(t * 6) * 0.015;
  return (
    <group>
      <Cyl r={0.05} h={1.0} pos={[0, 0.5, 0]} seg={8} c="#3a2d6e" />
      <Cyl r={0.3} r2={0.3} h={0.05} pos={[0, 0.025, 0]} seg={14} c="#3a2d6e" />
      <group position={[0, 1.08, 0]}>
        <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.42, 0.05, 6, 20, PI]} /><M c="#e8e4f4" /></mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * (0.42 + b), -0.12, 0]} rotation={[0, 0, PI / 2]}>
            <Cyl r={0.19} h={0.14} seg={14} c={c} e={c} ei={0.3} />
            <Cyl r={0.15} h={0.16} seg={14} c="#1a1030" />
          </group>))}
      </group>
    </group>
  );
};

/* ---------- Ecualizador: barras que laten (función pura de t) ---------- */
export const Eq: React.FC<P> = ({ t, tt, p }) => {
  const { n = 9, w = 0.16, gap = 0.07, h = 0.9, c = C.cyan, c2 = C.magenta } = p; const k = eo(tt / 0.5);
  return (
    <group position={[-(n * (w + gap) - gap) / 2 + w / 2, 0, 0]}>
      {Array.from({ length: n }, (_, i) => { const v = Math.max(0.06, h * k * (0.55 + 0.45 * Math.sin(t * 7 + i * 1.7) * Math.cos(t * 3.1 + i * 0.6)));
        const col = i % 2 ? c2 : c; return <Bx key={i} s={[w, v, w]} pos={[i * (w + gap), v / 2, 0]} c={col} e={col} ei={0.5} />; })}
    </group>
  );
};

/* ---------- Ondas de sonido: aros verticales que se expanden desde un punto ---------- */
export const Waves: React.FC<P> = ({ t, p }) => {
  const { c = C.cyan, n = 3, max = 1.0 } = p;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => { const f = ((t * 0.7 + i / n) % 1); const r = 0.2 + f * max; return (
        <mesh key={i} scale={[r, r, 1]}><torusGeometry args={[1, 0.035 / r, 4, 28]} />
          <meshBasicMaterial color={c} transparent opacity={(1 - f) * 0.9} toneMapped={false} /></mesh>); })}
    </group>
  );
};

/* ---------- Guitarra eléctrica genérica, parada ---------- */
export const Guitar: React.FC<P> = ({ t, p }) => {
  const { c = C.red } = p; const sw = Math.sin(t * 1.8) * 0.04;
  return (
    <group rotation={[0, 0, sw]}>
      <Bx s={[0.62, 0.7, 0.12]} pos={[0, 0.45, 0]} c={c} />
      <Bx s={[0.46, 0.32, 0.12]} pos={[0, 0.92, 0]} c={c} />
      <Bx s={[0.3, 0.12, 0.13]} pos={[0, 0.4, 0.01]} c="#1a1030" />
      <Bx s={[0.1, 1.1, 0.07]} pos={[0, 1.6, 0]} c="#c58a4a" />
      <Bx s={[0.18, 0.24, 0.08]} pos={[0, 2.25, 0]} c="#2a1d1a" />
    </group>
  );
};

/* ---------- Corona simple (número 1) ---------- */
export const Crown: React.FC<P> = ({ t }) => (
  <group rotation={[0, t * 0.9, 0]}>
    <Cyl r={0.32} h={0.18} pos={[0, 0.09, 0]} seg={10} c={C.gold} e={C.gold} ei={0.4} />
    {Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * PI * 2; return (
      <mesh key={i} position={[Math.cos(a) * 0.27, 0.3, Math.sin(a) * 0.27]}><coneGeometry args={[0.08, 0.24, 5]} /><M c={C.gold} e={C.gold} ei={0.4} /></mesh>); })}
  </group>
);

/* ---------- Torta 36 %: disco con una porción celeste que crece ---------- */
export const Pie: React.FC<P> = ({ tt, p }) => {
  const { frac = 0.36, at = 0, r = 1.0 } = p; const k = eio((tt - at) / 1.0);
  const a = Math.max(0.001, frac * k) * PI * 2;
  return (
    <group rotation={[PI / 2 - 0.35, 0, 0]}>
      <Cyl r={r} h={0.16} seg={36} c="#3a2d6e" />
      <mesh position={[0, 0.03, 0]} rotation={[0, PI / 2, 0]}><cylinderGeometry args={[r * 1.02, r * 1.02, 0.2, 36, 1, false, 0, a]} /><M c="#6fc8ff" e="#6fc8ff" ei={0.45} /></mesh>
    </group>
  );
};

/* ---------- Notas musicales que suben ---------- */
export const Notes: React.FC<P> = ({ t, p }) => {
  const { n = 6, w = 2.2, h = 1.4, c = C.cyan } = p;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => { const f = (t * 0.35 + i / n) % 1; const x = (((i * 0.618) % 1) - 0.5) * w; const col = i % 2 ? c : C.magenta; return (
        <group key={i} position={[x, f * h, 0]} scale={Math.sin(f * PI) * 1}>
          <mesh scale={[1.3, 1, 1]}><sphereGeometry args={[0.07, 8, 6]} /><M c={col} e={col} ei={0.6} /></mesh>
          <Bx s={[0.025, 0.26, 0.025]} pos={[0.08, 0.13, 0]} c={col} e={col} ei={0.6} />
        </group>); })}
    </group>
  );
};

/* ---------- Pila de reproducciones: discos que se apilan ---------- */
export const Stack: React.FC<P> = ({ tt, p }) => {
  const { n = 10, rate = 0.12, r = 0.45, c = C.gold } = p;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => { const k = eo((tt - i * rate) / 0.25); if (k <= 0) return null; return (
        <group key={i} position={[0, 0.05 + i * 0.1 + (1 - k) * 0.35, 0]}><Cyl r={r} h={0.08} seg={24} c={i % 2 ? '#14101c' : '#221c2e'} />
          <Cyl r={r * 0.35} h={0.085} seg={16} c={c} e={c} ei={0.3} /></group>); })}
    </group>
  );
};

export const EXTRA = { world: World, vinyl: Vinyl, podium: Podium, rank: Rank, phones: Phones, eq: Eq, waves: Waves, guitar: Guitar, crown: Crown, pie: Pie, notes: Notes, stack: Stack };
