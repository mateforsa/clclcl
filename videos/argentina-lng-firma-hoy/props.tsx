import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, rnd } from '../../src/kit/math';

// Look propio: maqueta en corte transversal apoyada sobre una mesa oscura. Arriba, la estepa de Neuquén y Río Negro (ocre con
// coirón y bardas al fondo); en la cara frontal del corte, los estratos con la capa negra de Vaca Muerta y el pozo que baja y
// dobla en horizontal. A la derecha, el golfo San Matías: agua turquesa transparente sobre fondo de arena, con acantilado ocre
// claro y dos buques licuefactores largos (FLNG genéricos). Distinto de Fénix (mar austral gris) y de Aluar (estepa con molinos).
// Sin carteles 3D con texto, sin logos, sin banderas de empresas. Figuras sin rasgos.
// El gas (celeste) viaja SOLO dentro de caños ya dibujados: el frente del gas nunca pasa el extremo dibujado del caño.
// QC (solo en el bundle de control qc.ts, nunca en el render): con window.__QCF los objetos clave se pintan magenta plano.
// Velo `Shade` (de litio-pileta-salar): pegado a la cámara, oscurece el tercio superior (franja de subtítulos).
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;

export const GY = 1.4;      // altura de la estepa (tope de la maqueta)
export const ZF = 1.2;      // cara frontal del corte
export const ZB = -3.7;     // fondo de la maqueta
export const SEAY = 1.28;   // superficie del golfo
export const BED = 0.55;    // fondo de arena del golfo
export const XL = -4.8, XR = 4.8;
export const PZ = ZF - 0.2; // z de los caños

const KeyCtx = React.createContext(false);
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = ({ c, e, ei, o }) => {
  const key = React.useContext(KeyCtx);
  if (key && qc()) return <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} transparent={o !== undefined && o < 0.05} opacity={o !== undefined && o < 0.05 ? 0 : 1} />;
  return <M c={c} e={e} ei={ei} o={o} />;
};
const Glow: React.FC<{ c: string; o?: number }> = ({ c, o }) => {
  const key = React.useContext(KeyCtx);
  if (key && qc()) return <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} />;
  return <meshBasicMaterial color={c} toneMapped={false} transparent={o !== undefined} opacity={o ?? 1} />;
};
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 10, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Ball: React.FC<{ r: number; pos?: V3; c: string; e?: string; ei?: number; o?: number; d?: number }> = ({ r, pos, c, e, ei, o, d = 0 }) => (
  <mesh position={pos}><icosahedronGeometry args={[r, d]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const rodRot = (a: V3, b: V3) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const L = Math.hypot(dx, dy, dz) || 1e-4;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L)); const eu = new THREE.Euler().setFromQuaternion(q);
  return { L, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3, rot: [eu.x, eu.y, eu.z] as V3 };
};
const Rod: React.FC<{ a: V3; b: V3; r: number; c: string; e?: string; ei?: number; o?: number; seg?: number }> = ({ a, b, r, c, e, ei, o, seg = 6 }) => {
  const { L, mid, rot } = rodRot(a, b);
  return <mesh position={mid} rotation={rot}><cylinderGeometry args={[r, r, L, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>;
};
/** curva por tramos [[t, v], ...] con easing: continua, sin saltos */
const curve = (kf: [number, number][], t: number) => {
  if (!kf.length) return 0; if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, v0] = kf[i - 1], [t1, v1] = kf[i]; return lerp(v0, v1, eio((t - t0) / (t1 - t0))); }
  return kf[kf.length - 1][1];
};

