import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp } from '../../src/kit/math';

// Look: set neón 'void'/'room' del kit + objetos propios. Bitcoin = moneda naranja LISA (sin símbolo ni letras), oro = lingotes.
// Sin carteles 3D con texto y sin logos: nombres y cifras solo en placas 2D. Muñecos SIN rasgos (cabeza lisa).
// Columnas de precio a escala: 1 unidad = 30.000 dólares (60.000 = 2,0). Las caídas en % parten de una columna de 1,0.
// Todo lo que va encima de algo (moneda sobre columna, lingotes sobre la balanza) es hijo de su soporte: viaja con él.
// QC (solo en el bundle de control, nunca en el render): window.__QCF pinta los objetos clave en magenta plano.
// Velo `Shade` (de litio-pileta-salar): pegado a la cámara, oscurece el tercio superior; la franja de subtítulos nunca queda clara.
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;
export const ORANGE = '#f7931a', ORANGE2 = '#c96f0c', GOLD = '#ffc23a', GOLD2 = '#d89a1c', STONE = '#3a3170', STONE2 = '#4a3f8c';

const KeyCtx = React.createContext(true);
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = ({ c, e, ei, o }) => {
  const key = React.useContext(KeyCtx);
  if (key && qc()) return o !== undefined && o < 0.5 ? <meshBasicMaterial color="#ff00ff" transparent opacity={0} depthWrite={false} /> : <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} />;
  return <M c={c} e={e} ei={ei} o={o} />;
};
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 16, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
/** curva por tramos [[t, v], ...] con easing: continua, sin saltos */
const curve = (kf: [number, number][], t: number) => {
  if (!kf || !kf.length) return 0; if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};
/** aparición suave: escala 0,6 -> 1 con easing, sin rebote (en vez de pop) */
const ease = (t: number, at: number | undefined, d = 0.45) => (at === undefined ? 1 : eo((t - at) / d));

