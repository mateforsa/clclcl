import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp } from '../../src/kit/math';

// Look: salón oscuro (mismo mundo que depositos-dolares-record-44000). Imagen que abre y cierra: 100 muñequitos, 3 dorados (los que pagan).
// Servicios de IA = orbes genéricos sobre pedestal (sin marcas ni texto). Sin carteles 3D, sin logos, sin caras.
// Personas: muñecos SIN rasgos (cabeza lisa, sin ojos), adultos y chicos a la misma escala dentro de cada plano.
// Sin carteles 3D con texto, sin logos. Nombres y cifras solo en placas 2D.
// La franja de subtítulos (y 290-390 px) siempre queda oscura: `Shade` (de litio-pileta-salar) es un velo pegado a la cámara.
// QC (solo en el bundle de control, nunca en el render): window.__QCF pinta los objetos clave en magenta plano.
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
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 12, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
/** curva por tramos [[t, v], ...] con easing: continua, sin saltos */
const curve = (kf: [number, number][], t: number) => {
  if (!kf.length) return 0; if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};
const mix = (a: string, b: string, k: number) => (k <= 0 ? a : k >= 1 ? b : '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString());

export const BILL = '#4f9a5a', BILL2 = '#3c7c47', BAND = '#efe6cf', GOLD = '#ffb52e', GRAY = '#5b606c', GRAYS = '#767b86';

/* ---------- Velo oscuro pegado a la cámara: tercio superior oscuro, la franja de subtítulos nunca queda clara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 620, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 440 ? 1 : 1 - clamp((px - 440) / (y1 - 440)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(6,9,16,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'canasta-shade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo: comedor de noche (o calle abierta con niebla para las dos rutas) ----------
   p: open (sin pared: las rutas se pierden en la niebla), lamp [x,z], shadeY, shadeA */
export const World: React.FC<P> = ({ p }) => {
  const floor = useTex((g, W, H) => {
    g.fillStyle = '#3a3430'; g.fillRect(0, 0, W, H); const n = 16;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#3f3833' : '#352f2b'; g.fillRect((i * W) / n + 2, (j * H) / n + 2, W / n - 4, H / n - 4); }
  }, 512, 512, 'canasta-piso');
  const street = useTex((g, W, H) => {
    g.fillStyle = '#2a2d33'; g.fillRect(0, 0, W, H); g.fillStyle = '#30343b';
    for (let i = 0; i < 40; i++) g.fillRect(0, (i * H) / 40, W, 2);
  }, 256, 512, 'canasta-calle');
  const lamp: [number, number] = p.lamp ?? [0, 0.6];
  return (
    <group>
      <ambientLight intensity={p.open ? 0.5 : 0.3} color="#a9b8d6" />
      <pointLight position={[lamp[0], 3.6, lamp[1]]} intensity={30} color="#ffd9a8" distance={10} />
      {p.open ? <>
        <fog attach="fog" args={['#0d1220', 3.5, 9.5]} />
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 1.0]}><planeGeometry args={[9, 9.4]} /><meshStandardMaterial map={street} roughness={0.95} /></mesh>
        <mesh position={[0, 4, -3.7]}><planeGeometry args={[9, 8]} /><meshBasicMaterial color="#0d1220" toneMapped={false} fog={false} /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[4.35 * sd, 4, 0]} rotation={[0, -sd * PI / 2, 0]}><planeGeometry args={[9, 8]} /><meshBasicMaterial color="#0d1220" toneMapped={false} fog={false} /></mesh>)}
      </> : <>
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial map={floor} roughness={0.9} /></mesh>
        <B s={[14, 8, 0.2]} pos={[0, 4, -3.4]} c="#1d3340" />
        <B s={[14, 0.22, 0.1]} pos={[0, 0.11, -3.27]} c="#152530" />
        <B s={[14, 0.06, 0.06]} pos={[0, 1.05, -3.27]} c="#28465a" />
        {[-1, 1].map((sd) => <B key={sd} s={[0.2, 8, 10]} pos={[4.6 * sd, 4, 1.4]} c="#182c38" />)}
      </>}
      {!p.noShade && <Shade y1={p.shadeY ?? 620} a={p.shadeA ?? 0.92} />}
    </group>
  );
};

/* ---------- Muñeco sin rasgos ----------
   p: shirt, pants, skin, hair, seq [[t, pose]...] (idle|hold|wave|cheer|walk; transiciones suaves de 0,35 s),
   gray (at: pasa a gris en 0,4 s), dim (at: se apaga), glow (at: la remera brilla), tie, helmet, apron, chef, fajo (lleva fajo en las manos),
   go: { at, v, wf } avanza hacia +z local a velocidad v (arranque suave) */
