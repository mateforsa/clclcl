import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { M, useTex } from '../../src/kit/Props';
import { clamp, eio, eo, lerp } from '../../src/kit/math';

// Look propio: laboratorio de choques. Piso gris claro con guías amarillas, paredes oscuras, focos de estudio.
// Un auto genérico low-poly (SIN logos, sin patente con texto), barrera de deformación, carro de impacto lateral, maniquíes sin cara,
// silla infantil y cinco estrellas VACÍAS en un tablero. Sin texto 3D: nombres y cifras solo en placas 2D (tag).
// Choques: el frente del auto (o la cara del carro lateral) se detiene en la cara de la barrera y lo que se acorta es el capó:
// hay contacto, nunca se atraviesa. Entradas sin pop: crecen, giran o llegan rodando.
// La franja de subtítulos (y 290-390 px) siempre queda oscura: `Shade` (de litio-pileta-salar) es un velo pegado a la cámara.
type P = { t: number; tt: number; p: any };
type V3 = [number, number, number];
const PI = Math.PI;

const KeyCtx = React.createContext(false);
const qc = () => typeof window !== 'undefined' && !!(window as any).__QCF;
const Key: React.FC<{ children: React.ReactNode }> = ({ children }) => <KeyCtx.Provider value={true}>{children}</KeyCtx.Provider>;
const Mat: React.FC<{ c: string; e?: string; ei?: number; o?: number }> = ({ c, e, ei, o }) => {
  const key = React.useContext(KeyCtx);
  if (key && qc()) return <meshBasicMaterial color="#ff00ff" toneMapped={false} fog={false} transparent={o !== undefined} opacity={o !== undefined ? Math.max(o, 0.6) : 1} />;
  return <M c={c} e={e} ei={ei} o={o} />;
};
const B: React.FC<{ s: V3; pos?: V3; rot?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ s, pos, rot, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={s} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number; c: string; e?: string; ei?: number; o?: number }> = ({ r, r2, h, pos, rot, seg = 12, c, e, ei, o }) => (
  <mesh position={pos} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const Ball: React.FC<{ r: number; pos?: V3; s?: V3; c: string; e?: string; ei?: number; o?: number }> = ({ r, pos, s, c, e, ei, o }) => (
  <mesh position={pos} scale={s}><icosahedronGeometry args={[r, 1]} /><Mat c={c} e={e} ei={ei} o={o} /></mesh>
);
const mix = (a: string, b: string, k: number) => (k <= 0 ? a : k >= 1 ? b : '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString());
const ramp = (t: number, at?: number, d = 0.5) => (at === undefined ? 1 : eo((t - at) / d));

export const YEL = '#f2c230', DARK = '#23262d', CARC = ['#c9ced6', '#3a6fd0', '#c8453a', '#e9e9ec'], RED = '#ff3b4e', CYAN = '#27e0d8';

/* ---------- Velo oscuro pegado a la cámara ---------- */
const Shade: React.FC<{ y1?: number; a?: number }> = ({ y1 = 620, a = 0.92 }) => {
  const { camera } = useThree();
  const tex = useTex((g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 0; y < H; y++) { const px = (y / H) * y1; const k = px < 430 ? 1 : 1 - clamp((px - 430) / (y1 - 430)); const al = a * (k * k * (3 - 2 * k));
      g.fillStyle = `rgba(6,9,16,${al})`; g.fillRect(0, y, W, 1); }
  }, 4, 256, 'fiat-shade' + y1 + a);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  camera.updateMatrixWorld();
  const yb = 1 - (2 * y1) / 1920; const pos = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [[-1.1, 1.1], [1.1, 1.1], [-1.1, yb], [1.1, yb]];
  pts.forEach(([x, y], i) => { const v = new THREE.Vector3(x, y, -0.9).unproject(camera); pos.setXYZ(i, v.x, v.y, v.z); });
  pos.needsUpdate = true; geo.computeBoundingSphere();
  return <mesh geometry={geo} frustumCulled={false} renderOrder={999}>
    <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} toneMapped={false} fog={false} /></mesh>;
};

