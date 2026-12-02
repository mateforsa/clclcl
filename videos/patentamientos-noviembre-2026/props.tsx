import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp } from '../../src/kit/math';

// Look propio: concesionaria de noche. Piso de porcelanato gris claro, pared del fondo gris azulada con un ventanal a la calle
// (luces lejanas difusas), autos genéricos low-poly SIN logos ni patentes con texto. Sin carteles 3D con texto: cifras y marcas solo
// en placas 2D (tag). Barras de patentamientos a escala dentro de cada plano.
// La franja de subtítulos (y 290-390 px) siempre queda oscura: `Shade` (de litio-pileta-salar) es un velo pegado a la cámara.
// Entradas 3D: grow, fundido o autos que llegan rodando por el piso (nunca pop). Nada flota: todo apoya en el piso o en su soporte.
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


/* ---------- Velo oscuro pegado a la cámara: tercio superior oscuro, la franja de subtítulos nunca queda clara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 620, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 440 ? 1 : 1 - clamp((px - 440) / (y1 - 440)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(6,9,16,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'patent-shade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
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

export const GRAY = '#5b606c', GRAYS = '#767b86', BILL = '#4f9a5a', BAND = '#efe6cf';
export const CARS = ['#d8453a', '#e8e8ec', '#2f6fd6', '#2a2d33', '#c9a23a', '#3e9b6a', '#9aa3ad'];
export const UP = '#35c46a', DOWN = '#e0473c', BAR = '#5c8fd6', BAR0 = '#8d96a1';

/* ---------- Concesionaria de noche: porcelanato claro, pared con ventanal a la calle, luces cálidas ---------- p: shadeY, shadeA, noWin */
export const World: React.FC<P> = ({ p }) => {
  const floor = useTex((g, W, H) => {
    g.fillStyle = '#9ea2ab'; g.fillRect(0, 0, W, H); const n = 12;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i * 7 + j * 3) % 5 ? '#b3b7bf' : '#aeb2ba'; g.fillRect((i * W) / n + 2, (j * H) / n + 2, W / n - 4, H / n - 4); }
  }, 512, 512, 'patent-piso');
  const win = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#060a14'); gr.addColorStop(0.7, '#101a2c'); gr.addColorStop(1, '#1a2538');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const lights = [[0.08, 0.72, '#ffb35a'], [0.21, 0.78, '#ffd28a'], [0.37, 0.7, '#7fb6ff'], [0.55, 0.76, '#ffb35a'], [0.7, 0.73, '#ffe2a8'], [0.86, 0.79, '#ff8a6a'], [0.95, 0.7, '#7fb6ff']];
    lights.forEach(([x, y, c]) => { const r = g.createRadialGradient(+x * W, +y * H, 0, +x * W, +y * H, W * 0.06); r.addColorStop(0, c as string); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); });
  }, 512, 256, 'patent-ventana');
  return (
    <group>
      <ambientLight intensity={0.55} color="#b8c4dc" />
      <directionalLight position={[2, 6, 5]} intensity={0.9} color="#fff4e6" />
      <pointLight position={[-1.5, 3.2, 1.5]} intensity={22} color="#ffe0b8" distance={10} />
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial map={floor} roughness={0.55} metalness={0.1} /></mesh>
      <B s={[14, 8, 0.2]} pos={[0, 4, -3.4]} c="#2b3442" />
      {!p.noWin && <mesh position={[0, 1.55, -3.29]}><planeGeometry args={[8.6, 2.3]} /><meshBasicMaterial map={win} toneMapped={false} /></mesh>}
      {!p.noWin && [-4.3, -2.15, 0, 2.15, 4.3].map((x) => <B key={x} s={[0.1, 2.4, 0.08]} pos={[x, 1.55, -3.25]} c="#3b4656" />)}
      <B s={[14, 0.12, 0.1]} pos={[0, 0.36, -3.25]} c="#3b4656" />
      <B s={[14, 0.12, 0.1]} pos={[0, 2.74, -3.25]} c="#3b4656" />
      {[-1, 1].map((sd) => <B key={sd} s={[0.2, 8, 10]} pos={[4.6 * sd, 4, 1.4]} c="#262e3a" />)}
      {!p.noShade && <Shade y1={p.shadeY ?? 620} a={p.shadeA ?? 0.92} />}
    </group>
  );
};

/* ---------- Auto genérico (largo en x, frente hacia +x). Sin logos ni texto. ----------
   p: color, gray (at: pasa a gris), roll {at, dur, dx} (las ruedas giran con el mismo easing que el `move` del actor),
   plate (at: aparece una patente lisa sin texto en el frente), glow (at: aro cian bajo el auto), key (false = no se pinta en QC) */
