import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp, pop, rnd } from '../../src/kit/math';

// Look propio: sala de tribunal sobria (madera nogal, paredes azul pizarra, luz cálida baja) y el Atlántico Sur frío
// (mar azul acero con olas facetadas, cielo cubierto) con una plataforma semisumergible genérica. Distinto de Fénix (jacket fijo,
// mar gris verdoso en corte). Mapa sobrio: solo las islas en gris piedra, sin nombres, sin banderas, sin escudos.
// Jueces y oradores: figuras low-poly sin rasgos (sin ojos ni pelo marcado). Sin carteles 3D con texto, sin logos.
// QC (solo en el bundle de control qc.ts, nunca en el render): con window.__QCF los objetos clave se pintan magenta plano.
// Velo `Shade` (de litio-pileta-salar): pegado a la cámara, oscurece el tercio superior para que la franja de subtítulos no quede clara.
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;

const KeyCtx = React.createContext(false);
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number; side?: boolean }> = ({ c, e, ei, o }) => {
  const key = React.useContext(KeyCtx);
  if (key && qc()) return <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} transparent={o !== undefined && o < 0.05} opacity={o !== undefined && o < 0.05 ? 0 : 1} />;
  return <M c={c} e={e} ei={ei} o={o} />;
};
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 10, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const rod = (a: V3, b: V3, r: number, c: string, key: string) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const L = Math.hypot(dx, dy, dz) || 1e-4;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L)); const eu = new THREE.Euler().setFromQuaternion(q);
  return <mesh key={key} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={[eu.x, eu.y, eu.z]}><cylinderGeometry args={[r, r, L, 5]} /><Mat c={c} /></mesh>;
};

export const WOOD = '#6e4428', WOOD2 = '#5a3720', WOOD3 = '#83542f', SLATE = '#34465c', SLATE2 = '#2a394b', SLATE3 = '#41566f';
export const ROBE = '#1f2836', BAND = '#d9dde2', SKIN = '#b89a82', PAPER = '#ece6d8', INK = '#9a9488';
export const GRAY = '#9aa3ad', SAND = '#c9a46c', RING = '#dfe6ee';
export const STEEL = '#8c96a0', STEEL2 = '#5f6a76', DECK = '#4b535c', HULL = '#c2702f', ISLE = '#8f938a', ISLE2 = '#a5a99f';

/* ---------- Velo oscuro pegado a la cámara (igual que litio-pileta-salar) ---------- */
const Shade: React.FC<{ y1?: number; a?: number; col?: string }> = ({ y1 = 640, a = 0.9, col = '6,10,20' }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 430 ? 1 : 1 - clamp((px - 430) / (y1 - 430)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(${col},${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'mlvshade' + y1 + a + col);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Sala del tribunal ----------
   p: wallZ, lampAt (barrido de lámparas de los pupitres), dim */
export const Court: React.FC<P> = ({ p }) => {
  const wz = p.wallZ ?? -3.2;
  const floor = useTex((g, W, H) => {
    const r = rnd(7); const n = 16;
    for (let i = 0; i < n; i++) { g.fillStyle = ['#4a2e1c', '#553521', '#4e301d', '#5c3a24'][i % 4]; g.fillRect((i * W) / n, 0, W / n, H);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect((i * W) / n, 0, 2, H);
      for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect((i * W) / n, r() * H, W / n, 2); } }
  }, 512, 512, 'mlvfloor');
  const panels = React.useMemo(() => Array.from({ length: 9 }, (_, i) => -4 + i), []);
  return (
    <group>
      <color attach="background" args={['#0c121b']} />
      <fog attach="fog" args={['#0f1620', 12, 30]} />
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.003, 1.5]}><planeGeometry args={[12, 11]} /><meshStandardMaterial map={floor} roughness={0.9} /></mesh>
      {/* pared: zócalo de madera, paño azul pizarra con paneles, cornisa */}
      <mesh position={[0, 3, wz]}><boxGeometry args={[12, 6, 0.1]} /><M c={SLATE2} /></mesh>
      {panels.map((x) => <group key={x}>
        <mesh position={[x, 2.3, wz + 0.06]}><boxGeometry args={[0.82, 2.2, 0.03]} /><M c={SLATE} /></mesh>
        <mesh position={[x + 0.5, 2.3, wz + 0.07]}><boxGeometry args={[0.1, 2.5, 0.06]} /><M c={WOOD2} /></mesh>
      </group>)}
      <mesh position={[0, 0.55, wz + 0.09]}><boxGeometry args={[12, 1.1, 0.06]} /><M c={WOOD2} /></mesh>
      <mesh position={[0, 1.12, wz + 0.12]}><boxGeometry args={[12, 0.06, 0.1]} /><M c={WOOD3} /></mesh>
      <mesh position={[0, 3.55, wz + 0.12]}><boxGeometry args={[12, 0.1, 0.12]} /><M c={WOOD3} /></mesh>
      <mesh position={[-5.6, 3, 0]}><boxGeometry args={[0.1, 6, 10]} /><M c={SLATE2} /></mesh>
      <mesh position={[5.6, 3, 0]}><boxGeometry args={[0.1, 6, 10]} /><M c={SLATE2} /></mesh>
      <hemisphereLight args={['#dfe7f2', '#4a3020', 0.25]} />
      <directionalLight position={[2, 6, 5]} intensity={0.35} color="#ffe9cc" />
      {!p.noShade && <Shade y1={p.shadeY ?? 640} a={p.shadeA ?? 0.9} />}
    </group>
  );
};