/* ---------- Mundo: nave de ensayos ---------- */
export const World: React.FC<P> = ({ p }) => {
  const floor = useTex((g, W, H) => {
    g.fillStyle = '#8f949c'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = (i * 5 + j * 3) % 7 ? '#9aa0a8' : '#959aa2'; g.fillRect((i * W) / 16 + 1, (j * H) / 16 + 1, W / 16 - 2, H / 16 - 2); }
    g.fillStyle = YEL; g.fillRect(0, H * 0.5 - 5, W, 10); // guía del carril
    g.fillStyle = '#f4f4f4'; for (let x = 0; x < W; x += 64) g.fillRect(x, H * 0.5 + 40, 32, 5);
  }, 1024, 1024, 'fiat-piso');
  return (
    <group>
      <ambientLight intensity={0.6} color="#c4cddd" />
      <directionalLight position={[2, 6, 5]} intensity={0.95} color="#fff6ea" />
      <pointLight position={[0, 3.4, 1.8]} intensity={20} color="#eaf2ff" distance={10} />
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.004, 0]}><planeGeometry args={[16, 16]} /><meshStandardMaterial map={floor} roughness={0.6} /></mesh>
      <B s={[16, 8, 0.2]} pos={[0, 4, -3.6]} c="#22272f" />
      {[-5, -2.5, 0, 2.5, 5].map((x) => <B key={x} s={[0.16, 8, 0.1]} pos={[x, 4, -3.45]} c="#2c323c" />)}
      <B s={[16, 0.5, 0.06]} pos={[0, 0.25, -3.47]} c="#1a1d22" />
      {[-1, 1].map((sd) => <B key={sd} s={[0.2, 8, 12]} pos={[5.2 * sd, 4, 1.4]} c="#1e2229" />)}
      {!p.noShade && <Shade y1={p.shadeY ?? 620} a={p.shadeA ?? 0.92} />}
    </group>
  );
};

/* ---------- Maniquí sin cara (sentado o de pie). p: c (color), seat (sentado), lean (cabeceo: [at, amp]), belt (at: banda) ---------- */
export const Dummy: React.FC<P> = ({ t, p }) => {
  const c = p.c ?? YEL; const j = '#2a2a2e';
  const lean = p.lean ? Math.sin(clamp((t - p.lean[0]) / 0.5) * PI) * p.lean[1] : 0;
  const sit = !!p.seat;
  const inner = (
    <group>
      {/* piernas */}
      {[-1, 1].map((sd) => sit
        ? <group key={sd} position={[0.11 * sd, 0.42, 0]}><B s={[0.15, 0.14, 0.46]} pos={[0, 0, 0.2]} c={c} /><B s={[0.14, 0.42, 0.14]} pos={[0, -0.2, 0.42]} c={c} /></group>
        : <group key={sd} position={[0.11 * sd, 0, 0]}><B s={[0.15, 0.78, 0.16]} pos={[0, 0.39, 0]} c={c} /><Cyl r={0.06} h={0.17} pos={[0, 0.4, 0]} rot={[0, 0, PI / 2]} c={j} /></group>)}
      <group position={[0, sit ? 0.42 : 0.78, 0]} rotation={[lean, 0, 0]}>
        <B s={[0.44, 0.56, 0.26]} pos={[0, 0.3, 0]} c={c} />
        <B s={[0.46, 0.06, 0.27]} pos={[0, 0.12, 0]} c={j} />
        {[-1, 1].map((sd) => <group key={sd} position={[0.29 * sd, 0.54, 0]} rotation={sit ? [-0.9, 0, 0.08 * sd] : [0, 0, 0.1 * sd]}>
          <B s={[0.12, 0.46, 0.13]} pos={[0, -0.22, 0]} c={c} /><Cyl r={0.05} h={0.14} pos={[0, 0, 0]} rot={[0, 0, PI / 2]} c={j} /></group>)}
        <Cyl r={0.06} h={0.1} pos={[0, 0.63, 0]} c={j} />
        <group position={[0, 0.8, 0]}>
          <Ball r={0.17} s={[1, 1.12, 1]} c={c} />
          {/* marcas de calibración (sin rasgos) */}
          {[-1, 1].map((sd) => <group key={sd} position={[0.165 * sd, 0, 0]} rotation={[0, 0, PI / 2]}>
            <Cyl r={0.07} h={0.012} seg={16} c={j} /><B s={[0.072, 0.014, 0.072]} pos={[0.036, 0, 0.036]} c={c} /><B s={[0.072, 0.014, 0.072]} pos={[-0.036, 0, -0.036]} c={c} /></group>)}
        </group>
        {p.belt !== undefined && t >= p.belt && <B s={[0.07, 0.68 * ramp(t, p.belt, 0.4), 0.02]} pos={[0, 0.3, 0.14]} rot={[0, 0, 0.7]} c={p.beltC ?? '#3a3f4a'} e={p.beltC} ei={p.beltC ? 0.5 : 0} />}
      </group>
    </group>);
  return <Key>{inner}</Key>;
};