type Pose = { aL: V3; aR: V3; walk: number };
const POSES: Record<string, Pose> = {
  idle: { aL: [0, 0, -0.1], aR: [0, 0, 0.1], walk: 0 },
  hold: { aL: [-1.0, 0, -0.22], aR: [-1.0, 0, 0.22], walk: 0 },
  wave: { aL: [0, 0, -0.1], aR: [0, 0, 2.5], walk: 0 },
  cheer: { aL: [0, 0, -2.5], aR: [0, 0, 2.5], walk: 0 },
  walk: { aL: [0, 0, -0.1], aR: [0, 0, 0.1], walk: 1 },
};
const poseAt = (seq: [number, string][], t: number): Pose => {
  let cur = POSES[seq[0][1]];
  for (let i = 1; i < seq.length; i++) { const k = eio((t - seq[i][0]) / 0.35); if (k <= 0) break; const nx = POSES[seq[i][1]];
    cur = { aL: cur.aL.map((v, j) => lerp(v, nx.aL[j], k)) as V3, aR: cur.aR.map((v, j) => lerp(v, nx.aR[j], k)) as V3, walk: lerp(cur.walk, nx.walk, k) }; }
  return cur;
};
/** distancia recorrida con arranque suave (0,4 s de aceleración) */
const ramp = (t: number, at: number) => { const u = t - at; if (u <= 0) return 0; return u < 0.4 ? (u * u) / 0.8 : u - 0.2; };
export const Fig: React.FC<P> = ({ t, p }) => {
  const g = p.gray !== undefined ? clamp((t - p.gray) / 0.4) : 0;
  const d = p.dim !== undefined ? clamp((t - p.dim) / 0.5) : 0;
  const tone = (c: string, gc: string) => mix(mix(c, gc, g), '#262a33', d * 0.8);
  const shirt = tone(p.shirt ?? '#2f8fd8', GRAYS), pants = tone(p.pants ?? '#2a3550', GRAY), skin = tone(p.skin ?? '#d9a982', '#8a8e98'), hair = tone(p.hair ?? '#3a2a1a', '#4a4e58');
  const glow = p.glow !== undefined ? clamp((t - p.glow) / 0.3) * 0.55 : 0;
  const seq: [number, string][] = p.seq ?? [[0, p.fajo ? 'hold' : 'idle']];
  const ps = poseAt(seq, t);
  const go = p.go; const dist = go ? ramp(t, go.at) * go.v : 0; const wk = go ? clamp((t - go.at) / 0.4) : ps.walk;
  const ph = go ? dist * (go.wf ?? 14) : t * 9; const w = Math.sin(ph + (p.phase ?? 0)) * wk;
  const sway = Math.sin(t * 2.2 + (p.phase ?? 0));
  const aL: V3 = [ps.aL[0] - w * 0.5, ps.aL[1], ps.aL[2] - sway * 0.02], aR: V3 = [ps.aR[0] + w * 0.5, ps.aR[1], ps.aR[2] + sway * 0.02 + (ps.aR[2] > 2 ? Math.sin(t * 8) * 0.18 : 0)];
  return (
    <Key>
      <group position={[0, Math.abs(w) * 0.03, dist]}>
        {[-1, 1].map((sd) => (
          <group key={sd} position={[0.12 * sd, 0.7, 0]} rotation={[w * 0.55 * sd, 0, 0]}>
            <B s={[0.17, 0.7, 0.19]} pos={[0, -0.35, 0]} c={pants} />
            <B s={[0.18, 0.09, 0.26]} pos={[0, -0.66, 0.04]} c={tone('#1d1a22', '#3a3d45')} />
          </group>))}
        <group position={[0, 0.7, 0]} rotation={[0, 0, sway * 0.012]}>
          <B s={[0.52, 0.62, 0.29]} pos={[0, 0.32, 0]} c={shirt} e={glow ? p.shirt : undefined} ei={glow} />
          {p.tie && <><B s={[0.14, 0.3, 0.02]} pos={[0, 0.46, 0.15]} c={tone('#f2f2f4', GRAYS)} /><B s={[0.06, 0.28, 0.025]} pos={[0, 0.44, 0.163]} c={tone(p.tie, GRAY)} /></>}
          {p.apron && <B s={[0.42, 0.6, 0.02]} pos={[0, 0.2, 0.152]} c={tone(p.apron, GRAY)} />}
          <group position={[-0.33, 0.58, 0]} rotation={aL}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
          <group position={[0.33, 0.58, 0]} rotation={aR}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
          {p.fajo && <group position={[0, 0.31, 0.43]}>
            <B s={[0.46, 0.12, 0.2]} c={BILL} /><B s={[0.1, 0.125, 0.205]} c={BAND} /></group>}
          {p.tool && <group position={[0.33, 0.04, 0.05]}><B s={[0.36, 0.2, 0.14]} pos={[0, -0.1, 0]} c={tone('#c0392b', GRAY)} /><B s={[0.2, 0.03, 0.03]} pos={[0, 0.02, 0]} c={tone('#2a2a2a', GRAY)} /></group>}
          <B s={[0.12, 0.08, 0.12]} pos={[0, 0.66, 0]} c={skin} />
          <group position={[0, 0.86, 0]}>
            <B s={[0.36, 0.36, 0.33]} c={skin} />
            {p.helmet ? <><B s={[0.42, 0.14, 0.38]} pos={[0, 0.2, 0]} c={tone(p.helmet, GRAY)} /><B s={[0.44, 0.03, 0.46]} pos={[0, 0.14, 0.02]} c={tone(p.helmet, GRAY)} /></>
              : p.chef ? <><B s={[0.36, 0.08, 0.34]} pos={[0, 0.2, 0]} c={tone('#f4f4f4', GRAYS)} /><B s={[0.4, 0.2, 0.38]} pos={[0, 0.34, 0]} c={tone('#f4f4f4', GRAYS)} /></>
                : <B s={[0.38, 0.1, 0.35]} pos={[0, 0.19, -0.01]} c={hair} />}
          </group>
        </group>
      </group>
    </Key>
  );
};

/* ---------- Fila de muñecos ---------- p: n, gap, gray [[índice, at]...], dress (tie|mix), fajo */
const SHIRTS = ['#2f8fd8', '#e0703a', '#3fae6a', '#c8475e', '#8a64d6', '#e0b13a', '#2fb5b0', '#d65a9a', '#5c7fe0', '#b8743a'];
export const Row: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 10, gap = p.gap ?? 0.62; const gm: Record<number, number> = {}; (p.gray ?? []).forEach(([i, at]: [number, number]) => (gm[i] = at));
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const per = Math.ceil(n / (p.rows ?? 1)); const r = Math.floor(i / per), c = i % per;
        const x = -((per - 1) * gap) / 2 + c * gap + (r % 2) * gap * 0.5 - ((p.rows ?? 1) > 1 ? gap * 0.25 : 0);
        const tie = p.dress === 'tie';
        return <group key={i} position={[x, 0, -r * (p.rowGap ?? 0.75)]}>
          <Fig t={t} tt={t} p={{ shirt: tie ? ['#dfe7f2', '#cfdcef', '#e9e3d6'][i % 3] : SHIRTS[i % SHIRTS.length], pants: tie ? '#2b3140' : undefined,
            tie: tie ? ['#c0392b', '#2a5db0', '#3a3f4a'][i % 3] : undefined, hair: ['#3a2a1a', '#1f1a17', '#6b4a2a', '#8a7a6a'][i % 4],
            skin: ['#d9a982', '#c48d68', '#e3bb96', '#a8724f'][(i * 3) % 4], gray: gm[i], phase: i * 0.7, fajo: p.fajo }} />
        </group>; })}
    </group>
  );
};