/* ---------- Figura sin rasgos (juez sentado u orador de pie) ---------- */
const Figure: React.FC<{ robe?: string; band?: boolean; sit?: boolean; hair?: string; lit?: number; t?: number; ph?: number; arm?: number }> = ({ robe = ROBE, band = true, sit = true, hair, lit = 0, t = 0, ph = 0, arm = 0 }) => {
  const sway = Math.sin(t * 1.6 + ph) * 0.01;
  return (
    <group position={[0, sway, 0]}>
      {!sit && <B s={[0.3, 0.62, 0.22]} pos={[0, 0.31, 0]} c={'#1b2230'} />}
      <B s={[0.42, 0.56, 0.28]} pos={[0, sit ? 0.28 : 0.9, 0]} c={robe} e={lit ? '#ffd9a0' : undefined} ei={lit * 0.12} />
      {band && <B s={[0.12, 0.2, 0.02]} pos={[0, sit ? 0.46 : 1.08, 0.145]} c={BAND} />}
      <group position={[0, sit ? 0.5 : 1.12, 0]} rotation={[-0.2 - arm, 0, 0]}>
        <B s={[0.1, 0.36, 0.11]} pos={[-0.24, -0.16, 0.06]} c={robe} />
        <B s={[0.1, 0.36, 0.11]} pos={[0.24, -0.16, 0.06]} c={robe} />
      </group>
      <mesh position={[0, sit ? 0.72 : 1.34, 0]}><icosahedronGeometry args={[0.15, 1]} /><Mat c={SKIN} /></mesh>
      {hair && <mesh position={[0, sit ? 0.79 : 1.41, -0.02]} scale={[1, 0.6, 1]}><icosahedronGeometry args={[0.152, 1]} /><Mat c={hair} /></mesh>}
    </group>
  );
};

/* posición de cada juez sobre el arco del estrado */
export const NJ = 21, ARC_R = 2.35, ARC_A = 0.92, ARC_Z = -0.35;
export const judgePos = (i: number, y = 0): V3 => { const a = lerp(-ARC_A, ARC_A, i / (NJ - 1)); return [Math.sin(a) * ARC_R, y, ARC_Z - Math.cos(a) * ARC_R + ARC_R * 0.62]; };
const HAIR = ['#3b3530', '#7d7a76', '#22201e', '#b7b3ad', '#4a3a2c'];

/* ---------- Estrado curvo con 21 jueces ----------
   p: lampAt (barrido), rings (aros sin votar: at), ringsOut, hi (índice resaltado) hiAt */
export const Bench: React.FC<P> = ({ t, p }) => {
  const segs = React.useMemo(() => Array.from({ length: NJ }, (_, i) => i), []);
  const DAIS = 0.32, DESK = 1.02;
  return (
    <group>
      {/* tarima */}
      {segs.map((i) => { const [x, , z] = judgePos(i); const a = lerp(-ARC_A, ARC_A, i / (NJ - 1));
        return <group key={i} position={[x, 0, z]} rotation={[0, -a, 0]}>
          <B s={[0.3, DAIS, 0.9]} pos={[0, DAIS / 2, -0.15]} c={WOOD2} />
          {/* frente del pupitre */}
          <B s={[0.3, DESK - DAIS + 0.32, 0.08]} pos={[0, (DESK + 0.32) / 2 - 0.16, 0.28]} c={WOOD} />
          <B s={[0.3, 0.05, 0.06]} pos={[0, 0.5, 0.33]} c={WOOD3} />
          <B s={[0.32, 0.04, 0.3]} pos={[0, DESK + 0.02, 0.2]} c={WOOD3} />
          {/* juez sentado detrás */}
          <group position={[0, DAIS + 0.25, -0.12]}><Figure t={t} ph={i * 0.7} hair={i % 3 === 0 ? HAIR[i % 5] : undefined} lit={p.hi === i && t >= (p.hiAt ?? 99) ? 1 : 0} /></group>
          {/* lámpara del pupitre */}
          {p.lampAt !== undefined && <mesh position={[0.1, DESK + 0.06, 0.16]}><boxGeometry args={[0.08, 0.03, 0.05]} />
            <meshBasicMaterial color={t >= p.lampAt + i * 0.035 ? '#ffd48a' : '#5a4a36'} toneMapped={false} /></mesh>}
        </group>; })}
      {/* sillones (respaldo) detrás */}
      {segs.map((i) => { const [x, , z] = judgePos(i); const a = lerp(-ARC_A, ARC_A, i / (NJ - 1));
        return <group key={'c' + i} position={[x, 0, z]} rotation={[0, -a, 0]}><B s={[0.3, 0.75, 0.06]} pos={[0, DAIS + 0.62, -0.42]} c={'#2c1c12'} /></group>; })}
      {p.hiAt !== undefined && p.hi !== undefined && t >= p.hiAt && (() => { const [x, , z] = judgePos(p.hi); return <pointLight position={[x, 2.0, z + 0.6]} intensity={3 * eo((t - p.hiAt) / 0.4)} distance={2.2} color="#ffdcaa" />; })()}
    </group>
  );
};

/* ---------- Aros de voto sobre cada juez (sin votar) ---------- */
export const Rings: React.FC<P> = ({ t, p }) => {
  const y = p.y ?? 1.62;
  return <group>{Array.from({ length: NJ }, (_, i) => { const k = pop(t - (p.at ?? 0) - i * 0.03); if (k <= 0) return null;
    const fade = p.out !== undefined ? 1 - clamp((t - p.out) / 0.25) : 1; if (fade <= 0) return null;
    const [x, , z] = judgePos(i);
    return <mesh key={i} position={[x, y, z - 0.12]} scale={[k * fade, k * fade, k * fade]}><torusGeometry args={[0.07, 0.018, 6, 14]} /><Mat c={RING} e={RING} ei={0.25} /></mesh>; })}</group>;
};

/* ---------- Fichas: salen de cada juez y forman dos pilas en la mesa (18 y 3); el color recién se ve al apilarse ----------
   p: at (salida), table: [x,y,z] centro de la mesa */
