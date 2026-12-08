import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import elenco from '../../elenco.json';
import rediseno from '../../rediseno_v2.json';
import { Objeto } from './Objetos';

// ─────────────────────────────────────────────────────────────
// Sistema de personajes de EL CONSORCIO.
// Coordenadas locales: pies en (0,0), y hacia arriba es negativo.
// Alto total ≈ 580 px a escala 1. Contorno negro de 5,5 px.
// ─────────────────────────────────────────────────────────────

export type Expresion = 'feliz' | 'enojado' | 'canchero' | 'sorprendido' | 'risa' | 'sospecha' | 'vergüenza';
export type Pose = 'parado' | 'señalar' | 'brazo_arriba_cartel' | 'manos_cintura' | 'taza_en_mano' | 'escoba';

export type Paleta = {
  piel: string; pelo: string; ropa: string; ropa2: string;
  pantalon: string; zapatos: string; acento: string;
};
export type DatosPersonaje = {
  id: string; nombre: string; tts: string; rol: string; mujer: boolean; zarpe?: number;
  paleta: Paleta;
  cuerpo: { ancho: number; alto: number; panza: number; cabeza: number[]; falda?: boolean };
  pelo: string; ropa: string; nariz: string; cejas: number; accesorios: string[]; pose_firma?: string;
  escalaNariz?: number; objeto?: string;
};

type DatosV2 = { nariz?: string; escalaNariz?: number; ropa?: string; accesorios_extra?: string[]; objeto?: string; paleta?: Partial<Paleta> };
const V2 = (rediseno as unknown as { personajes: Record<string, DatosV2> }).personajes;

// Versión v2 'bien argentina': nariz grande distinta, rasgos de vecino del AMBA y objeto fijo.
export function datosPersonaje(id: string, variante: 'v1' | 'v2' = 'v1'): DatosPersonaje {
  const base = ELENCO[id];
  if (!base) throw new Error(`Personaje desconocido: ${id}`);
  const v = V2[id];
  if (variante === 'v1' || !v) return base;
  return {
    ...base,
    nariz: v.nariz ?? base.nariz,
    escalaNariz: v.escalaNariz ?? 1.6,
    ropa: v.ropa ?? base.ropa,
    objeto: v.objeto,
    paleta: { ...base.paleta, ...(v.paleta ?? {}) },
    accesorios: [...base.accesorios.filter((a) => a !== 'maletin'), ...(v.accesorios_extra ?? [])],
  };
}

export const ELENCO: Record<string, DatosPersonaje> = Object.fromEntries(
  (elenco.personajes as unknown as DatosPersonaje[]).map((p) => [p.id, p]),
);

export const OL = 5.5; // grosor del contorno
const NEGRO = '#161214';
const BOCA_ADENTRO = '#4a1414';
const LENGUA = '#e0607a';

// ── utilidades de color ──
const hex = (h: string) => {
  const v = h.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
};
const toHex = (c: number[]) => '#' + c.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
export const sombra = (h: string, f = 0.8) => toHex(hex(h).map((x) => x * f));
export const aclarar = (h: string, f = 0.3) => toHex(hex(h).map((x) => x + (255 - x) * f));

type P = [number, number];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];

// ── tabla de expresiones ──
type Ceja = [number, number]; // [desplazamiento interno, desplazamiento externo]  (+ = baja)
type ExprDef = {
  cejas: { l: Ceja; r: Ceja };
  parpado: number; inclinacion: number; // párpado 0..1; inclinación + = baja hacia adentro (enojo)
  boca: 'sonrisa' | 'puchero' | 'sobradora' | 'plana' | 'o' | 'ondulada' | 'carcajada';
  escalaOjo: number; mira: P; ojosFelices?: boolean; rubor: number;
};
const EXPRESIONES: Record<Expresion, ExprDef> = {
  feliz:       { cejas: { l: [-4, 2], r: [-4, 2] }, parpado: 0, inclinacion: 0, boca: 'sonrisa', escalaOjo: 1, mira: [0, 0], rubor: 0 },
  enojado:     { cejas: { l: [18, -8], r: [18, -8] }, parpado: 0.38, inclinacion: 7, boca: 'puchero', escalaOjo: 1, mira: [0, 2], rubor: 0 },
  canchero:    { cejas: { l: [6, 6], r: [-12, -20] }, parpado: 0.45, inclinacion: 0, boca: 'sobradora', escalaOjo: 1, mira: [4, 0], rubor: 0 },
  sorprendido: { cejas: { l: [-20, -16], r: [-20, -16] }, parpado: 0, inclinacion: 0, boca: 'o', escalaOjo: 1.3, mira: [0, 0], rubor: 0 },
  risa:        { cejas: { l: [-10, -4], r: [-10, -4] }, parpado: 0, inclinacion: 0, boca: 'carcajada', escalaOjo: 1, mira: [0, 0], ojosFelices: true, rubor: 0.45 },
  sospecha:    { cejas: { l: [10, 10], r: [2, 0] }, parpado: 0.58, inclinacion: -2, boca: 'plana', escalaOjo: 1, mira: [8, 0], rubor: 0 },
  vergüenza:   { cejas: { l: [-14, 6], r: [-14, 6] }, parpado: 0.22, inclinacion: -4, boca: 'ondulada', escalaOjo: 0.9, mira: [-5, 5], rubor: 1 },
};
export const LISTA_EXPRESIONES = Object.keys(EXPRESIONES) as Expresion[];

// ─────────────────────────────────────────────────────────────
export type PersonajeProps = {
  id: string;
  expresion?: Expresion;
  boca?: number;          // 0..1 apertura (lip-sync)
  pose?: Pose;
  cartel?: string;        // texto del cartel para pose brazo_arriba_cartel
  x?: number; y?: number; // posición de los pies en el lienzo padre
  escala?: number;
  espejo?: boolean;
  quieto?: boolean;       // sin parpadeo / respiración (para hojas)
  frameOffset?: number;
  variante?: 'v1' | 'v2'; // v2 = rediseño 'bien argentino'
  objeto?: string;        // objeto en la mano (pisa el de la v2)
};