/* ---------- Velo oscuro pegado a la cámara ---------- */
export const Shade: React.FC<P> = ({ p }) => {
  const { y1 = 640, a = 0.92 } = p;
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 430 ? 1 : 1 - clamp((px - 430) / (y1 - 430)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(8,4,22,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'btcshade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Moneda naranja lisa (parada), sin símbolo ---------- */
export const Coin: React.FC<P> = ({ t, p }) => {
  const { r = 0.3, spin = 0.6, c = ORANGE } = p;
  return (
    <group position={[0, r, 0]} rotation={[0, Math.sin(t * spin) * 0.5, 0]}>
      <Cyl r={r} h={0.08} rot={[PI / 2, 0, 0]} seg={20} c={c} e={c} ei={0.25} />
      <Cyl r={r * 0.78} h={0.095} rot={[PI / 2, 0, 0]} seg={20} c={ORANGE2} />
      <Cyl r={r * 0.6} h={0.1} rot={[PI / 2, 0, 0]} seg={20} c={c} e={c} ei={0.2} />
    </group>
  );
};
/* ---------- Lingote (tronco de pirámide) y pila de 3 ---------- */
const Ingot: React.FC<{ pos?: V3 }> = ({ pos }) => (
  <group position={pos}><mesh rotation={[0, PI / 4, 0]} scale={[1.6, 1, 0.75]}><cylinderGeometry args={[0.12, 0.17, 0.12, 4]} /><Mat c={GOLD} e={GOLD2} ei={0.3} /></mesh></group>
);
export const Gold: React.FC<P> = () => (
  <group>
    <Ingot pos={[-0.2, 0.06, 0]} /><Ingot pos={[0.2, 0.06, 0]} /><Ingot pos={[0, 0.18, 0]} />
  </group>
);

/* ---------- Columna de valor: alto h(t) por curva; arriba lleva moneda o lingotes; fantasma del alto inicial ---------- */
export const Col: React.FC<P> = ({ t, p }) => {
  const { h = [[0, 1]], top = 'coin', w = 0.7, c = STONE2, ghost, grow, topAt, cr = 0.3 } = p;
  const gk = grow === undefined ? 1 : eo((t - grow) / 0.6);
  const hh = Math.max(0.02, curve(h, t) * gk);
  const h0 = h[0][1];
  const tk = topAt === undefined ? (grow === undefined ? 1 : eo((t - grow - 0.55) / 0.35)) : eo((t - topAt) / 0.4);
  return (
    <group>
      <B s={[w + 0.1, 0.06, w + 0.1]} pos={[0, 0.03, 0]} c="#2a2358" />
      <B s={[w, hh, w]} pos={[0, hh / 2 + 0.06, 0]} c={c} e={c} ei={0.15} />
      {ghost !== undefined && t > ghost && h0 - hh > 0.01 && <B s={[w * 0.98, h0 - hh, w * 0.98]} pos={[0, hh + 0.06 + (h0 - hh) / 2, 0]} c="#ff3b4e" e="#ff3b4e" ei={0.6} o={0.28 * clamp((t - ghost) / 0.3)} />}
      <group position={[0, hh + 0.06, 0]} scale={[tk, tk, tk]}>
        {tk > 0.001 && (top === 'coin' ? <Coin t={t} tt={t} p={{ r: cr }} /> : top === 'gold' ? <Gold t={t} tt={t} p={{}} /> : null)}
      </group>
    </group>
  );
};

/* ---------- Pedestal cubierto: un paño oscuro que se levanta y deja ver la moneda ---------- */
export const Veil: React.FC<P> = ({ t, p }) => {
  const { off } = p; const k = off === undefined ? 0 : eio((t - off) / 0.6);
  if (k >= 1) return null;
  return <KeyCtx.Provider value={true}><group position={[0, k * 0.9, 0]} scale={[1, 1, 1]}>
    <B s={[0.82, 0.72, 0.82]} pos={[0, 0.36, 0]} c="#1b1340" e="#6b3cff" ei={0.12} o={1 - k} />
  </group></KeyCtx.Provider>;
};

/* ---------- Balanza (sube y baja): moneda en un extremo, lingotes en el otro ---------- */
export const Seesaw: React.FC<P> = ({ t, p }) => {
  const { amp = 0.2, f = 2.0, at = 0 } = p;
  const a = Math.sin(Math.max(0, t - at) * f) * amp * clamp((t - at) / 0.4);
  return (
    <group>
      <mesh position={[0, 0.3, 0]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.02, 0.32, 0.6, 3]} /><Mat c={STONE2} /></mesh>
      <group position={[0, 0.62, 0]} rotation={[0, 0, a]}>
        <B s={[2.6, 0.07, 0.5]} c="#8b7bd8" e="#6b3cff" ei={0.15} />
        <group position={[-1.0, 0.035, 0]}><Coin t={t} tt={t} p={{ r: 0.28, spin: 0 }} /></group>
        <group position={[1.0, 0.035, 0]}><Gold t={t} tt={t} p={{}} /></group>
      </group>
    </group>
  );
};

/* ---------- Gráfico de líneas en un panel sin texto: dos líneas que se dibujan ---------- */
export const Chart: React.FC<P> = ({ t, p }) => {
  const { lines = [], w = 2.6, h = 1.7, draw = 0, dur = 2 } = p;
  const k = clamp((t - draw) / dur);
  return (
    <group>
      <KeyCtx.Provider value={true}>
        <B s={[0.08, 0.5, 0.08]} pos={[-w / 2 + 0.3, 0.25, -0.02]} c="#2a2358" />
        <B s={[0.08, 0.5, 0.08]} pos={[w / 2 - 0.3, 0.25, -0.02]} c="#2a2358" />
        <B s={[w, h, 0.06]} pos={[0, 0.5 + h / 2, -0.05]} c="#120a30" e="#241659" ei={0.3} />
        {[0.25, 0.5, 0.75].map((f, i) => <B key={i} s={[w - 0.2, 0.01, 0.01]} pos={[0, 0.5 + h * f, 0]} c="#3d2f86" />)}
        <B s={[0.035, h - 0.15, 0.02]} pos={[-w / 2 + 0.12, 0.5 + h / 2, 0.01]} c="#c9c2ff" e="#9a8cff" ei={0.6} />
        <B s={[w - 0.2, 0.035, 0.02]} pos={[0, 0.58, 0.01]} c="#c9c2ff" e="#9a8cff" ei={0.6} />
      </KeyCtx.Provider>
      {lines.map((ln: { pts: number[]; c: string }, li: number) => {
        const n = ln.pts.length - 1; const segs: any[] = [];
        for (let i = 0; i < n; i++) {
          const s0 = i / n, s1 = (i + 1) / n; if (k <= s0) break; const u = clamp((k - s0) / (s1 - s0));
          const x0 = -w / 2 + 0.15 + (w - 0.3) * s0, x1 = -w / 2 + 0.15 + (w - 0.3) * s1;
          const y0 = 0.5 + 0.1 + (h - 0.2) * ln.pts[i], y1 = 0.5 + 0.1 + (h - 0.2) * ln.pts[i + 1];
          const xe = lerp(x0, x1, u), ye = lerp(y0, y1, u); const L = Math.hypot(xe - x0, ye - y0);
          segs.push(<B key={i} s={[L + 0.04, 0.05, 0.03]} pos={[(x0 + xe) / 2, (y0 + ye) / 2, 0.02 + li * 0.01]} rot={[0, 0, Math.atan2(ye - y0, xe - x0)]} c={ln.c} e={ln.c} ei={0.7} />);
        }
        return <group key={li}>{segs}</group>;
      })}
    </group>
  );
};

/* ---------- Medidor de 0 a 1: riel con marcas, cursor que se mueve; marca fantasma opcional ---------- */
export const Gauge: React.FC<P> = ({ t, p }) => {
  const { v = [[0, 0.3]], L = 2.4, ghost, gv = 0.5, hl } = p;
  const x = (u: number) => -L / 2 + L * u; const val = curve(v, t);
  const gk = ghost === undefined ? 0 : eo((t - ghost) / 0.4);
  return (
    <group>
      <B s={[0.1, 0.55, 0.1]} pos={[-L / 2 + 0.15, 0.275, 0]} c="#2a2358" />
      <B s={[0.1, 0.55, 0.1]} pos={[L / 2 - 0.15, 0.275, 0]} c="#2a2358" />
      <B s={[L + 0.2, 0.12, 0.3]} pos={[0, 0.6, 0]} c="#241659" />
      <B s={[L * val, 0.05, 0.2]} pos={[x(0) + (L * val) / 2, 0.685, 0.02]} c="#27e0d8" e="#27e0d8" ei={0.8} />
      {[0, 0.25, 0.5, 0.75, 1].map((u, i) => <B key={i} s={[0.03, i % 2 ? 0.12 : 0.2, 0.05]} pos={[x(u), 0.7 + (i % 2 ? 0.06 : 0.1), -0.16]} c="#c9c2ff" />)}
      {gk > 0 && <group position={[x(gv), 0.66, -0.24]} scale={[1, gk, 1]}><B s={[0.05, 0.5, 0.05]} pos={[0, 0.25, 0]} c="#f4f1ff" e="#f4f1ff" ei={0.5} o={0.6} /></group>}
      <group position={[x(val), 0.66, 0.05]}>
        <B s={[0.16, 0.3, 0.32]} pos={[0, 0.15, 0]} c={hl && t > hl ? '#ff3ea5' : '#f4f1ff'} e={hl && t > hl ? '#ff3ea5' : '#9a8cff'} ei={0.5} />
      </group>
    </group>
  );
};

/* ---------- Pila de monedas acostadas + placa pesada que baja y se apoya arriba (sin atravesar) ---------- */
export const Press: React.FC<P> = ({ t, p }) => {
  const { n = 7, at } = p; const top = 0.06 * n;
  const y = at === undefined ? 2.2 : lerp(2.2, top + 0.09, eio((t - at) / 0.9));
  return (
    <group>
      {Array.from({ length: n }, (_, i) => <Cyl key={i} r={0.34} h={0.055} pos={[((i * 37) % 5 - 2) * 0.008, 0.03 + i * 0.06, 0]} seg={18} c={i % 2 ? ORANGE : '#e8850f'} e={ORANGE} ei={0.15} />)}
      <B s={[1.1, 0.18, 0.9]} pos={[0, y, 0]} c="#5b5d72" e="#2a2c3a" ei={0.2} />
      <B s={[0.06, 2.6 - y, 0.06]} pos={[0, y + (2.6 - y) / 2 + 0.09, 0]} c="#3b3d50" />
    </group>
  );
};

/* ---------- Línea horizontal luminosa a una altura (marca de máximo previo) que se extiende desde el centro ---------- */
export const Mark: React.FC<P> = ({ t, p }) => {
  const { w = 2.4, at = 0, c = '#ff3ea5' } = p; const k = eo((t - at) / 0.5);
  if (k <= 0) return null;
  return <B s={[w * k, 0.04, 0.04]} c={c} e={c} ei={0.9} />;
};

/* ---------- Muñeco SIN rasgos (como el del kit, sin ojos) ---------- */
export const Fig: React.FC<P> = ({ t, p }) => {
  const { shirt = '#27e0d8', pants = '#2a2350', skin = '#d9a77f', hair = '#2a1d12', pose = 'idle', phase = 0, suit } = p;
  const w = Math.sin((t + phase) * 9); const sway = Math.sin((t + phase) * 2.2);
  let aL: V3 = [0, 0, -0.1 - sway * 0.03], aR: V3 = [0, 0, 0.1 + sway * 0.03];
  if (pose === 'walk') { aL = [-w * 0.5, 0, -0.1]; aR = [w * 0.5, 0, 0.1]; }
  if (pose === 'point') aR = [-1.45 + sway * 0.04, 0, 0.15];
  if (pose === 'hold') { aL = [-1.0, 0, -0.25]; aR = [-1.0, 0, 0.25]; }
  if (pose === 'shrug') { aL = [0, 0, -1.2 - sway * 0.1]; aR = [0, 0, 1.2 + sway * 0.1]; }
  if (pose === 'talk') { aL = [0, 0, -0.1]; aR = [-0.9 + Math.sin(t * 3) * 0.25, 0, 0.2]; }
  const legRot = (sd: number) => (pose === 'walk' ? w * 0.6 * sd : 0);
  return (
    <group position={[0, sway * 0.01, 0]}>
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0.12 * sd, 0.7, 0]} rotation={[legRot(sd), 0, 0]}>
          <B s={[0.17, 0.7, 0.19]} pos={[0, -0.35, 0]} c={pants} />
          <B s={[0.18, 0.09, 0.26]} pos={[0, -0.68, 0.04]} c="#15102b" />
        </group>
      ))}
      <group position={[0, 0.7, 0]} rotation={[0, 0, sway * 0.015]}>
        <B s={[0.52, 0.62, 0.29]} pos={[0, 0.32, 0]} c={shirt} />
        {suit && <B s={[0.12, 0.5, 0.02]} pos={[0, 0.36, 0.15]} c="#f4f1ff" />}
        <group position={[-0.33, 0.58, 0]} rotation={aL}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
        <group position={[0.33, 0.58, 0]} rotation={aR}><B s={[0.13, 0.5, 0.14]} pos={[0, -0.22, 0]} c={shirt} /><B s={[0.12, 0.12, 0.13]} pos={[0, -0.52, 0]} c={skin} /></group>
        <group position={[0, 0.84, 0]} rotation={[0, sway * 0.05, 0]}>
          <B s={[0.37, 0.36, 0.34]} c={skin} />
          <B s={[0.39, 0.13, 0.36]} pos={[0, 0.2, -0.005]} c={hair} />
        </group>
      </group>
    </group>
  );
};