const MINOR = [4, 9, 16];
export const Tokens: React.FC<P> = ({ t, p }) => {
  const at = p.at ?? 0; const [tx, ty, tz] = p.table ?? [0, 0.8, 1.1]; const yStart = p.y ?? 1.62;
  let a = 0, b = 0;
  const list = Array.from({ length: NJ }, (_, i) => { const minor = MINOR.includes(i); const slot = minor ? b++ : a++; return { i, minor, slot }; });
  return <group>{list.map(({ i, minor, slot }) => {
    const [x0, , z0] = judgePos(i); const start: V3 = [x0, yStart, z0 - 0.12];
    const end: V3 = [tx + (minor ? 0.34 : -0.34), ty + 0.02 + slot * 0.038, tz];
    const k = eio((t - at - i * 0.045) / 0.7);
    const pos: V3 = [lerp(start[0], end[0], k), lerp(start[1], end[1], k) + Math.sin(k * PI) * 0.45, lerp(start[2], end[2], k)];
    const landed = k >= 1; const c = landed ? (minor ? SAND : GRAY) : RING;
    return <group key={i} position={pos} rotation={[lerp(PI / 2, 0, k), 0, 0]}>
      {landed ? <Cyl r={0.085} h={0.032} seg={14} c={c} /> : <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.07, 0.018, 6, 14]} /><Mat c={RING} e={RING} ei={0.25} /></mesh>}
    </group>; })}</group>;
};

/* pilas ya armadas (18 y 3) para la balanza y para el final */
const Stack: React.FC<{ n: number; c: string; pos?: V3; grow?: number }> = ({ n, c, pos, grow = 1 }) => (
  <group position={pos}>{Array.from({ length: Math.round(n * grow) }, (_, i) => <Cyl key={i} r={0.085} h={0.032} seg={14} pos={[0, 0.016 + i * 0.038, 0]} c={c} />)}</group>
);

/* ---------- Mesa del secretario (frente al estrado) ---------- */
export const Table: React.FC<P> = ({ p }) => {
  const w = p.w ?? 1.6, d = p.d ?? 0.7, h = p.h ?? 0.78;
  return <group>
    <B s={[w, 0.05, d]} pos={[0, h, 0]} c={WOOD3} />
    <B s={[w - 0.06, h - 0.05, d - 0.1]} pos={[0, (h - 0.05) / 2, 0]} c={WOOD} />
    <B s={[w - 0.2, 0.04, 0.02]} pos={[0, h * 0.62, d / 2 - 0.04]} c={WOOD3} />
  </group>;
};

/* ---------- Escritorio en primer plano (paño azul sobre madera) ---------- */
export const Desk: React.FC<P> = ({ p }) => (
  <group>
    <B s={[p.w ?? 5, 0.12, p.d ?? 3]} pos={[0, -0.06, 0]} c={WOOD2} />
    <B s={[(p.w ?? 5) - 0.5, 0.01, (p.d ?? 3) - 0.5]} pos={[0, 0.005, 0]} c={SLATE2} />
  </group>
);

/* ---------- Papel con renglones grises (sin texto) ---------- */
const Paper: React.FC<{ w?: number; d?: number; lines?: number; seal?: boolean; c?: string }> = ({ w = 0.8, d = 1.05, lines = 9, seal, c = PAPER }) => (
  <group>
    <B s={[w, 0.008, d]} pos={[0, 0.004, 0]} c={c} />
    {Array.from({ length: lines }, (_, i) => <B key={i} s={[w * (i % 3 === 2 ? 0.55 : 0.78), 0.002, 0.018]} pos={[-(w * (i % 3 === 2 ? 0.115 : 0)), 0.009, -d / 2 + 0.14 + i * ((d - 0.42) / Math.max(1, lines - 1))]} c={INK} />)}
    {seal && <group position={[w * 0.27, 0.012, d / 2 - 0.16]}><Cyl r={0.085} h={0.014} seg={16} c={'#3d5878'} /><Cyl r={0.06} h={0.018} seg={16} c={'#4d6a8c'} /></group>}
  </group>
);

/* islas en miniatura (forma simplificada, gris piedra) */
const EAST: [number, number][] = [[-58.95, -51.33], [-58.4, -51.4], [-57.75, -51.55], [-57.8, -51.75], [-58.3, -51.9], [-58.5, -52.2], [-59.0, -52.35], [-59.25, -52.2], [-59.05, -51.95], [-59.4, -51.7], [-59.3, -51.45]];
const WEST: [number, number][] = [[-60.1, -51.3], [-59.6, -51.45], [-59.55, -51.8], [-59.85, -52.15], [-60.4, -52.25], [-61.1, -52.0], [-61.25, -51.65], [-60.6, -51.35]];
export const SEALION: [number, number] = [-59.45, -49.75];
const LON0 = -59.5, LAT0 = -51.0;
/** lon/lat -> x,z del mapa (escala k unidades por grado de latitud) */
export const LL = (lon: number, lat: number, k = 0.9): [number, number] => [(lon - LON0) * k * 0.62, -(lat - LAT0) * k];
const IsleShape: React.FC<{ pts: [number, number][]; k: number; h: number; c: string }> = ({ pts, k, h, c }) => {
  const geo = React.useMemo(() => { const s = new THREE.Shape(); pts.forEach(([lo, la], i) => { const [x, z] = LL(lo, la, k); if (i) s.lineTo(x, -z); else s.moveTo(x, -z); });
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-PI / 2); return g; }, [k, h]);
  return <mesh geometry={geo}><Mat c={c} /></mesh>;
};
export const Isles: React.FC<{ k?: number; h?: number }> = ({ k = 0.9, h = 0.05 }) => (
  <group><IsleShape pts={EAST} k={k} h={h} c={ISLE} /><IsleShape pts={WEST} k={k} h={h} c={ISLE2} /></group>
);

/* ---------- Mapa sobrio: mar, cuadrícula tenue, islas y el punto de Sea Lion ----------
   p: markAt, ringAt (contorno de las islas), k, rigAt */