export const Personaje: React.FC<PersonajeProps> = ({
  id, expresion = 'feliz', boca = 0, pose, cartel, x = 0, y = 0, escala = 1, espejo = false, quieto = false, frameOffset = 0, variante = 'v1', objeto,
}) => {
  const frameReal = useCurrentFrame();
  const frame = frameReal + frameOffset;
  const d = datosPersonaje(id, variante);
  const pal = d.paleta;
  const obj = objeto ?? d.objeto;
  const poseF: Pose = pose ?? (obj ? 'taza_en_mano' : (d.pose_firma as Pose) || 'parado');
  const e = EXPRESIONES[expresion];
  const acc = new Set(d.accesorios);

  // ── animación ──
  const semilla = id.length * 7 + id.charCodeAt(0);
  const resp = quieto ? 0 : Math.sin((frame / 30) * Math.PI * 2 * 0.33 + semilla);
  const balanceo = quieto ? 0 : Math.sin((frame / 30) * Math.PI * 2 * 0.17 + semilla * 1.3);
  const parpadea = !quieto && estaParpadeando(id, frame);
  const vaiven = quieto ? 0 : Math.sin(frame / 9 + semilla); // carteles
  let bocaA = Math.max(0, Math.min(1, boca));
  if (e.boca === 'carcajada') bocaA = Math.max(bocaA, 0.55);

  // ── geometría ──
  const c = d.cuerpo;
  const legTop = -152;
  const bodyBot = -140;
  const bodyTop = bodyBot - 200 * c.alto;
  const tw = 62 * c.ancho + (d.ropa === 'saco' ? 10 : 0);
  const bw = 92 * c.ancho + c.panza * 14;
  const bulto = c.panza * 26;
  const rx = 118 * c.cabeza[0];
  const ry = 112 * c.cabeza[1];
  const hy = bodyTop - ry + 14 + resp * 2.5; // centro de la cabeza
  const falda = !!c.falda;
  const piernaColor = falda ? pal.piel : pal.pantalon;
  const pielS = sombra(pal.piel, 0.84);
  const ropaS = sombra(pal.ropa, 0.8);

  const bodyPath = cuerpoPath(tw, bw, bodyTop, falda ? bodyBot + 18 : bodyBot, bulto, falda ? 1.18 : 1);
  const clipCuerpo = `cuerpo-${id}-${semilla}`;
  const clipCabeza = `cabeza-${id}-${semilla}`;

  // hombros y brazos
  const SL: P = [-tw + 10, bodyTop + 30];
  const SR: P = [tw - 10, bodyTop + 30];
  const brazos = calcularBrazos(poseF, SL, SR, bw, bodyBot, frame, quieto);
  const mangas = d.ropa === 'musculosa' || d.ropa === 'vestido' || d.ropa === 'leopardo' ? pal.piel : d.ropa === 'delantal' ? pal.ropa : pal.ropa;

  // ── capas ──
  return (
    <g transform={`translate(${x} ${y}) scale(${espejo ? -escala : escala} ${escala})`}>
      <defs>
        <clipPath id={clipCuerpo}><path d={bodyPath} /></clipPath>
        <clipPath id={clipCabeza}><ellipse cx={0} cy={hy} rx={rx} ry={ry} /></clipPath>
      </defs>
      <g transform={`rotate(${balanceo * 0.8} 0 0)`}>
        {/* elementos detrás (palo de escoba / cartel) */}
        {poseF === 'escoba' && <Escoba mano={brazos.r.mano} />}
        {poseF === 'brazo_arriba_cartel' && <Cartel mano={brazos.r.mano} texto={cartel ?? '¡VOTEN!'} vaiven={vaiven} />}

        {/* pelo de atrás */}
        <g transform={`translate(0 ${hy})`}>{peloAtras(d.pelo, rx, ry, pal.pelo, pal.acento)}</g>

        {/* piernas */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <Miembro puntos={[[s * 36 * Math.min(1.1, c.ancho), legTop], [s * 38 * Math.min(1.1, c.ancho), -16]]} color={piernaColor} ancho={15 + (c.ancho > 1.2 ? 4 : 0)} />
            {d.ropa === 'jogging' && <path d={`M ${s * 36 * c.ancho + s * 4} ${legTop + 6} L ${s * 38 * c.ancho + s * 4} -24`} stroke={pal.ropa2} strokeWidth={3.5} />}
            <ellipse cx={s * 44 * Math.min(1.1, c.ancho)} cy={-10} rx={30} ry={14} fill={pal.zapatos} stroke={NEGRO} strokeWidth={OL} />
            <ellipse cx={s * 44 * Math.min(1.1, c.ancho) - 8} cy={-15} rx={10} ry={4} fill="#fff" opacity={0.35} />
          </g>
        ))}

        {/* cuerpo con su tono de sombra */}
        <g transform={`translate(0 ${bodyBot}) scale(1 ${1 + resp * 0.012}) translate(0 ${-bodyBot})`}>
          <path d={bodyPath} fill={ropaS} />
          <g clipPath={`url(#${clipCuerpo})`}>
            <path d={bodyPath} fill={pal.ropa} transform="translate(-16 -10)" />
            {detallesRopa(d.ropa, pal, tw, bw, bodyTop, bodyBot, semilla)}
          </g>
          <path d={bodyPath} fill="none" stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" />
          {sobreRopa(d, pal, tw, bodyTop, bodyBot, acc)}
        </g>

        {/* brazos */}
        <Brazo b={brazos.l} manga={mangas} piel={pal.piel} />
        {acc.has('maletin') && poseF !== 'manos_cintura' && <Maletin mano={brazos.l.mano} />}
        <Brazo b={brazos.r} manga={mangas} piel={pal.piel} dedo={poseF === 'señalar'} />
        {poseF === 'taza_en_mano' && !obj && <Taza mano={brazos.r.mano} color={pal.acento} />}
        {poseF === 'taza_en_mano' && obj && <Objeto tipo={obj} mano={brazos.r.mano} pal={pal} />}
        {poseF === 'taza_en_mano' && obj && <circle cx={brazos.r.mano[0]} cy={brazos.r.mano[1]} r={15} fill={pal.piel} stroke={NEGRO} strokeWidth={OL} />}

        {/* cabeza */}
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={s * (rx - 4)} cy={hy + 8} r={20} fill={pal.piel} stroke={NEGRO} strokeWidth={OL} />
              <circle cx={s * (rx - 2)} cy={hy + 8} r={8} fill={pielS} />
            </g>
          ))}
          {acc.has('aros_argolla') && [-1, 1].map((s) => (
            <circle key={s} cx={s * (rx - 2)} cy={hy + 40} r={15} fill="none" stroke={NEGRO} strokeWidth={10} />
          ))}
          {acc.has('aros_argolla') && [-1, 1].map((s) => (
            <circle key={'o' + s} cx={s * (rx - 2)} cy={hy + 40} r={15} fill="none" stroke="#f2c230" strokeWidth={4.5} />
          ))}
          <ellipse cx={0} cy={hy} rx={rx} ry={ry} fill={pielS} />
          <g clipPath={`url(#${clipCabeza})`}>
            <ellipse cx={-18} cy={hy - 14} rx={rx} ry={ry} fill={pal.piel} />
            {acc.has('barba') && <path d={`M ${-rx} ${hy + 10} Q 0 ${hy + ry * 1.5} ${rx} ${hy + 10} L ${rx} ${hy + ry} L ${-rx} ${hy + ry} Z`} fill={pal.pelo} opacity={0.28} />}
          </g>
          <ellipse cx={0} cy={hy} rx={rx} ry={ry} fill="none" stroke={NEGRO} strokeWidth={OL} />

          <g transform={`translate(0 ${hy})`}>
            <Cara d={d} e={e} rx={rx} ry={ry} boca={bocaA} parpadea={parpadea} acc={acc} />
            {peloAdelante(d.pelo, rx, ry, pal.pelo, pal.acento)}
            {accesoriosCabeza(acc, rx, ry, pal)}
          </g>
        </g>
      </g>
    </g>
  );
};

// ── parpadeo: cada 2-4 s, distinto para cada personaje ──
function estaParpadeando(id: string, frame: number) {
  let t = 20 + Math.floor(random(`${id}-p0`) * 40);
  let i = 0;
  while (t <= frame) {
    if (frame < t + 4) return true;
    i++;
    t += 60 + Math.floor(random(`${id}-p${i}`) * 60);
  }
  return false;
}

function cuerpoPath(tw: number, bw: number, top: number, bot: number, bulto: number, flare: number) {
  const r = 22;
  const bwf = bw * flare;
  const mid = (top + bot) / 2 + 20;
  return [
    `M ${-tw + r} ${top}`,
    `L ${tw - r} ${top}`,
    `Q ${tw + 4} ${top} ${tw + 6} ${top + r}`,
    `Q ${bw + bulto} ${mid} ${bwf} ${bot - r}`,
    `Q ${bwf} ${bot} ${bwf - r} ${bot}`,
    `L ${-bwf + r} ${bot}`,
    `Q ${-bwf} ${bot} ${-bwf} ${bot - r}`,
    `Q ${-bw - bulto} ${mid} ${-tw - 6} ${top + r}`,
    `Q ${-tw - 4} ${top} ${-tw + r} ${top}`,
    'Z',
  ].join(' ');
}