export const STEPPE = '#a98b57', CLIFF = '#c8a676', SAND = '#cdb487', WATER = '#1aa6b3', SHALE = '#26221f';
export const STEEL = '#b8bec4', STEEL2 = '#7c858e', HULLR = '#8a2f22', HULLG = '#5d656d', DECK = '#3a4148', WHITE = '#e9ecef';
export const GAS = '#7fe6f5', LNG = '#2f8bff', GOLD = '#e6a92e';

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number; col?: string }> = ({ y1 = 640, a = 0.9, col = '8,12,20' }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 430 ? 1 : 1 - clamp((px - 430) / (y1 - 430)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(${col},${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'lngshade' + y1 + a + col);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Maqueta: estepa en corte + golfo ----------
   p: sea (x donde empieza el golfo; sin sea = todo tierra), shadeY, shadeA, seed */
export const World: React.FC<P> = ({ t, p }) => {
  const seaX: number = p.sea ?? XR;
  const sky = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, H, 0, 0);
    [[0, '#e9dcc0'], [0.1, '#cfdde3'], [0.25, '#9cc0d4'], [0.45, '#5d8db0'], [0.7, '#2c4f72'], [1, '#0c1a2c']].forEach(([f, c]) => gr.addColorStop(f as number, c as string));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const r = rnd(5); g.fillStyle = '#ffffff';
    for (let i = 0; i < 7; i++) { const y = H * (0.8 + r() * 0.1), x = r() * W; g.globalAlpha = 0.18; g.beginPath(); g.ellipse(x, y, 40 + r() * 60, 5 + r() * 5, 0, 0, PI * 2); g.fill(); }
    g.globalAlpha = 1;
  }, 256, 1024, 'lngsky');
  const top = useTex((g, W, H) => {
    g.fillStyle = STEPPE; g.fillRect(0, 0, W, H); const r = rnd(13);
    for (let i = 0; i < 2400; i++) { const x = r() * W, y = r() * H, s = 2 + r() * 6; g.fillStyle = ['#9a7c4a', '#b89c68', '#8f8452', '#7f6c43', '#c4ad7d'][i % 5]; g.globalAlpha = 0.35 + r() * 0.4; g.fillRect(x, y, s, s * 0.6); }
    g.globalAlpha = 1;
  }, 1024, 512, 'lngtop');
  // estratos en la cara del corte (eje vertical = y del mundo de 0 a GY)
  const face = useTex((g, W, H) => {
    const band = (y0: number, y1: number, c: string) => { g.fillStyle = c; g.fillRect(0, H * (1 - y1 / GY), W, H * ((y1 - y0) / GY) + 1); };
    band(0, GY, '#9c7448'); band(GY - 0.07, GY, '#7d5c38'); band(1.0, GY - 0.07, '#c49a66'); band(0.8, 1.0, '#ad7f50'); band(0.62, 0.8, '#bf9564');
    band(0.3, 0.62, SHALE); band(0, 0.3, '#6f5236');
    const r = rnd(3); g.globalAlpha = 0.25;
    for (let i = 0; i < 60; i++) { const y = H * (1 - (0.3 + r() * 0.32) / GY); g.fillStyle = '#4a433c'; g.fillRect(r() * W, y, 30 + r() * 120, 2); }
    for (let i = 0; i < 120; i++) { const y = H * (1 - (0.62 + r() * 0.75) / GY); g.fillStyle = r() > 0.5 ? '#d9b27d' : '#8d6640'; g.fillRect(r() * W, y, 20 + r() * 80, 2); }
    g.globalAlpha = 1;
  }, 1024, 512, 'lngface');
  const landW = seaX - XL, landX = (XL + seaX) / 2, D = ZF - ZB, Zc = (ZF + ZB) / 2;
  const seaW = XR - seaX, seaXc = (seaX + XR) / 2;
  const tufts = React.useMemo(() => { const r = rnd(p.seed ?? 7);
    return Array.from({ length: 70 }, () => ({ x: lerp(XL + 0.2, seaX - 0.15, r()), z: lerp(ZB + 0.4, ZF - 2.0, r()), h: 0.05 + r() * 0.05, ph: r() * 6, c: ['#c9b26a', '#b89f58', '#d4bf7c'][Math.floor(r() * 3)] }))
      .filter((q) => !(p.clear && q.x > p.clear[0] && q.x < p.clear[1] && q.z > p.clear[2] && q.z < p.clear[3])); }, [seaX, p.seed, JSON.stringify(p.clear)]);
  const bardas = React.useMemo(() => { const r = rnd(4); return Array.from({ length: 10 }, (_, i) => ({ x: XL + 0.5 + i * 0.95 + (r() - 0.5) * 0.3, h: 0.16 + r() * 0.2, w: 0.8 + r() * 0.6, d: 0.35 + r() * 0.2 })).filter((b) => b.x + b.w / 2 < seaX - 0.1); }, [seaX]);
  return (
    <group>
      <fog attach="fog" args={['#cfdbe0', p.fogNear ?? 13, p.fogFar ?? 32]} />
      <hemisphereLight args={['#eaf2f7', '#6a5a3e', 0.55]} />
      <directionalLight position={[-3, 7, 5]} intensity={0.65} color="#fff3df" />
      {/* cielo y mesa */}
      <mesh position={[0, 6, -3.76]}><planeGeometry args={[9.6, 12]} /><meshBasicMaterial map={sky} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 8]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#15181d" roughness={0.9} /></mesh>
      {/* tierra: bloque, tope con textura, cara frontal en corte y acantilado */}
      {landW > 0 && <group>
        <mesh position={[landX, GY / 2, Zc]}><boxGeometry args={[landW, GY, D]} /><meshStandardMaterial color="#9c7448" flatShading roughness={1} /></mesh>
        <mesh rotation={[-PI / 2, 0, 0]} position={[landX, GY + 0.002, Zc]}><planeGeometry args={[landW, D]} /><meshStandardMaterial map={top} roughness={1} /></mesh>
        <mesh position={[landX, GY / 2, ZF + 0.002]}><planeGeometry args={[landW, GY]} /><meshStandardMaterial map={face} roughness={1} /></mesh>
        {seaX < XR && <mesh position={[seaX + 0.002, GY / 2, Zc]} rotation={[0, PI / 2, 0]}><planeGeometry args={[D, GY]} /><meshStandardMaterial color={CLIFF} roughness={1} flatShading /></mesh>}
        {bardas.map((b, i) => <mesh key={i} position={[b.x, GY + b.h / 2, ZB + 0.3 + (i % 2) * 0.15]}><boxGeometry args={[b.w, b.h, b.d]} /><meshStandardMaterial color={i % 2 ? '#b9a372' : '#a8925f'} flatShading roughness={1} /></mesh>)}
        {!p.noTufts && tufts.map((q, i) => <group key={'t' + i} position={[q.x, GY, q.z]} rotation={[0, 0, -0.15 - Math.sin(t * 2.2 + q.ph) * 0.08]}>
          <mesh position={[0, q.h / 2, 0]}><coneGeometry args={[0.04, q.h, 5]} /><meshStandardMaterial color={q.c} flatShading /></mesh></group>)}
      </group>}
      {/* golfo: fondo de arena, agua transparente y brillos que corren */}
      {seaW > 0 && <group>
        <mesh position={[seaXc, BED / 2, Zc]}><boxGeometry args={[seaW, BED, D]} /><meshStandardMaterial color={SAND} flatShading roughness={1} /></mesh>
        <mesh position={[seaXc, (BED + SEAY) / 2, Zc]}><boxGeometry args={[seaW, SEAY - BED, D]} /><meshStandardMaterial color={WATER} transparent opacity={0.5} roughness={0.3} metalness={0.1} depthWrite={false} /></mesh>
        {Array.from({ length: 16 }, (_, i) => { const u = (t * 0.12 + i * 0.37) % 1; const z = lerp(ZB + 0.2, ZF - 0.05, (i * 0.53) % 1);
          return <mesh key={'w' + i} position={[lerp(seaX + 0.2, XR - 0.2, (u + i * 0.29) % 1), SEAY + 0.003, z]}><boxGeometry args={[0.3, 0.004, 0.02]} /><meshBasicMaterial color="#cfeff2" transparent opacity={0.6 * Math.sin(u * PI)} toneMapped={false} /></mesh>; })}
      </group>}
      {!p.noShade && <Shade y1={p.shadeY ?? 640} a={p.shadeA ?? 0.9} />}
    </group>
  );
};