/* ---------- Silla infantil. p: c, brk (at: la carcasa se parte; las mitades se abren sin atravesar nada), kid (maniquí chico) ---------- */
export const Seat: React.FC<P> = ({ t, p }) => {
  const c = p.c ?? '#3a6fd0'; const k = p.brk !== undefined ? eo((t - p.brk) / 0.35) : 0;
  const half = (sd: number) => (
    <group position={[0.2 * sd + 0.05 * sd * k, 0, 0]} rotation={[0, 0, -0.32 * sd * k]}>
      <B s={[0.36, 0.1, 0.5]} pos={[-0.02 * sd, 0.05, 0.05]} c={c} />
      <B s={[0.36, 0.7, 0.1]} pos={[-0.02 * sd, 0.42, -0.2]} c={c} />
      <B s={[0.06, 0.36, 0.48]} pos={[0.17 * sd, 0.24, 0.04]} c={mix(c, '#000', 0.25)} />
      <B s={[0.08, 0.26, 0.26]} pos={[0.17 * sd, 0.64, -0.08]} c={mix(c, '#000', 0.25)} />
    </group>);
  return (
    <Key>
      <group>
        {half(-1)}{half(1)}
        {k > 0 && <B s={[0.02, 0.7 * k, 0.02]} pos={[0, 0.45, -0.15]} c={RED} e={RED} ei={1.2} />}
        {p.kid && <group position={[0, 0.1 + 0.05 * k, 0]} rotation={[0, 0, 0.15 * k]} scale={0.48}><Dummy t={t} tt={0} p={{ seat: true, c: p.kidC ?? '#f08a3a' }} /></group>}
      </group>
    </Key>
  );
};

/* ---------- Auto genérico tipo SUV (frente hacia +x, largo 2,0). Sin logos ni texto. ----------
   p: color, crush (0-1 acortamiento del capó, metros), dent (abolladura lateral +z en m), glass (opacidad del vidrio),
   roll (giro de ruedas en m recorridos), seats (asientos y maniquíes: [{x, kind: 'adult'|'kid'|'seat'|'small', ...}]),
   bags (at: airbags que se inflan), esc (at: aro cian de estabilidad), curtain (at: zona roja de cortina faltante atrás),
   gray (at: pasa a gris) */
