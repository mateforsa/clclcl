import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp } from '../../src/kit/math';

// Look propio: estudio violeta oscuro de producto (piso con grilla tenue, pared de fondo en degradé) y un aparatito low-poly
// colgado de un llavero: cuerpo lila, pantalla con un avatar simple (gota cian con dos puntos), sensor de huella, cámaras y
// etiqueta de precio en blanco (sin texto 3D: cifras y nombres solo en placas 2D). Sin logos ni caras humanas.
// Todo entra creciendo (In) o con fundido; nada de pop. Nada atraviesa nada: lo que se junta se frena antes de tocarse.
// QC (solo en el bundle de control, nunca en el render): con window.__QCF todo lo que no es el mundo se pinta magenta plano
// y se apaga el velo, para medir la banda de placas (y 1240-1460) y la franja de subtítulos.
// Velo `Shade` (de litio-pileta-salar): pegado a la cámara, oscurece el tercio superior (franja de subtítulos 290-390).
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = ({ c, e, ei, o }) =>
  qc() ? <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} /> : <M c={c} e={e} ei={ei} o={o} />;
const Bx: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>);
const Cy: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 12, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>);
const Sp: React.FC<{ r: number; pos?: V3; s?: V3; c: string; e?: string; ei?: number; o?: number; d?: number }> = ({ r, pos, s, c, e, ei, o, d = 1 }) => (
  <mesh position={pos} scale={s}><icosahedronGeometry args={[r, d]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>);
const Tor: React.FC<{ r: number; tube: number; pos?: V3; rot?: V3; arc?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, tube, pos, rot, arc = PI * 2, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><torusGeometry args={[r, tube, 6, 20, arc]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>);
/** entrada sin rebote: crece de 0 a 1 en `d` s desde `at` */
const In = (t: number, at = -9, d = 0.45) => Math.max(0.001, eo((t - at) / d));
const curve = (kf: [number, number][], t: number) => {
  if (!kf.length) return 0; if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};

export const LILAC = '#c9b8ff', LILAC2 = '#9c86f0', CYAN = '#27e0d8', MAG = '#ff3ea5', GOLD = '#ffb52e', STEEL = '#c9cfd6', INK = '#0d0a24';

/* ---------- Velo pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 600, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 420 ? 1 : 1 - clamp((px - 420) / (y1 - 420)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(8,5,22,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'charmshade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  ([[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]] as [number, number][]).forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo: estudio violeta ---------- */
export const World: React.FC<P> = ({ p }) => {
  const wall = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, H, 0, 0);
    [[0, '#3a2486'], [0.25, '#241659'], [0.6, '#140a2e'], [1, '#080414']].forEach(([f, c]) => gr.addColorStop(f as number, c as string));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }, 64, 512, 'charmwall');
  const floor = useTex((g, W, H) => {
    g.fillStyle = '#1b1142'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(107,60,255,.45)'; g.lineWidth = 2;
    for (let i = 0; i <= W; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); }
  }, 1024, 1024, 'charmfloor');
  return (
    <group>
      <fog attach="fog" args={['#140a2e', 9, 22]} />
      <mesh position={[0, 6, -4]}><planeGeometry args={[16, 14]} /><meshBasicMaterial map={wall} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.001, 2]}><planeGeometry args={[16, 12]} /><meshStandardMaterial map={floor} roughness={0.9} /></mesh>
      <hemisphereLight args={['#d8ccff', '#2a1a55', 0.65]} />
      <directionalLight position={[-3, 5, 5]} intensity={0.9} color="#fff4ea" />
      <pointLight position={[2, 2.5, 2]} intensity={6} distance={8} color={CYAN} />
      <pointLight position={[-2, 2, 1.5]} intensity={5} distance={8} color={MAG} />
      {!qc() && <Shade />}
    </group>
  );
};

