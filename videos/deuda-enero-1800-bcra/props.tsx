import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp } from '../../src/kit/math';

// Look propio: bóveda/depósito de acero azul grisáceo, piso de hormigón con juntas, una lámpara cálida sobre la tarima.
// Imagen que abre y cierra: la pila de cuatro bloques (a escala entre sí: 1.200 / 1.000 / 300 / 1.800, 0,0005 u por millón)
// sobre una tarima. Nunca se muestra un total ni una línea de meta.
// Personas: muñeco de traje SIN rasgos (cabeza lisa, sin ojos). Sin carteles 3D con texto, sin logos ni escudos.
// QC (solo en el bundle de control, nunca en el render): window.__QCF pinta los objetos clave en magenta plano.
// Velo `Shade` (de litio-pileta-salar): pegado a la cámara, oscurece el tercio superior; la franja de subtítulos nunca queda clara.
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;

const KeyCtx = React.createContext(false);
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const Key: React.FC<{ children: React.ReactNode }> = ({ children }) => <KeyCtx.Provider value={true}>{children}</KeyCtx.Provider>;
const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = ({ c, e, ei, o }) => {
  const key = React.useContext(KeyCtx);
  if (key && qc()) return <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} />;
  return <M c={c} e={e} ei={ei} o={o} />;
};
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 14, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
/** curva por tramos [[t, v], ...] con easing: continua, sin saltos */
const curve = (kf: [number, number][], t: number) => {
  if (!kf.length) return 0; if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};