export const MapSea: React.FC<P> = ({ t, p }) => {
  const sea = useTex((g, W, H) => {
    const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.75); gr.addColorStop(0, '#1d3550'); gr.addColorStop(1, '#0b1726');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(160,190,220,.10)'; g.lineWidth = 2; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo((i * W) / 12, 0); g.lineTo((i * W) / 12, H); g.stroke(); g.beginPath(); g.moveTo(0, (i * H) / 12); g.lineTo(W, (i * H) / 12); g.stroke(); }
  }, 1024, 1024, 'mlvmapsea');
  return <group>
    <color attach="background" args={['#0b1726']} />
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 0]}><planeGeometry args={[14, 14]} /><meshBasicMaterial map={sea} toneMapped={false} /></mesh>
    <hemisphereLight args={['#e6eef8', '#203040', 0.9]} />
    <directionalLight position={[-2, 6, 3]} intensity={0.9} color="#ffffff" />
    {!p.noShade && <Shade y1={p.shadeY ?? 640} a={p.shadeA ?? 0.9} />}
  </group>;
};
export const MapPieces: React.FC<P> = ({ t, p }) => {
  const k = p.k ?? 0.9; const [mx, mz] = LL(SEALION[0], SEALION[1], k);
  const mk = p.markAt !== undefined ? pop(t - p.markAt) : 0;
  const pulse = p.markAt !== undefined && t > p.markAt ? ((t - p.markAt) % 1.4) / 1.4 : -1;
  const rk = p.ringAt !== undefined ? eo((t - p.ringAt) / 0.6) : 0;
  const [cx, cz] = LL(-59.5, -51.8, k);
  return <group>
    <group position={[0, 0.006, 0]}><Isles k={k} h={0.05} /></group>
    {mk > 0 && <group position={[mx, 0.01, mz]}>
      <group scale={[mk, mk, mk]}><Cyl r={0.06} h={0.03} seg={16} c={'#e2e7ec'} pos={[0, 0.015, 0]} /><MiniRig /></group>
      {pulse >= 0 && <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[0.2 + pulse * 0.5, 0.2 + pulse * 0.5, 1]}>
        <ringGeometry args={[0.9, 1, 32]} /><meshBasicMaterial color="#dfe8f2" transparent opacity={0.6 * (1 - pulse)} toneMapped={false} /></mesh>}
    </group>}
    {rk > 0 && <mesh rotation={[-PI / 2, 0, 0]} position={[cx, 0.012, cz]} scale={[1.45 * k, 0.95 * k, 1]}>
      <ringGeometry args={[0.97, 1.0, 64, 1, 0, 2 * PI * rk]} /><meshBasicMaterial color="#dfe8f2" toneMapped={false} /></mesh>}
  </group>;
};
const MiniRig: React.FC = () => (
  <group scale={[0.11, 0.11, 0.11]}>
    <B s={[1.6, 0.22, 1.6]} pos={[0, 0.9, 0]} c={DECK} />
    {[[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].map(([x, z], i) => <Cyl key={i} r={0.17} h={0.9} pos={[x, 0.45, z]} c={HULL} />)}
    <Cyl r={0.42} r2={0.08} h={1.5} seg={4} pos={[0, 1.75, 0]} c={STEEL} />
  </group>
);

/* ---------- Mar del Atlántico Sur (olas facetadas, cielo cubierto) ---------- */
export const Sea: React.FC<P> = ({ t, p }) => {
  const sky = useTex((g, W, H) => {
    const gr = g.createLinearGradient(0, H, 0, 0);
    [[0, '#9fb0bf'], [0.06, '#7d93a8'], [0.16, '#4f6680'], [0.3, '#2a3d55'], [0.5, '#142236'], [1, '#070d18']].forEach(([f, c]) => gr.addColorStop(f as number, c as string));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const r = rnd(9); g.globalAlpha = 0.08; g.fillStyle = '#d0dbe6';
    for (let i = 0; i < 30; i++) { const y = H * (0.82 + r() * 0.12); g.fillRect(r() * W, y, 60 + r() * 140, 3 + r() * 5); }
  }, 256, 1024, 'mlvsky');
  const geo = React.useMemo(() => { const g = new THREE.PlaneGeometry(22, 16, 44, 32); g.rotateX(-PI / 2); return g.toNonIndexed(); }, []);
  const base = React.useMemo(() => Float32Array.from((geo.attributes.position as THREE.BufferAttribute).array as Float32Array), [geo]);
  const pos = geo.attributes.position as THREE.BufferAttribute; const amp = p.amp ?? 0.07;
  for (let i = 0; i < pos.count; i++) { const x = base[i * 3], z = base[i * 3 + 2];
    const y = amp * (Math.sin(x * 1.3 + t * 1.1) * 0.6 + Math.sin(z * 1.7 - t * 1.4 + x * 0.4) * 0.5 + Math.sin((x + z) * 2.6 + t * 2.0) * 0.25);
    pos.setY(i, y); }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return <group>
    <color attach="background" args={['#0a1424']} />
    <fog attach="fog" args={['#7c90a4', p.fogNear ?? 7, p.fogFar ?? 19]} />
    <mesh position={[0, 5.5, -9]}><planeGeometry args={[30, 16]} /><meshBasicMaterial map={sky} toneMapped={false} fog={false} /></mesh>
    <mesh geometry={geo} position={[0, 0, -1]}><meshStandardMaterial color="#1f3a55" flatShading roughness={0.55} metalness={0.15} /></mesh>
    <hemisphereLight args={['#c8d6e4', '#0c1a2a', 0.7]} />
    <directionalLight position={[-4, 5, 2]} intensity={1.1} color="#e8eef6" />
    {!p.noShade && <Shade y1={p.shadeY ?? 640} a={p.shadeA ?? 0.9} />}
  </group>;
};

/* ---------- Plataforma semisumergible genérica ----------
   p: drill: {at, stopAt, low} perforación (sarta que baja y se detiene), spin (giro de la mesa), bars: at (barras de pausa) */
export const Rig: React.FC<P> = ({ t, p }) => {
  const bob = Math.sin(t * 0.9) * 0.02;
  const DY = 1.0; // altura de la cubierta
  const legs: [number, number][] = [[-0.75, -0.65], [0.75, -0.65], [-0.75, 0.65], [0.75, 0.65]];
  const dtop = DY + 1.65, dbase = DY + 0.12;
  const corners: V3[] = [[-0.3, dbase, -0.3], [0.3, dbase, -0.3], [0.3, dbase, 0.3], [-0.3, dbase, 0.3]];
  const top: V3[] = corners.map(([x, , z]) => [x * 0.25, dtop, z * 0.25]);
  const d = p.drill; let blockY = dtop - 0.25;
  if (d) { const k = d.at !== undefined ? clamp((t - d.at) / 1.2) : 0; const lim = d.stopAt !== undefined && t >= d.stopAt ? clamp((d.stopAt - d.at) / 1.2) : k; blockY = lerp(dtop - 0.25, dbase + 0.45, eio(Math.min(k, lim))); }
  return (
    <group position={[0, bob, 0]} rotation={[Math.sin(t * 0.7) * 0.01, 0, Math.sin(t * 0.8) * 0.012]}>
      {/* pontones */}
      {[-0.65, 0.65].map((z) => <B key={z} s={[2.2, 0.26, 0.38]} pos={[0, -0.06, z]} c={HULL} />)}
      {/* columnas */}
      {legs.map(([x, z], i) => <Cyl key={i} r={0.17} h={DY} pos={[x, DY / 2, z]} c={HULL} seg={10} />)}
      {legs.map(([x, z], i) => <B key={'b' + i} s={[0.36, 0.06, 0.36]} pos={[x, 0.28, z]} c={'#f0ece2'} />)}
      {/* cubierta y módulos */}
      <B s={[1.9, 0.2, 1.7]} pos={[0, DY + 0.02, 0]} c={DECK} />
      <B s={[0.7, 0.34, 0.6]} pos={[-0.55, DY + 0.29, 0.45]} c={'#d8d4c8'} />
      <B s={[0.55, 0.26, 0.5]} pos={[0.6, DY + 0.25, 0.5]} c={STEEL2} />
      <B s={[0.5, 0.05, 0.5]} pos={[0.65, DY + 0.55, -0.45]} c={'#3d6b52'} />
      <Cyl r={0.04} h={0.4} pos={[0.65, DY + 0.32, -0.45]} c={STEEL2} />
      {/* torre de perforación en celosía */}
      {corners.map((c, i) => rod(c, top[i], 0.022, STEEL, 'l' + i))}
      {[0.35, 0.7, 1.05, 1.35].map((h, j) => { const y = dbase + h; const f = 1 - (h / (dtop - dbase)) * 0.75; const q: V3[] = corners.map(([x, , z]) => [x * f, y, z * f]);
        return q.map((a, i) => rod(a, q[(i + 1) % 4], 0.014, STEEL, `r${j}-${i}`)); })}
      <B s={[0.16, 0.08, 0.16]} pos={[0, dtop + 0.04, 0]} c={STEEL2} />
      {/* aparejo y sarta */}
      <B s={[0.12, 0.14, 0.12]} pos={[0, blockY, 0]} c={'#d9a21e'} />
      <Cyl r={0.018} h={Math.max(0.01, blockY - dbase)} pos={[0, (blockY + dbase) / 2, 0]} c={'#cfd5db'} />
      <group position={[0, dbase + 0.03, 0]} rotation={[0, d && d.spin && !(d.stopAt !== undefined && t >= d.stopAt) ? t * 3 : 0, 0]}><Cyl r={0.16} h={0.05} seg={8} c={STEEL2} /></group>
      {/* grúa */}
      {rod([-0.8, DY + 0.1, -0.6], [-1.25, DY + 0.9, -0.2], 0.025, '#d9a21e', 'crane')}
      {/* helipuerto */}
      <Cyl r={0.36} h={0.04} seg={8} pos={[0.65, DY + 0.58, -0.45]} c={'#3d6b52'} />
    </group>
  );
};

/* ---------- Barras de pausa (símbolo, no texto) ---------- */
export const PauseBars: React.FC<P> = ({ tt, p }) => {
  const k = eo(tt / 0.4); const c = p.c ?? '#dfe8f2';
  return <group scale={[1, Math.max(0.001, k), 1]}>
    <B s={[0.16, 0.62, 0.1]} pos={[-0.15, 0.31, 0]} c={c} e={c} ei={0.4} />
    <B s={[0.16, 0.62, 0.1]} pos={[0.15, 0.31, 0]} c={c} e={c} ei={0.4} />
  </group>;
};

/* ---------- Tope: barra que frena la sarta ---------- */
export const Clamp: React.FC<P> = ({ tt }) => <group scale={[eo(tt / 0.3), 1, 1]}><B s={[0.5, 0.05, 0.1]} c={'#dfe8f2'} e={'#dfe8f2'} ei={0.4} /></group>;

/* ---------- Buque tanque con manguera y válvula cerrada ---------- */
export const Tanker: React.FC<P> = ({ t, p }) => {
  const bob = Math.sin(t * 1.0 + 1) * 0.02; const vk = p.valveAt !== undefined ? eio((t - p.valveAt) / 0.8) : 0;
  return <group position={[0, bob, 0]}>
    <B s={[2.6, 0.34, 0.52]} pos={[0, 0.06, 0]} c={'#3a4654'} />
    <B s={[2.5, 0.06, 0.5]} pos={[0, 0.25, 0]} c={'#7a3c2c'} />
    <B s={[0.42, 0.42, 0.44]} pos={[1.0, 0.48, 0]} c={'#e6e2d8'} />
    <B s={[0.2, 0.12, 0.2]} pos={[1.0, 0.75, 0]} c={'#e6e2d8'} />
    {[-0.7, -0.25, 0.2].map((x) => <Cyl key={x} r={0.12} h={0.14} pos={[x, 0.35, 0]} c={'#8b939b'} />)}
    {/* válvula: volante que gira y queda cruzado */}
    <group position={[-1.05, 0.48, 0.0]} rotation={[0, 0, vk * PI]}>
      <mesh rotation={[0, PI / 2, 0]}><torusGeometry args={[0.11, 0.02, 6, 16]} /><Mat c={'#dfe8f2'} e={'#dfe8f2'} ei={0.3} /></mesh>
      <B s={[0.02, 0.22, 0.02]} c={'#dfe8f2'} />
    </group>
    <Cyl r={0.025} h={0.2} pos={[-1.05, 0.36, 0]} c={'#8b939b'} />
  </group>;
};
/* manguera entre la plataforma y el buque (catenaria baja) */
export const Hose: React.FC<P> = ({ p }) => {
  const a: V3 = p.a, b: V3 = p.b; const n = 10;
  const pts: V3[] = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * PI) * (p.sag ?? 0.25), lerp(a[2], b[2], u)]; });
  return <group>{pts.slice(1).map((q, i) => rod(pts[i], q, 0.022, '#2c2f33', 'h' + i))}</group>;
};