/* ---------- Aparato: el Muse Charm genérico. Origen = punto de cuelgue (arriba del aro). ----------
   p: swing (amplitud en rad), screen 'avatar'|'off'|'cart'|'talk', talk (t desde que habla), finger (t del toque),
   cams (t de cámaras encendidas), tag (mostrar etiqueta), keys (mostrar llavero), tagIn (t en que entra la etiqueta) */
const Avatar: React.FC<{ t: number; talk?: number; s?: number }> = ({ t, talk, s = 1 }) => {
  const b = Math.sin(t * 2.4) * 0.012; const tk = talk !== undefined && t > talk ? 1 + Math.abs(Math.sin((t - talk) * 9)) * 0.12 : 1;
  return (
    <group position={[0, b, 0]} scale={[s, s * tk, s]}>
      <Sp r={0.13} s={[1, 0.9, 0.45]} c={CYAN} e={CYAN} ei={0.55} />
      <Sp r={0.022} pos={[-0.045, 0.02, 0.055]} c={INK} d={0} />
      <Sp r={0.022} pos={[0.045, 0.02, 0.055]} c={INK} d={0} />
    </group>
  );
};
export const Charm: React.FC<P> = ({ t, p }) => {
  const sw = (p.swing ?? 0.12) * Math.sin(t * 2.2 + (p.ph ?? 0));
  const k = In(t, p.inAt, 0.5);
  const screen = p.screen ?? 'avatar';
  const fg = p.finger !== undefined ? clamp((t - p.finger) / 0.3) * (1 - clamp((t - p.finger - 1.6) / 0.4)) : 0;
  const cm = p.cams !== undefined ? clamp((t - p.cams) / 0.3) : 0;
  const ti = p.tagIn !== undefined ? In(t, p.tagIn, 0.45) : 1;
  const tagSw = Math.sin(t * 2.6 + 0.8) * 0.18;
  return (
    <group scale={k}>
      <group rotation={[0, 0, sw]}>
        {p.keys !== false && <group>
          <Tor r={0.13} tube={0.018} pos={[0, 0, 0]} rot={[0, PI / 2.6, 0]} c={STEEL} />
          <group position={[0, -0.13, 0]} rotation={[0, 0, 0.5 + Math.sin(t * 2.9) * 0.15]}>
            <group position={[0.02, -0.24, 0.02]} rotation={[0, 0, 0.15]}>
              <Cy r={0.06} h={0.03} pos={[0, 0.1, 0]} rot={[PI / 2, 0, 0]} c={GOLD} e={GOLD} ei={0.15} />
              <Bx s={[0.035, 0.24, 0.02]} pos={[0, -0.03, 0]} c={GOLD} e={GOLD} ei={0.15} />
              <Bx s={[0.05, 0.03, 0.02]} pos={[0.035, -0.1, 0]} c={GOLD} e={GOLD} ei={0.15} />
            </group>
          </group>
        </group>}
        <Bx s={[0.05, 0.16, 0.05]} pos={[0, -0.2, 0]} c={STEEL} />
        <group position={[0, -0.72, 0]}>
          <Bx s={[0.76, 0.86, 0.22]} c={LILAC} />
          <Bx s={[0.68, 0.94, 0.18]} c={LILAC} />
          <Bx s={[0.84, 0.78, 0.18]} c={LILAC} />
          <Bx s={[0.62, 0.58, 0.02]} pos={[0, 0.08, 0.11]} c={INK} e={screen === 'off' ? undefined : '#1d2b6e'} ei={0.6} />
          {screen === 'avatar' && <group position={[0, 0.07, 0.15]}><Avatar t={t} /></group>}
          {screen === 'talk' && <group position={[0, 0.07, 0.15]}><Avatar t={t} talk={p.talk ?? 0} /></group>}
          {screen === 'cart' && <group position={[0, 0.06, 0.13]}>
            <Bx s={[0.26, 0.13, 0.02]} pos={[0, 0.03, 0]} c={CYAN} e={CYAN} ei={0.6} />
            <Bx s={[0.04, 0.08, 0.02]} pos={[-0.15, 0.11, 0]} rot={[0, 0, 0.5]} c={CYAN} e={CYAN} ei={0.6} />
            <Cy r={0.03} h={0.02} pos={[-0.08, -0.08, 0]} rot={[PI / 2, 0, 0]} c={CYAN} e={CYAN} ei={0.6} />
            <Cy r={0.03} h={0.02} pos={[0.08, -0.08, 0]} rot={[PI / 2, 0, 0]} c={CYAN} e={CYAN} ei={0.6} />
          </group>}
          {/* sensor de huella */}
          <Cy r={0.07} h={0.02} pos={[0, -0.31, 0.105]} rot={[PI / 2, 0, 0]} c={fg > 0 ? CYAN : LILAC2} e={fg > 0 ? CYAN : undefined} ei={fg * 1.2} />
          {fg > 0 && <Tor r={0.1 + fg * 0.06} tube={0.008} pos={[0, -0.31, 0.12]} c={CYAN} e={CYAN} ei={1} o={fg * 0.9} />}
          {/* cámaras adelante */}
          <Cy r={0.03} h={0.02} pos={[0.24, 0.31, 0.105]} rot={[PI / 2, 0, 0]} c="#0a0a14" e={cm > 0 ? MAG : undefined} ei={cm} />
          {p.back && <Cy r={0.04} h={0.02} pos={[-0.22, 0.25, -0.115]} rot={[PI / 2, 0, 0]} c="#0a0a14" e={cm > 0 ? MAG : undefined} ei={cm} />}
        </group>
        {p.tag && <group position={[0.36, -0.36, 0.1]} rotation={[0, 0, tagSw]} scale={ti * (p.tagS ?? 1)}>
          <Cy r={0.004} h={0.22} pos={[0.05, -0.1, 0]} rot={[0, 0, 0.45]} c="#f4f0e6" />
          <group position={[0.12, -0.35, 0]} rotation={[0, 0, 0.25]}>
            <Bx s={[0.2, 0.3, 0.012]} c={p.tagC ?? '#f4f0e6'} e={p.tagC ?? undefined} ei={0.3} />
            <Bx s={[0.14, 0.1, 0.012]} pos={[0, 0.17, 0]} rot={[0, 0, PI / 4]} c={p.tagC ?? '#f4f0e6'} />
            <Cy r={0.022} h={0.02} pos={[0, 0.13, 0]} rot={[PI / 2, 0, 0]} c={INK} />
            {[0, -0.06, -0.11].map((y, i) => <Bx key={i} s={[i === 0 ? 0.13 : 0.09, 0.022, 0.014]} pos={[0, y, 0.002]} c={GOLD} />)}
          </group>
        </group>}
      </group>
    </group>
  );
};