export const STEEL = '#3a4556', STEEL2 = '#2c3543', STEEL3 = '#4d5a6e', FLOOR = '#30343c';
// bloques: 1 FMI y organismos, 2 CAF y Fonplata, 3 AySA, 4 compra al BCRA (verde como las reservas)
export const BLK = [
  { m: 1200, c: '#3d7bff', d: '#2a58c0' },
  { m: 1000, c: '#9a6bff', d: '#6f47c9' },
  { m: 300, c: '#f08a2e', d: '#b9631b' },
  { m: 1800, c: '#3fbf6a', d: '#2b8a4b' },
];
export const KU = 0.0005; // unidades por millón (escala común de los cuatro bloques)
export const BW = 1.3, BD = 0.95, PED = 0.28; // ancho, fondo, alto de la tarima
const hOf = (i: number) => BLK[i].m * KU;
const yOf = (i: number) => PED + BLK.slice(0, i).reduce((s, b) => s + b.m * KU, 0);

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 600, a = 0.9 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(6,9,16,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'boveda-shade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Bóveda: piso de hormigón, paredes de acero con paneles ----------
   p: wall (color), shelves (estantes con cajas al fondo), lamp [x,z], shadeY, shadeA */
export const Vault: React.FC<P> = ({ p }) => {
  const floor = useTex((g, W, H) => {
    g.fillStyle = FLOOR; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#24272e'; g.lineWidth = 3; const n = 14;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo((i * W) / n, 0); g.lineTo((i * W) / n, H); g.stroke(); g.beginPath(); g.moveTo(0, (i * H) / n); g.lineTo(W, (i * H) / n); g.stroke(); }
  }, 512, 512, 'boveda-piso');
  const wall = p.wall ?? STEEL;
  const lamp: [number, number] = p.lamp ?? [0.3, 0.4];
  return (
    <group>
      <ambientLight intensity={0.35} color="#9fb4d8" />
      <pointLight position={[lamp[0], 3.4, lamp[1]]} intensity={26} color="#ffd9a8" distance={9} />
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial map={floor} roughness={0.9} flatShading /></mesh>
      <B s={[12, 7.5, 0.2]} pos={[0, 3.75, -3.3]} c={wall} />
      {Array.from({ length: 11 }, (_, i) => <B key={i} s={[0.06, 7.5, 0.05]} pos={[-5 + i, 3.75, -3.18]} c={STEEL2} />)}
      <B s={[12, 0.12, 0.08]} pos={[0, 1.1, -3.17]} c={STEEL2} />
      <B s={[12, 0.25, 0.12]} pos={[0, 0.12, -3.15]} c="#232a35" />
      {[-1, 1].map((sd) => <B key={sd} s={[0.2, 7.5, 9]} pos={[4.3 * sd, 3.75, 1.2]} c={STEEL2} />)}
      {p.shelves && [-3.1, 3.1].map((x) => (
        <group key={x} position={[x, 0, -2.85]}>
          {[0.05, 0.85, 1.65].map((y) => <B key={y} s={[1.6, 0.06, 0.6]} pos={[0, y + 0.03, 0]} c="#596579" />)}
          {[-0.78, 0.78].map((xx) => <B key={xx} s={[0.06, 2.3, 0.6]} pos={[xx, 1.15, 0]} c="#596579" />)}
          {[0.05, 0.85].map((y, j) => [-0.45, 0.1, 0.5].map((xx, k) => <B key={y + '' + xx} s={[0.42, 0.34 + ((j + k) % 2) * 0.1, 0.44]} pos={[xx, y + 0.06 + (0.34 + ((j + k) % 2) * 0.1) / 2, 0]} c={['#6b5a44', '#7a6750', '#5e4f3c'][(j + k) % 3]} />))}
        </group>
      ))}
      {!p.noShade && <Shade y1={p.shadeY ?? 600} a={p.shadeA ?? 0.9} />}
    </group>
  );
};

/* ---------- Tarima donde se arma la pila ---------- */
export const Pedestal: React.FC<P> = () => (
  <group>
    <B s={[BW + 0.5, PED - 0.06, BD + 0.45]} pos={[0, (PED - 0.06) / 2, 0]} c="#4b4f57" />
    <B s={[BW + 0.6, 0.06, BD + 0.55]} pos={[0, PED - 0.03, 0]} c="#6a707b" />
  </group>
);

/* ---------- Un bloque de billetes (fajo low-poly) ---------- */
const Brick: React.FC<{ i: number; glow?: number; sy?: number }> = ({ i, glow = 0, sy = 1 }) => {
  const b = BLK[i]; const h = hOf(i);
  const band = Math.min(0.09, h * 0.35);
  return (
    <Key>
      <group scale={[1, sy, 1]}>
        <B s={[BW, h, BD]} pos={[0, h / 2, 0]} c={b.c} e={glow > 0 ? b.c : undefined} ei={glow * 0.9} />
        <B s={[BW + 0.012, band, BD + 0.012]} pos={[0, h / 2, 0]} c="#efe6cf" />
        <B s={[BW + 0.006, 0.012, BD + 0.006]} pos={[0, h - 0.006, 0]} c={b.d} />
        <B s={[BW + 0.006, 0.012, BD + 0.006]} pos={[0, 0.006, 0]} c={b.d} />
      </group>
    </Key>
  );
};

/** Contorno de un bloque (fantasma de la pila) */
const Ghost: React.FC<{ i: number; k: number }> = ({ i, k }) => {
  const h = hOf(i);
  const geo = React.useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(BW, h, BD)), [h]);
  const key = qc();
  return <lineSegments geometry={geo} position={[0, h / 2, 0]} scale={[k, k, k]}>
    <lineBasicMaterial color={key ? '#ff00ff' : BLK[i].c} transparent={!key} opacity={key ? 1 : 0.9} toneMapped={false} /></lineSegments>;
};

/* ---------- Pila de bloques ----------
   p: n (bloques ya puestos al empezar), drop: [i, at] (el bloque i cae en at), ghosts: [at0, at1, at2, at3],
   blink: [at, until] (titila el de abajo), sweep: at (los cuatro se iluminan de a uno) */