/* ---------- Libro abierto (la convención) con marco del ámbito y la miniatura de las islas ----------
   p: flipAt, isleOutAt */
export const Book: React.FC<P> = ({ t, p }) => {
  const fk = p.flipAt !== undefined ? eio((t - p.flipAt) / 0.7) : 0;
  return <group>
    <B s={[1.5, 0.06, 1.0]} pos={[0, 0.03, 0]} c={'#2b4566'} />
    <group position={[-0.37, 0.075, 0]} rotation={[0, 0, 0.04]}><Paper w={0.7} d={0.9} lines={8} /></group>
    <group position={[0.37, 0.075, 0]} rotation={[0, 0, -0.04]}><Paper w={0.7} d={0.9} lines={8} /></group>
    {fk > 0 && fk < 1 && <group position={[0, 0.085, 0]} rotation={[0, 0, -PI * fk]}><group position={[0.36, 0, 0]}><B s={[0.7, 0.006, 0.88]} c={PAPER} /></group></group>}
  </group>;
};
/** marco del ámbito: contorno luminoso en el paño */
export const Frame: React.FC<P> = ({ tt, p }) => {
  const w = p.w ?? 2.0, d = p.d ?? 1.5, k = eo(tt / 0.5), c = p.c ?? '#9fc2e6', th = 0.035;
  return <group scale={[k, 1, k]}>
    <B s={[w, 0.012, th]} pos={[0, 0.006, -d / 2]} c={c} e={c} ei={0.7} /><B s={[w, 0.012, th]} pos={[0, 0.006, d / 2]} c={c} e={c} ei={0.7} />
    <B s={[th, 0.012, d]} pos={[-w / 2, 0.006, 0]} c={c} e={c} ei={0.7} /><B s={[th, 0.012, d]} pos={[w / 2, 0.006, 0]} c={c} e={c} ei={0.7} />
  </group>;
};
/** islas sobre una baldosa azul, que se desliza fuera del marco */
export const IsleTile: React.FC<P> = ({ t, p }) => {
  const m = p.moveAt !== undefined ? eio((t - p.moveAt) / 0.8) : 0; const [dx, dz] = p.to ?? [0, 0];
  return <group position={[dx * m, 0, dz * m]}>
    <B s={[0.9, 0.05, 0.6]} pos={[0, 0.025, 0]} c={'#1d3550'} />
    <group position={[0.02, 0.05, 0.52]}><Isles k={0.42} h={0.03} /></group>
  </group>;
};