/* ---------- Gancho: clavito del que cuelga el llavero ---------- */
export const Hook: React.FC<P> = ({ t, p }) => (
  <group scale={In(t, p.inAt)}>
    <Bx s={[0.5, 0.06, 0.06]} pos={[0, 0.1, -0.1]} c="#2d1a6e" />
    <Cy r={0.02} h={0.22} pos={[0, 0.07, 0]} rot={[PI / 2, 0, 0]} c={STEEL} />
  </group>);

/* ---------- Bolsillo de jean (plano de fondo, el aparato queda delante) ---------- */
export const Pocket: React.FC<P> = ({ t, p }) => (
  <group scale={In(t, p.inAt)}>
    <Bx s={[1.2, 1.05, 0.08]} c="#2f4f8f" />
    <Bx s={[0.95, 0.7, 0.04]} pos={[0, -0.12, 0.06]} c="#3a5fa8" />
    <Bx s={[0.95, 0.03, 0.05]} pos={[0, 0.23, 0.09]} c={GOLD} />
    <Bx s={[0.9, 0.02, 0.05]} pos={[0, -0.46, 0.09]} c={GOLD} />
  </group>);

/* ---------- Ondas (5G, voz, alerta): arcos que salen y se desvanecen ---------- */
export const Waves: React.FC<P> = ({ t, p }) => {
  const at = p.at ?? 0; const n = p.n ?? 3; const c = p.c ?? CYAN;
  return (<group rotation={[0, 0, p.rz ?? 0]}>{Array.from({ length: n }, (_, i) => {
    const ph = ((t - at) * 0.9 + i / n) % 1; if (t < at + (i / n) / 0.9 * 0) return null; const vis = t >= at ? 1 : 0;
    return <Tor key={i} r={0.15 + ph * (p.r ?? 0.45)} tube={0.018} rot={[0, 0, PI / 4]} arc={PI / 2} c={c} e={c} ei={1} o={vis * (1 - ph) * 0.95 + 0.001} />; })}</group>);
};