/* ---------- Changuito lleno (a la escala de un muñeco s=1) ---------- */
export const Cart: React.FC<P> = ({ p }) => {
  const steel = '#b9c0c9', W = 0.9, D = 0.55, H = 0.42, y0 = 0.42;
  const goods: [V3, V3, string][] = [
    [[-0.28, 0.1, -0.1], [0.22, 0.3, 0.18], '#e0703a'], [[-0.05, 0.12, 0.08], [0.2, 0.34, 0.16], '#f2d14a'], [[0.2, 0.08, -0.08], [0.24, 0.26, 0.2], '#c8475e'],
    [[0.3, 0.1, 0.12], [0.16, 0.3, 0.14], '#ffffff'], [[-0.3, 0.08, 0.14], [0.18, 0.22, 0.14], '#3fae6a'], [[0.04, 0.3, -0.06], [0.26, 0.12, 0.2], '#8a5a3a']];
  return (
    <Key>
      <group>
        {[[-0.36, -0.2], [0.36, -0.2], [-0.36, 0.2], [0.36, 0.2]].map(([x, z], j) => <group key={j}>
          <Cyl r={0.06} h={0.04} pos={[x, 0.06, z]} rot={[PI / 2, 0, 0]} c="#1d1f24" seg={10} />
          <B s={[0.03, y0 - 0.06, 0.03]} pos={[x, (y0 + 0.06) / 2, z]} c={steel} /></group>)}
        <B s={[W, 0.03, D]} pos={[0, y0, 0]} c={steel} />
        {[-1, 1].map((sd) => <B key={'z' + sd} s={[W, H, 0.025]} pos={[0, y0 + H / 2, sd * D / 2]} c={steel} o={0.55} />)}
        {[-1, 1].map((sd) => <B key={'x' + sd} s={[0.025, H, D]} pos={[sd * W / 2, y0 + H / 2, 0]} c={steel} o={0.55} />)}
        {[-1, 1].map((sd) => <B key={'r' + sd} s={[W + 0.03, 0.03, 0.03]} pos={[0, y0 + H, sd * D / 2]} c={steel} />)}
        <B s={[0.03, 0.3, 0.03]} pos={[W / 2 + 0.1, y0 + H + 0.05, -0.2]} rot={[0, 0, -0.5]} c={steel} />
        <B s={[0.03, 0.3, 0.03]} pos={[W / 2 + 0.1, y0 + H + 0.05, 0.2]} rot={[0, 0, -0.5]} c={steel} />
        <B s={[0.05, 0.05, D]} pos={[W / 2 + 0.17, y0 + H + 0.18, 0]} c="#c0392b" />
        {goods.map(([q, s, c], j) => <B key={'g' + j} s={s} pos={[q[0], y0 + 0.02 + q[1] + s[1] / 2 - 0.1, q[2]]} c={c} />)}
      </group>
    </Key>
  );
};