/* ---------- Carpetas cerradas con ícono (reloj = urgencia, gota sobre ola = ambiente) y faja ----------
   p: icon: 'clock'|'drop', bandAt */
export const Folder: React.FC<P> = ({ t, p }) => {
  const bk = p.bandAt !== undefined ? eo((t - p.bandAt) / 0.35) : 0; const c = p.c ?? '#2f4a6b';
  return <group>
    <B s={[0.9, 0.14, 1.15]} pos={[0, 0.07, 0]} c={c} />
    <B s={[0.86, 0.12, 1.11]} pos={[0.02, 0.065, 0]} c={'#e9e3d4'} />
    <B s={[0.9, 0.02, 1.15]} pos={[0, 0.15, 0]} c={c} />
    <group position={[0, 0.17, -0.1]}>
      {p.icon === 'clock' ? <group><Cyl r={0.2} h={0.02} seg={20} c={'#e6ebf0'} /><B s={[0.025, 0.015, 0.14]} pos={[0, 0.015, -0.06]} c={'#1c2533'} /><B s={[0.1, 0.015, 0.025]} pos={[0.045, 0.015, 0]} c={'#1c2533'} /></group>
        : <group><B s={[0.44, 0.02, 0.07]} pos={[0, 0.0, 0.12]} c={'#6fa3cf'} /><B s={[0.3, 0.02, 0.06]} pos={[0, 0.0, 0.2]} c={'#6fa3cf'} />
          <mesh position={[0, 0.02, -0.05]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[0.11, 12]} /><Mat c={'#20262e'} /></mesh>
          <mesh position={[0, 0.02, -0.16]} rotation={[-PI / 2, 0, PI]}><circleGeometry args={[0.07, 3]} /><Mat c={'#20262e'} /></mesh></group>}
    </group>
    {bk > 0 && <B s={[0.96, 0.18, 0.12]} pos={[0, 0.08, 0.32]} rot={[0, 0, 0]} c={'#c7ccd2'} />}
    {bk > 0 && <group scale={[bk, 1, 1]}><B s={[0.96, 0.012, 0.12]} pos={[0, 0.166, 0.32]} c={'#c7ccd2'} /></group>}
  </group>;
};

/* ---------- La orden: papel con sello y tres tarjetas ----------
   p: cardsAt [a,b,c] (aparecen arriba), dropAt [a,b,c] (caen sobre el papel), glowAt */