/* ---------- Teléfono bloqueado con candado ---------- */
export const Phone: React.FC<P> = ({ t, p }) => (
  <group scale={In(t, p.inAt)}>
    <Bx s={[0.62, 1.2, 0.07]} c="#22223a" />
    <Bx s={[0.54, 1.06, 0.01]} pos={[0, 0, 0.04]} c="#0b0b18" e="#1a1a3a" ei={0.5} />
    <group position={[0, 0.05, 0.06]}>
      <Bx s={[0.2, 0.16, 0.03]} pos={[0, -0.04, 0]} c={GOLD} e={GOLD} ei={0.3} />
      <Tor r={0.065} tube={0.016} pos={[0, 0.05, 0]} arc={PI} c={GOLD} e={GOLD} ei={0.3} />
    </group>
  </group>);

/* ---------- Tienda genérica (sin cartel con texto) ---------- */
export const Store: React.FC<P> = ({ t, p }) => {
  const k = In(t, p.inAt, 0.5);
  return (
    <group scale={[1, k, 1]}>
      <Bx s={[2.2, 1.3, 0.9]} pos={[0, 0.65, 0]} c="#3a2a7a" />
      <Bx s={[1.6, 0.8, 0.02]} pos={[0, 0.55, 0.46]} c="#7fe7ff" e="#2a8fb0" ei={0.6} o={0.85} />
      <Bx s={[0.02, 0.8, 0.03]} pos={[0, 0.55, 0.47]} c="#2d1a6e" />
      <Bx s={[2.3, 0.08, 1.1]} pos={[0, 1.3, 0.1]} c={MAG} e={MAG} ei={0.35} />
      {[-0.5, 0, 0.5].map((x, i) => <Bx key={i} s={[0.3, 0.06, 0.2]} pos={[x, 0.3, 0.2]} c={LILAC2} />)}
    </group>);
};

/* ---------- Cajita de envío ---------- */
export const Parcel: React.FC<P> = ({ t, p }) => {
  const k = In(t, p.inAt); const y = p.from !== undefined ? curve([[p.inAt ?? 0, p.from], [(p.inAt ?? 0) + 0.6, 0]], t) : 0;
  return (<group position={[0, y, 0]} scale={k}>
    <Bx s={[0.5, 0.36, 0.4]} pos={[0, 0.18, 0]} c="#c8955a" />
    <Bx s={[0.08, 0.37, 0.41]} pos={[0, 0.18, 0]} c="#e8c78e" />
  </group>);
};

/* ---------- Barras de precio: rango estimado (banda) y precio real ----------
   p.k metros por dólar; p.range [lo, hi, at]; p.real [v, at, dur]; p.extra [at] resalta lo que supera hi */