/* ---------- Pozo: boca de pozo sobre la estepa + perforación dibujada en la cara del corte ----------
   El actor va en [x, GY, ZF - 0.25]. p: leg (largo del tramo horizontal), flowAt (gas que sube por el pozo), noBore */
export const Well: React.FC<P> = ({ t, p }) => {
  const fz = 0.252; const yTop = 0, yLeg = 0.46 - GY; const leg = p.leg ?? 1.3;
  const pts: [number, number][] = [[0, yLeg], [0, yTop - 0.02]];
  const L1 = leg, L2 = yTop - yLeg; // tramo horizontal y vertical
  const gas = p.flowAt !== undefined && t >= p.flowAt;
  return (
    <group>
      <B s={[0.5, 0.04, 0.42]} pos={[0, 0.02, 0]} c={'#8e8a80'} />
      <Cyl r={0.06} h={0.14} pos={[0, 0.11, 0]} c={STEEL2} />
      <Cyl r={0.045} h={0.32} pos={[0, 0.34, 0]} c={STEEL} />
      <B s={[0.16, 0.06, 0.08]} pos={[0, 0.27, 0]} c={'#b33a2c'} />
      <B s={[0.16, 0.06, 0.08]} pos={[0, 0.41, 0]} c={'#b33a2c'} />
      <Cyl r={0.055} h={0.05} pos={[0, 0.52, 0]} c={STEEL2} />
      {[-1, 1].map((s) => <mesh key={s} position={[0.1 * s, 0.34, 0]} rotation={[0, 0, PI / 2]}><torusGeometry args={[0.045, 0.012, 5, 12]} /><Mat c={'#d0a020'} /></mesh>)}
      <Rod a={[0.04, 0.2, 0]} b={[0.24, 0.2, 0]} r={0.025} c={STEEL2} />
      {/* perforación en la cara del corte */}
      {!p.noBore && <group position={[0, 0, fz]}>
        <mesh position={[0, (yTop + yLeg) / 2, 0]}><boxGeometry args={[0.04, L2, 0.004]} /><Glow c={'#e8e2d6'} /></mesh>
        <mesh position={[leg / 2, yLeg, 0]}><boxGeometry args={[leg, 0.04, 0.004]} /><Glow c={'#e8e2d6'} /></mesh>
        {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0.2 + i * (leg - 0.25) / 6, yLeg, 0.001]}><boxGeometry args={[0.012, 0.18, 0.003]} /><Glow c={'#f0d9a8'} /></mesh>)}
        {gas && Array.from({ length: 10 }, (_, i) => {
          const s = ((t - p.flowAt) * 0.9 - i * 0.28); if (s < 0) return null; const u = s % (L1 + L2);
          const [x, y] = u < L1 ? [leg - u, yLeg] : [0, yLeg + (u - L1)];
          return <mesh key={'g' + i} position={[x, y, 0.003]}><boxGeometry args={[0.05, 0.05, 0.004]} /><Glow c={GAS} /></mesh>; })}
      </group>}
    </group>
  );
};

/* ---------- Nube de gas ----------
   p: R, shape 'ball'|'box', at, grow (s), condense {at, dur, to: V3 (local), side} -> se junta en un cubo de líquido,
   into {at, dur, to: V3} -> la nube se achica entrando en un punto (boca del caño) */
export const Cloud: React.FC<P> = ({ t, p }) => {
  const R = p.R ?? 0.8; const n = p.n ?? 30;
  const puffs = React.useMemo(() => { const r = rnd(p.seed ?? 21); return Array.from({ length: n }, () => {
    let x = 0, y = 0, z = 0;
    if (p.shape === 'box') { x = (r() - 0.5) * R * 0.78; y = (r() - 0.5) * R * 0.78; z = (r() - 0.5) * R * 0.78; }
    else { const a = r() * PI * 2, b = Math.acos(2 * r() - 1), d = Math.cbrt(r()) * R * 0.62; x = Math.sin(b) * Math.cos(a) * d; y = Math.cos(b) * d * 0.8; z = Math.sin(b) * Math.sin(a) * d; }
    return { x, y, z, s: R * (p.shape === 'box' ? 0.1 + r() * 0.07 : 0.22 + r() * 0.16), ph: r() * 6 }; }); }, [R, n, p.seed, p.shape]);
  const g = p.at !== undefined ? eo((t - p.at) / (p.grow ?? 0.8)) : 1;
  const c = p.condense ? eio((t - p.condense.at) / (p.condense.dur ?? 0.8)) : 0;
  const ii = p.into ? eio((t - p.into.at) / (p.into.dur ?? 0.8)) : 0;
  const to: V3 = p.condense?.to ?? p.into?.to ?? [0, 0, 0]; const k = Math.max(c, ii);
  if (g <= 0.001) return null;
  return (
    <group>
      {k < 0.999 && puffs.map((q, i) => { const dx = Math.sin(t * 0.8 + q.ph) * 0.03 * R, dy = Math.cos(t * 0.7 + q.ph) * 0.03 * R;
        const pos: V3 = [lerp(q.x * g + dx, to[0], k), lerp(q.y * g + dy, to[1], k), lerp(q.z * g, to[2], k)]; const s = q.s * g * (1 - k);
        return <mesh key={i} position={pos} scale={[s, s, s]}><icosahedronGeometry args={[1, 1]} /><Mat c={GAS} e={'#5fd8ee'} ei={0.35} o={0.55} /></mesh>; })}
      {p.condense && c > 0 && (() => { const sd = (p.condense.side ?? 0.1) * eo(c); return <mesh position={[to[0], to[1] - (p.condense.side ?? 0.1) / 2 + sd / 2, to[2]]}><boxGeometry args={[sd, sd, sd]} /><Mat c={LNG} e={'#1b5fd0'} ei={0.5} /></mesh>; })()}
    </group>
  );
};