export const Car: React.FC<P> = ({ t, p }) => {
  const g = p.gray !== undefined ? clamp((t - p.gray) / 0.5) : 0;
  const body = mix(p.color ?? CARS[0], '#6b707a', g);
  const r = 0.17; const ang = p.roll ? (eio(clamp((t - p.roll.at) / (p.roll.dur ?? 0.6))) * p.roll.dx) / r : 0;
  const pk = p.plate !== undefined ? eo(clamp((t - p.plate) / 0.4)) : 0;
  const inner = (
    <group>
      <B s={[1.56, 0.3, 0.74]} pos={[0, 0.33, 0]} c={body} />
      <B s={[0.5, 0.06, 0.7]} pos={[0.5, 0.5, 0]} c={body} />
      <B s={[0.82, 0.27, 0.66]} pos={[-0.12, 0.61, 0]} c={body} />
      <B s={[0.7, 0.2, 0.67]} pos={[-0.12, 0.62, 0]} c="#1b2433" e="#2c3e5a" ei={0.25} />
      <B s={[0.05, 0.2, 0.6]} pos={[0.3, 0.6, 0]} rot={[0, 0, -0.5]} c="#22314a" e="#2c3e5a" ei={0.3} />
      <B s={[0.03, 0.07, 0.18]} pos={[0.785, 0.38, 0.22]} c="#fff8d6" e="#fff8d6" ei={1.4} />
      <B s={[0.03, 0.07, 0.18]} pos={[0.785, 0.38, -0.22]} c="#fff8d6" e="#fff8d6" ei={1.4} />
      <B s={[0.03, 0.06, 0.2]} pos={[-0.785, 0.4, 0.22]} c="#ff3b30" e="#ff3b30" ei={1.2} />
      <B s={[0.03, 0.06, 0.2]} pos={[-0.785, 0.4, -0.22]} c="#ff3b30" e="#ff3b30" ei={1.2} />
      {pk > 0 && <group position={[0.79, 0.27, 0]} scale={[1, pk, pk]}><B s={[0.02, 0.1, 0.3]} c="#f4f5f7" /><B s={[0.025, 0.025, 0.3]} pos={[0, 0.037, 0]} c="#1f4fb8" /></group>}
      {[[-0.5, 0.37], [0.5, 0.37], [-0.5, -0.37], [0.5, -0.37]].map(([x, z], i) => (
        <group key={i} position={[x, r, z]} rotation={[0, 0, -ang]}>
          <Cyl r={r} h={0.1} rot={[PI / 2, 0, 0]} seg={10} c="#15171c" />
          <B s={[0.16, 0.04, 0.105]} c="#8d96a1" />
        </group>))}
    </group>);
  return p.key === false ? inner : <Key>{inner}</Key>;
};

/* ---------- Tarima giratoria (siempre apoyada en el piso) ---------- p: r */
export const Tarima: React.FC<P> = ({ p }) => (
  <group><Cyl r={p.r ?? 1.0} h={0.06} pos={[0, 0.03, 0]} seg={24} c="#d9dce2" /><Cyl r={(p.r ?? 1.0) + 0.02} h={0.02} pos={[0, 0.01, 0]} seg={24} c="#27e0d8" e="#27e0d8" ei={0.8} /></group>
);

/* ---------- Barras a escala sobre una base ----------
   p: k (u por unidad), w, d, base (ancho de la base), bars [{ x, v, c, grow (at), dur, kf [[t, v]...] (cambia de valor), ghost (valor anterior, caja translúcida), dim (at) }],
   target { v, x0, x1 } línea de referencia punteada sostenida por dos postes */
export const XBars: React.FC<P> = ({ t, p }) => {
  const k = p.k ?? 0.00004, w = p.w ?? 0.5, d = p.d ?? 0.5;
  const xs = (p.bars ?? []).map((b: any) => b.x); const bw = p.base ?? (Math.max(...xs) - Math.min(...xs) + w + 0.4);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  return (
    <group>
      <B s={[bw, 0.06, d + 0.3]} pos={[cx, 0.03, 0]} c="#3a4252" />
      {(p.bars ?? []).map((b: any, i: number) => {
        const v = b.kf ? curve(b.kf, t) : b.v; const gk = b.grow !== undefined ? eo(clamp((t - b.grow) / (b.dur ?? 0.8))) : 1;
        const h = Math.max(0.004, v * k * gk); const dm = b.dim !== undefined ? clamp((t - b.dim) / 0.4) : 0;
        const c = mix(b.c ?? BAR, '#5d636e', dm * 0.7);
        return (
          <group key={i} position={[b.x, 0.06, 0]}>
            {b.ghost !== undefined && <mesh position={[0, (b.ghost * k) / 2, 0]}><boxGeometry args={[w + 0.02, b.ghost * k, d + 0.02]} /><meshStandardMaterial color="#c9cfd6" transparent opacity={0.16} depthWrite={false} /></mesh>}
            {b.ghost !== undefined && <B s={[w + 0.06, 0.025, d + 0.06]} pos={[0, b.ghost * k, 0]} c="#e8ebf0" e="#e8ebf0" ei={0.4} />}
            <Key><B s={[w, h, d]} pos={[0, h / 2, 0]} c={c} e={c} ei={0.18} /></Key>
            <Key><B s={[w + 0.04, 0.03, d + 0.04]} pos={[0, h + 0.015, 0]} c={mix(c, '#ffffff', 0.35)} /></Key>
          </group>);
      })}
      {p.target && (() => { const ty = 0.06 + p.target.v * k; const n = 9; const x0 = p.target.x0, x1 = p.target.x1;
        return <group>
          {[x0, x1].map((x, i) => <B key={i} s={[0.04, ty, 0.04]} pos={[x, ty / 2, -d / 2 - 0.1]} c="#e8ebf0" />)}
          {Array.from({ length: n }, (_, i) => <B key={'d' + i} s={[((x1 - x0) / n) * 0.6, 0.035, 0.035]} pos={[lerp(x0, x1, (i + 0.5) / n), ty, -d / 2 - 0.1]} c="#ffd24a" e="#ffd24a" ei={0.8} />)}
        </group>; })()}
    </group>
  );
};