const FALL = 0.36, SQ = 0.16, DH = 0.85;
export const Stack: React.FC<P> = ({ t, p }) => {
  const n: number = p.n ?? 0; const drop: [number, number] | undefined = p.drop;
  const ghosts: number[] | undefined = p.ghosts;
  return (
    <group>
      <Pedestal t={t} tt={t} p={{}} />
      {BLK.map((_, i) => {
        const y0 = yOf(i);
        let glow = 0;
        if (p.blink && i === 0 && t >= p.blink[0] && t < (p.blink[1] ?? 99)) glow = 0.5 + 0.5 * Math.sin((t - p.blink[0]) * 7 - PI / 2);
        if (p.sweep !== undefined) { const u = t - p.sweep - i * 0.32; if (u > 0 && u < 0.55) glow = Math.max(glow, Math.sin((u / 0.55) * PI)); }
        if (i < n) return <group key={i} position={[0, y0, 0]}><Brick i={i} glow={glow} /></group>;
        if (drop && drop[0] === i) {
          const tt = t - drop[1]; if (tt < 0) return ghosts ? <group key={i} position={[0, y0, 0]}><Ghost i={i} k={1} /></group> : null;
          const u = clamp(tt / FALL); const off = DH * (1 - u * u);
          const sy = tt > FALL && tt < FALL + SQ ? 1 - 0.07 * Math.sin(((tt - FALL) / SQ) * PI) : 1;
          return <group key={i} position={[0, y0 + off, 0]}><Brick i={i} sy={sy} /></group>;
        }
        if (ghosts && ghosts[i] !== undefined && t >= ghosts[i]) {
          const k = Math.min(1, 0.85 + 0.15 * eo((t - ghosts[i]) / 0.25));
          return <group key={i} position={[0, y0, 0]}><Ghost i={i} k={k} /></group>;
        }
        return null;
      })}
      {drop && t > drop[1] + FALL && t < drop[1] + FALL + 0.5 && (() => {
        const u = (t - drop[1] - FALL) / 0.5; const y = yOf(drop[0]) + 0.01;
        return <mesh position={[0, y, 0]} rotation={[-PI / 2, 0, 0]} scale={[1 + u * 0.5, 1 + u * 0.5, 1]}>
          <ringGeometry args={[0.78, 0.86, 28]} /><meshBasicMaterial color="#e9eef7" transparent opacity={0.55 * (1 - u)} toneMapped={false} depthWrite={false} /></mesh>;
      })()}
    </group>
  );
};

/* ---------- Muñeco de traje sin rasgos ----------
   p: point [at, dur] (levanta el brazo derecho de a poco), suit, tie, face (rotación y) */
export const Suit: React.FC<P> = ({ t, p }) => {
  const suit = p.suit ?? '#262b36', skin = '#d9b08c', hair = '#5c5650';
  const sway = Math.sin(t * 2.1);
  const k = p.point ? eio((t - p.point[0]) / (p.point[1] ?? 0.6)) : 0;
  const aR: V3 = [lerp(0, -1.3, k), 0, lerp(0.1 + sway * 0.02, 0.25, k)];
  const aL: V3 = [0, 0, -0.1 - sway * 0.02];
  return (
    <Key>
      <group position={[0, sway * 0.008, 0]}>
        {[-1, 1].map((sd) => <group key={sd} position={[0.12 * sd, 0.7, 0]}>
          <B s={[0.18, 0.7, 0.2]} pos={[0, -0.35, 0]} c={suit} /><B s={[0.19, 0.08, 0.28]} pos={[0, -0.68, 0.04]} c="#111" /></group>)}
        <group position={[0, 0.7, 0]}>
          <B s={[0.54, 0.64, 0.3]} pos={[0, 0.33, 0]} c={suit} />
          <B s={[0.16, 0.34, 0.02]} pos={[0, 0.47, 0.152]} c="#e9e9ee" />
          <B s={[0.06, 0.3, 0.025]} pos={[0, 0.45, 0.165]} c={p.tie ?? '#7d2b35'} />
          <group position={[-0.34, 0.6, 0]} rotation={aL}><B s={[0.14, 0.52, 0.15]} pos={[0, -0.23, 0]} c={suit} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.54, 0]} c={skin} /></group>
          <group position={[0.34, 0.6, 0]} rotation={aR}><B s={[0.14, 0.52, 0.15]} pos={[0, -0.23, 0]} c={suit} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.54, 0]} c={skin} /></group>
          <B s={[0.12, 0.08, 0.12]} pos={[0, 0.69, 0]} c={skin} />
          <group position={[0, 0.88, 0]}>
            <B s={[0.36, 0.36, 0.33]} c={skin} />
            <B s={[0.38, 0.1, 0.35]} pos={[0, 0.19, -0.01]} c={hair} />
          </group>
        </group>
      </group>
    </Key>
  );
};