export const Price: React.FC<P> = ({ t, p }) => {
  const K = p.k ?? 0.005; const [lo, hi, rAt] = p.range ?? [100, 200, 0];
  const rk = clamp((t - rAt) / 0.6);
  const real = p.real; const rv = real ? real[0] * eio(clamp((t - real[1]) / (real[2] ?? 0.8))) : 0;
  const ex = p.extra !== undefined ? clamp((t - p.extra) / 0.4) : 0;
  return (<group>
    <Bx s={[0.7, 0.04, 0.7]} pos={[-0.45, 0.02, 0]} c="#2d1a6e" />
    <Bx s={[0.6, Math.max(0.001, lo * K * rk), 0.5]} pos={[-0.45, (lo * K * rk) / 2 + 0.04, 0]} c="#3a2a7a" o={0.7} />
    <Bx s={[0.6, Math.max(0.001, (hi - lo) * K * rk), 0.5]} pos={[-0.45, lo * K + ((hi - lo) * K * rk) / 2 + 0.04, 0]} c={LILAC2} e={LILAC2} ei={0.25} />
    {real && <>
      <Bx s={[0.7, 0.04, 0.7]} pos={[0.45, 0.02, 0]} c="#2d1a6e" />
      <Bx s={[0.6, Math.max(0.001, Math.min(rv, hi) * K), 0.5]} pos={[0.45, (Math.min(rv, hi) * K) / 2 + 0.04, 0]} c={GOLD} e={GOLD} ei={0.2} />
      {rv > hi && <Bx s={[0.6, (rv - hi) * K, 0.5]} pos={[0.45, hi * K + ((rv - hi) * K) / 2 + 0.04, 0]} c={ex > 0 ? MAG : GOLD} e={ex > 0 ? MAG : GOLD} ei={0.2 + ex * 0.5} />}
      {ex > 0 && <Bx s={[1.7, 0.015, 0.02]} pos={[0, hi * K + 0.04, 0.3]} c="#ffffff" e="#ffffff" ei={0.6} o={ex} />}
    </>}
  </group>);
};

/* ---------- Juguete de huevo con pantallita y tres botones (genérico) ---------- */
export const Egg: React.FC<P> = ({ t, p }) => {
  const k = In(t, p.inAt); const sw = Math.sin(t * 2.0 + 1.3) * 0.08;
  return (<group scale={k} rotation={[0, 0, sw]}>
    <Sp r={0.42} s={[0.95, 1.15, 0.55]} c={p.c ?? '#ff8fc8'} d={1} />
    <Bx s={[0.4, 0.34, 0.02]} pos={[0, 0.06, 0.23]} c="#c9e6b0" e="#4a6a3a" ei={0.3} />
    <group position={[0, 0.07, 0.25]}><Avatar t={t} s={0.6} /></group>
    {[-0.12, 0, 0.12].map((x, i) => <Cy key={i} r={0.035} h={0.03} pos={[x, -0.22, 0.2]} rot={[PI / 2, 0, 0]} c={GOLD} />)}
  </group>);
};

/* ---------- Aro luminoso en el piso ---------- */
export const Glow: React.FC<P> = ({ t, p }) => {
  const k = In(t, p.inAt, 0.5); const c = p.c ?? CYAN;
  return (<group scale={[k, 1, k]}>
    <Tor r={p.r ?? 0.7} tube={0.02} rot={[-PI / 2, 0, 0]} c={c} e={c} ei={1} />
    <Tor r={(p.r ?? 0.7) * 0.82} tube={0.012} rot={[-PI / 2, 0, 0]} c={c} e={c} ei={0.7} />
  </group>);
};

/* ---------- Chispas de IA (cristales que orbitan, sin cruzar el aparato) ---------- */
export const Sparks: React.FC<P> = ({ t, p }) => {
  const k = In(t, p.inAt); const R = p.r ?? 0.75;
  return (<group scale={k}>{Array.from({ length: 5 }, (_, i) => { const a = t * 0.8 + (i / 5) * PI * 2;
    return <Sp key={i} r={0.05} d={0} pos={[Math.cos(a) * R, Math.sin(a * 1.3) * 0.15, Math.sin(a) * R * 0.5 - 0.3]} c={i % 2 ? CYAN : MAG} e={i % 2 ? CYAN : MAG} ei={0.8} />; })}</group>);
};

export const EXTRA = { world: World, charm: Charm, hook: Hook, pocket: Pocket, waves: Waves, phone: Phone, store: Store, parcel: Parcel, price: Price, egg: Egg, glow: Glow, sparks: Sparks };