/* ---------- Flecha apoyada en el piso que crece (sube o baja) ---------- p: dir 'up'|'down', len, c */
export const Arrow3: React.FC<P> = ({ tt, p }) => {
  const len = p.len ?? 1, c = p.c ?? (p.dir === 'down' ? DOWN : UP); const k = Math.max(0.001, eo(clamp(tt / 0.5)));
  const down = p.dir === 'down';
  return (
    <Key><group scale={[1, k, 1]}>
      {down ? <>
        <B s={[0.12, len - 0.3, 0.12]} pos={[0, 0.3 + (len - 0.3) / 2, 0]} c={c} e={c} ei={0.5} />
        <mesh position={[0, 0.15, 0]} rotation={[PI, 0, 0]}><coneGeometry args={[0.22, 0.3, 4]} /><Mat c={c} e={c} ei={0.5} /></mesh>
      </> : <>
        <B s={[0.12, len - 0.3, 0.12]} pos={[0, (len - 0.3) / 2, 0]} c={c} e={c} ei={0.5} />
        <mesh position={[0, len - 0.15, 0]}><coneGeometry args={[0.22, 0.3, 4]} /><Mat c={c} e={c} ei={0.5} /></mesh>
      </>}
    </group></Key>
  );
};

/* ---------- Escritorio de vendedor con monitor apagado/azul (sin texto) ---------- */
export const Desk: React.FC<P> = () => (
  <group>
    <B s={[1.2, 0.06, 0.6]} pos={[0, 0.74, 0]} c="#e9e6e0" />
    <B s={[1.16, 0.7, 0.05]} pos={[0, 0.37, 0.26]} c="#c9c4bb" />
    {[-0.56, 0.56].map((x) => <B key={x} s={[0.05, 0.72, 0.56]} pos={[x, 0.36, 0]} c="#c9c4bb" />)}
    <B s={[0.06, 0.2, 0.06]} pos={[0.25, 0.87, -0.12]} c="#2a2d33" />
    <B s={[0.5, 0.3, 0.03]} pos={[0.25, 1.1, -0.12]} rot={[0, -0.3, 0]} c="#1c2230" e="#2f6fd6" ei={0.35} />
  </group>
);

/* ---------- Banco genérico (columnas, frontón, escalinata; sin texto) ---------- p: s */
export const Bank: React.FC<P> = () => (
  <group>
    <B s={[2.3, 0.08, 1.2]} pos={[0, 0.04, 0]} c="#c9c4bb" />
    <B s={[2.1, 0.08, 1.1]} pos={[0, 0.12, -0.02]} c="#d6d1c8" />
    <B s={[1.9, 1.3, 0.8]} pos={[0, 0.81, -0.15]} c="#bdb7ad" />
    {[-0.75, -0.25, 0.25, 0.75].map((x) => <Cyl key={x} r={0.09} h={1.3} pos={[x, 0.81, 0.35]} seg={10} c="#ece8e0" />)}
    <B s={[2.05, 0.12, 1.0]} pos={[0, 1.52, -0.05]} c="#e3dfd6" />
    <mesh position={[0, 1.78, -0.05]} rotation={[0, PI / 4, 0]} scale={[1.45, 1, 0.7]}><coneGeometry args={[1.0, 0.4, 4]} /><M c="#e3dfd6" /></mesh>
    <B s={[0.5, 0.8, 0.02]} pos={[0, 0.56, 0.26]} c="#3a2e24" />
  </group>
);

export const EXTRA = { world: World, fig: Fig, car: Car, tarima: Tarima, xbars: XBars, arrow3: Arrow3, desk: Desk, bank: Bank };