/* ---------- Mesa con cuatro sillas (escala s=1 del muñeco) ---------- */
export const Table: React.FC<P> = () => {
  const wood = '#8a5a36', wood2 = '#6e4527';
  const chair = (x: number, z: number, ry: number, k: number) => (
    <group key={k} position={[x, 0, z]} rotation={[0, ry, 0]}>
      <B s={[0.44, 0.05, 0.42]} pos={[0, 0.46, 0]} c={wood} />
      {[[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].map(([a, b], j) => <B key={j} s={[0.04, 0.46, 0.04]} pos={[a, 0.23, b]} c={wood2} />)}
      <B s={[0.44, 0.5, 0.04]} pos={[0, 0.73, -0.19]} c={wood} />
    </group>);
  return (
    <Key>
      <group>
        <B s={[1.4, 0.06, 0.9]} pos={[0, 0.76, 0]} c={wood} />
        {[[-0.64, -0.38], [0.64, -0.38], [-0.64, 0.38], [0.64, 0.38]].map(([x, z], j) => <B key={j} s={[0.06, 0.73, 0.06]} pos={[x, 0.365, z]} c={wood2} />)}
        <B s={[0.9, 0.012, 0.5]} pos={[0, 0.795, 0]} c="#e9e2d2" />
        {chair(-0.35, -0.72, 0, 0)}{chair(0.35, -0.72, 0, 1)}{chair(-0.35, 0.72, PI, 2)}{chair(0.35, 0.72, PI, 3)}
        {[[-0.3, 0], [0.3, 0]].map(([x, z], j) => <Cyl key={'p' + j} r={0.13} h={0.03} pos={[x, 0.815, z]} c="#f4f4f4" seg={14} />)}
      </group>
    </Key>
  );
};

/* ---------- Balanza de platillos apoyados (Roberval) ----------
   p: tilt [[t, rad]...] (positivo = baja el platillo derecho), left: 'one' (muñeco con fajo), right: 'family' (2 adultos + 2 chicos + changuito) */
export const Bal: React.FC<P> = ({ t, p }) => {
  const a = curve(p.tilt ?? [[0, 0]], t); const L = 1.3, top = 1.0, post = 0.34, R = 0.66;
  const end = (sd: number): V3 => [sd * L * Math.cos(a), top - sd * L * Math.sin(a), 0];
  const fs = p.fs ?? 0.42;
  return (
    <group>
      <Key>
        <B s={[1.0, 0.14, 0.7]} pos={[0, 0.07, 0]} c="#4a3c2c" />
        <B s={[0.24, top - 0.14, 0.24]} pos={[0, 0.14 + (top - 0.14) / 2, 0]} c="#b8923e" />
        <Cyl r={0.12} h={0.3} pos={[0, top, 0]} rot={[PI / 2, 0, 0]} c="#d8b45a" seg={14} />
        <group position={[0, top, 0.2]} rotation={[0, 0, -a]}><B s={[2 * L + 0.16, 0.09, 0.08]} c="#c9a24a" />
          <B s={[0.06, 0.26, 0.03]} pos={[0, 0.17, 0.02]} c="#2a2e36" /></group>
        <group position={[0, top, -0.2]} rotation={[0, 0, -a]}><B s={[2 * L + 0.16, 0.09, 0.08]} c="#c9a24a" /></group>
      </Key>
      {[-1, 1].map((sd) => { const [x, y] = end(sd); return (
        <group key={sd} position={[x, y, 0]}>
          <Key>
            <B s={[0.1, post, 0.5]} pos={[0, post / 2, 0]} c="#b8923e" />
            <Cyl r={R} r2={R + 0.04} h={0.07} pos={[0, post + 0.035, 0]} c="#d8b45a" seg={24} />
          </Key>
          <group position={[0, post + 0.07, 0]}>
            {sd < 0 && p.left === 'one' && <group scale={fs}><Fig t={t} tt={t} p={{ shirt: '#2f8fd8', fajo: true, phase: 1 }} /></group>}
            {sd > 0 && p.right === 'family' && <>
              <group position={[-0.24, 0, -0.26]} scale={fs}><Fig t={t} tt={t} p={{ shirt: '#e0703a', hair: '#1f1a17', phase: 0.3 }} /></group>
              <group position={[0.24, 0, -0.26]} scale={fs}><Fig t={t} tt={t} p={{ shirt: '#3fae6a', skin: '#c48d68', phase: 2.1 }} /></group>
              <group position={[-0.36, 0, 0.2]} scale={fs * 0.66}><Fig t={t} tt={t} p={{ shirt: '#e0b13a', hair: '#6b4a2a', phase: 1.4 }} /></group>
              <group position={[-0.06, 0, 0.32]} scale={fs * 0.62}><Fig t={t} tt={t} p={{ shirt: '#d65a9a', skin: '#e3bb96', phase: 0.8 }} /></group>
              <group position={[0.3, 0, 0.18]} rotation={[0, -0.5, 0]} scale={fs * 0.62}><Cart t={t} tt={t} p={{}} /></group>
            </>}
          </group>
        </group>); })}
    </group>
  );
};

/* ---------- Columna de fajos que crece desde el piso ---------- p: h (alto final), w, d, grow [at, dur], c */
export const Stack: React.FC<P> = ({ t, p }) => {
  const h = p.h ?? 1, w = p.w ?? 0.62, d = p.d ?? 0.4;
  const k = p.grow ? Math.max(0.001, eo((t - p.grow[0]) / (p.grow[1] ?? 1))) : 1; const hh = h * k;
  const n = Math.max(1, Math.round(h / 0.09));
  return (
    <Key>
      <group>
        <B s={[w, hh, d]} pos={[0, hh / 2, 0]} c={p.c ?? BILL} />
        {Array.from({ length: n }, (_, j) => { const y = ((j + 0.5) * h) / n; if (y > hh - 0.02) return null;
          return <B key={j} s={[w + 0.006, 0.012, d + 0.006]} pos={[0, y, 0]} c={BILL2} />; })}
        <B s={[0.1, hh, d + 0.01]} pos={[0, hh / 2, 0]} c={BAND} />
      </group>
    </Key>
  );
};

/* ---------- Columna fantasma (la canasta completa) ---------- p: h, w, d, half (at: se enciende la marca de la mitad) */
export const Ghost: React.FC<P> = ({ t, p }) => {
  const h = p.h ?? 2, w = p.w ?? 0.62, d = p.d ?? 0.4; const key = qc();
  const geo = React.useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), [w, h, d]);
  const hk = p.half !== undefined ? clamp((t - p.half) / 0.3) : 0;
  return (
    <group>
      <mesh position={[0, h / 2, 0]}><boxGeometry args={[w, h, d]} /><meshBasicMaterial color={key ? '#ff00ff' : GOLD} transparent={!key} opacity={key ? 1 : 0.16} depthWrite={false} toneMapped={false} /></mesh>
      <lineSegments geometry={geo} position={[0, h / 2, 0]}><lineBasicMaterial color={key ? '#ff00ff' : GOLD} toneMapped={false} /></lineSegments>
      <Key><B s={[w + 0.02, 0.03, d + 0.02]} pos={[0, h / 2, 0]} c={GOLD} e={GOLD} ei={0.2 + hk * 0.9} /></Key>
    </group>
  );
};

/* ---------- Pizarra de fondo con la marca de la mitad (línea a la altura de la cámara) ---------- p: w, h, y (marca), top (alto de la canasta), on (at) */
export const Board: React.FC<P> = ({ t, p }) => {
  const w = p.w ?? 3.4, h = p.h ?? 2.6; const k = p.on !== undefined ? clamp((t - p.on) / 0.3) : 1;
  return (
    <group>
      <B s={[w, h, 0.06]} pos={[0, h / 2, 0]} c="#18222c" />
      <Key>
        <B s={[w - 0.1, 0.035, 0.02]} pos={[0, p.y ?? 1.1, 0.04]} c={GOLD} e={GOLD} ei={0.3 + 0.8 * k} />
        {p.top !== undefined && Array.from({ length: 14 }, (_, j) => <B key={j} s={[0.14, 0.025, 0.02]} pos={[-w / 2 + 0.15 + j * ((w - 0.3) / 13), p.top, 0.04]} c="#c9a24a" />)}
      </Key>
    </group>
  );
};

