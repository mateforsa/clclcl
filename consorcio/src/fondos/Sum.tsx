import React from 'react';
import { random } from 'remotion';
import { FUENTE_MANO, FUENTE_TITULO } from '../fuentes';
import { sombra } from '../personajes/Personaje';
import { Capa, CartelMano, NEGRO, OLF, SillaPlastica, W } from './comun';

// SUM del Consorcio Torre Molla, preparado para la reunión de consorcio.
// Piso para los pies: y ≈ 1600–1820.

const TECHO = 210;
const ZOCALO = 1080;
const PISO = 1390;
const CREMA = '#efe2c0';
const VERDE = '#7f9f86';
type Props = { frame: number; paneo: number; ordenDelDia?: string[] };

const ORDEN_DEFAULT = ['1. ASCENSOR (OTRA VEZ)', '2. PARRILLA NUEVA?', '3. QUIÉN SE AFANÓ', '    LA MEDIALUNA', '4. VARIOS'];

export const SumAtras: React.FC<Props> = ({ frame, paneo, ordenDelDia = ORDEN_DEFAULT }) => {
  const tuboPrendido = !(random(`tubo-${Math.floor(frame / 2)}`) < 0.06);
  return (
    <g>
      {/* pared */}
      <Capa factor={0.55} paneo={paneo}>
        <rect x={-300} y={0} width={W + 600} height={ZOCALO} fill={CREMA} />
        {[[120, 380, 90], [760, 300, 60], [980, 900, 110], [420, 980, 70]].map(([x, y, r], i) => (
          <g key={i} opacity={0.16}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 1.4} fill="#7a5a2a" />
            <ellipse cx={x} cy={y} rx={r * 0.7} ry={r} fill="none" stroke="#5a3a1a" strokeWidth={4} />
          </g>
        ))}
        <rect x={-300} y={ZOCALO} width={W + 600} height={PISO - ZOCALO} fill={VERDE} />
        <rect x={-300} y={ZOCALO - 14} width={W + 600} height={24} fill={sombra(VERDE, 0.8)} stroke={NEGRO} strokeWidth={OLF} />
        {[[200, 1200], [700, 1300], [940, 1160]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 20 -10 34 4 q 16 14 36 0`} fill="none" stroke={sombra(VERDE, 0.7)} strokeWidth={5} />)}

        {/* techo con tubo y ventilador */}
        <rect x={-300} y={0} width={W + 600} height={TECHO} fill="#d8ccb0" />
        <path d={`M -300 ${TECHO} H ${W + 300}`} stroke={NEGRO} strokeWidth={OLF} />
        <rect x={110} y={120} width={380} height={34} rx={8} fill="#c8c2b4" stroke={NEGRO} strokeWidth={OLF} />
        <rect x={128} y={152} width={344} height={22} rx={11} fill={tuboPrendido ? '#fbfbf0' : '#b8b8b0'} stroke={NEGRO} strokeWidth={4} />
        {tuboPrendido && <ellipse cx={300} cy={260} rx={340} ry={110} fill="#fffbe0" opacity={0.18} />}
        <Ventilador cx={820} cy={110} frame={frame} />

        {/* puerta (izquierda) */}
        <rect x={-120} y={640} width={210} height={PISO - 640} fill="#8a6a4a" stroke={NEGRO} strokeWidth={OLF} />
        <rect x={-100} y={670} width={170} height={300} fill="#9fd0e6" stroke={NEGRO} strokeWidth={4} />
        <circle cx={66} cy={1040} r={11} fill="#e8c43a" stroke={NEGRO} strokeWidth={3} />

        {/* guirnalda con cartel */}
        <g transform={`rotate(${Math.sin(frame / 18) * 1.2} 540 250)`}>
          <path d="M 60 240 Q 540 320 1020 240" fill="none" stroke={NEGRO} strokeWidth={3} />
          <rect x={170} y={262} width={740} height={96} fill="#ffffff" stroke={NEGRO} strokeWidth={OLF} />
          <rect x={170} y={262} width={740} height={18} fill="#4a90d8" />
          <text x={540} y={340} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={38} fill="#c4161c">REUNIÓN DE CONSORCIO · 20 HS</text>
        </g>

        {/* reloj */}
        <g transform="translate(160 520)">
          <circle r={74} fill="#fbf6ea" stroke={NEGRO} strokeWidth={OLF + 2} />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <path key={i} d={`M ${Math.cos(a) * 56} ${Math.sin(a) * 56} L ${Math.cos(a) * 66} ${Math.sin(a) * 66}`} stroke={NEGRO} strokeWidth={4} />;
          })}
          <path d={`M 0 0 L ${Math.cos(-Math.PI / 2 + ((8 + 47 / 60) / 12) * Math.PI * 2) * 34} ${Math.sin(-Math.PI / 2 + ((8 + 47 / 60) / 12) * Math.PI * 2) * 34}`} stroke={NEGRO} strokeWidth={7} strokeLinecap="round" />
          <path d={`M 0 0 L ${Math.cos(-Math.PI / 2 + ((47 + frame / 120) / 60) * Math.PI * 2) * 52} ${Math.sin(-Math.PI / 2 + ((47 + frame / 120) / 60) * Math.PI * 2) * 52}`} stroke={NEGRO} strokeWidth={5} strokeLinecap="round" />
          <path d={`M 0 0 L ${Math.cos(-Math.PI / 2 + (frame / 30) * (Math.PI / 30)) * 58} ${Math.sin(-Math.PI / 2 + (frame / 30) * (Math.PI / 30)) * 58}`} stroke="#c4161c" strokeWidth={2.5} />
          <circle r={6} fill={NEGRO} />
        </g>

        {/* cartelera de corcho con el orden del día */}
        <rect x={320} y={430} width={440} height={380} rx={8} fill="#7a5230" stroke={NEGRO} strokeWidth={OLF} />
        <rect x={336} y={446} width={408} height={348} fill="#c9925a" />
        {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={340 + random(`ck${i}`) * 400} cy={450 + random(`cy${i}`) * 340} r={2.5} fill="#a8743e" />)}
        <g transform="rotate(-2 540 620)">
          <rect x={366} y={468} width={300} height={300} fill="#fbfbf4" stroke={NEGRO} strokeWidth={3.5} />
          <text x={516} y={512} textAnchor="middle" fontFamily={FUENTE_MANO} fontSize={30} fill="#1a3aa8">ORDEN DEL DÍA</text>
          <path d="M 392 524 H 640" stroke="#1a3aa8" strokeWidth={3} />
          {ordenDelDia.map((l, i) => (
            <text key={i} x={384} y={566 + i * 42} fontFamily={FUENTE_MANO} fontSize={23} fill="#2a2a2a">{l}</text>
          ))}
          <circle cx={516} cy={474} r={9} fill="#d63a3a" stroke={NEGRO} strokeWidth={2.5} />
        </g>
        <g transform="translate(40 230) rotate(7 700 520)">
          <rect x={650} y={480} width={96} height={120} fill="#fff59a" stroke={NEGRO} strokeWidth={3} />
          <text x={698} y={524} textAnchor="middle" fontFamily={FUENTE_MANO} fontSize={18} fill="#c4161c">EXPENSAS</text>
          <text x={698} y={552} textAnchor="middle" fontFamily={FUENTE_MANO} fontSize={18} fill="#c4161c">VENCIDAS:</text>
          <text x={698} y={582} textAnchor="middle" fontFamily={FUENTE_MANO} fontSize={22} fill="#c4161c">2°A</text>
          <circle cx={698} cy={486} r={7} fill="#3a7ad8" stroke={NEGRO} strokeWidth={2} />
        </g>

        {/* ventana con reja, de noche */}
        <rect x={860} y={430} width={190} height={330} fill="#e8e0cc" stroke={NEGRO} strokeWidth={OLF} />
        <rect x={876} y={446} width={158} height={298} fill="#1e2a5a" />
        <circle cx={990} cy={500} r={26} fill="#f6f0c8" />
        <circle cx={1000} cy={494} r={22} fill="#1e2a5a" />
        {[[910, 520], [950, 610], [1010, 660], [900, 690]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5 + (Math.sin(frame / 8 + i) > 0.6 ? 1.5 : 0)} fill="#fff" />)}
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${890 + i * 32} 446 V 744`} stroke="#2a2a2a" strokeWidth={6} />)}
        <path d="M 876 600 H 1034" stroke="#2a2a2a" strokeWidth={6} />

        <CartelMano x={30} y={760} w={220} h={92} lineas={['PROHIBIDO', 'FUMAR']} fs={32} rot={-4} fondo="#ffffff" />
        <CartelMano x={780} y={860} w={250} h={86} lineas={['EL SUM SE RESERVA', 'CON EL ENCARGADO']} fs={22} rot={3} fondo="#f5ecd2" tinta="#1a3aa8" />
      </Capa>

      {/* piso calcáreo en perspectiva */}
      <Capa factor={0.8} paneo={paneo}>
        <PisoCalcareo />
      </Capa>

      {/* mesa de la administración */}
      <Capa factor={0.8} paneo={paneo}>
        <Mesa frame={frame} />
      </Capa>

      {/* fila de sillas de atrás */}
      <Capa factor={0.9} paneo={paneo}>
        {[[70, '#f4f1ea', -4], [250, '#d63a3a', 3], [830, '#f4f1ea', -2], [1010, '#3a7ad8', 5]].map(([x, c, r], i) => (
          <SillaPlastica key={i} x={x as number} y={1520} s={0.82} color={c as string} rot={r as number} />
        ))}
      </Capa>
    </g>
  );
};