/* ---------- Calculadora sobre un atril (pantalla sin números) ---------- p: bad (at: la pantalla pasa a rojo) */
export const Calc: React.FC<P> = ({ t, p }) => {
  const bad = p.bad !== undefined && t >= p.bad; const fl = bad ? 0.6 + 0.4 * Math.sin((t - p.bad) * 9) : 0.4;
  return (
    <Key>
      <group>
        <Cyl r={0.05} h={0.75} pos={[0, 0.375, 0]} c="#59606c" seg={8} />
        <B s={[0.5, 0.04, 0.36]} pos={[0, 0.02, 0]} c="#4a505b" />
        <group position={[0, 0.85, 0]} rotation={[-0.55, 0, 0]}>
          <B s={[0.46, 0.62, 0.06]} c="#2a2e36" />
          <B s={[0.36, 0.12, 0.02]} pos={[0, 0.2, 0.035]} c={bad ? '#ff3b4e' : '#7fd0a0'} e={bad ? '#ff3b4e' : '#7fd0a0'} ei={fl} />
          {Array.from({ length: 12 }, (_, j) => <B key={j} s={[0.08, 0.07, 0.02]} pos={[-0.12 + (j % 3) * 0.12, 0.05 - Math.floor(j / 3) * 0.095, 0.035]} c={j % 3 === 2 ? '#f0a43a' : '#c9ced8'} />)}
        </group>
      </group>
    </Key>
  );
};

/* ---------- Hoja de calendario sin texto: banda de mes arriba y grilla de días ---------- */
const CalPage: React.FC<{ w?: number; h?: number; head?: string; glow?: number }> = ({ w = 0.8, h = 0.9, head = '#e0474f', glow = 0 }) => (
  <group>
    <B s={[w, h, 0.04]} pos={[0, h / 2, 0]} c="#eef0f4" />
    <B s={[w, h * 0.2, 0.05]} pos={[0, h * 0.9, 0.005]} c={head} e={glow > 0 ? head : undefined} ei={glow} />
    {Array.from({ length: 35 }, (_, j) => <B key={j} s={[w * 0.1, h * 0.1, 0.012]} pos={[-w * 0.39 + (j % 7) * w * 0.13, h * 0.68 - Math.floor(j / 7) * h * 0.14, 0.024]} c="#b7bcc7" />)}
  </group>
);

/** Calendario en atril. p: head (color), glow [at] (la banda del mes se enciende), coins (at: pila de monedas en la bandeja) */
export const Easel: React.FC<P> = ({ t, p }) => {
  const g = p.glow !== undefined && t >= p.glow ? 0.55 + 0.35 * Math.sin((t - p.glow) * 5) : 0;
  const w = p.w ?? 1.1, h = p.h ?? 1.2;
  return (
    <Key>
      <group>
        {[-1, 1].map((sd) => <B key={sd} s={[0.06, 1.45, 0.06]} pos={[sd * w * 0.42, 0.7, 0.18]} rot={[-0.18, 0, 0]} c="#6b5236" />)}
        <B s={[0.06, 1.4, 0.06]} pos={[0, 0.68, -0.22]} rot={[0.3, 0, 0]} c="#6b5236" />
        <B s={[w + 0.1, 0.05, 0.2]} pos={[0, 0.62, 0.12]} c="#7a5e3e" />
        <group position={[0, 0.65, 0.1]} rotation={[-0.18, 0, 0]}><CalPage w={w} h={h} head={p.head} glow={g} /></group>
        {p.coins !== undefined && t >= p.coins && Array.from({ length: 6 }, (_, j) => {
          const tt = t - p.coins - j * 0.07; if (tt < 0) return null; const y = 0.665 + j * 0.035 + (1 - eo(tt / 0.2)) * 0.25;
          return <Cyl key={j} r={0.09} h={0.03} pos={[w * 0.3, y, 0.14]} c="#ffc23a" seg={12} />;
        })}
      </group>
    </Key>
  );
};