export const Car: React.FC<P> = ({ t, p }) => {
  const g = p.gray !== undefined ? clamp((t - p.gray) / 0.5) : 0;
  const body = mix(p.color ?? CARC[0], '#646a74', g);
  const cr = p.crush ?? 0; const dent = p.dent ?? 0; const r = 0.2;
  const ang = (p.roll ?? 0) / r; const gl = p.glass ?? 0.85;
  const hood = 0.62 - cr; // largo del capó desde el parabrisas (x 0.38) hasta el frente
  const fx = 0.38 + hood; // frente
  const bk = p.bags !== undefined ? eo((t - p.bags) / 0.25) : 0;
  const esc = p.esc !== undefined ? eo((t - p.esc) / 0.5) : 0;
  const cu = p.curtain !== undefined ? clamp((t - p.curtain) / 0.4) : 0;
  return (
    <Key>
      <group>
        {/* chasis trasero + habitáculo */}
        <B s={[1.38, 0.42, 0.88]} pos={[-0.31, 0.41, 0]} c={body} />
        {/* capó: se acorta con el choque, el frente queda donde toca */}
        <B s={[hood, 0.38 - cr * 0.15, 0.86]} pos={[0.38 + hood / 2, 0.4, 0]} c={body} />
        {cr > 0 && [0, 1, 2].map((i) => <B key={i} s={[0.05, 0.36, 0.87]} pos={[fx - 0.06 - i * (hood / 4), 0.4 + (i % 2 ? 0.03 : -0.02), 0]} rot={[0, 0, (i % 2 ? 0.25 : -0.25) * Math.min(1, cr * 4)]} c={mix(body, '#000', 0.25)} />)}
        <B s={[0.03, 0.08, 0.2]} pos={[fx + 0.005, 0.5, 0.27]} c="#fff8d6" e="#fff8d6" ei={1.2} />
        <B s={[0.03, 0.08, 0.2]} pos={[fx + 0.005, 0.5, -0.27]} c="#fff8d6" e="#fff8d6" ei={1.2} />
        <B s={[0.03, 0.07, 0.22]} pos={[-1.005, 0.52, 0.27]} c="#ff3b30" e="#ff3b30" ei={1.0} />
        <B s={[0.03, 0.07, 0.22]} pos={[-1.005, 0.52, -0.27]} c="#ff3b30" e="#ff3b30" ei={1.0} />
        <B s={[0.05, 0.1, 0.9]} pos={[fx - 0.02, 0.24, 0]} c="#2a2d33" />
        {/* habitáculo: techo + pilares + vidrio */}
        <B s={[1.22, 0.05, 0.8]} pos={[-0.3, 1.02, 0]} c={body} />
        {[[0.32, -0.45], [-0.25, 0], [-0.86, 0.12]].map(([x, rz], i) => [-1, 1].map((sd) => <B key={i + '_' + sd} s={[0.06, 0.42, 0.04]} pos={[x, 0.82, 0.39 * sd]} rot={[0, 0, rz]} c={body} />))}
        <B s={[1.1, 0.38, 0.78]} pos={[-0.29, 0.82, 0]} c="#9fc4e6" e="#3a5a80" ei={0.2} o={1 - gl} />
        {/* abolladura lateral: panel del lado +z hundido */}
        {dent > 0 && <B s={[0.9, 0.5, 0.04]} pos={[-0.25, 0.5, 0.44 - dent]} c={mix(body, '#000', 0.3)} />}
        {/* ruedas */}
        {[[-0.62, 0.42], [0.62 - cr * 0.3, 0.42], [-0.62, -0.42], [0.62 - cr * 0.3, -0.42]].map(([x, z], i) => (
          <group key={i} position={[x, r, z]} rotation={[0, 0, -ang]}>
            <Cyl r={r} h={0.12} rot={[PI / 2, 0, 0]} seg={10} c="#15171c" />
            <B s={[0.2, 0.05, 0.125]} c="#8d96a1" />
          </group>))}
        {/* ocupantes */}
        {(p.seats ?? []).map((s: any, i: number) => (s.at !== undefined && t < s.at) ? null : (
          <group key={'s' + i} position={[s.x, 0.22, s.z ?? 0]} rotation={[0, PI / 2, 0]} scale={[1, s.at !== undefined ? Math.max(0.001, eo((t - s.at) / 0.45)) : 1, 1]}>
            {s.kind === 'seat' ? <group scale={0.62}><Seat t={t} tt={0} p={{ brk: s.brk, kid: true }} /></group>
              : <group scale={s.kind === 'kid' ? 0.42 : s.kind === 'small' ? 0.46 : 0.52} position={[0, s.kind === 'kid' ? 0.03 : 0, 0]}><Dummy t={t} tt={0} p={{ seat: true, c: s.c, lean: s.lean, belt: s.belt, beltC: s.beltC }} /></group>}
          </group>))}
        {bk > 0 && [[0.18, 0.72, 0.16], [0.18, 0.72, -0.16], [-0.1, 0.85, 0.35], [-0.1, 0.85, -0.35]].map(([x, y, z], i) => <Ball key={'b' + i} r={0.13 * bk} pos={[x, y, z]} c="#f4f4f6" e="#ffffff" ei={0.15} />)}
        {cu > 0 && <B s={[0.5, 0.3, 0.02]} pos={[-0.62, 0.84, 0.405]} c={RED} e={RED} ei={0.9} o={0.25 + 0.35 * cu * (0.75 + 0.25 * Math.sin(t * 6))} />}
      </group>
      {esc > 0 && <group><Cyl r={1.25 * (0.6 + 0.4 * esc)} r2={1.25 * (0.6 + 0.4 * esc)} h={0.015} pos={[-0.05, 0.01, 0]} seg={36} c={CYAN} e={CYAN} ei={1} o={0.6 * esc} /></group>}
    </Key>
  );
};