const CardIcon: React.FC<{ i: number }> = ({ i }) => i === 0
  ? <group position={[0, 0.012, -0.02]}><mesh rotation={[PI, 0, 0]} position={[0, 0.02, 0.03]}><coneGeometry args={[0.07, 0.16, 4]} /><Mat c={'#1c2533'} /></mesh><B s={[0.02, 0.01, 0.14]} pos={[0, 0.005, -0.1]} c={'#1c2533'} /></group>
  : i === 1 ? <group position={[0, 0.03, -0.02]}><Cyl r={0.07} h={0.1} pos={[0, 0.0, 0]} c={'#1c2533'} /><B s={[0.16, 0.01, 0.02]} pos={[0, 0.06, 0]} c={'#1c2533'} /></group>
    : <group position={[0, 0.012, -0.02]}><B s={[0.16, 0.008, 0.2]} c={'#ffffff'} /><B s={[0.12, 0.012, 0.02]} pos={[0, 0.004, -0.05]} c={'#1c2533'} /><B s={[0.12, 0.012, 0.02]} pos={[0, 0.004, 0.0]} c={'#1c2533'} /><Cyl r={0.03} h={0.012} pos={[0.04, 0.004, 0.06]} c={'#3d5878'} /></group>;
export const Order: React.FC<P> = ({ t, p }) => {
  const xs = [-0.42, 0, 0.42];
  return <group>
    <Paper w={1.4} d={1.0} lines={7} seal />
    {xs.map((x, i) => { const a = p.cardsAt?.[i]; if (a === undefined || t < a) return null; const k = pop(t - a);
      const dk = p.dropAt?.[i] !== undefined ? eio((t - p.dropAt[i]) / 0.45) : 0;
      const y = lerp(0.6, 0.03, dk); const glow = p.glowAt !== undefined && t >= p.glowAt ? 0.3 : 0; const tilt = lerp(-1.1, 0, dk);
      return <group key={i} position={[x, y, lerp(-0.05, 0.05, dk)]} rotation={[tilt, 0, 0]} scale={[k, k, k]}>
        <B s={[0.36, 0.02, 0.48]} c={'#f6f2e8'} e={'#f6f2e8'} ei={glow} />
        <B s={[0.36, 0.022, 0.05]} pos={[0, 0.001, -0.215]} c={['#5b7fa8', '#5b7fa8', '#5b7fa8'][i]} />
        <CardIcon i={i} />
      </group>; })}
  </group>;
};

/* ---------- Pila de licencias (hojas en blanco con sello) y una nueva que no baja ---------- */
export const Licenses: React.FC<P> = ({ t, p }) => {
  const n = 6; const nk = p.newAt !== undefined ? t - p.newAt : -1;
  const y = nk >= 0 ? lerp(0.9, 0.42, eo(nk / 0.5)) : 0.9;
  return <group>
    {Array.from({ length: n }, (_, i) => <group key={i} position={[Math.sin(i * 2.1) * 0.02, i * 0.03, Math.cos(i * 1.3) * 0.02]} rotation={[0, Math.sin(i) * 0.05, 0]}><B s={[0.62, 0.025, 0.82]} c={i % 2 ? '#efe9dc' : '#e6dfcf'} /></group>)}
    <group position={[0, n * 0.03, 0]}><Paper w={0.62} d={0.82} lines={5} seal /></group>
    {nk >= 0 && <group position={[0, y, 0]} rotation={[0.25, 0, 0]} scale={[pop(nk), pop(nk), pop(nk)]}><B s={[0.62, 0.02, 0.82]} c={'#fbf8f1'} o={0.92} /></group>}
  </group>;
};

/* ---------- Candado que queda abierto ---------- */
export const Padlock: React.FC<P> = ({ t, p }) => {
  const lift = p.tryAt !== undefined ? Math.max(0, Math.sin(clamp((t - p.tryAt) / 0.8) * PI)) * 0.06 : 0;
  return <group>
    <B s={[0.36, 0.3, 0.14]} pos={[0, 0.15, 0]} c={'#b8bfc7'} />
    <Cyl r={0.035} h={0.02} rot={[PI / 2, 0, 0]} pos={[0, 0.16, 0.075]} c={'#2a2f36'} />
    <group position={[0, 0.3 + 0.12 - lift, 0]}>
      <B s={[0.05, 0.34, 0.05]} pos={[-0.11, 0.08, 0]} c={'#8e979f'} />
      <B s={[0.05, 0.14, 0.05]} pos={[0.11, 0.18, 0]} c={'#8e979f'} />
      <B s={[0.27, 0.05, 0.05]} pos={[0, 0.25, 0]} c={'#8e979f'} />
    </group>
  </group>;
};

/* ---------- Atril con orador (dos iguales, misma luz) ---------- */
export const Lectern: React.FC<P> = ({ t, p }) => {
  const on = p.on !== undefined ? eo((t - p.on) / 0.4) : 0;
  return <group>
    <group position={[0, 0, -0.32]}><Figure sit={false} band={false} robe={'#2b3646'} t={t} ph={p.ph ?? 0} arm={0.35} lit={on} /></group>
    <B s={[0.62, 1.0, 0.36]} pos={[0, 0.5, 0.05]} c={WOOD} />
    <B s={[0.7, 0.05, 0.46]} pos={[0, 1.04, 0.03]} rot={[0.22, 0, 0]} c={WOOD3} />
    <B s={[0.5, 0.06, 0.05]} pos={[0, 0.2, 0.235]} c={WOOD3} />
    <Cyl r={0.012} h={0.3} pos={[0.12, 1.2, -0.05]} rot={[-0.5, 0, 0]} c={'#20252c'} />
    <pointLight position={[0, 2.4, 0.9]} intensity={2.2 + on * 0.0} distance={3.2} color="#ffe2b8" />
  </group>;
};