/* ---------- Balanza con una hoja de calendario de enero en el plato izquierdo ---------- p: tilt [[t, rad]...] */
export const Scale: React.FC<P> = ({ t, p }) => {
  const a = curve(p.tilt ?? [[0, 0]], t); const L = 1.15, top = 2.05, hang = 0.85;
  const end = (sd: number): V3 => [sd * L * Math.cos(a), top - sd * L * Math.sin(a), 0];
  return (
    <Key>
      <group>
        <B s={[0.9, 0.12, 0.6]} pos={[0, 0.06, 0]} c="#5a4a34" />
        <Cyl r={0.06} r2={0.05} h={top} pos={[0, top / 2, 0]} c="#c9a24a" seg={10} />
        <Cyl r={0.1} h={0.12} pos={[0, top, 0]} rot={[PI / 2, 0, 0]} c="#d8b45a" />
        <group position={[0, top, 0]} rotation={[0, 0, -a]}><B s={[2 * L + 0.1, 0.07, 0.08]} c="#c9a24a" /></group>
        {[-1, 1].map((sd) => { const [x, y] = end(sd); return (
          <group key={sd} position={[x, y, 0]}>
            <Cyl r={0.012} h={hang} pos={[0, -hang / 2, 0]} c="#9a8a6a" seg={5} />
            <Cyl r={0.42} r2={0.42} h={0.05} pos={[0, -hang, 0]} c="#c9a24a" seg={18} />
            {sd < 0 && <group position={[0, -hang + 0.025, -0.05]} rotation={[-0.08, 0, 0]}><CalPage w={0.62} h={0.7} /></group>}
          </group>); })}
      </group>
    </Key>
  );
};

/* ---------- Planilla con tres casillas: dos tildadas y la tercera pendiente ---------- p: pend (at: la tercera titila) */
export const Checklist: React.FC<P> = ({ t, p }) => {
  const pend = p.pend !== undefined && t >= p.pend ? 0.5 + 0.5 * Math.sin((t - p.pend) * 7) : 0;
  return (
    <Key>
      <group>
        <B s={[0.06, 0.9, 0.06]} pos={[0, 0.45, 0]} c="#59606c" />
        <B s={[0.4, 0.04, 0.3]} pos={[0, 0.02, 0]} c="#4a505b" />
        <group position={[0, 1.25, 0]} rotation={[-0.25, 0, 0]}>
          <B s={[0.7, 0.86, 0.04]} c="#8b6a45" />
          <B s={[0.6, 0.76, 0.02]} pos={[0, -0.02, 0.03]} c="#f2f2ee" />
          <B s={[0.24, 0.06, 0.04]} pos={[0, 0.41, 0.03]} c="#9aa3b1" />
          {[0, 1, 2].map((j) => { const y = 0.2 - j * 0.22; const done = j < 2; return (
            <group key={j} position={[-0.17, y, 0.045]}>
              <B s={[0.13, 0.13, 0.01]} c={done ? '#3fbf6a' : '#f0a43a'} e={!done ? '#f0a43a' : undefined} ei={pend * 0.9} />
              {done && <B s={[0.05, 0.11, 0.012]} pos={[0.01, 0, 0.008]} rot={[0, 0, -0.6]} c="#ffffff" />}
              <B s={[0.3, 0.03, 0.01]} pos={[0.26, 0, 0]} c="#b7bcc7" />
            </group>); })}
        </group>
      </group>
    </Key>
  );
};