/* ---------- Choque frontal: auto que llega rodando y se detiene contra la barrera; lo que cede es el capó ----------
   p: at (inicio), dur (aproximación), dx (distancia), face (x de la cara de la barrera), crush (m), color, seats... */
export const Front: React.FC<P> = ({ t, p }) => {
  const at = p.at ?? 0, dur = p.dur ?? 0.8, dx = p.dx ?? 2.2, face = p.face ?? 1.0, crush = p.crush ?? 0.22;
  const k = clamp((t - at) / dur); const a = k * k; // acelera hasta el golpe
  const ck = eo((t - at - dur) / 0.18); const cr = crush * ck;
  const front0 = face; // en el contacto el frente del auto (x 1.0 local) está en la cara
  const x = front0 - 1.0 - dx * (1 - a) + cr; // después del contacto el cuerpo avanza lo que se acorta el capó
  const lean = p.seats ? p.seats.map((s: any) => ({ ...s, lean: [at + dur, 0.35] })) : undefined;
  return (
    <group>
      <group position={[x, 0, 0]}><Car t={t} tt={0} p={{ ...p, crush: cr, roll: (x - (front0 - 1.0 - dx)), seats: lean ?? p.seats }} /></group>
      <Barrier t={t} tt={0} p={{ hit: at + dur }} />
    </group>
  );
};
/** barrera fija: la cara (deformable, panal amarillo) queda en x = 1.0 del grupo */
export const Barrier: React.FC<P> = ({ t, p }) => {
  const h = p.hit !== undefined ? eo((t - p.hit) / 0.18) : 0;
  return (
    <Key>
      <group position={[1.0, 0, 0]}>
        <B s={[0.12, 0.5, 1.0]} pos={[0.06 + 0.0 * h, 0.4, 0]} c={YEL} />
        {[-0.3, 0, 0.3].map((z) => <B key={z} s={[0.125, 0.04, 0.2]} pos={[0.06, 0.4, z]} c="#1d1f24" />)}
        <B s={[0.7, 1.0, 1.3]} pos={[0.47, 0.5, 0]} c="#7d8590" />
        <B s={[0.72, 0.06, 1.32]} pos={[0.47, 0.98, 0]} c={DARK} />
      </group>
    </Key>
  );
};