/* ---------- Aristas de un cubo (volumen de referencia) ---------- */
export const WireCube: React.FC<P> = ({ t, p }) => {
  const L = p.L ?? 1, w = p.w ?? 0.018; const k = p.at !== undefined ? eo((t - p.at) / 0.5) : 1; if (k <= 0) return null;
  const h = L / 2; const e: [V3, V3][] = [];
  for (const a of [-h, h]) for (const b of [-h, h]) { e.push([[-h, a, b], [h, a, b]]); e.push([[a, -h, b], [a, h, b]]); e.push([[a, b, -h], [a, b, h]]); }
  return <group>{e.map(([a, b], i) => { const { L: l, mid, rot } = rodRot(a, b); return <mesh key={i} position={mid} rotation={rot}><boxGeometry args={[w, l * k, w]} /><Glow c={p.c ?? '#bff3fb'} o={0.9} /></mesh>; })}</group>;
};

/* ---------- Termómetro (sin números: la cifra va en la placa) ----------
   p: at, dur, from, to (nivel 0-1) */
export const Thermo: React.FC<P> = ({ t, p }) => {
  const H = 1.5; const k = eio((t - (p.at ?? 0)) / (p.dur ?? 1)); const lvl = lerp(p.from ?? 0.82, p.to ?? 0.08, k);
  const col = new THREE.Color('#e5483a').lerp(new THREE.Color('#3f8cff'), k).getStyle();
  return (
    <group>
      <B s={[0.36, 0.06, 0.26]} pos={[0, 0.03, 0]} c={'#3b4148'} />
      <B s={[0.26, H + 0.1, 0.06]} pos={[0, 0.06 + (H + 0.1) / 2, -0.07]} c={'#d9dde1'} />
      {Array.from({ length: 9 }, (_, i) => <B key={i} s={[i % 2 ? 0.05 : 0.09, 0.012, 0.01]} pos={[0.08, 0.32 + i * 0.13, -0.035]} c={'#3b4148'} />)}
      <Cyl r={0.055} h={H - 0.12} pos={[0, 0.2 + (H - 0.12) / 2, 0]} c={'#e8f4f8'} o={0.35} seg={12} />
      <Ball r={0.1} pos={[0, 0.17, 0]} c={col} d={1} />
      <Cyl r={0.032} h={0.05 + lvl * (H - 0.2)} pos={[0, 0.2 + (0.05 + lvl * (H - 0.2)) / 2, 0]} c={col} seg={8} />
    </group>
  );
};

/* ---------- Barco de carga chico con la bodega vacía (plano 1) ---------- */
export const Freighter: React.FC<P> = ({ t }) => {
  const bob = Math.sin(t * 1.2) * 0.012;
  return (
    <group position={[0, bob, 0]} rotation={[0, 0, Math.sin(t * 0.9) * 0.01]}>
      <B s={[1.3, 0.1, 0.34]} pos={[0, -0.05, 0]} c={HULLR} />
      <B s={[1.3, 0.16, 0.34]} pos={[0, 0.08, 0]} c={'#2f4a63'} />
      <mesh position={[-0.72, 0.03, 0]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.17, 0.17, 0.26, 3, 1, false, 0, PI]} /><Mat c={'#2f4a63'} /></mesh>
      {/* bodega abierta y vacía */}
      <B s={[0.62, 0.02, 0.24]} pos={[-0.12, 0.16, 0]} c={'#0e1216'} />
      <B s={[0.66, 0.05, 0.02]} pos={[-0.12, 0.18, 0.13]} c={'#c2c6ca'} />
      <B s={[0.66, 0.05, 0.02]} pos={[-0.12, 0.18, -0.13]} c={'#c2c6ca'} />
      <B s={[0.02, 0.05, 0.26]} pos={[-0.45, 0.18, 0]} c={'#c2c6ca'} />
      <B s={[0.02, 0.05, 0.26]} pos={[0.21, 0.18, 0]} c={'#c2c6ca'} />
      {/* puente */}
      <B s={[0.24, 0.26, 0.28]} pos={[0.46, 0.29, 0]} c={WHITE} />
      <B s={[0.25, 0.04, 0.29]} pos={[0.46, 0.35, 0]} c={'#25303a'} />
      <Cyl r={0.03} h={0.16} pos={[0.52, 0.5, 0]} c={'#b33a2c'} />
    </group>
  );
};