/* ---------- Tanque de agua con canilla (venta de AySA, sin marca) ---------- p: drip (at) */
export const Water: React.FC<P> = ({ t, p }) => (
  <Key>
    <group>
      {[[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].map(([x, z], j) => <B key={j} s={[0.06, 1.0, 0.06]} pos={[x, 0.5, z]} c="#6b7380" />)}
      <B s={[0.62, 0.05, 0.62]} pos={[0, 1.0, 0]} c="#59606c" />
      <Cyl r={0.36} h={0.62} pos={[0, 1.34, 0]} c="#4aa6d8" seg={12} />
      <Cyl r={0.38} r2={0.04} h={0.2} pos={[0, 1.75, 0]} c="#3a86b2" seg={12} />
      <Cyl r={0.035} h={0.3} pos={[0.28, 1.12, 0.22]} rot={[0, 0, PI / 2]} c="#9aa3b1" seg={8} />
      <Cyl r={0.035} h={0.1} pos={[0.42, 1.08, 0.22]} c="#9aa3b1" seg={8} />
      {p.drip !== undefined && t >= p.drip && [0, 1, 2].map((j) => {
        const u = (((t - p.drip) * 1.3 + j / 3) % 1); const y = 1.0 - u * 0.95;
        return <mesh key={j} position={[0.42, y, 0.22]}><sphereGeometry args={[0.035, 6, 5]} /><Mat c="#8fd6ff" e="#4aa6d8" ei={0.6} /></mesh>;
      })}
      <Cyl r={0.16} h={0.02} pos={[0.42, 0.01, 0.22]} c="#4aa6d8" seg={14} />
    </group>
  </Key>
);

/* ---------- Edificios genéricos (sin texto ni escudo) ---------- */
export const Bank: React.FC<P> = () => {
  const stone = '#cfc7b6', stone2 = '#b7ae9b';
  const pedi = React.useMemo(() => { const s = new THREE.Shape(); s.moveTo(-1.15, 0); s.lineTo(1.15, 0); s.lineTo(0, 0.42); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }); }, []);
  return (
    <Key>
      <group>
        <B s={[2.5, 0.1, 1.5]} pos={[0, 0.05, 0]} c={stone2} />
        <B s={[2.35, 0.1, 1.4]} pos={[0, 0.15, -0.02]} c={stone} />
        <B s={[2.2, 0.1, 1.3]} pos={[0, 0.25, -0.04]} c={stone2} />
        <B s={[2.0, 1.25, 0.8]} pos={[0, 0.92, -0.3]} c="#a59c88" />
        {[-0.85, -0.51, -0.17, 0.17, 0.51, 0.85].map((x) => <Cyl key={x} r={0.08} h={1.2} pos={[x, 0.9, 0.3]} c={stone} seg={10} />)}
        <B s={[0.36, 0.7, 0.04]} pos={[0, 0.65, 0.11]} c="#3b3326" />
        <B s={[2.3, 0.18, 1.3]} pos={[0, 1.59, -0.05]} c={stone2} />
        <mesh geometry={pedi} position={[0, 1.68, 0.05]}><Mat c={stone} /></mesh>
        <B s={[1.9, 0.3, 0.7]} pos={[0, 1.6, -0.35]} c={stone} />
      </group>
    </Key>
  );
};
export const Treasury: React.FC<P> = () => (
  <Key>
    <group>
      <B s={[1.5, 0.1, 1.1]} pos={[0, 0.05, 0]} c="#7c8698" />
      <B s={[1.36, 1.45, 0.95]} pos={[0, 0.8, 0]} c="#8e99ab" />
      <B s={[1.46, 0.1, 1.04]} pos={[0, 1.57, 0]} c="#6f798a" />
      {[0, 1].map((r) => [-0.4, 0, 0.4].map((x) => <B key={r + '' + x} s={[0.24, 0.3, 0.03]} pos={[x, 1.25 - r * 0.42, 0.48]} c="#2c3a52" e="#4a6a9a" ei={0.25} />))}
      <B s={[0.32, 0.5, 0.03]} pos={[0, 0.35, 0.48]} c="#3b3326" />
    </group>
  </Key>
);