/* ---------- Choque lateral: carro de impacto que llega por +z y se detiene contra la puerta; la puerta se hunde ----------
   p: at, dur, dz, dent (m), color, seats, side (z de la cara del auto = 0.44) */
export const Side: React.FC<P> = ({ t, p }) => {
  const at = p.at ?? 0, dur = p.dur ?? 0.8, dz = p.dz ?? 2.0, dent = p.dent ?? 0.14;
  const k = clamp((t - at) / dur); const a = k * k; const dk = eo((t - at - dur) / 0.2);
  const face = 0.44 - dent * dk; // cara del carro = superficie de la puerta (hundida)
  const zc = face + dz * (1 - a);
  const push = 0.06 * dk; // el auto se corre apenas por el golpe
  return (
    <group>
      <group position={[0, 0, -push]}><Car t={t} tt={0} p={{ ...p, dent: dent * dk, seats: (p.seats ?? []).map((s: any) => ({ ...s, lean: s.kind === 'seat' ? undefined : [at + dur, 0.25] })) }} /></group>
      <Key>
        <group position={[-0.25, 0, zc - push]}>
          <B s={[0.9, 0.5, 0.12]} pos={[0, 0.5, 0.06]} c={YEL} />
          {[-0.3, 0, 0.3].map((x) => <B key={x} s={[0.16, 0.04, 0.125]} pos={[x, 0.5, 0.06]} c="#1d1f24" />)}
          <B s={[1.0, 0.36, 0.9]} pos={[0, 0.42, 0.57]} c="#5d6672" />
          {[[-0.36, 0.3], [0.36, 0.3], [-0.36, 0.85], [0.36, 0.85]].map(([x, z], i) => <Cyl key={i} r={0.13} h={0.1} pos={[x, 0.13, z]} rot={[0, 0, PI / 2]} c="#15171c" />)}
        </group>
      </Key>
    </group>
  );
};

/* ---------- Tablero con 5 estrellas vacías (contorno). p: n (cuántas), at (aparecen girando una a una), red (at: contorno rojo) ---------- */
const STARPTS = Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + (i * PI) / 5; const r = i % 2 ? 0.1 : 0.24; return [Math.cos(a) * r, Math.sin(a) * r] as [number, number]; });
/** estrella VACÍA: solo el contorno, diez barritas */
const StarOutline: React.FC<{ c: string; ei: number }> = ({ c, ei }) => (
  <group>{STARPTS.map(([x0, y0], i) => { const [x1, y1] = STARPTS[(i + 1) % 10]; const L = Math.hypot(x1 - x0, y1 - y0);
    return <B key={i} s={[L + 0.03, 0.035, 0.04]} pos={[(x0 + x1) / 2, (y0 + y1) / 2, 0]} rot={[0, 0, Math.atan2(y1 - y0, x1 - x0)]} c={c} e={c} ei={ei} />; })}</group>
);
export const Stars: React.FC<P> = ({ t, p }) => {
  const n = p.n ?? 5; const rd = p.red !== undefined ? clamp((t - p.red) / 0.4) : 0;
  const col = mix('#e9edf2', RED, rd);
  const w = n * 0.52 + 0.1;
  return (
    <Key>
      <group>
        {!p.noStand && <><B s={[w, 0.62, 0.06]} pos={[0, 0.95, -0.05]} c="#1b1f27" />
          {[-1, 1].map((sd) => <B key={sd} s={[0.06, 0.66, 0.06]} pos={[(w / 2 - 0.15) * sd, 0.33, -0.05]} c="#3a414c" />)}
          <B s={[w, 0.04, 0.3]} pos={[0, 0.02, -0.05]} c="#3a414c" /></>}
        {Array.from({ length: n }, (_, i) => {
          const a0 = p.at !== undefined ? p.at + i * 0.12 : undefined; const k = ramp(t, a0, 0.45);
          return <group key={i} position={[(i - (n - 1) / 2) * 0.52, 0.95, 0.02]} rotation={[0, (1 - k) * PI / 2, 0]} scale={[Math.max(0.001, k), 1, 1]}>
            <StarOutline c={col} ei={0.35 + 0.4 * rd} /></group>;
        })}
      </group>
    </Key>
  );
};