/* ---------- Buque licuefactor (FLNG genérico, largo sobre el eje x; proa hacia -x) ----------
   El actor va en [x, SEAY, z]. p: ghost (gris transparente), cargo {at, n, dt} cubos de GNL en la playa libre de cubierta,
   flare (llama chica), lights {at} (ventanas de los módulos que se prenden en barrido) */
export const FL = 3.0, FB = 0.46;
export const TURRET = -1.18; // x local de la torreta (donde sube el caño)
export const HULLBOT = -0.14;
export const FLNG: React.FC<P> = ({ t, p }) => {
  const gh = !!p.ghost; const o = gh ? (p.ghostO ?? 0.32) : undefined;
  const c = (x: string) => (gh ? '#c9d2da' : x);
  const bob = gh ? 0 : Math.sin(t * 0.9 + (p.ph ?? 0)) * 0.008;
  const mods = React.useMemo(() => { const r = rnd(p.seed ?? 3); const out: { x: number; z: number; w: number; d: number; h: number; c: string }[] = [];
    for (let i = 0; i < 7; i++) for (const z of [-0.11, 0.11]) out.push({ x: -0.85 + i * 0.22, z, w: 0.18, d: 0.18, h: 0.1 + r() * 0.2, c: ['#d7d2c4', '#a9b3bb', '#cfc7b0', '#8f9aa3'][Math.floor(r() * 4)] });
    return out; }, [p.seed]);
  const lit = (i: number) => p.lights && t >= p.lights.at + i * 0.04;
  return (
    <group position={[0, bob, 0]}>
      {/* casco: obra viva roja, costado gris, proa en cuña */}
      <B s={[FL, 0.14, FB]} pos={[0, HULLBOT + 0.07, 0]} c={c(HULLR)} o={o} />
      <B s={[FL, 0.22, FB]} pos={[0, 0.11, 0]} c={c(HULLG)} o={o} />
      <mesh position={[-FL / 2 - 0.0, 0.04, 0]} rotation={[0, 0, PI / 2]}><cylinderGeometry args={[FB / 2, FB / 2, 0.36, 3, 1, false, PI, PI]} /><Mat c={c(HULLG)} o={o} /></mesh>
      <B s={[FL, 0.02, FB]} pos={[0, 0.23, 0]} c={c(DECK)} o={o} />
      {/* torreta de amarre */}
      <Cyl r={0.09} h={0.1} pos={[TURRET, 0.29, 0]} c={c('#9aa3ab')} o={o} />
      {/* módulos de proceso */}
      {mods.map((m, i) => <group key={i}>
        <B s={[m.w, m.h, m.d]} pos={[m.x, 0.24 + m.h / 2, m.z]} c={c(m.c)} o={o} />
        {!gh && <mesh position={[m.x, 0.24 + m.h * 0.6, m.z + m.d / 2 + 0.002]}><boxGeometry args={[m.w * 0.7, 0.025, 0.003]} /><Glow c={lit(i) ? '#ffd27a' : '#4a5158'} /></mesh>}
      </group>)}
      {/* rack de caños a lo largo */}
      <B s={[1.6, 0.03, 0.05]} pos={[-0.18, 0.5, 0]} c={c(STEEL2)} o={o} />
      {[-0.9, -0.5, -0.1, 0.3, 0.6].map((x) => <B key={x} s={[0.02, 0.26, 0.02]} pos={[x, 0.37, 0]} c={c(STEEL2)} o={o} />)}
      {/* torre de antorcha en la proa */}
      <Rod a={[-1.38, 0.24, -0.14]} b={[-1.32, 0.95, -0.14]} r={0.018} c={c(STEEL)} o={o} />
      <Rod a={[-1.26, 0.24, -0.14]} b={[-1.32, 0.95, -0.14]} r={0.018} c={c(STEEL)} o={o} />
      {!gh && p.flare && <mesh position={[-1.32, 1.02 + Math.sin(t * 9) * 0.01, -0.14]} scale={[1, 1 + Math.sin(t * 13) * 0.15, 1]}><coneGeometry args={[0.035, 0.12, 6]} /><Glow c={'#ff9a3a'} /></mesh>}
      {/* playa libre (cubos de GNL) entre x 0.62 y 1.04 */}
      <B s={[0.44, 0.012, 0.36]} pos={[0.83, 0.246, 0]} c={c('#2b3238')} o={o} />
      {/* habitación y helipuerto en popa */}
      <B s={[0.3, 0.34, 0.38]} pos={[1.28, 0.41, 0]} c={c(WHITE)} o={o} />
      {!gh && <mesh position={[1.128, 0.46, 0]}><boxGeometry args={[0.003, 0.05, 0.3]} /><Glow c={'#1d2a36'} /></mesh>}
      <Cyl r={0.17} h={0.025} pos={[1.3, 0.6, 0]} seg={8} c={c('#3c4a3c')} o={o} />
      {/* cubos de GNL: crecen desde la cubierta, uno por millón de toneladas */}
      {p.cargo && Array.from({ length: p.cargo.n ?? 6 }, (_, i) => { const k = eo((t - p.cargo.at - i * (p.cargo.dt ?? 0.16)) / 0.3); if (k <= 0.001) return null;
        const S = 0.12; const x = 0.7 + (i % 3) * 0.13, z = i < 3 ? -0.075 : 0.075;
        return <mesh key={'cg' + i} position={[x, 0.252 + (S * k) / 2, z]} scale={[1, k, 1]}><boxGeometry args={[S, S, S]} /><Mat c={LNG} e={'#1b5fd0'} ei={0.45} /></mesh>; })}
    </group>
  );
};