/* ---------- Vía con carrito entre dos edificios ----------
   p: x [a, b] (extremos de la vía), z, legs: [[t, x], ...] posición del carrito, cargo: [[tIni, 'pesos'|'usd'], ...] */
export const Rail: React.FC<P> = ({ t, p }) => {
  const [a, b] = p.x ?? [-1, 1]; const z = p.z ?? 0.7; const x = curve(p.legs ?? [[0, a]], t);
  let cargo = 'pesos'; for (const [t0, c] of p.cargo ?? []) if (t >= t0) cargo = c;
  return (
    <group>
      <Key>
        {[-0.14, 0.14].map((dz) => <B key={dz} s={[b - a + 0.6, 0.03, 0.03]} pos={[(a + b) / 2, 0.035, z + dz]} c="#8f9aa6" />)}
        {Array.from({ length: Math.round((b - a + 0.6) / 0.22) }, (_, j) => <B key={j} s={[0.06, 0.02, 0.4]} pos={[a - 0.3 + 0.11 + j * 0.22, 0.012, z]} c="#4a3c2e" />)}
        <group position={[x, 0, z]}>
          {[-0.17, 0.17].map((dx) => [-0.14, 0.14].map((dz) => <Cyl key={dx + '' + dz} r={0.05} h={0.04} pos={[dx, 0.08, dz]} rot={[PI / 2, 0, 0]} c="#1c2026" seg={10} />))}
          <B s={[0.5, 0.05, 0.36]} pos={[0, 0.14, 0]} c="#596579" />
          {cargo === 'pesos'
            ? [0, 1, 2].map((j) => <group key={j} position={[0, 0.165 + j * 0.07, 0]}><B s={[0.4, 0.065, 0.26]} pos={[0, 0.0325, 0]} c="#7fc4e8" /><B s={[0.08, 0.067, 0.262]} pos={[0, 0.0325, 0]} c="#efe6cf" /></group>)
            : <group position={[0, 0.165, 0]}><B s={[0.4, 0.2, 0.26]} pos={[0, 0.1, 0]} c={BLK[3].c} /><B s={[0.41, 0.06, 0.27]} pos={[0, 0.1, 0]} c="#efe6cf" /></group>}
        </group>
      </Key>
    </group>
  );
};

/* ---------- Reloj de calle sin números ---------- p: spin (at) */
export const Clock: React.FC<P> = ({ t, p }) => {
  const s = p.spin !== undefined && t >= p.spin ? (t - p.spin) : 0;
  return (
    <Key>
      <group>
        <B s={[0.36, 0.08, 0.36]} pos={[0, 0.04, 0]} c="#2a2e36" />
        <Cyl r={0.045} h={1.5} pos={[0, 0.75, 0]} c="#2a2e36" seg={8} />
        <group position={[0, 1.75, 0]}>
          <Cyl r={0.3} h={0.1} rot={[PI / 2, 0, 0]} c="#2a2e36" seg={20} />
          <Cyl r={0.26} h={0.02} pos={[0, 0, 0.055]} rot={[PI / 2, 0, 0]} c="#f2efe6" seg={20} />
          {Array.from({ length: 12 }, (_, j) => <B key={j} s={[0.02, 0.05, 0.01]} pos={[Math.sin((j * PI) / 6) * 0.21, Math.cos((j * PI) / 6) * 0.21, 0.07]} rot={[0, 0, -(j * PI) / 6]} c="#5a5e66" />)}
          <group position={[0, 0, 0.075]} rotation={[0, 0, -s * 5]}><B s={[0.025, 0.2, 0.01]} pos={[0, 0.09, 0]} c="#20242c" /></group>
          <group position={[0, 0, 0.08]} rotation={[0, 0, -s * 0.9 - 1]}><B s={[0.035, 0.13, 0.01]} pos={[0, 0.06, 0]} c="#20242c" /></group>
        </group>
      </group>
    </Key>
  );
};

/* ---------- Caja fuerte del Banco Central con las reservas (fajos verdes) ----------
   p: open [at, dur], out: at (un fajo sale rodando en un carrito hacia afuera), take (cuántos fajos de arriba se van con él) */