/* ---------- Barras de porcentaje con marco del 100% y un muñeco al costado ----------
   p: H (alto del 100%), bars: [{ x, v, c, grow?: [at, dur], fig: {...} , glow?: at }] */
export const PBars: React.FC<P> = ({ t, p }) => {
  const H = p.H ?? 2.0, w = p.w ?? 0.42, d = 0.4; const key = qc();
  const geo = React.useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(w, H, d)), [H]);
  return (
    <group>
      {(p.bars ?? []).map((b: any, i: number) => {
        const k = b.grow ? Math.max(0.001, eo((t - b.grow[0]) / (b.grow[1] ?? 1))) : 1; const h = (H * b.v) / 100 * k;
        const gl = b.glow !== undefined ? clamp((t - b.glow) / 0.3) : 0;
        return <group key={i} position={[b.x, 0, 0]}>
          <lineSegments geometry={geo} position={[0, H / 2, 0]}><lineBasicMaterial color={key ? '#ff00ff' : '#9aa6b8'} toneMapped={false} /></lineSegments>
          <Key><B s={[w, 0.03, d]} pos={[0, 0.015, 0]} c="#4a5262" />
            {b.v > 0 && <B s={[w - 0.04, Math.max(0.002, h), d - 0.04]} pos={[0, Math.max(0.002, h) / 2, 0]} c={b.c} e={b.c} ei={0.15 + gl * 0.5} />}</Key>
          {b.fig && <group position={[-(p.fx ?? 0.42), 0, 0.1]} scale={p.fs ?? 0.4}><Fig t={t} tt={t} p={b.fig} /></group>}
        </group>; })}
    </group>
  );
};

/* ---------- Flecha que crece hacia arriba desde el piso ---------- p: len, at, c */
export const Up: React.FC<P> = ({ t, p }) => {
  const len = p.len ?? 1.2; const k = p.at !== undefined ? Math.max(0.001, eo((t - p.at) / 0.7)) : 1; const c = p.c ?? '#3fd17a';
  return (
    <Key>
      <group scale={[1, k, 1]}>
        <B s={[0.16, len, 0.16]} pos={[0, len / 2, 0]} c={c} e={c} ei={0.5} />
        <mesh position={[0, len + 0.18, 0]}><coneGeometry args={[0.28, 0.36, 4]} /><Mat c={c} e={c} ei={0.5} /></mesh>
      </group>
    </Key>
  );
};

/* ---------- Íconos de rama (sin texto): finanzas (monedas), agro (trigo), minería (piedras), energía (molino) ----------
   p: kind, at (crece desde el piso) */
export const Icon: React.FC<P> = ({ t, p }) => {
  const k = p.at !== undefined ? Math.max(0.001, eo((t - p.at) / 0.45)) : 1;
  let body: React.ReactNode = null;
  if (p.kind === 'coins') body = <>{Array.from({ length: 6 }, (_, j) => <Cyl key={j} r={0.17} h={0.06} pos={[(j % 2) * 0.02, 0.03 + j * 0.065, 0]} c={GOLD} e={GOLD} ei={0.15} seg={14} />)}
    {Array.from({ length: 3 }, (_, j) => <Cyl key={'b' + j} r={0.17} h={0.06} pos={[-0.3, 0.03 + j * 0.065, 0.08]} c="#e8a21e" seg={14} />)}</>;
  if (p.kind === 'wheat') body = <>{[-0.14, 0, 0.14, -0.07, 0.07].map((x, j) => <group key={j} position={[x, 0, (j % 2) * 0.08 - 0.04]}>
    <B s={[0.025, 0.42, 0.025]} pos={[0, 0.21, 0]} c="#b89a3a" /><mesh position={[0, 0.52, 0]}><coneGeometry args={[0.05, 0.22, 5]} /><Mat c="#e3c15a" /></mesh></group>)}</>;
  if (p.kind === 'rocks') body = <>{[[0, 0.16, 0, 0.2], [0.24, 0.1, 0.05, 0.14], [-0.22, 0.1, 0.04, 0.13], [0.08, 0.36, 0, 0.12]].map(([x, y, z, r], j) =>
    <mesh key={j} position={[x, y, z]}><dodecahedronGeometry args={[r, 0]} /><Mat c={['#7d7a74', '#8f8b83', '#6d6a64', '#a07d4a'][j]} /></mesh>)}</>;
  if (p.kind === 'wind') { const r = t * 3; body = <>
    <Cyl r={0.03} r2={0.02} h={0.7} pos={[0, 0.35, 0]} c="#dfe5ea" seg={8} />
    <group position={[0, 0.7, 0.05]} rotation={[0, 0, r]}>{[0, 1, 2].map((j) => <group key={j} rotation={[0, 0, (j * 2 * PI) / 3]}><B s={[0.05, 0.32, 0.015]} pos={[0, 0.16, 0]} c="#f2f5f8" /></group>)}</group>
    <B s={[0.07, 0.07, 0.1]} pos={[0, 0.7, 0]} c="#dfe5ea" /></>; }
  return <Key><group scale={[1, k, 1]}>{body}</group></Key>;
};

/* ---------- Dos rutas ----------
   p: narrow { x, w }, wide { x, w }, len, z0 (borde cercano), glow (at: se ilumina la angosta), wideGlow (at) */