/* ---------- Tarima baja ---------- */
export const Podium: React.FC<P> = ({ p }) => {
  const { w = 1.4, d = 1.0, h = 0.25 } = p;
  return <group><B s={[w, h, d]} pos={[0, h / 2, 0]} c="#2d1a6e" e="#6b3cff" ei={0.15} /><B s={[w + 0.02, 0.03, d + 0.02]} pos={[0, h, 0]} c="#27e0d8" e="#27e0d8" ei={0.8} /></group>;
};

/* ---------- Celular en la mano (pantalla lisa, sin texto) ---------- */
export const Phone: React.FC<P> = ({ t, p }) => {
  const { on = 0 } = p; const k = clamp((t - on) / 0.4);
  return <group><B s={[0.2, 0.36, 0.03]} c="#15102b" /><B s={[0.17, 0.31, 0.01]} pos={[0, 0, 0.02]} c={k > 0 ? '#27e0d8' : '#15102b'} e="#27e0d8" ei={0.9 * k} /></group>;
};

export const EXTRA = { shade: Shade, coin: Coin, gold: Gold, col: Col, veil: Veil, seesaw: Seesaw, chart: Chart, gauge: Gauge, press: Press, mark: Mark, fig: Fig, podium: Podium, phone2: Phone };
void ease;