/* ---------- Caño con gas adentro ----------
   p: pts (locales), r, draw {at, dur} (se dibuja de punta a punta; sin draw = ya dibujado),
   flow {at, speed, from} (el gas entra en at y avanza; nunca pasa el extremo dibujado), shell (color), o (opacidad) */
export const Pipe: React.FC<P> = ({ t, p }) => {
  const pts: V3[] = p.pts; const r = p.r ?? 0.1;
  const segs = React.useMemo(() => { let acc = 0; return pts.slice(1).map((b, i) => { const a = pts[i]; const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const s = { a, b, L, s0: acc }; acc += L; return s; }); }, [JSON.stringify(pts)]);
  const total = segs.reduce((s, g) => s + g.L, 0);
  const D = p.draw ? total * eio((t - p.draw.at) / (p.draw.dur ?? 1)) : total;
  const at = (s: number): V3 => { for (const g of segs) if (s <= g.s0 + g.L + 1e-6) { const u = clamp((s - g.s0) / g.L); return [lerp(g.a[0], g.b[0], u), lerp(g.a[1], g.b[1], u), lerp(g.a[2], g.b[2], u)]; } return pts[pts.length - 1]; };
  const F = p.flow ? clamp((t - p.flow.at) * (p.flow.speed ?? 2) + (p.flow.from ?? 0), 0, Math.max(0, D - r * 0.6)) : 0;
  const piece = (s0: number, s1: number, rr: number, key: string, mat: React.ReactNode) => segs.map((g, i) => {
    const a = clamp(s0 - g.s0, 0, g.L), b = clamp(s1 - g.s0, 0, g.L); if (b - a < 1e-4) return null;
    const A = at(g.s0 + a), Bp = at(g.s0 + b); const { L, mid, rot } = rodRot(A, Bp);
    return <mesh key={key + i} position={mid} rotation={rot}><cylinderGeometry args={[rr, rr, L, 12, 1, true]} />{mat}</mesh>; });
  const o = p.o ?? 0.5;
  return (
    <group>
      {piece(0, D, r, 's', <Mat c={p.shell ?? '#9fb1ba'} o={o} />)}
      {/* codos y boca abierta */}
      {segs.map((g, i) => (i > 0 && D >= g.s0 ? <mesh key={'j' + i} position={g.a}><sphereGeometry args={[r, 12, 8]} /><Mat c={p.shell ?? '#9fb1ba'} o={o} /></mesh> : null))}
      {D > 0.01 && D < total - 1e-3 && (() => { const A = at(Math.max(0, D - 0.01)), Bp = at(D); const { rot } = rodRot(A, Bp);
        return <mesh position={Bp} rotation={rot}><torusGeometry args={[r, r * 0.12, 5, 14]} /><Mat c={'#d6dde2'} /></mesh>; })()}
      {/* gas: núcleo continuo hasta el frente + pulsos que corren */}
      {F > 0.01 && piece(0, F, r * 0.42, 'c', <Glow c={GAS} o={0.85} />)}
      {F > 0.01 && Array.from({ length: Math.ceil(total / 0.35) + 2 }, (_, i) => { const s = (((t - p.flow.at) * (p.flow.speed ?? 2) * 0.6) % 0.35) + i * 0.35; if (s > F) return null;
        return <mesh key={'q' + i} position={at(s)}><sphereGeometry args={[r * 0.62, 8, 6]} /><Glow c={'#e6fbff'} /></mesh>; })}
    </group>
  );
};

/* ---------- Planta de tratamiento en la costa (compacta) ---------- */
export const Plant: React.FC<P> = ({ t, p }) => (
  <group>
    <B s={[0.9, 0.04, 0.62]} pos={[0, 0.02, 0]} c={'#8e8a80'} />
    <Cyl r={0.07} h={0.6} pos={[-0.25, 0.34, -0.12]} c={STEEL} />
    <Cyl r={0.05} h={0.44} pos={[-0.08, 0.26, -0.16]} c={STEEL} />
    <B s={[0.34, 0.24, 0.26]} pos={[0.2, 0.16, -0.08]} c={'#d7d2c4'} />
    <mesh position={[0.2, 0.2, 0.052]}><boxGeometry args={[0.24, 0.03, 0.003]} /><Glow c={p.on !== undefined && t >= p.on ? '#ffd27a' : '#4a5158'} /></mesh>
    <Ball r={0.12} pos={[0.2, 0.4, -0.08]} c={'#e6e6e0'} d={1} />
    <B s={[0.7, 0.03, 0.04]} pos={[0, 0.5, -0.2]} c={STEEL2} />
  </group>
);

/* ---------- Figura sin rasgos ----------
   p: c (ropa), sign {at} (mueve el brazo derecho hacia la mesa) */
export const Figure: React.FC<P> = ({ t, p }) => {
  const c = p.c ?? '#2c3e57'; const sw = Math.sin(t * 1.6 + (p.ph ?? 0)) * 0.01;
  const arm = p.sign ? curve([[p.sign.at, 0], [p.sign.at + 0.35, 1.1]], t) : 0;
  return (
    <group position={[0, sw, 0]}>
      <B s={[0.12, 0.62, 0.14]} pos={[-0.09, 0.31, 0]} c={'#20242a'} />
      <B s={[0.12, 0.62, 0.14]} pos={[0.09, 0.31, 0]} c={'#20242a'} />
      <B s={[0.38, 0.52, 0.22]} pos={[0, 0.88, 0]} c={c} />
      <B s={[0.09, 0.44, 0.1]} pos={[-0.25, 0.9, 0]} c={c} />
      <group position={[0.25, 1.1, 0]} rotation={[-arm, 0, 0]}><B s={[0.09, 0.44, 0.1]} pos={[0, -0.2, 0]} c={c} /></group>
      <Ball r={0.14} pos={[0, 1.31, 0]} c={'#a88a74'} d={1} />
    </group>
  );
};