export const Lanes: React.FC<P> = ({ t, p }) => {
  const len = p.len ?? 9, z0 = p.z0 ?? 1.2; const zc = z0 - len / 2;
  const gn = p.glow !== undefined ? clamp((t - p.glow) / 0.3) : 0; const gw = p.wideGlow !== undefined ? clamp((t - p.wideGlow) / 0.3) : 0;
  const lane = (x: number, w: number, c: string, g: number, k: string) => (
    <group key={k}>
      <B s={[w, 0.03, len]} pos={[x, 0.015, zc]} c={c} e={g ? '#27e0d8' : undefined} ei={g * 0.25} />
      {[-1, 1].map((sd) => <B key={sd} s={[0.04, 0.035, len]} pos={[x + (sd * w) / 2, 0.02, zc]} c="#e9e2d2" />)}
      {Array.from({ length: Math.floor(len / 0.8) }, (_, j) => <B key={'d' + j} s={[0.05, 0.034, 0.35]} pos={[x, 0.02, z0 - 0.3 - j * 0.8]} c="#8d929b" />)}
    </group>);
  return <group>{lane(p.narrow.x, p.narrow.w, '#3a3f4a', gn, 'n')}{lane(p.wide.x, p.wide.w, '#363a43', gw, 'w')}</group>;
};

/* ---------- Aro en el piso que aparece con fundido ---------- p: r, c, at */
export const Halo: React.FC<P> = ({ t, p }) => {
  const k = p.at !== undefined ? clamp((t - p.at) / 0.3) : 1; const r = p.r ?? 0.4; const c = p.c ?? '#27e0d8';
  return (
    <group rotation={[-PI / 2, 0, 0]} position={[0, 0.03, 0]}>
      <mesh><ringGeometry args={[r, r + 0.05, 36]} /><meshBasicMaterial color={c} transparent opacity={k} toneMapped={false} depthWrite={false} /></mesh>
      <mesh position={[0, 0, -0.005]}><circleGeometry args={[r + 0.25, 36]} /><meshBasicMaterial color={c} transparent opacity={0.12 * k} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    </group>
  );
};

/* ---------- Pila de dólares a escala con franja final resaltada ---------- p: h, w, d, grow [at, dur], from (alto inicial), hl { h, at } (últimos h en dorado) */
export const Pile: React.FC<P> = ({ t, p }) => {
  const h = p.h ?? 1, w = p.w ?? 0.62, d = p.d ?? 0.45; const f0 = p.from ?? 0;
  const k = p.grow ? eo(clamp((t - p.grow[0]) / (p.grow[1] ?? 1))) : 1; const hh = Math.max(0.002, lerp(f0, h, k));
  const n = Math.max(1, Math.round(h / 0.09)); const hl = p.hl; const hk = hl ? clamp((t - hl.at) / 0.5) : 0;
  return (
    <Key>
      <group>
        <B s={[w, hh, d]} pos={[0, hh / 2, 0]} c={p.c ?? BILL} />
        {Array.from({ length: n }, (_, j) => { const y = ((j + 0.5) * h) / n; if (y > hh - 0.02) return null;
          return <B key={j} s={[w + 0.006, 0.012, d + 0.006]} pos={[0, y, 0]} c={BILL2} />; })}
        <B s={[0.1, hh, d + 0.01]} pos={[0, hh / 2, 0]} c={BAND} />
        {hk > 0 && <B s={[w + 0.03, hl.h, d + 0.03]} pos={[0, hh - hl.h / 2, 0]} c={GOLD} e={GOLD} ei={0.3 + 0.6 * hk} o={hk} />}
      </group>
    </Key>
  );
};

/* ---------- Banco genérico (sin cartel ni texto): escalinata, columnas y frontón ---------- p: c */
export const Bank: React.FC<P> = ({ p }) => {
  const c = p.c ?? '#d9d4c7';
  return (
    <Key>
      <group>
        <B s={[1.9, 0.1, 1.0]} pos={[0, 0.05, 0]} c="#8f8a80" />
        <B s={[1.75, 0.1, 0.9]} pos={[0, 0.15, 0]} c="#a9a397" />
        <B s={[1.5, 1.1, 0.6]} pos={[0, 0.75, -0.12]} c="#3a4656" />
        <B s={[0.36, 0.62, 0.03]} pos={[0, 0.51, 0.19]} c="#1a2029" />
        {[-0.6, -0.3, 0.3, 0.6].map((x) => <Cyl key={x} r={0.07} r2={0.06} h={1.1} pos={[x, 0.75, 0.25]} c={c} />)}
        <B s={[1.8, 0.14, 0.95]} pos={[0, 1.37, 0.03]} c={c} />
        <mesh position={[0, 1.6, 0.03]} rotation={[0, PI / 4, 0]} scale={[1.25, 1, 0.7]}><coneGeometry args={[0.95, 0.34, 4]} /><Mat c={c} /></mesh>
      </group>
    </Key>
  );
};

/* ---------- Colchón con fajos asomando ---------- */
export const Mattress: React.FC<P> = () => (
  <Key>
    <group>
      {[-0.55, 0.55].map((x) => [-0.32, 0.32].map((z) => <B key={x + ':' + z} s={[0.08, 0.22, 0.08]} pos={[x, 0.11, z]} c="#5a3f2c" />))}
      <B s={[1.3, 0.08, 0.8]} pos={[0, 0.26, 0]} c="#6b4a33" />
      <B s={[1.24, 0.22, 0.76]} pos={[0, 0.41, 0]} c="#e9e2f2" />
      {Array.from({ length: 5 }, (_, j) => <B key={j} s={[0.02, 0.225, 0.765]} pos={[-0.5 + j * 0.25, 0.41, 0]} c="#c9bfe0" />)}
      <B s={[0.36, 0.06, 0.2]} pos={[0.45, 0.33, 0.33]} c={BILL} /><B s={[0.08, 0.065, 0.205]} pos={[0.45, 0.33, 0.33]} c={BAND} />
    </group>
  </Key>
);