/* ---------- Medidor: tubo transparente (100 %) que se llena hasta v; línea del mínimo (min, minAt) ---------- */
export const Meter: React.FC<P> = ({ t, p }) => {
  const H = p.h ?? 1.3; const v = p.v ?? 50; const c = p.c ?? CYAN;
  const k = p.at !== undefined ? eio((t - p.at) / (p.dur ?? 0.9)) : 1;
  const fill = Math.max(0.005, (H * v * k) / 100);
  const mk = p.minAt !== undefined ? eo((t - p.minAt) / 0.5) : 0;
  return (
    <Key>
      <group>
        <B s={[0.56, 0.06, 0.56]} pos={[0, 0.03, 0]} c="#3a414c" />
        <Cyl r={0.2} h={H} pos={[0, 0.06 + H / 2, 0]} seg={16} c="#c9d6e6" o={0.18} />
        <Cyl r={0.17} h={fill} pos={[0, 0.06 + fill / 2, 0]} seg={16} c={c} e={c} ei={0.35} />
        {mk > 0 && <B s={[0.62 * mk, 0.035, 0.62 * mk]} pos={[0, 0.06 + (H * (p.min ?? 40)) / 100 * mk, 0]} c={RED} e={RED} ei={1} />}
      </group>
    </Key>
  );
};

/* ---------- Sensor/cámara de asistencias con haz ---------- */
export const Radar: React.FC<P> = ({ t, p }) => {
  const k = ramp(t, p.at, 0.5);
  return (
    <Key>
      <group>
        <mesh position={[0.9 * k / 2 + 0.05, 0, 0]} rotation={[0, 0, -PI / 2]} scale={[k, k, k]}><coneGeometry args={[0.35, 0.9, 12, 1, true]} /><Mat c={CYAN} e={CYAN} ei={0.8} o={0.28} /></mesh>
      </group>
    </Key>
  );
};

/* ---------- Carpeta de protocolo (hojas lisas, sin texto) con sello que baja ---------- */
export const Book: React.FC<P> = ({ t, p }) => {
  const k = ramp(t, p.at, 0.6); const sk = p.stamp !== undefined ? eo((t - p.stamp) / 0.3) : 0;
  return (
    <Key>
      <group>
        <B s={[1.0, 0.9, 0.12]} pos={[0, 0.45, 0]} c="#2f6bff" />
        <B s={[0.86, 0.8, 0.02]} pos={[0, 0.47, 0.07]} c="#f1f3f6" />
        {[0, 1, 2, 3, 4].map((i) => <B key={i} s={[0.62 * Math.min(1, k * 1.4 - i * 0.08 > 0 ? 1 : 0.001), 0.04, 0.01]} pos={[-0.04, 0.72 - i * 0.12, 0.085]} c="#9aa3ad" />)}
        {sk > 0 && <B s={[0.34, 0.34 * sk, 0.02]} pos={[0.24, 0.22, 0.09]} c={RED} e={RED} ei={0.7} />}
      </group>
    </Key>
  );
};

/* ---------- Aro en el piso que se abre (marca lo que importa) ---------- */
export const Disc: React.FC<P> = ({ t, p }) => {
  const k = ramp(t, p.at, 0.45); const c = p.c ?? RED; const r = (p.r ?? 0.5) * (0.5 + 0.5 * k);
  return <Key><mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.012, 0]}><ringGeometry args={[r * 0.82, r, 36]} /><Mat c={c} e={c} ei={1} o={0.9 * k} /></mesh></Key>;
};

export const EXTRA = { disc: Disc, world: World, dummy: Dummy, seat: Seat, fcar: Car, front: Front, barrier: Barrier, side: Side, stars: Stars, meter: Meter, radar: Radar, book: Book };