/* ---------- Mesa con papel y lapicera ----------
   p: signAt (la lapicera firma), w, d */
export const Table: React.FC<P> = ({ t, p }) => {
  const w = p.w ?? 1.5, d = p.d ?? 0.6, H = 0.62;
  const s = p.signAt !== undefined ? clamp((t - p.signAt) / 1.4) : 0;
  const px = lerp(-0.08, 0.1, s), pz = 0.04 + Math.sin(s * PI * 6) * 0.025;
  return (
    <group>
      <B s={[w, 0.05, d]} pos={[0, H, 0]} c={'#4a3526'} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <B key={i} s={[0.05, H, 0.05]} pos={[a * (w / 2 - 0.06), H / 2, b * (d / 2 - 0.06)]} c={'#35261b'} />)}
      <B s={[0.3, 0.008, 0.4]} pos={[0, H + 0.029, 0.02]} c={'#ecebe4'} />
      {Array.from({ length: 6 }, (_, i) => <B key={i} s={[0.22, 0.002, 0.012]} pos={[0, H + 0.034, -0.12 + i * 0.045]} c={'#9a978d'} />)}
      {s > 0 && <B s={[s * 0.18, 0.003, 0.01]} pos={[-0.08 + s * 0.09, H + 0.035, 0.14]} c={'#1d3a8a'} />}
      <group position={[px, H + 0.07, pz + 0.1]} rotation={[0.5, 0, -0.4]}><Cyl r={0.012} h={0.16} c={'#1d1f24'} seg={6} /></group>
    </group>
  );
};

/* ---------- Pila de monedas a escala ----------
   p: v (millones), k (unidades por millón), at, dur, c */
export const Stack: React.FC<P> = ({ t, p }) => {
  const Hf = p.v * p.k; const g = p.at !== undefined ? eio((t - p.at) / (p.dur ?? 1)) : 1; const H = Hf * lerp(p.from ?? 0, 1, g); if (H <= 0.001) return null;
  const n = Math.ceil(H / 0.05); const R = p.r ?? 0.32;
  return <group>{Array.from({ length: n }, (_, i) => { const h = Math.min(0.05, H - i * 0.05); if (h <= 0) return null;
    return <group key={i} position={[Math.sin(i * 2.1) * 0.006, i * 0.05 + h / 2, Math.cos(i * 1.7) * 0.006]}>
      <Cyl r={R} h={h * 0.86} seg={16} c={p.c ?? GOLD} /><Cyl r={R * 0.96} h={h} seg={16} c={p.c2 ?? '#b98420'} /></group>; })}</group>;
};

/* ---------- 24 baldosas = 24 años (las 2 primeras resaltadas) ---------- */
export const Years: React.FC<P> = ({ t, p }) => {
  const n = 24, cols = p.cols ?? 12, gap = p.gap ?? 0.16;
  return <group>{Array.from({ length: n }, (_, i) => { const k = eo((t - (p.at ?? 0) - i * 0.03) / 0.25); if (k <= 0) return null;
    const x = ((i % cols) - (cols - 1) / 2) * gap, z = Math.floor(i / cols) * gap; const hl = i < 2 && p.hlAt !== undefined && t >= p.hlAt;
    return <mesh key={i} position={[x, 0.015 * k, z]} scale={[k, k, k]}><boxGeometry args={[gap * 0.8, 0.03, gap * 0.8]} /><Mat c={hl ? '#27e0d8' : '#e8e2d2'} e={hl ? '#27e0d8' : undefined} ei={0.4} /></mesh>; })}</group>;
};

/* ---------- Astillero: dique, casco a medio hacer, grúa pórtico que baja un bloque ----------
   p: liftAt (el bloque baja y apoya en su lugar), flagAt */