// ── miembros (doble trazo = contorno) ──
const Miembro: React.FC<{ puntos: P[]; color: string; ancho: number }> = ({ puntos, color, ancho }) => {
  const dd = 'M ' + puntos.map((p) => `${p[0]} ${p[1]}`).join(' L ');
  return (
    <g>
      <path d={dd} fill="none" stroke={NEGRO} strokeWidth={ancho + OL * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={dd} fill="none" stroke={color} strokeWidth={ancho} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

type BrazoGeo = { hombro: P; codo: P; mano: P };
function calcularBrazos(pose: Pose, SL: P, SR: P, bw: number, bodyBot: number, frame: number, quieto: boolean) {
  const abajo = (S: P, s: number): BrazoGeo => ({ hombro: S, codo: add(S, [s * 16, 72]), mano: add(S, [s * 24, 138]) });
  const cintura = (S: P, s: number): BrazoGeo => ({ hombro: S, codo: add(S, [s * 72, 58]), mano: [s * (bw - 4), bodyBot - 52] });
  const mov = quieto ? 0 : Math.sin(frame / 7) * 4;
  let l = abajo(SL, -1);
  let r = abajo(SR, 1);
  switch (pose) {
    case 'señalar':
      r = { hombro: SR, codo: add(SR, [62, -14]), mano: add(SR, [128, -44 + mov]) };
      break;
    case 'brazo_arriba_cartel':
      r = { hombro: SR, codo: add(SR, [70, -36]), mano: add(SR, [96, -112]) };
      break;
    case 'manos_cintura':
      l = cintura(SL, -1);
      r = cintura(SR, 1);
      break;
    case 'taza_en_mano':
      r = { hombro: SR, codo: add(SR, [30, 86]), mano: add(SR, [58, 32]) };
      break;
    case 'escoba':
      r = { hombro: SR, codo: add(SR, [48, 58]), mano: add(SR, [64, 20]) };
      break;
  }
  return { l, r };
}

const Brazo: React.FC<{ b: BrazoGeo; manga: string; piel: string; dedo?: boolean }> = ({ b, manga, piel, dedo }) => {
  const dir: P = [b.mano[0] - b.codo[0], b.mano[1] - b.codo[1]];
  const len = Math.hypot(dir[0], dir[1]) || 1;
  const u: P = [dir[0] / len, dir[1] / len];
  return (
    <g>
      <Miembro puntos={[b.hombro, b.codo, b.mano]} color={manga} ancho={14} />
      {dedo && <Miembro puntos={[b.mano, add(b.mano, [u[0] * 26, u[1] * 26])]} color={piel} ancho={7} />}
      <circle cx={b.mano[0]} cy={b.mano[1]} r={15} fill={piel} stroke={NEGRO} strokeWidth={OL} />
    </g>
  );
};

// ── utilería ──
const Escoba: React.FC<{ mano: P }> = ({ mano }) => {
  const x = mano[0] + 2;
  return (
    <g>
      <Miembro puntos={[[x, mano[1] - 150], [x, -40]]} color="#b07a3e" ancho={9} />
      <path d={`M ${x - 12} -46 L ${x + 12} -46 L ${x + 40} 0 L ${x - 40} 0 Z`} fill="#e8c35a" stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" />
      {[-24, -12, 0, 12, 24].map((o) => (
        <path key={o} d={`M ${x + o * 0.4} -40 L ${x + o} -6`} stroke={sombra('#e8c35a', 0.7)} strokeWidth={3} />
      ))}
      <rect x={x - 15} y={-58} width={30} height={14} rx={4} fill="#d63a3a" stroke={NEGRO} strokeWidth={OL} />
    </g>
  );
};

const Cartel: React.FC<{ mano: P; texto: string; vaiven: number }> = ({ mano, texto, vaiven }) => {
  const top = mano[1] - 175;
  const w = 290;
  const h = 118;
  const palabras = texto.split(' ');
  const mitad = Math.ceil(palabras.length / 2);
  const lineas = texto.length > 12 ? [palabras.slice(0, mitad).join(' '), palabras.slice(mitad).join(' ')] : [texto];
  const largo = Math.max(...lineas.map((l) => l.length));
  const fs = Math.min(42, (w - 34) / (largo * 0.8));
  return (
    <g transform={`rotate(${vaiven * 3} ${mano[0]} ${mano[1]})`}>
      <Miembro puntos={[[mano[0], mano[1] + 34], [mano[0], top + 20]]} color="#b07a3e" ancho={9} />
      <g transform={`rotate(-3 ${mano[0]} ${top})`}>
        <rect x={mano[0] - w / 2} y={top - h / 2} width={w} height={h} rx={6} fill="#fbf4dc" stroke={NEGRO} strokeWidth={OL} />
        <path d={`M ${mano[0] - w / 2 + 8} ${top + h / 2 - 8} L ${mano[0] + w / 2 - 8} ${top + h / 2 - 8}`} stroke="#e0d3a8" strokeWidth={4} />
        {lineas.map((l, i) => (
          <text key={i} x={mano[0]} y={top + (i - (lineas.length - 1) / 2) * 38 + 13} textAnchor="middle"
            fontFamily="'Permanent Marker', 'Alfa Slab One', sans-serif" fontSize={fs} fill="#c4161c">{l}</text>
        ))}
      </g>
    </g>
  );
};

const Taza: React.FC<{ mano: P; color: string }> = ({ mano, color }) => {
  const [x, y] = mano;
  return (
    <g>
      <path d={`M ${x + 18} ${y - 34} q 18 2 16 16 q -2 12 -16 10`} fill="none" stroke={NEGRO} strokeWidth={OL + 1} />
      <rect x={x - 20} y={y - 46} width={40} height={44} rx={7} fill={color} stroke={NEGRO} strokeWidth={OL} />
      <ellipse cx={x} cy={y - 46} rx={20} ry={5} fill="#6a3a1a" stroke={NEGRO} strokeWidth={3} />
      <path d={`M ${x - 6} ${y - 58} q 6 -10 0 -18 M ${x + 6} ${y - 60} q 6 -10 0 -18`} fill="none" stroke="#ffffff" strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />
      <circle cx={x - 4} cy={y - 4} r={14} fill="none" />
    </g>
  );
};

const Maletin: React.FC<{ mano: P }> = ({ mano }) => {
  const [x, y] = mano;
  return (
    <g>
      <path d={`M ${x - 14} ${y + 12} q 0 -16 14 -16 q 14 0 14 16`} fill="none" stroke={NEGRO} strokeWidth={OL + 1} />
      <rect x={x - 46} y={y + 10} width={92} height={62} rx={8} fill="#6b3d1f" stroke={NEGRO} strokeWidth={OL} />
      <rect x={x - 46} y={y + 10} width={92} height={14} rx={6} fill="#5a3218" stroke={NEGRO} strokeWidth={3} />
      <rect x={x - 8} y={y + 20} width={16} height={10} fill="#e8c43a" stroke={NEGRO} strokeWidth={2.5} />
    </g>
  );
};

// ── cara ──
const Cara: React.FC<{ d: DatosPersonaje; e: ExprDef; rx: number; ry: number; boca: number; parpadea: boolean; acc: Set<string> }> = ({ d, e, rx, ry, boca, parpadea, acc }) => {
  const pal = d.paleta;
  const ex = 40 * (rx / 118);
  const eyeY = -6;
  const botella = acc.has('anteojos_botella');
  const es = e.escalaOjo * (botella ? 1.55 : 1);
  const browY = eyeY - 38 - (botella ? 6 : 0);
  const grosor = 11 * d.cejas;
  const labios = acc.has('labios_rojos');
  const bajaBoca = ((d.escalaNariz ?? 1) - 1) * 26;

  const ojo = (s: number) => {
    const cx = s * ex;
    if (e.ojosFelices) {
      return <path d={`M ${cx - 14} ${eyeY + 5} Q ${cx} ${eyeY - 14} ${cx + 14} ${eyeY + 5}`} fill="none" stroke={NEGRO} strokeWidth={6.5} strokeLinecap="round" />;
    }
    if (parpadea) {
      return <path d={`M ${cx - 14} ${eyeY} Q ${cx} ${eyeY + 7} ${cx + 14} ${eyeY}`} fill="none" stroke={NEGRO} strokeWidth={6} strokeLinecap="round" />;
    }
    const prx = 10 * es;
    const pry = 13.5 * es;
    const px = cx + e.mira[0];
    const py = eyeY + e.mira[1];
    const top = eyeY - pry - 2;
    const lidY = top + e.parpado * (pry * 2 + 2);
    const tilt = e.inclinacion * -s; // borde interno baja si inclinación > 0
    return (
      <g>
        <ellipse cx={px} cy={py} rx={prx} ry={pry} fill={NEGRO} />
        <circle cx={px + 3.5 * es} cy={py - 5 * es} r={3.4 * es} fill="#fff" />
        {e.parpado > 0.02 && (
          <g>
            <path d={`M ${cx - 20} ${top - 14} L ${cx + 20} ${top - 14} L ${cx + 20} ${lidY - tilt} L ${cx - 20} ${lidY + tilt} Z`} fill={pal.piel} />
            <path d={`M ${cx - 17} ${lidY + tilt * 0.85} L ${cx + 17} ${lidY - tilt * 0.85}`} stroke={NEGRO} strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
        {d.mujer && (
          <path d={`M ${cx + s * 12} ${Math.max(top, lidY) + 3} l ${s * 9} -7 M ${cx + s * 7} ${Math.max(top, lidY) + 1} l ${s * 6} -9`} stroke={NEGRO} strokeWidth={3.5} strokeLinecap="round" />
        )}
      </g>
    );
  };

  const ceja = (s: number) => {
    const [din, dout] = s < 0 ? e.cejas.l : e.cejas.r;
    const xi = s * (ex - 26);
    const xo = s * (ex + 24);
    const yi = browY + din;
    const yo = browY + dout;
    return <path d={`M ${xi} ${yi} Q ${(xi + xo) / 2} ${Math.min(yi, yo) - 7} ${xo} ${yo}`} fill="none" stroke={NEGRO} strokeWidth={grosor} strokeLinecap="round" />;
  };

  return (
    <g>
      {acc.has('ojeras') && [-1, 1].map((s) => (
        <path key={s} d={`M ${s * ex - 15} ${eyeY + 20} Q ${s * ex} ${eyeY + 28} ${s * ex + 15} ${eyeY + 20}`} fill="none" stroke="#8a6a9a" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      ))}
      {ojo(-1)}{ojo(1)}
      {ceja(-1)}{ceja(1)}
      {e.rubor > 0 && [-1, 1].map((s) => (
        <g key={s} opacity={e.rubor}>
          <ellipse cx={s * (ex + 26)} cy={eyeY + 38} rx={22} ry={13} fill="#ef6a7a" opacity={0.75} />
          {e.rubor > 0.8 && <path d={`M ${s * (ex + 16)} ${eyeY + 34} l 5 8 M ${s * (ex + 26)} ${eyeY + 33} l 5 8 M ${s * (ex + 36)} ${eyeY + 34} l 5 8`} stroke="#c23a4a" strokeWidth={3} strokeLinecap="round" />}
        </g>
      ))}
      {acc.has('lunar') && <circle cx={ex + 30} cy={eyeY + 52} r={4.5} fill={NEGRO} />}
      <g transform={`translate(0 6) scale(${d.escalaNariz ?? 1}) translate(0 -6)`}><Nariz tipo={d.nariz} piel={pal.piel} /></g>
      <g transform={`translate(0 ${56 * (ry / 112) + bajaBoca})`}>
        <Boca tipo={e.boca} apertura={boca} labios={labios} oro={acc.has('diente_oro')} />
      </g>
      <g transform={`translate(0 ${bajaBoca})`}>
      {acc.has('bigote_grueso') && (
        <path d="M -46 46 Q -34 18 -6 30 Q 0 26 6 30 Q 34 18 46 46 Q 36 50 24 44 Q 12 52 0 44 Q -12 52 -24 44 Q -36 50 -46 46 Z" fill={pal.pelo} stroke={NEGRO} strokeWidth={OL - 1} strokeLinejoin="round" />
      )}
      {acc.has('bigote_fino') && (
        <path d="M -30 42 Q -14 32 0 38 Q 14 32 30 42" fill="none" stroke={pal.pelo} strokeWidth={6} strokeLinecap="round" />
      )}
      </g>
    </g>
  );
};

const Nariz: React.FC<{ tipo: string; piel: string }> = ({ tipo, piel }) => {
  const s = sombra(piel, 0.86);
  switch (tipo) {
    case 'papa':
    case 'roja': {
      const f = tipo === 'roja' ? '#e0505a' : s;
      return <g><ellipse cx={4} cy={24} rx={20} ry={17} fill={f} stroke={NEGRO} strokeWidth={OL} /><ellipse cx={-3} cy={18} rx={6} ry={4} fill="#fff" opacity={0.5} /></g>;
    }
    case 'aguilena':
      return <path d="M -4 -12 Q 6 -14 14 6 Q 26 22 16 32 Q 6 38 -8 30 Q -2 24 -6 18" fill={s} stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" strokeLinecap="round" />;
    case 'larga':
      return <g><path d="M -6 -10 L 4 -10 L 10 34 Q 2 42 -8 34 Z" fill={s} stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" /><path d="M 0 -2 L 4 30" stroke="#fff" strokeWidth={3} opacity={0.5} strokeLinecap="round" /></g>;
    case 'respingada':
      return <g><path d="M -4 -6 Q -2 16 -10 26 Q -4 34 8 30 Q 18 26 14 14" fill={s} stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" strokeLinecap="round" /><circle cx={4} cy={24} r={3} fill={sombra(piel, 0.6)} /></g>;
    case 'ganchuda':
      return <path d="M -6 -12 Q 30 0 24 34 Q 20 46 8 40 Q 14 30 4 30 Q -6 32 -10 26" fill={s} stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" strokeLinecap="round" />;
    case 'bulbosa':
      return <g><path d="M -4 -8 L 4 -8 L 6 8" fill="none" stroke={NEGRO} strokeWidth={OL} strokeLinecap="round" /><circle cx={2} cy={24} r={18} fill={s} stroke={NEGRO} strokeWidth={OL} /><circle cx={-14} cy={30} r={9} fill={s} stroke={NEGRO} strokeWidth={OL - 1} /><circle cx={18} cy={30} r={9} fill={s} stroke={NEGRO} strokeWidth={OL - 1} /><circle cx={-3} cy={17} r={5} fill="#fff" opacity={0.5} /></g>;
    case 'triangular':
      return <path d="M 0 -10 L 22 32 L -18 32 Z" fill={s} stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" />;
    case 'redonda':
      return <g><circle cx={0} cy={22} r={15} fill="#e88a7a" stroke={NEGRO} strokeWidth={OL} /><circle cx={-5} cy={17} r={4} fill="#fff" opacity={0.55} /></g>;
    case 'chata':
      return <g><path d="M -22 30 Q -24 14 -8 8 L 8 8 Q 24 14 22 30 Q 0 38 -22 30 Z" fill={s} stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" /><path d="M -10 30 q 4 -4 8 0 M 2 30 q 4 -4 8 0" fill="none" stroke={sombra(piel, 0.6)} strokeWidth={3} /></g>;
    case 'gancho':
      return <path d="M -2 -6 Q 26 12 14 34 Q 4 40 -8 32" fill={s} stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" strokeLinecap="round" />;
    case 'puntiaguda':
      return <path d="M 0 -2 L 18 30 Q 6 36 -6 30" fill={s} stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" strokeLinecap="round" />;
    case 'ancha':
      return <g><path d="M 2 -4 Q 12 14 22 24 Q 24 34 10 34 Q 4 38 -4 34 Q -18 34 -16 24" fill={s} stroke={NEGRO} strokeWidth={OL} strokeLinejoin="round" strokeLinecap="round" /></g>;
    default: // chica
      return <path d="M -9 26 Q 0 34 9 26" fill="none" stroke={NEGRO} strokeWidth={OL} strokeLinecap="round" />;
  }
};

const Boca: React.FC<{ tipo: ExprDef['boca']; apertura: number; labios: boolean; oro: boolean }> = ({ tipo, apertura, labios, oro }) => {
  const trazo = labios ? '#c4182e' : NEGRO;
  if (apertura > 0.08) {
    const anchos: Record<string, number> = { sonrisa: 52, puchero: 40, sobradora: 46, plana: 38, o: 28, ondulada: 34, carcajada: 72 };
    const esquinas: Record<string, [number, number]> = { sonrisa: [-8, -8], carcajada: [-12, -12], puchero: [8, 8], sobradora: [2, -12], plana: [0, 0], o: [0, 0], ondulada: [2, 2] };
    const w = anchos[tipo];
    const [cl, cr] = esquinas[tipo];
    const h = 8 + apertura * (tipo === 'carcajada' ? 46 : 36);
    const topC = tipo === 'puchero' ? -6 : tipo === 'o' ? -h * 0.4 : 3;
    const dd = `M ${-w / 2} ${cl} Q 0 ${topC} ${w / 2} ${cr} C ${w / 2 + 2} ${h * 1.25} ${-w / 2 - 2} ${h * 1.25} ${-w / 2} ${cl} Z`;
    const id = `boca-${tipo}-${Math.round(apertura * 100)}-${labios ? 1 : 0}`;
    const dientes = h > 16 && tipo !== 'o';
    return (
      <g>
        <defs><clipPath id={id}><path d={dd} /></clipPath></defs>
        <path d={dd} fill={BOCA_ADENTRO} />
        <g clipPath={`url(#${id})`}>
          {dientes && <rect x={-w / 2} y={-30} width={w} height={30 + Math.max(cl, cr, topC) + Math.min(10, h * 0.22)} fill="#fff" />}
          {dientes && oro && <rect x={4} y={-30} width={12} height={30 + topC + Math.min(10, h * 0.22)} fill="#f2c230" />}
          <ellipse cx={0} cy={h * 1.0} rx={w * 0.32} ry={h * 0.38} fill={LENGUA} />
        </g>
        {labios && <path d={dd} fill="none" stroke={NEGRO} strokeWidth={10} strokeLinejoin="round" />}
        <path d={dd} fill="none" stroke={trazo} strokeWidth={labios ? 5 : OL} strokeLinejoin="round" />
      </g>
    );
  }
  const cerradas: Record<string, string> = {
    sonrisa: 'M -26 -4 Q 0 18 26 -4',
    carcajada: 'M -30 -6 Q 0 22 30 -6',
    puchero: 'M -22 10 Q 0 -6 22 10',
    sobradora: 'M -22 4 Q 4 10 26 -10',
    plana: 'M -18 4 L 16 -1',
    ondulada: 'M -20 4 q 5 -7 10 0 t 10 0 t 10 0 t 10 0',
  };
  if (tipo === 'o') {
    return <ellipse cx={0} cy={4} rx={10} ry={13} fill={BOCA_ADENTRO} stroke={trazo} strokeWidth={labios ? 6 : OL} />;
  }
  return (
    <g>
      {labios && <path d={cerradas[tipo]} fill="none" stroke={NEGRO} strokeWidth={13} strokeLinecap="round" />}
      <path d={cerradas[tipo]} fill="none" stroke={trazo} strokeWidth={labios ? 7 : 6} strokeLinecap="round" />
    </g>
  );
};

// ── pelo ──
// casquete genérico sobre la cabeza; `borde` es el recorrido de vuelta (der → izq)
function casquete(rx: number, ry: number, ladoY: number, borde?: string) {
  const R = rx + 7;
  const def = `C ${rx * 0.7} ${-ry * 0.42} ${rx * 0.25} ${-ry * 0.64} 0 ${-ry * 0.58} C ${-rx * 0.4} ${-ry * 0.52} ${-rx * 0.8} ${-ry * 0.38} ${-R} ${ladoY}`;
  return `M ${-R} ${ladoY} C ${-R} ${-ry * 1.36} ${R} ${-ry * 1.36} ${R} ${ladoY} ${borde ?? def} Z`;
}
const Forma: React.FC<{ d: string; fill: string; sw?: number }> = ({ d, fill, sw = OL }) => (
  <path d={d} fill={fill} stroke={NEGRO} strokeWidth={sw} strokeLinejoin="round" />
);
function nube(puntos: [number, number, number][], color: string, key: string) {
  return (
    <g key={key}>
      {puntos.map(([x, y, r], i) => <circle key={'s' + i} cx={x} cy={y} r={r} fill={NEGRO} stroke={NEGRO} strokeWidth={OL * 2} />)}
      {puntos.map(([x, y, r], i) => <circle key={'f' + i} cx={x} cy={y} r={r} fill={color} />)}
    </g>
  );
}
function brillo(rx: number, ry: number) {
  return <path d={`M ${-rx * 0.55} ${-ry * 0.72} Q ${-rx * 0.3} ${-ry * 0.95} ${rx * 0.05} ${-ry * 0.93}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.55} />;
}

function peloAtras(estilo: string, rx: number, ry: number, color: string, acento: string): React.ReactNode {
  switch (estilo) {
    case 'rodete':
      return <g><circle cx={0} cy={-ry - 26} r={42} fill={color} stroke={NEGRO} strokeWidth={OL} /><path d={`M -30 ${-ry - 40} Q 0 ${-ry - 10} 30 ${-ry - 44}`} fill="none" stroke={sombra(color, 0.75)} strokeWidth={4} /></g>;
    case 'batido':
      return <Forma d={`M ${-rx * 1.42} ${ry * 0.2} C ${-rx * 1.7} ${-ry * 1.9} ${rx * 1.7} ${-ry * 1.9} ${rx * 1.42} ${ry * 0.2} Q ${rx * 1.1} ${ry * 0.55} ${rx * 0.8} ${ry * 0.2} L ${-rx * 0.8} ${ry * 0.2} Q ${-rx * 1.1} ${ry * 0.55} ${-rx * 1.42} ${ry * 0.2} Z`} fill={color} />;
    case 'colita':
      return <g><Forma d={`M ${rx * 0.55} ${-ry * 0.92} C ${rx * 1.5} ${-ry * 1.25} ${rx * 1.95} ${-ry * 0.2} ${rx * 1.5} ${ry * 0.62} C ${rx * 1.42} ${ry * 0.05} ${rx * 1.15} ${-ry * 0.42} ${rx * 0.8} ${-ry * 0.42} Z`} fill={color} /><path d={`M ${rx * 1.2} ${-ry * 0.6} Q ${rx * 1.6} ${-ry * 0.3} ${rx * 1.52} ${ry * 0.3}`} fill="none" stroke={sombra(color, 0.72)} strokeWidth={4} strokeLinecap="round" /><circle cx={rx * 0.95} cy={-ry * 0.88} r={14} fill={acento} stroke={NEGRO} strokeWidth={OL} /></g>;
    case 'crespo_enorme': {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * (0.92 + (i / 12) * 1.16);
        pts.push([Math.cos(a) * rx * 1.28, Math.sin(a) * ry * 1.22 - 6, 46 + (i % 3) * 7]);
      }
      pts.push([-rx * 1.3, ry * 0.45, 44], [rx * 1.3, ry * 0.45, 44], [-rx * 1.15, ry * 0.85, 36], [rx * 1.15, ry * 0.85, 36]);
      return nube(pts, color, 'crespo');
    }
    case 'lacio_largo':
      return <Forma d={`M ${-rx - 14} ${-ry * 0.3} C ${-rx - 20} ${-ry * 1.4} ${rx + 20} ${-ry * 1.4} ${rx + 14} ${-ry * 0.3} L ${rx + 22} ${ry * 1.55} Q ${rx * 0.6} ${ry * 1.75} ${rx * 0.4} ${ry * 1.5} L ${-rx * 0.4} ${ry * 1.5} Q ${-rx * 0.6} ${ry * 1.75} ${-rx - 22} ${ry * 1.55} Z`} fill={color} />;
    case 'flequillo':
      return <Forma d={`M ${-rx - 16} ${-ry * 0.2} C ${-rx - 22} ${-ry * 1.45} ${rx + 22} ${-ry * 1.45} ${rx + 16} ${-ry * 0.2} L ${rx + 12} ${ry * 0.75} Q ${rx * 0.7} ${ry * 0.95} ${rx * 0.55} ${ry * 0.7} L ${-rx * 0.55} ${ry * 0.7} Q ${-rx * 0.7} ${ry * 0.95} ${-rx - 12} ${ry * 0.75} Z`} fill={color} />;
    default:
      return null;
  }
}

function peloAdelante(estilo: string, rx: number, ry: number, color: string, acento: string): React.ReactNode {
  const sc = sombra(color, 0.72);
  switch (estilo) {
    case 'pelado_costados':
      return (
        <g>
          {brillo(rx, ry)}
          {[-1, 1].map((s) => (
            <Forma key={s} d={`M ${s * (rx - 30)} ${-ry * 0.5} Q ${s * (rx + 22)} ${-ry * 0.55} ${s * (rx + 10)} ${-ry * 0.05} Q ${s * (rx + 18)} ${ry * 0.15} ${s * (rx - 2)} ${ry * 0.12} Q ${s * (rx - 16)} ${-ry * 0.1} ${s * (rx - 30)} ${-ry * 0.5} Z`} fill={color} />
          ))}
          <path d={`M ${-rx * 0.15} ${-ry * 0.98} q 10 -22 24 -16 M ${rx * 0.02} ${-ry * 0.99} q 14 -18 26 -8`} fill="none" stroke={NEGRO} strokeWidth={3.5} strokeLinecap="round" />
        </g>
      );
    case 'engominado':
      return (
        <g>
          <Forma d={casquete(rx, ry, 4, `L ${rx * 0.92} ${-ry * 0.2} C ${rx * 0.8} ${-ry * 0.62} ${rx * 0.3} ${-ry * 0.72} ${-rx * 0.3} ${-ry * 0.66} C ${-rx * 0.62} ${-ry * 0.6} ${-rx * 0.86} ${-ry * 0.3} ${-rx - 7} 4`)} fill={color} />
          <path d={`M ${-rx * 0.3} ${-ry * 0.66} Q ${-rx * 0.38} ${-ry * 0.95} ${-rx * 0.42} ${-ry * 1.12}`} fill="none" stroke={NEGRO} strokeWidth={4} strokeLinecap="round" />
          <path d={`M ${-rx * 0.15} ${-ry * 0.92} Q ${rx * 0.3} ${-ry * 1.1} ${rx * 0.75} ${-ry * 0.7} M ${-rx * 0.05} ${-ry * 0.78} Q ${rx * 0.35} ${-ry * 0.92} ${rx * 0.8} ${-ry * 0.45}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.45} />
        </g>
      );
    case 'despeinado': {
      const pts: string[] = [];
      const n = 16;
      for (let i = 0; i <= n; i++) {
        const a = Math.PI + (i / n) * Math.PI;
        const R = i % 2 === 0 ? 1.04 : 1.3;
        pts.push(`${Math.cos(a) * (rx + 6) * R} ${Math.sin(a) * (ry + 6) * R - (i % 2 ? 4 : 0)}`);
      }
      const borde = `L ${rx * 0.8} ${-ry * 0.42} L ${rx * 0.5} ${-ry * 0.62} L ${rx * 0.25} ${-ry * 0.42} L 0 ${-ry * 0.64} L ${-rx * 0.3} ${-ry * 0.44} L ${-rx * 0.55} ${-ry * 0.62} L ${-rx * 0.85} ${-ry * 0.4} Z`;
      return <Forma d={`M ${pts.join(' L ')} ${borde}`} fill={color} />;
    }
    case 'rodete':
      return (
        <g>
          <Forma d={casquete(rx, ry, 12, `C ${rx * 0.8} ${-ry * 0.5} ${rx * 0.3} ${-ry * 0.62} 0 ${-ry * 0.7} C ${-rx * 0.3} ${-ry * 0.62} ${-rx * 0.8} ${-ry * 0.5} ${-rx - 7} 12`)} fill={color} />
          <path d={`M 0 ${-ry * 0.7} L 0 ${-ry * 1.02}`} stroke={sc} strokeWidth={4} />
          <path d={`M ${-rx * 0.7} ${-ry * 0.8} Q ${-rx * 0.4} ${-ry * 0.95} ${-rx * 0.15} ${-ry * 0.95} M ${rx * 0.7} ${-ry * 0.8} Q ${rx * 0.4} ${-ry * 0.95} ${rx * 0.15} ${-ry * 0.95}`} fill="none" stroke={sc} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'batido':
      return (
        <g>
          <Forma d={casquete(rx, ry, 20, `C ${rx * 0.9} ${-ry * 0.3} ${rx * 0.6} ${-ry * 0.75} ${rx * 0.1} ${-ry * 0.55} C ${-rx * 0.1} ${-ry * 0.85} ${-rx * 0.75} ${-ry * 0.6} ${-rx - 7} 20`)} fill={color} />
          <path d={`M ${-rx * 0.6} ${-ry * 1.05} q ${rx * 0.3} -30 ${rx * 0.6} -6 M ${rx * 0.1} ${-ry * 1.15} q ${rx * 0.3} -20 ${rx * 0.5} 6`} fill="none" stroke={sc} strokeWidth={4.5} strokeLinecap="round" />
        </g>
      );
    case 'colita':
      return (
        <g>
          <Forma d={casquete(rx, ry, -4, `C ${rx * 0.7} ${-ry * 0.46} ${rx * 0.25} ${-ry * 0.5} ${rx * 0.05} ${-ry * 0.72} C ${-rx * 0.3} ${-ry * 0.46} ${-rx * 0.8} ${-ry * 0.42} ${-rx - 7} -4`)} fill={color} />
          <path d={`M ${-rx * 0.95} ${-ry * 0.55} C ${-rx * 0.7} ${-ry * 1.15} ${rx * 0.7} ${-ry * 1.15} ${rx * 0.95} ${-ry * 0.55}`} fill="none" stroke={NEGRO} strokeWidth={20} strokeLinecap="round" />
          <path d={`M ${-rx * 0.95} ${-ry * 0.55} C ${-rx * 0.7} ${-ry * 1.15} ${rx * 0.7} ${-ry * 1.15} ${rx * 0.95} ${-ry * 0.55}`} fill="none" stroke={acento} strokeWidth={10} strokeLinecap="round" />
        </g>
      );
    case 'ruleros': {
      const cols = ['#f2a0c0', '#8fd0e8', '#f2d24a', '#a8e08a', '#f2a0c0'];
      return (
        <g>
          <Forma d={casquete(rx, ry, 6, `C ${rx * 0.8} ${-ry * 0.3} ${rx * 0.4} ${-ry * 0.5} 0 ${-ry * 0.5} C ${-rx * 0.4} ${-ry * 0.5} ${-rx * 0.8} ${-ry * 0.3} ${-rx - 7} 6`)} fill={color} />
          {cols.map((col, i) => {
            const a = Math.PI * (1.12 + (i / 4) * 0.76);
            const cx = Math.cos(a) * rx * 0.92;
            const cy = Math.sin(a) * ry * 1.02;
            const rot = (a * 180) / Math.PI + 90;
            return (
              <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
                <rect x={-30} y={-16} width={60} height={32} rx={14} fill={col} stroke={NEGRO} strokeWidth={OL} />
                <path d="M -16 -14 L -16 14 M 0 -14 L 0 14 M 16 -14 L 16 14" stroke={sombra(col, 0.7)} strokeWidth={3} />
              </g>
            );
          })}
        </g>
      );
    }
    case 'crespo_enorme': {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI * (1.1 + (i / 8) * 0.8);
        pts.push([Math.cos(a) * rx * 0.82, Math.sin(a) * ry * 0.78, 24 + (i % 2) * 5]);
      }
      return nube(pts, color, 'crespo-f');
    }
    case 'corto':
      return <Forma d={casquete(rx, ry, -8, `C ${rx * 0.7} ${-ry * 0.5} ${rx * 0.3} ${-ry * 0.62} 0 ${-ry * 0.6} C ${-rx * 0.3} ${-ry * 0.68} ${-rx * 0.7} ${-ry * 0.5} ${-rx - 7} -8`)} fill={color} />;
    case 'rapado':
      return <path d={casquete(rx, ry, -10, `C ${rx * 0.7} ${-ry * 0.6} ${rx * 0.3} ${-ry * 0.68} 0 ${-ry * 0.68} C ${-rx * 0.3} ${-ry * 0.68} ${-rx * 0.7} ${-ry * 0.6} ${-rx - 7} -10`)} fill={color} opacity={0.55} />;
    case 'lacio_largo':
      return <Forma d={casquete(rx, ry, 30, `C ${rx * 0.75} ${-ry * 0.2} ${rx * 0.4} ${-ry * 0.6} 0 ${-ry * 0.82} C ${-rx * 0.4} ${-ry * 0.6} ${-rx * 0.75} ${-ry * 0.2} ${-rx - 7} 30`)} fill={color} />;
    case 'flequillo':
      return <Forma d={casquete(rx, ry, 10, `L ${rx * 0.85} ${-ry * 0.36} L ${-rx * 0.85} ${-ry * 0.36} L ${-rx - 7} 10`)} fill={color} />;
    case 'canoso_ralo':
      return (
        <g>
          {brillo(rx, ry)}
          <path d={`M ${-rx * 0.9} ${-ry * 0.4} Q ${-rx * 0.2} ${-ry * 1.25} ${rx * 0.85} ${-ry * 0.55} M ${-rx * 0.85} ${-ry * 0.28} Q ${-rx * 0.1} ${-ry * 1.12} ${rx * 0.9} ${-ry * 0.4}`} fill="none" stroke={NEGRO} strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${-rx * 0.9} ${-ry * 0.4} Q ${-rx * 0.2} ${-ry * 1.25} ${rx * 0.85} ${-ry * 0.55} M ${-rx * 0.85} ${-ry * 0.28} Q ${-rx * 0.1} ${-ry * 1.12} ${rx * 0.9} ${-ry * 0.4}`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
          {[-1, 1].map((s) => <Forma key={s} d={`M ${s * (rx - 20)} ${-ry * 0.4} Q ${s * (rx + 16)} ${-ry * 0.4} ${s * (rx + 6)} ${ry * 0.1} Q ${s * (rx - 10)} 0 ${s * (rx - 20)} ${-ry * 0.4} Z`} fill={color} />)}
        </g>
      );
    default: // pelado
      return brillo(rx, ry);
  }
}

// ── accesorios de cabeza ──
function accesoriosCabeza(acc: Set<string>, rx: number, ry: number, pal: Paleta): React.ReactNode {
  const ex = 40 * (rx / 118);
  const out: React.ReactNode[] = [];
  if (acc.has('anteojos_botella')) {
    out.push(
      <g key="ab">
        {[-1, 1].map((s) => <circle key={s} cx={s * ex} cy={-6} r={30} fill="#d8f0ff" fillOpacity={0.28} stroke={NEGRO} strokeWidth={8} />)}
        {[-1, 1].map((s) => <path key={'b' + s} d={`M ${s * ex - 16} -22 q 8 -8 18 -6`} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.85} />)}
        <path d={`M ${-ex + 30} -10 Q 0 -20 ${ex - 30} -10`} fill="none" stroke={NEGRO} strokeWidth={6} />
        <path d={`M ${-ex - 30} -10 L ${-rx + 4} -14 M ${ex + 30} -10 L ${rx - 4} -14`} stroke={NEGRO} strokeWidth={6} />
      </g>,
    );
  }
  if (acc.has('anteojos_chicos')) {
    out.push(
      <g key="ac">
        {[-1, 1].map((s) => <circle key={s} cx={s * ex} cy={-4} r={19} fill="#d8f0ff" fillOpacity={0.25} stroke={NEGRO} strokeWidth={4.5} />)}
        <path d={`M ${-ex + 19} -6 Q 0 -14 ${ex - 19} -6 M ${-ex - 19} -6 L ${-rx + 4} -12 M ${ex + 19} -6 L ${rx - 4} -12`} fill="none" stroke={NEGRO} strokeWidth={4.5} />
      </g>,
    );
  }
  if (acc.has('anteojos_cadenita')) {
    out.push(
      <g key="acd">
        {[-1, 1].map((s) => <path key={s} d={`M ${s * ex - 22} 4 L ${s * ex + 22} 4 Q ${s * ex + 20} 26 ${s * ex} 26 Q ${s * ex - 20} 26 ${s * ex - 22} 4 Z`} fill="#d8f0ff" fillOpacity={0.3} stroke={pal.acento} strokeWidth={5} />)}
        <path d={`M ${-ex + 22} 6 Q 0 0 ${ex - 22} 6`} fill="none" stroke={pal.acento} strokeWidth={5} />
        {[-1, 1].map((s) => <path key={'c' + s} d={`M ${s * (ex + 22)} 6 Q ${s * (rx + 10)} ${ry * 0.6} ${s * (rx * 0.6)} ${ry + 26}`} fill="none" stroke={pal.acento} strokeWidth={3} strokeDasharray="4 4" />)}
      </g>,
    );
  }
  if (acc.has('gorra')) {
    out.push(
      <g key="g">
        <Forma d={`M ${-rx - 4} ${-ry * 0.42} C ${-rx - 4} ${-ry * 1.38} ${rx + 4} ${-ry * 1.38} ${rx + 4} ${-ry * 0.42} Z`} fill={pal.acento} />
        <Forma d={`M ${-rx * 0.2} ${-ry * 0.46} Q ${rx * 0.9} ${-ry * 0.62} ${rx * 1.55} ${-ry * 0.32} Q ${rx * 0.9} ${-ry * 0.3} ${-rx * 0.2} ${-ry * 0.46} Z`} fill={sombra(pal.acento, 0.8)} />
        <circle cx={0} cy={-ry * 1.12} r={7} fill={sombra(pal.acento, 0.8)} stroke={NEGRO} strokeWidth={3} />
      </g>,
    );
  }
  return out;
}

// ── ropa ──
function detallesRopa(tipo: string, pal: Paleta, tw: number, bw: number, top: number, bot: number, semilla: number): React.ReactNode {
  const r2 = pal.ropa2;
  const SW = OL;
  switch (tipo) {
    case 'mameluco':
      return (
        <g>
          <path d={`M -32 ${top - 4} L 0 ${top + 34} L 32 ${top - 4} Z`} fill={r2} stroke={NEGRO} strokeWidth={4} />
          <rect x={-tw * 0.62} y={top + 50} width={tw * 1.24} height={78} rx={10} fill={sombra(pal.ropa, 0.9)} stroke={NEGRO} strokeWidth={4} />
          <rect x={-22} y={top + 62} width={44} height={36} rx={4} fill="none" stroke={NEGRO} strokeWidth={3.5} />
          <path d={`M -4 ${top + 62} q 18 -26 30 -4`} fill="#e04a3a" stroke={NEGRO} strokeWidth={3} />
          {[-1, 1].map((s) => <g key={s}><path d={`M ${s * tw * 0.75} ${top} L ${s * tw * 0.55} ${top + 54}`} stroke={NEGRO} strokeWidth={4} /><circle cx={s * tw * 0.52} cy={top + 60} r={6} fill={pal.acento} stroke={NEGRO} strokeWidth={3} /></g>)}
          <path d={`M -${bw} ${bot - 40} L ${bw} ${bot - 40}`} stroke={NEGRO} strokeWidth={3.5} />
        </g>
      );
    case 'traje':
      return (
        <g>
          <path d={`M -30 ${top - 4} L 0 ${top + 112} L 30 ${top - 4} Z`} fill="#fff" stroke={NEGRO} strokeWidth={4} />
          <path d={`M -8 ${top + 10} L 8 ${top + 10} L 12 ${top + 80} L 0 ${top + 100} L -12 ${top + 80} Z`} fill={r2} stroke={NEGRO} strokeWidth={3.5} />
          {[-1, 1].map((s) => <path key={s} d={`M ${s * 30} ${top - 4} L ${s * 52} ${top + 58} L ${s * 30} ${top + 50} L ${s * 2} ${top + 120}`} fill="none" stroke={NEGRO} strokeWidth={4.5} strokeLinejoin="round" />)}
          {[0, 1, 2].map((i) => <path key={i} d={`M ${-bw + 10 + i * 26} ${bot - 10} L ${-tw + 40 + i * 26} ${top + 20}`} stroke="#fff" strokeWidth={6 - i * 1.5} opacity={0.4} />)}
          <circle cx={0} cy={top + 140} r={5.5} fill={pal.acento} stroke={NEGRO} strokeWidth={2.5} />
          <path d={`M ${tw * 0.35} ${top + 52} l 26 0`} stroke={NEGRO} strokeWidth={4} />
          <path d={`M ${tw * 0.4} ${top + 52} l 6 -14 l 6 14 l 6 -12`} fill="#e8c43a" stroke={NEGRO} strokeWidth={2} />
        </g>
      );
    case 'musculosa':
      return (
        <g>
          <path d={`M -34 ${top - 4} Q 0 ${top + 52} 34 ${top - 4} Z`} fill={pal.piel} stroke={NEGRO} strokeWidth={4} />
          {[-1, 1].map((s) => <path key={s} d={`M ${s * (tw + 8)} ${top + 8} Q ${s * (tw - 26)} ${top + 50} ${s * (tw + 10)} ${top + 90} Z`} fill={pal.piel} stroke={NEGRO} strokeWidth={4} />)}
          <path d={`M -20 ${top + 110} q 14 -14 30 -2 q 14 10 4 24 q -16 12 -30 2 q -14 -10 -4 -24 Z`} fill={r2} opacity={0.6} />
          <path d={`M -${bw} ${bot - 6} L ${bw} ${bot - 6}`} stroke={NEGRO} strokeWidth={0} />
        </g>
      );
    case 'saco':
      return (
        <g>
          <path d={`M -26 ${top - 4} L 0 ${top + 46} L 26 ${top - 4} Z`} fill="#fff" stroke={NEGRO} strokeWidth={4} />
          {[-1, 1].map((s) => <path key={s} d={`M ${s * 26} ${top - 4} L ${s * 44} ${top + 40} L ${s * 2} ${top + 70}`} fill="none" stroke={NEGRO} strokeWidth={4} strokeLinejoin="round" />)}
          {[0, 1, 2].map((i) => <circle key={i} cx={6} cy={top + 92 + i * 30} r={6} fill={pal.acento} stroke={NEGRO} strokeWidth={2.5} />)}
          {[-1, 1].map((s) => <path key={'h' + s} d={`M ${s * (tw - 30)} ${top + 4} Q ${s * (tw + 6)} ${top - 4} ${s * (tw + 6)} ${top + 30}`} fill="none" stroke={sombra(pal.ropa, 0.7)} strokeWidth={4} />)}
        </g>
      );
    case 'vestido': {
      const flores: React.ReactNode[] = [];
      for (let i = 0; i < 16; i++) {
        const fx = (random(`f${semilla}x${i}`) - 0.5) * bw * 2.2;
        const fy = top + 20 + random(`f${semilla}y${i}`) * (bot - top + 10);
        flores.push(<g key={i}><circle cx={fx} cy={fy} r={8} fill={pal.ropa2} /><circle cx={fx} cy={fy} r={3} fill={pal.acento} /></g>);
      }
      return <g>{flores}<path d={`M -30 ${top - 4} Q 0 ${top + 40} 30 ${top - 4} Z`} fill={pal.piel} stroke={NEGRO} strokeWidth={4} /></g>;
    }
    case 'jogging':
      return (
        <g>
          <path d={`M -24 ${top - 2} Q 0 ${top + 22} 24 ${top - 2}`} fill={r2} stroke={NEGRO} strokeWidth={4} />
          <path d={`M 0 ${top + 18} L 0 ${bot}`} stroke={NEGRO} strokeWidth={3.5} />
          <rect x={-5} y={top + 26} width={10} height={16} rx={3} fill="#ddd" stroke={NEGRO} strokeWidth={2.5} />
          {[-1, 1].map((s) => <path key={s} d={`M ${s * (tw - 6)} ${top + 8} Q ${s * (bw + 6)} ${(top + bot) / 2} ${s * (bw - 6)} ${bot}`} fill="none" stroke={r2} strokeWidth={7} />)}
          <rect x={-bw} y={bot - 22} width={bw * 2} height={22} fill={sombra(pal.ropa, 0.85)} />
        </g>
      );
    case 'baton': {
      const f: React.ReactNode[] = [];
      for (let i = 0; i < 18; i++) {
        const fx = (random(`b${semilla}x${i}`) - 0.5) * bw * 2.2;
        const fy = top + 10 + random(`b${semilla}y${i}`) * (bot - top + 20);
        f.push(<g key={i}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={fx + Math.cos((a * Math.PI) / 180) * 5} cy={fy + Math.sin((a * Math.PI) / 180) * 5} r={3.5} fill={pal.acento} />)}<circle cx={fx} cy={fy} r={2.5} fill="#fff" /></g>);
      }
      return (
        <g>
          {f}
          <path d={`M -30 ${top - 4} L 0 ${top + 50} L 30 ${top - 4} Z`} fill={pal.piel} stroke={NEGRO} strokeWidth={4} />
          {[-1, 1].map((s) => <path key={s} d={`M ${s * 32} ${top - 4} Q ${s * 30} ${top + 40} ${s * 2} ${top + 56}`} fill="none" stroke={pal.ropa2} strokeWidth={12} />)}
          <rect x={-bw - 20} y={(top + bot) / 2 + 8} width={(bw + 20) * 2} height={16} fill={pal.ropa2} stroke={NEGRO} strokeWidth={3.5} />
          <path d={`M 20 ${(top + bot) / 2 + 22} l -8 34 M 26 ${(top + bot) / 2 + 22} l 10 30`} stroke={NEGRO} strokeWidth={10} strokeLinecap="round" />
          <path d={`M 20 ${(top + bot) / 2 + 22} l -8 34 M 26 ${(top + bot) / 2 + 22} l 10 30`} stroke={pal.ropa2} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    }
    case 'leopardo': {
      const m: React.ReactNode[] = [];
      for (let i = 0; i < 22; i++) {
        const mx = (random(`l${semilla}x${i}`) - 0.5) * bw * 2.2;
        const my = top + 10 + random(`l${semilla}y${i}`) * (bot - top);
        const rot = random(`l${semilla}r${i}`) * 180;
        m.push(<g key={i} transform={`translate(${mx} ${my}) rotate(${rot})`}><ellipse rx={11} ry={8} fill="none" stroke={pal.ropa2} strokeWidth={4} strokeDasharray="14 6" /><ellipse rx={5} ry={3.5} fill={sombra(pal.ropa, 0.75)} /></g>);
      }
      return <g>{m}<path d={`M -34 ${top - 4} L 0 ${top + 46} L 34 ${top - 4} Z`} fill={pal.piel} stroke={NEGRO} strokeWidth={4} /></g>;
    }
    case 'camisa':
      return (
        <g>
          {[-1, 1].map((s) => <path key={s} d={`M 0 ${top + 4} L ${s * 30} ${top - 4} L ${s * 22} ${top + 26} Z`} fill={aclarar(pal.ropa, 0.4)} stroke={NEGRO} strokeWidth={3.5} strokeLinejoin="round" />)}
          <path d={`M 0 ${top + 8} L 0 ${bot}`} stroke={NEGRO} strokeWidth={3} />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={6} cy={top + 40 + i * 36} r={4} fill="#fff" stroke={NEGRO} strokeWidth={2} />)}
          <rect x={-tw * 0.7} y={top + 46} width={30} height={30} rx={3} fill="none" stroke={NEGRO} strokeWidth={3} />
        </g>
      );
    case 'delantal':
      return (
        <g>
          <path d={`M -26 ${top - 4} Q 0 ${top + 24} 26 ${top - 4} Z`} fill={pal.piel} stroke={NEGRO} strokeWidth={4} />
          <path d={`M ${-tw * 0.6} ${top + 34} L ${tw * 0.6} ${top + 34} L ${tw * 0.7} ${(top + bot) / 2} L ${bw * 0.85} ${bot + 4} L ${-bw * 0.85} ${bot + 4} L ${-tw * 0.7} ${(top + bot) / 2} Z`} fill={r2} stroke={NEGRO} strokeWidth={4.5} strokeLinejoin="round" />
          {[-1, 1].map((s) => <path key={s} d={`M ${s * tw * 0.55} ${top + 36} L ${s * 22} ${top + 2}`} stroke={NEGRO} strokeWidth={4} />)}
          <rect x={-28} y={(top + bot) / 2 + 10} width={56} height={34} rx={5} fill="none" stroke={NEGRO} strokeWidth={3.5} />
          <path d={`M -14 ${top + 70} q 14 -12 28 0`} fill="none" stroke={pal.ropa} strokeWidth={4} opacity={0.6} />
        </g>
      );
    case 'guardapolvo':
      return (
        <g>
          <path d={`M -30 ${top - 4} L 0 ${top + 80} L 30 ${top - 4} Z`} fill={pal.ropa2} stroke={NEGRO} strokeWidth={4} />
          {[-1, 1].map((s) => <path key={s} d={`M ${s * 30} ${top - 4} L ${s * 50} ${top + 56} L ${s * 34} ${top + 52} L ${s * 2} ${top + 100} L ${s * 2} ${bot}`} fill="none" stroke={NEGRO} strokeWidth={4} strokeLinejoin="round" />)}
          <rect x={tw * 0.25} y={top + 70} width={30} height={34} rx={3} fill="none" stroke={NEGRO} strokeWidth={3} />
          <path d={`M ${tw * 0.25 + 8} ${top + 72} l 0 -16 M ${tw * 0.25 + 18} ${top + 72} l 0 -12`} stroke="#3a6ad8" strokeWidth={5} strokeLinecap="round" />
          <rect x={-bw} y={bot - 14} width={bw * 2} height={14} fill={sombra(pal.ropa, 0.92)} />
        </g>
      );
    case 'camiseta_futbol':
      return (
        <g>
          {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-bw - 20 + i * 36} y={top - 10} width={18} height={bot - top + 20} fill={pal.ropa2} />)}
          <path d={`M -28 ${top - 4} L 0 ${top + 30} L 28 ${top - 4} Z`} fill={pal.piel} stroke={NEGRO} strokeWidth={4} />
          <path d={`M -30 ${top - 2} L 0 ${top + 34} L 30 ${top - 2}`} fill="none" stroke={pal.acento} strokeWidth={8} />
          <text x={tw * 0.4} y={top + 96} textAnchor="middle" fontFamily="'Alfa Slab One', serif" fontSize={34} fill={pal.acento} stroke={NEGRO} strokeWidth={2}>10</text>
        </g>
      );
    case 'remera':
    default:
      return (
        <g>
          <path d={`M -26 ${top - 4} Q 0 ${top + 28} 26 ${top - 4} Z`} fill={pal.piel} stroke={NEGRO} strokeWidth={4} />
          <rect x={-bw} y={top + 80} width={bw * 2} height={18} fill={pal.acento} opacity={0.9} />
          <path d={`M -${bw} ${bot - 2} L ${bw} ${bot - 2}`} stroke={NEGRO} strokeWidth={SW} />
        </g>
      );
  }
}

// cosas que van sobre la ropa, fuera del recorte
function sobreRopa(d: DatosPersonaje, pal: Paleta, tw: number, top: number, bot: number, acc: Set<string>): React.ReactNode {
  const out: React.ReactNode[] = [];
  if (acc.has('collar_perlas')) {
    const perlas = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const x = -30 + 60 * t;
      const y = top + 2 + Math.sin(t * Math.PI) * 30;
      perlas.push(<circle key={i} cx={x} cy={y} r={6.5} fill="#fbf6ea" stroke={NEGRO} strokeWidth={2.5} />);
    }
    out.push(<g key="cp">{perlas}</g>);
  }
  if (acc.has('cadena_oro')) {
    out.push(
      <g key="co">
        <path d={`M -28 ${top} Q 0 ${top + 58} 28 ${top}`} fill="none" stroke={NEGRO} strokeWidth={9} />
        <path d={`M -28 ${top} Q 0 ${top + 58} 28 ${top}`} fill="none" stroke="#f2c230" strokeWidth={4.5} strokeDasharray="6 3" />
        <circle cx={0} cy={top + 34} r={9} fill="#f2c230" stroke={NEGRO} strokeWidth={3} />
      </g>,
    );
  }
  if (acc.has('estetoscopio')) {
    out.push(
      <g key="es">
        <path d={`M -30 ${top - 2} Q -40 ${top + 70} -10 ${top + 96} M 30 ${top - 2} Q 36 ${top + 50} 18 ${top + 70}`} fill="none" stroke={NEGRO} strokeWidth={10} strokeLinecap="round" />
        <path d={`M -30 ${top - 2} Q -40 ${top + 70} -10 ${top + 96} M 30 ${top - 2} Q 36 ${top + 50} 18 ${top + 70}`} fill="none" stroke={pal.acento} strokeWidth={5} strokeLinecap="round" />
        <circle cx={-8} cy={top + 102} r={12} fill="#c8ccd2" stroke={NEGRO} strokeWidth={4} />
      </g>,
    );
  }
  if (acc.has('rinonera')) {
    out.push(
      <g key="ri">
        <path d={`M ${tw - 4} ${top + 6} L ${-tw * 0.7} ${top + 150}`} stroke={NEGRO} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${tw - 4} ${top + 6} L ${-tw * 0.7} ${top + 150}`} stroke="#2a2a2a" strokeWidth={8} strokeLinecap="round" />
        <rect x={-tw * 0.7 - 34} y={top + 124} width={78} height={46} rx={16} fill="#3a3a44" stroke={NEGRO} strokeWidth={OL} transform={`rotate(-20 ${-tw * 0.7} ${top + 147})`} />
        <path d={`M ${-tw * 0.7 - 24} ${top + 150} l 52 -18`} stroke="#c8c8d0" strokeWidth={3} />
      </g>,
    );
  }
  if (acc.has('anteojos_cuello')) {
    out.push(
      <g key="ac2">
        <path d={`M -30 ${top} Q -10 ${top + 70} 0 ${top + 74} Q 10 ${top + 70} 30 ${top}`} fill="none" stroke={pal.acento} strokeWidth={3} strokeDasharray="4 4" />
        {[-1, 1].map((s2) => <circle key={s2} cx={s2 * 18} cy={top + 80} r={14} fill="#d8f0ff" fillOpacity={0.4} stroke={NEGRO} strokeWidth={4} />)}
        <path d={`M -4 ${top + 78} Q 0 ${top + 72} 4 ${top + 78}`} stroke={NEGRO} strokeWidth={4} fill="none" />
      </g>,
    );
  }
  if (acc.has('rosa_pin')) {
    const x = -tw * 0.55;
    const y = top + 52;
    out.push(
      <g key="rp" transform={`translate(${x} ${y})`}>
        <path d="M 4 10 q 10 4 16 -2" fill="#3aa04a" stroke={NEGRO} strokeWidth={2.5} />
        <circle r={13} fill="#e8203a" stroke={NEGRO} strokeWidth={3} />
        <path d="M -5 -2 a 6 6 0 1 1 8 5 a 4 4 0 1 1 -4 -6" fill="none" stroke="#8a0a1a" strokeWidth={2.5} />
      </g>,
    );
  }
  return out;
}