/* ---------- Reloj de arena y pila de carpetas que crece ---------- */
export const Hourglass: React.FC<P> = ({ t, p }) => {
  const fl = p.flipAt !== undefined ? eio((t - p.flipAt) / 0.6) : 0; const run = clamp((t - (p.runAt ?? 0)) / 6);
  const top = 1 - run * (1 - fl), bot = run * (1 - fl) + fl * 0;
  return <group rotation={[0, 0, fl * PI]} position={[0, fl * 0, 0]}>
    <group position={[0, 0.5, 0]}>
      <Cyl r={0.34} h={0.06} pos={[0, -0.5, 0]} c={WOOD3} /><Cyl r={0.34} h={0.06} pos={[0, 0.5, 0]} c={WOOD3} />
      {[[-0.28, -0.0], [0.28, 0.0]].map(([x], i) => <Cyl key={i} r={0.025} h={1.0} pos={[x, 0, 0]} c={WOOD2} />)}
      <Cyl r={0.04} r2={0.26} h={0.44} pos={[0, 0.24, 0]} seg={10} c={'#cfe0ee'} o={0.35} />
      <Cyl r={0.26} r2={0.04} h={0.44} pos={[0, -0.24, 0]} seg={10} c={'#cfe0ee'} o={0.35} />
      {top > 0.02 && <Cyl r={0.04} r2={0.04 + 0.18 * top} h={0.36 * top} pos={[0, 0.06 + 0.18 * top, 0]} seg={10} c={SAND} />}
      {bot > 0.02 && <Cyl r={0.22} r2={0.22 - 0.14 * bot} h={0.3 * bot} pos={[0, -0.44 + 0.15 * bot, 0]} seg={10} c={SAND} />}
      {run > 0 && run < 1 && fl === 0 && <Cyl r={0.008} h={0.4} pos={[0, -0.2, 0]} c={SAND} />}
    </group>
  </group>;
};
export const Files: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 9; const at = p.at ?? 0;
  return <group>{Array.from({ length: n }, (_, i) => { const k = pop(t - at - i * 0.22); if (k <= 0) return null;
    return <group key={i} position={[Math.sin(i * 1.7) * 0.03, 0.06 + i * 0.12, Math.cos(i * 2.3) * 0.03]} rotation={[0, Math.sin(i * 1.3) * 0.12, 0]} scale={[k, k, k]}>
      <B s={[0.8, 0.1, 0.6]} c={['#2f4a6b', '#3c5a7d', '#5b4636'][i % 3]} /><B s={[0.76, 0.08, 0.6]} pos={[0.03, 0, 0.005]} c={'#e9e3d4'} />
    </group>; })}</group>;
};

/* ---------- Balanza: brazo, dos platillos; contenido: 'votes' (18 y 3) o 'rings' (sin votar) ---------- */
export const Scale: React.FC<P> = ({ t, p }) => {
  const tilt = p.kind === 'votes' ? lerp(0, 0.16, eio((t - (p.tiltAt ?? 0)) / 0.8)) : Math.sin(t * 1.2) * 0.01;
  const L = 0.62, H = 1.25;
  const pan = (side: number, content: React.ReactNode) => { const y = H - side * Math.sin(tilt) * L * -1; const x = side * Math.cos(tilt) * L;
    return <group position={[x, y, 0]}>
      {[[-0.12, -0.08], [0.12, -0.08], [0, 0.12]].map(([dx, dz], i) => rod([0, 0, 0], [dx, -0.42, dz], 0.006, '#c9cdd2', 's' + side + i))}
      <group position={[0, -0.44, 0]}><Cyl r={0.24} r2={0.2} h={0.04} seg={14} c={'#c9cdd2'} />{content}</group>
    </group>; };
  const g = p.grow !== undefined ? clamp((t - p.grow) / 0.6) : 1;
  return <group>
    <Cyl r={0.2} r2={0.26} h={0.06} pos={[0, 0.03, 0]} c={WOOD3} />
    <Cyl r={0.03} h={H} pos={[0, H / 2, 0]} c={'#c9cdd2'} />
    <mesh position={[0, H + 0.02, 0]}><icosahedronGeometry args={[0.05, 0]} /><Mat c={'#c9cdd2'} /></mesh>
    <group position={[0, H, 0]} rotation={[0, 0, -tilt]}><B s={[L * 2 + 0.06, 0.035, 0.035]} c={'#c9cdd2'} /></group>
    {p.kind === 'votes'
      ? <>{pan(-1, <Stack n={18} c={GRAY} pos={[0, 0.02, 0]} grow={g} />)}{pan(1, <Stack n={3} c={SAND} pos={[0, 0.02, 0]} grow={g} />)}</>
      : <>{pan(-1, null)}{pan(1, null)}</>}
  </group>;
};
/** aros sin votar flotando en hilera (para el fondo) */
export const RingRow: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 21, w = p.w ?? 1.5;
  return <group>{Array.from({ length: n }, (_, i) => { const k = pop(t - (p.at ?? 0) - i * 0.025); if (k <= 0) return null; const col = i % 7, row = Math.floor(i / 7);
    return <mesh key={i} position={[lerp(-w / 2, w / 2, col / 6), row * 0.2 + Math.sin(t * 1.5 + i) * 0.015, 0]} scale={[k, k, k]}><torusGeometry args={[0.065, 0.016, 6, 14]} /><Mat c={RING} e={RING} ei={0.25} /></mesh>; })}</group>;
};

const withKey = (Cm: React.FC<P>): React.FC<P> => (props) => <KeyCtx.Provider value={true}><Cm {...props} /></KeyCtx.Provider>;

export const EXTRA = {
  court: Court, mapsea: MapSea, sea: Sea, desk: Desk,
  bench: withKey(Bench), rings: withKey(Rings), tokens: withKey(Tokens), table: withKey(Table), mappieces: withKey(MapPieces), rig: withKey(Rig),
  pausebars: withKey(PauseBars), clamp: withKey(Clamp), tanker: withKey(Tanker), hose: withKey(Hose), book: withKey(Book), frame: withKey(Frame), isletile: withKey(IsleTile),
  folder: withKey(Folder), order: withKey(Order), licenses: withKey(Licenses), padlock: withKey(Padlock), lectern: withKey(Lectern), hourglass: withKey(Hourglass),
  files: withKey(Files), scale: withKey(Scale), ringrow: withKey(RingRow),
};