export const SumAdelante: React.FC<Props> = ({ paneo }) => (
  <Capa factor={1.4} paneo={paneo}>
    <SillaPlastica x={-30} y={2060} s={1.7} color="#f4f1ea" rot={8} />
    <SillaPlastica x={1120} y={2080} s={1.7} color="#d63a3a" rot={-9} />
  </Capa>
);

const Ventilador: React.FC<{ cx: number; cy: number; frame: number }> = ({ cx, cy, frame }) => {
  const aspas = [0, 1, 2].map((k) => {
    const a = frame * 0.32 + (k * Math.PI * 2) / 3;
    const tx = Math.cos(a) * 92;
    const ty = Math.sin(a) * 92 * 0.2;
    return { a, tx, ty, adelante: Math.sin(a) > 0 };
  });
  const aspa = (b: (typeof aspas)[number], i: number) => (
    <ellipse key={i} cx={cx + b.tx} cy={cy + 46 + b.ty} rx={Math.max(18, Math.abs(Math.cos(b.a)) * 92)} ry={13} fill="#8a6a4a" stroke={NEGRO} strokeWidth={4} />
  );
  return (
    <g>
      <path d={`M ${cx} 0 V ${cy + 30}`} stroke={NEGRO} strokeWidth={8} />
      {aspas.filter((b) => !b.adelante).map(aspa)}
      <ellipse cx={cx} cy={cy + 44} rx={34} ry={20} fill="#c8c2b4" stroke={NEGRO} strokeWidth={OLF} />
      {aspas.filter((b) => b.adelante).map(aspa)}
    </g>
  );
};