/* ---------- Bóveda (reservas): caja fuerte grande con puerta redonda ---------- */
export const Vault: React.FC<P> = ({ t }) => (
  <Key>
    <group>
      <B s={[1.1, 1.2, 0.8]} pos={[0, 0.6, 0]} c="#59606c" />
      <mesh position={[0, 0.62, 0.41]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.38, 0.38, 0.05, 20]} /><Mat c="#8d96a1" /></mesh>
      <group position={[0, 0.62, 0.45]} rotation={[0, 0, t * 0.6]}>{[0, 1, 2].map((j) => <group key={j} rotation={[0, 0, (j * PI) / 3]}><B s={[0.5, 0.04, 0.04]} c="#c9cfd6" /></group>)}</group>
      <B s={[1.14, 0.06, 0.84]} pos={[0, 0.03, 0]} c="#3b414b" />
    </group>
  </Key>
);


/* ---------- Grilla de 100 muñequitos sin rasgos ----------
   p: cols, rows, sp, gold [índices], goldAt, dimAt (los no dorados se apagan), leave { idx: [..], at } (se alejan hacia el fondo) */
export const Grid: React.FC<P> = ({ t, p }) => {
  const cols = p.cols ?? 10, rows = p.rows ?? 10, sp = p.sp ?? 0.32;
  const gold: number[] = p.gold ?? []; const gk = p.goldAt !== undefined ? clamp((t - p.goldAt) / 0.4) : 1;
  const dk = p.dimAt !== undefined ? clamp((t - p.dimAt) / 0.6) : 0;
  return (
    <Key>
      <group>
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols); const isG = gold.includes(i);
          const base = ['#6f86b8', '#8a7bc0', '#5f9fb0', '#9a86a8'][(i * 7) % 4];
          const col = isG ? mix(base, GOLD, gk) : mix(base, '#353a48', dk);
          const bob = Math.abs(Math.sin(t * 2.4 + i * 0.9)) * 0.015;
          return <group key={i} position={[(c - (cols - 1) / 2) * sp, bob, -(r) * sp]} scale={isG ? 1 + 0.35 * gk : 1}>
            <Cyl r={0.075} r2={0.05} h={0.2} pos={[0, 0.1, 0]} c={col} e={isG ? GOLD : undefined} ei={isG ? 0.9 * gk : 0} seg={8} />
            <mesh position={[0, 0.25, 0]}><sphereGeometry args={[0.055, 10, 8]} /><Mat c={isG ? mix('#d9a982', GOLD, gk * 0.5) : mix('#d9a982', '#4a4e58', dk)} /></mesh>
          </group>; })}
      </group>
    </Key>
  );
};

/* ---------- Medidor: marco del 100% y relleno que pasa de `from` a `to` ---------- p: H, w, c, from, to, at, dur */
export const Meter: React.FC<P> = ({ t, p }) => {
  const H = p.H ?? 1.6, w = p.w ?? 0.5, d = 0.4; const key = qc();
  const k = p.at !== undefined ? eio(clamp((t - p.at) / (p.dur ?? 0.8))) : 0;
  const v = lerp(p.from ?? 1, p.to ?? 1, k); const h = Math.max(0.004, H * v); const top = Math.max(H, H * Math.max(p.from ?? 1, p.to ?? 1));
  const geo = React.useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(w, H, d)), [H, w]);
  return (
    <group>
      <lineSegments geometry={geo} position={[0, H / 2, 0]}><lineBasicMaterial color={key ? '#ff00ff' : '#9aa6b8'} toneMapped={false} /></lineSegments>
      <Key>
        <B s={[w + 0.1, 0.04, d + 0.1]} pos={[0, 0.02, 0]} c="#4a5262" />
        <B s={[w - 0.04, h, d - 0.04]} pos={[0, h / 2 + 0.02, 0]} c={p.c ?? GOLD} e={p.c ?? GOLD} ei={0.35} />
        {top > H + 0.01 && <B s={[w + 0.04, 0.02, d + 0.04]} pos={[0, H, 0]} c="#9aa6b8" />}
      </Key>
    </group>
  );
};

/* ---------- Servicio de IA genérico: pedestal + orbe facetado que gira ----------
   p: c, cTo (color final), cAt, h (alto del pedestal), rise { at, h, dur } */
export const Orb: React.FC<P> = ({ t, p }) => {
  const ck = p.cAt !== undefined ? clamp((t - p.cAt) / 0.6) : 0; const c = p.cTo ? mix(p.c ?? '#27e0d8', p.cTo, ck) : (p.c ?? '#27e0d8');
  const rk = p.rise ? eio(clamp((t - p.rise.at) / (p.rise.dur ?? 0.9))) : 0; const h = (p.h ?? 0.6) + (p.rise ? p.rise.h * rk : 0);
  return (
    <Key>
      <group>
        <B s={[0.5, 0.06, 0.5]} pos={[0, 0.03, 0]} c="#2c3340" />
        <B s={[0.3, h, 0.3]} pos={[0, h / 2, 0]} c="#3d4658" />
        <B s={[0.4, 0.05, 0.4]} pos={[0, h + 0.025, 0]} c="#596478" />
        <mesh position={[0, h + 0.27 + Math.sin(t * 2) * 0.02, 0]} rotation={[0.3, t * 0.9, 0]}><icosahedronGeometry args={[0.2, 0]} /><Mat c={c} e={c} ei={0.7} /></mesh>
      </group>
    </Key>
  );
};