export const Yard: React.FC<P> = ({ t, p }) => {
  const k = p.liftAt !== undefined ? eio((t - p.liftAt) / 1.0) : 0;
  const blockY = lerp(1.25, 0.322, k); // apoya justo arriba del bloque de abajo
  const tx = 0.55; // x del hueco
  return (
    <group>
      <B s={[3.2, 0.05, 1.5]} pos={[0, 0.025, 0]} c={'#8d8d88'} />
      {/* casco a medio hacer: fondo completo, costados en tramos, falta el bloque del hueco */}
      <B s={[2.6, 0.12, 0.46]} pos={[0, 0.11, 0]} c={HULLR} />
      {[-1.05, -0.55, -0.05].map((x) => <B key={x} s={[0.48, 0.22, 0.46]} pos={[x, 0.28, 0]} c={'#7d868e'} />)}
      <B s={[0.48, 0.04, 0.46]} pos={[tx, 0.19, 0]} c={'#5d656d'} />
      <B s={[0.48, 0.16, 0.46]} pos={[1.05, 0.25, 0]} c={'#7d868e'} />
      {/* andamios */}
      {[-1.2, -0.7, -0.2].map((x) => <B key={'a' + x} s={[0.02, 0.5, 0.02]} pos={[x, 0.3, 0.3]} c={'#c9a13b'} />)}
      <B s={[1.1, 0.02, 0.02]} pos={[-0.7, 0.5, 0.3]} c={'#c9a13b'} />
      {/* grúa pórtico sobre el hueco: patas fuera del casco */}
      {[-0.62, 0.62].map((z) => <group key={z}><B s={[0.08, 1.6, 0.08]} pos={[tx - 0.3, 0.85, z]} c={'#d9b23a'} /><B s={[0.08, 1.6, 0.08]} pos={[tx + 0.3, 0.85, z]} c={'#d9b23a'} /></group>)}
      <B s={[0.7, 0.1, 1.36]} pos={[tx, 1.68, 0]} c={'#d9b23a'} />
      <B s={[0.2, 0.08, 0.2]} pos={[tx, 1.59, 0]} c={'#3b4148'} />
      <B s={[0.01, 1.55 - blockY - 0.11, 0.01]} pos={[tx, (1.55 + blockY + 0.11) / 2, 0]} c={'#222'} />
      <B s={[0.48, 0.22, 0.46]} pos={[tx, blockY, 0]} c={'#9aa3ab'} />
      {/* bandera chica en un mástil del dique */}
      {p.flagAt !== undefined && t >= p.flagAt && (() => { const f = eo((t - p.flagAt) / 0.4); return <group position={[-1.45, 0.05, -0.55]}>
        <Cyl r={0.012} h={0.9} pos={[0, 0.45, 0]} c={'#d0d0d0'} />
        <group position={[0.13, 0.82, 0]} scale={[f, 1, 1]}><B s={[0.26, 0.17, 0.01]} pos={[0, 0, 0]} rot={[0, Math.sin(t * 3) * 0.12, 0]} c={'#d8262c'} />
          <B s={[0.04, 0.04, 0.012]} pos={[-0.07, 0.04, 0.003]} c={'#ffd83a'} /></group></group>; })()}
    </group>
  );
};

/* ---------- Calendario de hojas que se dan vuelta (sin números: el año va en la placa) ----------
   p: flips [t...] */
export const Flip: React.FC<P> = ({ t, p }) => {
  const flips: number[] = p.flips ?? []; const done = flips.filter((f) => t >= f + 0.35).length; const cur = flips.find((f) => t >= f && t < f + 0.35);
  return (
    <group>
      <B s={[0.7, 0.05, 0.3]} pos={[0, 0.025, 0]} c={'#3b4148'} />
      <B s={[0.62, 0.62, 0.04]} pos={[0, 0.36, -0.05]} rot={[-0.15, 0, 0]} c={'#e9e6dc'} />
      <group position={[0, 0.66, -0.03]} rotation={[-0.15, 0, 0]}>
        <B s={[0.62, 0.12, 0.05]} pos={[0, 0, 0]} c={done >= flips.length ? '#e6a92e' : '#c0392b'} />
        {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => <B key={r + '-' + c} s={[0.08, 0.06, 0.005]} pos={[-0.22 + c * 0.11, -0.16 - r * 0.1, 0.03]} c={done >= flips.length && r === 1 && c === 2 ? '#e6a92e' : '#b9b5aa'} />))}
        {cur !== undefined && <group rotation={[-PI * eio((t - cur) / 0.35), 0, 0]}><B s={[0.6, 0.5, 0.006]} pos={[0, -0.28, 0.04]} c={'#f4f1e8'} /></group>}
      </group>
    </group>
  );
};

/* ---------- Reloj de arena ---------- */
export const Hourglass: React.FC<P> = ({ t, p }) => {
  const run = clamp((t - (p.runAt ?? 0)) / (p.dur ?? 6)); const top = 1 - run, bot = run;
  return <group position={[0, 0.5, 0]}>
    <Cyl r={0.34} h={0.06} pos={[0, -0.5, 0]} c={'#4d2f1a'} /><Cyl r={0.34} h={0.06} pos={[0, 0.5, 0]} c={'#4d2f1a'} />
    {[-0.28, 0.28].map((x) => <Cyl key={x} r={0.025} h={1.0} pos={[x, 0, 0]} c={'#2f1b0f'} />)}
    <Cyl r={0.04} r2={0.26} h={0.44} pos={[0, 0.24, 0]} seg={10} c={'#cfe0ee'} o={0.35} />
    <Cyl r={0.26} r2={0.04} h={0.44} pos={[0, -0.24, 0]} seg={10} c={'#cfe0ee'} o={0.35} />
    {top > 0.02 && <Cyl r={0.04} r2={0.04 + 0.18 * top} h={0.36 * top} pos={[0, 0.06 + 0.18 * top, 0]} seg={10} c={'#d8b778'} />}
    {bot > 0.02 && <Cyl r={0.22} r2={0.22 - 0.14 * bot} h={0.3 * bot} pos={[0, -0.44 + 0.15 * bot, 0]} seg={10} c={'#d8b778'} />}
    {run > 0 && run < 1 && <Cyl r={0.008} h={0.4} pos={[0, -0.2, 0]} c={'#d8b778'} />}
  </group>;
};

const withKey = (Cm: React.FC<P>): React.FC<P> => (props) => <KeyCtx.Provider value={true}><Cm {...props} /></KeyCtx.Provider>;

export const EXTRA = {
  world: World,
  well: withKey(Well), cloud: withKey(Cloud), wirecube: withKey(WireCube), thermo: withKey(Thermo), freighter: withKey(Freighter),
  flng: withKey(FLNG), pipe: withKey(Pipe), plant: withKey(Plant), figure: withKey(Figure), table: withKey(Table), stack: withKey(Stack),
  years: withKey(Years), yard: withKey(Yard), flip: withKey(Flip), hourglass: withKey(Hourglass),
};