const PisoCalcareo: React.FC = () => {
  const vx = 540;
  const vy = 700;
  const filas = [PISO, 1440, 1505, 1590, 1700, 1850, 2050];
  const xAt = (x0: number, y: number) => vx + (x0 - vx) * ((y - vy) / (PISO - vy));
  const tiles: React.ReactNode[] = [];
  for (let i = 0; i < filas.length - 1; i++) {
    for (let j = -12; j <= 20; j++) {
      const x0 = j * 90;
      const x1 = x0 + 90;
      const ya = filas[i];
      const yb = filas[i + 1];
      const pts = `${xAt(x0, ya)},${ya} ${xAt(x1, ya)},${ya} ${xAt(x1, yb)},${yb} ${xAt(x0, yb)},${yb}`;
      tiles.push(<polygon key={`${i}-${j}`} points={pts} fill={(i + j) % 2 ? '#b8553a' : '#e9dcc0'} stroke="#7a3a24" strokeWidth={2} />);
    }
  }
  return (
    <g>
      <rect x={-400} y={PISO} width={W + 800} height={600} fill="#e9dcc0" />
      {tiles}
      <path d={`M -400 ${PISO} H ${W + 400}`} stroke={NEGRO} strokeWidth={OLF} />
    </g>
  );
};

const Mesa: React.FC<{ frame: number }> = ({ frame }) => {
  const y = 1300;
  return (
    <g>
      {/* patas */}
      {[310, 770].map((x) => <rect key={x} x={x - 8} y={y} width={16} height={150} fill="#5a3a22" stroke={NEGRO} strokeWidth={4} />)}
      {/* mantel */}
      <path d={`M 260 ${y} L 820 ${y} L 836 ${y + 96} Q 540 ${y + 112} 244 ${y + 96} Z`} fill="#f4f1ea" stroke={NEGRO} strokeWidth={OLF} strokeLinejoin="round" />
      {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={262 + i * 62} y={y + 4} width={30} height={88} fill="#d63a3a" opacity={0.75} />)}
      <rect x={250} y={y - 14} width={580} height={20} rx={6} fill="#8a5a32" stroke={NEGRO} strokeWidth={OLF} />
      {/* termo y mate */}
      <rect x={300} y={y - 104} width={44} height={92} rx={12} fill="#3a8a5a" stroke={NEGRO} strokeWidth={4} />
      <rect x={306} y={y - 118} width={32} height={20} rx={5} fill="#2a2a2a" stroke={NEGRO} strokeWidth={3} />
      <path d={`M 356 ${y - 14} Q 352 ${y - 56} 374 ${y - 58} L 392 ${y - 58} Q 414 ${y - 56} 410 ${y - 14} Z`} fill="#b07a3e" stroke={NEGRO} strokeWidth={4} />
      <path d={`M 384 ${y - 58} L 398 ${y - 92}`} stroke="#c8c8c8" strokeWidth={5} strokeLinecap="round" />
      {/* papeles, campanita y frasco */}
      {[0, 1, 2].map((i) => <rect key={i} x={460 + i * 3} y={y - 24 - i * 6} width={130} height={14} fill="#fbfbf4" stroke={NEGRO} strokeWidth={2.5} transform={`rotate(${i * 3 - 3} 525 ${y - 20})`} />)}
      <path d={`M 620 ${y - 14} Q 620 ${y - 58} 646 ${y - 60} Q 672 ${y - 58} 672 ${y - 14} Z`} fill="#e8c43a" stroke={NEGRO} strokeWidth={4} />
      <circle cx={646} cy={y - 66} r={7} fill="#e8c43a" stroke={NEGRO} strokeWidth={3} />
      <rect x={706} y={y - 92} width={72} height={80} rx={10} fill="#dff2f8" fillOpacity={0.8} stroke={NEGRO} strokeWidth={4} />
      {[[722, 30], [742, 24], [760, 30], [732, 40], [752, 44]].map(([x, d], i) => <ellipse key={i} cx={x} cy={y - d + Math.sin(frame / 30 + i) * 0} rx={9} ry={4} fill="#e8c43a" stroke={NEGRO} strokeWidth={2} />)}
      <rect x={712} y={y - 78} width={60} height={22} fill="#fff" stroke={NEGRO} strokeWidth={2} />
      <text x={742} y={y - 61} textAnchor="middle" fontFamily={FUENTE_MANO} fontSize={13} fill="#c4161c">EXPENSAS</text>
    </g>
  );
};