/* ---------- Atril con cuadro que se "pinta" (imagen generada) ---------- p: at */
export const Easel: React.FC<P> = ({ t, p }) => {
  const k = p.at !== undefined ? eo(clamp((t - p.at) / 0.8)) : 1;
  return (
    <Key>
      <group>
        <B s={[0.05, 1.3, 0.05]} pos={[-0.3, 0.62, 0.12]} rot={[-0.12, 0, 0.12]} c="#8a5a36" />
        <B s={[0.05, 1.3, 0.05]} pos={[0.3, 0.62, 0.12]} rot={[-0.12, 0, -0.12]} c="#8a5a36" />
        <B s={[0.05, 1.3, 0.05]} pos={[0, 0.62, -0.18]} rot={[0.25, 0, 0]} c="#6e4527" />
        <B s={[0.8, 0.04, 0.1]} pos={[0, 0.55, 0.16]} c="#6e4527" />
        <B s={[0.8, 0.62, 0.03]} pos={[0, 0.9, 0.14]} c="#f2ede2" />
        {k > 0.001 && <group position={[0, 0.6, 0.16]} scale={[1, k, 1]}>
          <B s={[0.74, 0.56, 0.01]} pos={[0, 0.3, 0]} c="#6fb6e8" />
          <mesh position={[-0.12, 0.17, 0.008]}><coneGeometry args={[0.24, 0.3, 3]} /><Mat c="#3f8a5a" /></mesh>
          <mesh position={[0.16, 0.14, 0.009]}><coneGeometry args={[0.18, 0.24, 3]} /><Mat c="#2f6f4a" /></mesh>
          <mesh position={[0.22, 0.44, 0.009]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.01, 12]} /><Mat c="#ffd25a" e="#ffd25a" ei={0.4} /></mesh>
        </group>}
      </group>
    </Key>
  );
};

/* ---------- Atril de lectura con hoja cuyas líneas se escriben ---------- p: at */
export const Lectern: React.FC<P> = ({ t, p }) => {
  const at = p.at ?? 0;
  return (
    <Key>
      <group>
        <B s={[0.5, 0.05, 0.4]} pos={[0, 0.025, 0]} c="#4a3c2c" />
        <B s={[0.1, 0.8, 0.1]} pos={[0, 0.42, 0]} c="#6e4527" />
        <group position={[0, 0.86, 0.02]} rotation={[-0.55, 0, 0]}>
          <B s={[0.62, 0.04, 0.46]} c="#8a5a36" />
          <B s={[0.5, 0.012, 0.38]} pos={[0, 0.026, 0]} c="#f4f1ea" />
          {Array.from({ length: 6 }, (_, j) => { const k = clamp((t - at - j * 0.18) / 0.25); const L = (j === 5 ? 0.22 : 0.4) * k;
            return k > 0 && <B key={j} s={[L, 0.006, 0.025]} pos={[-0.2 + L / 2, 0.035, -0.14 + j * 0.055]} c="#2a2e36" />; })}
        </group>
      </group>
    </Key>
  );
};

/* ---------- Pila de monedas que crece ---------- p: n, from (monedas al inicio), at, dur */
export const Coins: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 8; const f0 = p.from ?? n; const k = p.at !== undefined ? clamp((t - p.at) / (p.dur ?? 0.8)) : 1;
  const m = Math.round(lerp(f0, n, k));
  return (
    <Key>
      <group>{Array.from({ length: m }, (_, j) => <Cyl key={j} r={0.17} h={0.055} pos={[(j % 2) * 0.015, 0.03 + j * 0.06, 0]} c={GOLD} e={GOLD} ei={0.2} seg={16} />)}</group>
    </Key>
  );
};

/* ---------- Techo: viga dorada sobre dos postes ---------- p: w, h, at (los postes crecen) */
export const Ceil: React.FC<P> = ({ t, p }) => {
  const w = p.w ?? 3, h = p.h ?? 1.2; const k = p.at !== undefined ? Math.max(0.001, eo(clamp((t - p.at) / 0.7))) : 1; const hh = h * k;
  return (
    <Key>
      <group>
        {[-1, 1].map((sd) => <B key={sd} s={[0.08, hh, 0.08]} pos={[(sd * w) / 2, hh / 2, -0.3]} c="#9aa6b8" />)}
        <B s={[w + 0.1, 0.07, 0.08]} pos={[0, hh, -0.3]} c={GOLD} e={GOLD} ei={0.4 * k} />
      </group>
    </Key>
  );
};

/* ---------- Árbol low-poly ---------- */
export const Tree: React.FC<P> = () => (
  <Key>
    <group>
      <Cyl r={0.06} h={0.5} pos={[0, 0.25, 0]} c="#6e4527" seg={6} />
      <mesh position={[0, 0.75, 0]}><coneGeometry args={[0.3, 0.7, 6]} /><Mat c="#2f6f4a" /></mesh>
    </group>
  </Key>
);

/* ---------- Edificio universitario genérico de ladrillo (sin texto) ---------- */
export const School: React.FC<P> = ({ t }) => (
  <Key>
    <group>
      <B s={[2.2, 0.1, 1.0]} pos={[0, 0.05, 0]} c="#8f8a80" />
      <B s={[2.0, 1.2, 0.7]} pos={[0, 0.7, -0.1]} c="#9a4a36" />
      {[-0.7, -0.35, 0.35, 0.7].map((x) => [0.45, 0.95].map((y) => <B key={x + ':' + y} s={[0.18, 0.26, 0.02]} pos={[x, y, 0.26]} c="#ffd9a8" e="#ffd9a8" ei={0.35} />))}
      <B s={[0.36, 0.6, 0.02]} pos={[0, 0.4, 0.26]} c="#2a1d17" />
      {[-0.2, 0.2].map((x) => <Cyl key={x} r={0.05} h={1.0} pos={[x, 0.6, 0.32]} c="#efe9dc" />)}
      <B s={[0.7, 0.1, 0.3]} pos={[0, 1.15, 0.28]} c="#efe9dc" />
      <B s={[2.1, 0.1, 0.8]} pos={[0, 1.35, -0.1]} c="#efe9dc" />
      <B s={[0.5, 0.5, 0.45]} pos={[0, 1.65, -0.1]} c="#9a4a36" />
      <mesh position={[0, 2.05, -0.1]} rotation={[0, PI / 4, 0]}><coneGeometry args={[0.38, 0.4, 4]} /><Mat c="#efe9dc" /></mesh>
    </group>
  </Key>
);

export const EXTRA = { world: World, fig: Fig, row: Row, halo: Halo, up: Up, bal: Bal, grid: Grid, meter: Meter, orb: Orb, easel: Easel,
  lectern: Lectern, coins: Coins, ceil: Ceil, tree: Tree, school: School };
