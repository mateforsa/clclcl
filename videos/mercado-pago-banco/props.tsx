import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp } from '../../src/kit/math';

// Look propio: oficina de noche (baldosas pizarra, pared azul noche con zócalo, una luz cálida colgada fuera de cuadro).
// Imagen que abre y cierra: el celular con la billetera a la izquierda y el edificio de banco a la derecha.
// Personas: muñecos SIN rasgos (cabeza lisa). Sin carteles 3D con texto, sin logos: nombres y cifras solo en placas 2D.
// La franja de subtítulos (y 290-390 px) siempre queda oscura: `Shade` (de litio-pileta-salar) es un velo pegado a la cámara.
// QC (solo en el bundle de control, nunca en el render): window.__QCF pinta los objetos clave en magenta plano.
// con un fajo (el sueldo de una persona); en el otro, la familia de cuatro con el changuito (la canasta). Fila de diez muñecos: 7 grises.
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
  }, 4, 256, 'mp-shade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo: oficina de noche ---------- p: lamp [x,z], shadeY, shadeA */
export const World: React.FC<P> = ({ p }) => {
  const floor = useTex((g, W, H) => {
    g.fillStyle = '#2b3038'; g.fillRect(0, 0, W, H); const n = 16;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#323843' : '#2a2f37'; g.fillRect((i * W) / n + 2, (j * H) / n + 2, W / n - 4, H / n - 4); }
  }, 512, 512, 'mp-piso');
  const lamp: [number, number] = p.lamp ?? [0, 0.6];
  return (
    <group>
      <ambientLight intensity={0.42} color="#b4c2de" />
      <pointLight position={[lamp[0], 3.6, lamp[1]]} intensity={30} color="#ffe0b8" distance={10} />
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial map={floor} roughness={0.9} /></mesh>
      <B s={[14, 8, 0.2]} pos={[0, 4, -3.4]} c="#1a2440" />
      <B s={[14, 0.22, 0.1]} pos={[0, 0.11, -3.27]} c="#121a30" />
      <B s={[14, 0.06, 0.06]} pos={[0, 1.05, -3.27]} c="#2a3a66" />
      {[-1, 1].map((sd) => <B key={sd} s={[0.2, 8, 10]} pos={[4.6 * sd, 4, 1.4]} c="#162038" />)}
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

/* ---------- Celular parado sobre un soporte, con la billetera en pantalla (sin texto ni logos) ----------
   p: bank (at: la pantalla pasa a mostrar el ícono de banco), glow (at) */
export const Phone: React.FC<P> = ({ t, p }) => {
  const kb = p.bank !== undefined ? clamp((t - p.bank) / 0.4) : 0; const gl = p.glow !== undefined ? clamp((t - p.glow) / 0.3) : 0;
  const W = 0.9, H = 1.62, y0 = 0.16 + H / 2;
  const scr = mix('#16325c', '#2a1f4f', kb);
  return (
    <Key>
      <group>
        <B s={[0.7, 0.08, 0.45]} pos={[0, 0.04, 0]} c="#3a4150" />
        <B s={[0.16, 0.12, 0.2]} pos={[0, 0.12, -0.04]} c="#3a4150" />
        <group position={[0, y0, 0]} rotation={[-0.08, 0, 0]}>
          <B s={[W, H, 0.08]} c="#1b1e26" />
          <B s={[W - 0.08, H - 0.14, 0.01]} pos={[0, 0, 0.045]} c={scr} e={scr} ei={0.6 + gl * 0.6} />
          <B s={[0.22, 0.03, 0.01]} pos={[0, H / 2 - 0.04, 0.046]} c="#0c0e13" />
          {/* billetera: tarjeta + filas de movimientos */}
          <group position={[0, 0.36, 0.055]} scale={[1, 1 - kb, 1]}>
            <B s={[0.66, 0.4, 0.012]} c="#27c6e0" e="#27c6e0" ei={0.5} />
            <B s={[0.14, 0.1, 0.014]} pos={[-0.2, 0.05, 0.002]} c="#ffd35a" e="#ffd35a" ei={0.4} />
            <B s={[0.4, 0.04, 0.014]} pos={[-0.05, -0.12, 0.002]} c="#e8f6ff" e="#e8f6ff" ei={0.4} />
          </group>
          <group position={[0, 0.36, 0.055]} scale={[1, Math.max(0.001, kb), 1]}>
            <B s={[0.5, 0.05, 0.012]} pos={[0, -0.14, 0]} c={GOLD} e={GOLD} ei={0.6} />
            {[-0.18, -0.06, 0.06, 0.18].map((x) => <B key={x} s={[0.05, 0.2, 0.012]} pos={[x, -0.02, 0]} c={GOLD} e={GOLD} ei={0.6} />)}
            <mesh position={[0, 0.12, 0]} rotation={[-PI / 2, 0, 0]} scale={[1.6, 1, 0.45]}><cylinderGeometry args={[0.18, 0.18, 0.012, 3]} /><Mat c={GOLD} e={GOLD} ei={0.6} /></mesh>
          </group>
          {[0, 1, 2].map((j) => <group key={j} position={[0, -0.1 - j * 0.2, 0.055]}>
            <Cyl r={0.05} h={0.012} rot={[PI / 2, 0, 0]} pos={[-0.27, 0, 0]} c="#7fd0ff" e="#7fd0ff" ei={0.4} />
            <B s={[0.38, 0.035, 0.012]} pos={[0.04, 0.02, 0]} c="#cfe2f5" e="#cfe2f5" ei={0.3} />
            <B s={[0.24, 0.025, 0.012]} pos={[-0.03, -0.03, 0]} c="#6f86a8" e="#6f86a8" ei={0.3} />
          </group>)}
        </group>
      </group>
    </Key>
  );
};

/* ---------- Edificio de banco low-poly (escalinata, columnas, frontón; sin texto) ---------- p: lit (at: puerta y frontón se encienden) */
export const Bank: React.FC<P> = ({ t, p }) => {
  const k = p.lit !== undefined ? clamp((t - p.lit) / 0.35) : 0; const W = 1.9;
  const stone = '#d9d2c2', stone2 = '#bfb7a6';
  return (
    <Key>
      <group>
        <B s={[W + 0.3, 0.08, 1.3]} pos={[0, 0.04, 0]} c={stone2} />
        <B s={[W + 0.15, 0.08, 1.15]} pos={[0, 0.12, 0]} c={stone} />
        <B s={[W, 0.08, 1.0]} pos={[0, 0.2, 0]} c={stone2} />
        <B s={[W - 0.2, 1.0, 0.7]} pos={[0, 0.74, -0.1]} c="#a89f8c" />
        <B s={[0.38, 0.62, 0.02]} pos={[0, 0.55, 0.26]} c={mix('#3a2f25', '#ffd27a', k)} e={k ? '#ffb52e' : undefined} ei={k * 0.8} />
        {[-0.75, -0.42, 0.42, 0.75].map((x) => <Cyl key={x} r={0.08} h={1.0} pos={[x, 0.74, 0.32]} c={stone} seg={8} />)}
        <B s={[W + 0.05, 0.1, 1.0]} pos={[0, 1.29, 0]} c={stone2} />
        <mesh position={[0, 1.38, 0]} rotation={[-PI / 2, 0, 0]} scale={[1.9, 1, 0.4]}>
          <cylinderGeometry args={[0.6, 0.6, 1.0, 3, 1]} /><Mat c={stone} />
        </mesh>
        <mesh position={[0, 1.42, 0.505]} rotation={[0, 0, 0]}><circleGeometry args={[0.09, 16]} /><Mat c={GOLD} e={GOLD} ei={0.2 + k * 0.9} /></mesh>
      </group>
    </Key>
  );
};

/* ---------- Caja fuerte (plazo fijo): cuerpo, puerta, perilla que gira ---------- p: spin (at) */
export const Safe: React.FC<P> = ({ t, p }) => {
  const r = p.spin !== undefined ? eio((t - p.spin) / 0.9) * PI * 1.5 : 0;
  return (
    <Key>
      <group>
        <B s={[1.0, 1.0, 0.8]} pos={[0, 0.55, 0]} c="#4a5566" />
        <B s={[0.8, 0.8, 0.04]} pos={[0, 0.55, 0.41]} c="#5d6a7e" />
        <group position={[0, 0.6, 0.45]} rotation={[0, 0, r]}><Cyl r={0.14} h={0.05} rot={[PI / 2, 0, 0]} c="#c9d0da" seg={14} />
          <B s={[0.04, 0.12, 0.02]} pos={[0, 0.07, 0.03]} c="#2a2f38" /></group>
        <B s={[0.06, 0.24, 0.06]} pos={[0.28, 0.55, 0.45]} c="#c9d0da" />
        {[-0.38, 0.38].map((x) => <B key={x} s={[0.12, 0.05, 0.6]} pos={[x, 0.025, 0]} c="#2a2f38" />)}
      </group>
    </Key>
  );
};

/* ---------- Cruz roja o tilde verde parados en el piso (crecen desde abajo) ---------- p: kind 'x'|'ok', at, h */
export const Mark: React.FC<P> = ({ t, p }) => {
  const k = p.at !== undefined ? Math.max(0.001, eo((t - p.at) / 0.4)) : 1; const ok = p.kind === 'ok'; const c = ok ? '#3fd17a' : '#ff4a5a';
  const h = p.h ?? 0.75;
  return (
    <Key>
      <group scale={[1, k, 1]}>
        <B s={[0.05, h * 0.3, 0.05]} pos={[0, h * 0.15, 0]} c="#3a4150" />
        <group position={[0, h * 0.3 + 0.28, 0]}>
          {ok ? <>
            <B s={[0.1, 0.24, 0.08]} pos={[-0.1, -0.06, 0]} rot={[0, 0, 0.7]} c={c} e={c} ei={0.5} />
            <B s={[0.1, 0.5, 0.08]} pos={[0.1, 0.04, 0]} rot={[0, 0, -0.6]} c={c} e={c} ei={0.5} />
          </> : <>
            <B s={[0.1, 0.52, 0.08]} rot={[0, 0, 0.785]} c={c} e={c} ei={0.5} />
            <B s={[0.1, 0.52, 0.08]} rot={[0, 0, -0.785]} c={c} e={c} ei={0.5} />
          </>}
        </group>
      </group>
    </Key>
  );
};

/* ---------- Llave sobre un pedestal (clave CVU / CBU); la llave crece desde el pedestal ---------- p: c, at */
export const KeyObj: React.FC<P> = ({ t, p }) => {
  const k = p.at !== undefined ? Math.max(0.001, eo((t - p.at) / 0.45)) : 1; const c = p.c ?? '#27e0d8';
  return (
    <Key>
      <group>
        <Cyl r={0.22} r2={0.18} h={0.5} pos={[0, 0.25, 0]} c="#3a4150" seg={8} />
        <group position={[0, 0.5, 0]} scale={[1, k, 1]} rotation={[0, Math.sin(t * 1.3) * 0.25, 0]}>
          <B s={[0.07, 0.5, 0.05]} pos={[0, 0.25, 0]} c={c} e={c} ei={0.35} />
          <B s={[0.12, 0.06, 0.05]} pos={[0.07, 0.08, 0]} c={c} e={c} ei={0.35} />
          <B s={[0.09, 0.06, 0.05]} pos={[0.06, 0.18, 0]} c={c} e={c} ei={0.35} />
          <mesh position={[0, 0.66, 0]}><torusGeometry args={[0.15, 0.05, 6, 12]} /><Mat c={c} e={c} ei={0.35} /></mesh>
        </group>
      </group>
    </Key>
  );
};

/* ---------- Escudo de garantía parado en el piso ---------- p: c, at, dim (sin la misma cobertura: gris y a medias) */
export const Shield: React.FC<P> = ({ t, p }) => {
  const k = p.at !== undefined ? Math.max(0.001, eo((t - p.at) / 0.45)) : 1; const c = p.dim ? '#6b7280' : (p.c ?? '#3fd17a');
  return (
    <Key>
      <group scale={[1, k, 1]}>
        <B s={[0.06, 0.3, 0.06]} pos={[0, 0.15, 0]} c="#3a4150" />
        <group position={[0, 0.3, 0]}>
          <B s={[0.8, 0.5, 0.1]} pos={[0, 0.55, 0]} c={c} e={p.dim ? undefined : c} ei={0.25} />
          <mesh position={[0, 0.2, 0]} rotation={[0, 0, PI]}><cylinderGeometry args={[0.001, 0.47, 0.2, 4, 1]} /><Mat c={c} e={p.dim ? undefined : c} ei={0.25} /></mesh>
          {!p.dim && <B s={[0.1, 0.36, 0.04]} pos={[0, 0.55, 0.07]} c="#eafff1" e="#eafff1" ei={0.3} />}
          {!p.dim && <B s={[0.36, 0.1, 0.04]} pos={[0, 0.58, 0.07]} c="#eafff1" e="#eafff1" ei={0.3} />}
          {p.dim && <B s={[0.05, 0.6, 0.12]} pos={[0.05, 0.45, 0]} rot={[0, 0, 0.35]} c="#2a2f38" />}
        </group>
      </group>
    </Key>
  );
};

/* ---------- Doce bloques de meses en dos filas; se encienden del `from` al `to` (1 a 12) ---------- p: from, to, at, first (at: se marca el 1) */
export const Months: React.FC<P> = ({ t, p }) => (
  <Key>
    <group>
      {Array.from({ length: 12 }, (_, i) => {
        const r = Math.floor(i / 6), c = i % 6; const on = p.at !== undefined && i + 1 >= (p.from ?? 9) && i + 1 <= (p.to ?? 12) ? clamp((t - p.at - (i + 1 - (p.from ?? 9)) * 0.12) / 0.25) : 0;
        const f = p.first !== undefined && i === 0 ? clamp((t - p.first) / 0.3) : 0; const col = mix(mix('#4a5468', GOLD, on), '#27e0d8', f);
        return <B key={i} s={[0.34, 0.34, 0.34]} pos={[-0.95 + c * 0.38, 0.17 + (1 - r) * 0.38, 0]} c={col} e={on || f ? col : undefined} ei={0.5 * Math.max(on, f)} />; })}
    </group>
  </Key>
);

/* ---------- Columna de billetes (plata) ---------- p: h, w, d, grow [at, dur], gray */
export const Stack: React.FC<P> = ({ t, p }) => {
  const h = p.h ?? 0.6, w = p.w ?? 0.5, d = p.d ?? 0.32; const g = p.gray !== undefined ? clamp((t - p.gray) / 0.4) : 0;
  const k = p.grow ? Math.max(0.001, eo((t - p.grow[0]) / (p.grow[1] ?? 0.6))) : 1; const hh = h * k; const n = Math.max(1, Math.round(h / 0.09));
  return (
    <Key>
      <group>
        <B s={[w, hh, d]} pos={[0, hh / 2, 0]} c={mix(BILL, GRAYS, g)} />
        {Array.from({ length: n }, (_, j) => { const y = ((j + 0.5) * h) / n; if (y > hh - 0.02) return null; return <B key={j} s={[w + 0.006, 0.012, d + 0.006]} pos={[0, y, 0]} c={mix(BILL2, GRAY, g)} />; })}
        <B s={[0.08, hh, d + 0.01]} pos={[0, hh / 2, 0]} c={BAND} />
      </group>
    </Key>
  );
};

/* ---------- Flecha que crece hacia arriba ---------- p: len, at, c */
export const Up: React.FC<P> = ({ t, p }) => {
  const len = p.len ?? 1.0; const k = p.at !== undefined ? Math.max(0.001, eo((t - p.at) / 0.7)) : 1; const c = p.c ?? '#3fd17a';
  return (
    <Key>
      <group scale={[1, k, 1]}>
        <B s={[0.14, len, 0.14]} pos={[0, len / 2, 0]} c={c} e={c} ei={0.5} />
        <mesh position={[0, len + 0.16, 0]}><coneGeometry args={[0.25, 0.32, 4]} /><Mat c={c} e={c} ei={0.5} /></mesh>
      </group>
    </Key>
  );
};

/* ---------- Atril con un certificado (la licencia) ---------- p: seal (at: el sello se enciende) */
export const Cert: React.FC<P> = ({ t, p }) => {
  const k = p.seal !== undefined ? clamp((t - p.seal) / 0.3) : 0;
  return (
    <Key>
      <group>
        <B s={[0.08, 0.8, 0.08]} pos={[0, 0.4, 0]} c="#5a4632" />
        <B s={[0.5, 0.05, 0.36]} pos={[0, 0.025, 0]} c="#5a4632" />
        <group position={[0, 0.98, 0]} rotation={[-0.35, 0, 0]}>
          <B s={[0.62, 0.5, 0.04]} c="#6e5640" />
          <B s={[0.54, 0.42, 0.01]} pos={[0, 0, 0.025]} c="#f2ecdc" />
          {[0.12, 0.05, -0.02].map((y) => <B key={y} s={[0.36, 0.022, 0.006]} pos={[-0.04, y, 0.033]} c="#9a9282" />)}
          <mesh position={[0.15, -0.12, 0.035]} rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.015, 12]} /><Mat c={GOLD} e={GOLD} ei={0.15 + k * 0.9} /></mesh>
        </group>
      </group>
    </Key>
  );
};

export const EXTRA = { world: World, fig: Fig, halo: Halo, phone: Phone, bank: Bank, safe: Safe, mark: Mark, key: KeyObj, shield: Shield,
  months: Months, stack: Stack, up: Up, cert: Cert };