export const Safe: React.FC<P> = ({ t, p }) => {
  const W = 1.9, H = 1.75, D = 1.2;
  const op = p.open ? eio((t - p.open[0]) / (p.open[1] ?? 0.8)) : 1;
  const out = p.out !== undefined ? eio((t - p.out) / 1.3) : 0;
  const take = p.take ?? 3; const gone = p.out !== undefined && t >= p.out;
  const bricks: V3[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) bricks.push([-0.5 + c * 0.5, 0.08 + r * 0.22, 0]);
  return (
    <group>
      <Key>
        <B s={[W, 0.08, D]} pos={[0, 0.04, 0]} c="#3c4552" />
        <B s={[W, 0.08, D]} pos={[0, H - 0.04, 0]} c="#3c4552" />
        <B s={[0.12, H, D]} pos={[-W / 2 + 0.06, H / 2, 0]} c="#46505e" />
        <B s={[0.12, H, D]} pos={[W / 2 - 0.06, H / 2, 0]} c="#46505e" />
        <B s={[W, H, 0.1]} pos={[0, H / 2, -D / 2 + 0.05]} c="#252b34" />
        <B s={[W + 0.1, 0.12, D + 0.06]} pos={[0, H + 0.06, 0]} c="#525d6d" />
        {/* puerta circular con bisagra a la izquierda */}
        <group position={[-W / 2, H / 2, D / 2 + 0.02]} rotation={[0, -op * 1.9, 0]}>
          <group position={[0.8, 0, 0.09]}>
            <Cyl r={0.78} h={0.18} rot={[PI / 2, 0, 0]} c="#6a7584" seg={22} />
            <Cyl r={0.6} h={0.04} pos={[0, 0, 0.1]} rot={[PI / 2, 0, 0]} c="#7d8898" seg={22} />
            <Cyl r={0.08} h={0.12} pos={[0, 0, 0.16]} rot={[PI / 2, 0, 0]} c="#c9ced8" seg={10} />
            {[0, 1, 2].map((j) => <B key={j} s={[0.05, 0.62, 0.04]} pos={[0, 0, 0.2]} rot={[0, 0, (j * PI) / 3]} c="#c9ced8" />)}
          </group>
        </group>
        {bricks.map((q, j) => {
          const top = j >= bricks.length - take && gone; if (top) return null;
          return <group key={j} position={q}><B s={[0.44, 0.2, 0.7]} pos={[0, 0.1, 0]} c={BLK[3].c} /><B s={[0.445, 0.2, 0.08]} pos={[0, 0.1, 0]} c="#efe6cf" /></group>;
        })}
      </Key>
      {/* carrito con los fajos que salen: va por el piso, de la boca de la caja hacia la derecha */}
      {gone && (() => { const x = lerp(0.0, 1.9, out), z = lerp(0.35, 1.0, out); return (
        <Key>
          <group position={[x, 0, z]}>
            {[-0.2, 0.2].map((dx) => [-0.16, 0.16].map((dz) => <Cyl key={dx + '' + dz} r={0.05} h={0.04} pos={[dx, 0.05, dz]} rot={[PI / 2, 0, 0]} c="#1c2026" seg={10} />))}
            <B s={[0.6, 0.05, 0.42]} pos={[0, 0.11, 0]} c="#596579" />
            {Array.from({ length: take }, (_, j) => <group key={j} position={[0, 0.135 + j * 0.13, 0]}><B s={[0.44, 0.13, 0.34]} pos={[0, 0.065, 0]} c={BLK[3].c} /><B s={[0.08, 0.132, 0.342]} pos={[0, 0.065, 0]} c="#efe6cf" /></group>)}
          </group>
        </Key>); })()}
    </group>
  );
};

export const EXTRA = { vault: Vault, stack: Stack, suit: Suit, calc: Calc, easel: Easel, scale: Scale, checklist: Checklist, water: Water,
  bank: Bank, treasury: Treasury, rail: Rail, clock: Clock, safe: Safe };
