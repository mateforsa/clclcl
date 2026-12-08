import React from 'react';
import { random } from 'remotion';
import { FUENTE_TITULO, FUENTE_MANO } from '../fuentes';
import { sombra } from '../personajes/Personaje';
import { Cable, CartelMano, Capa, Gota, NEGRO, Nube, OLF, PatronLadrillo, puntoCable, RopaColgada, W } from './comun';

// Fachada del Consorcio Torre Molla — Av. Elsa Capunta 1469, Lanús Oeste.
// Piso de la vereda para los pies: y ≈ 1700–1820.

const PB_TOP = 1230;
const PB_BOT = 1560;
const PISO_H = 230;
const BAHIAS = [-180, 180, 540, 900, 1260];
const LADRILLO = '#c0623e';
const VERDE = '#8aa58a';
const HORMIGON = '#cfc4ad';

type Props = { frame: number; paneo: number };

export const FachadaAtras: React.FC<Props> = ({ frame, paneo }) => (
  <g>
    <defs>
      <linearGradient id="cielo-fachada" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6fbbe6" />
        <stop offset="1" stopColor="#c4e7f6" />
      </linearGradient>
      <PatronLadrillo id="ladrillo-fachada" color={LADRILLO} junta="#9c4a2c" />
      <pattern id="baldosa" width={90} height={90} patternUnits="userSpaceOnUse">
        <rect width={90} height={90} fill="#b9b4aa" />
        <rect x={3} y={3} width={84} height={84} fill="#c6c1b6" />
        {[18, 45, 72].map((a) => [18, 45, 72].map((b) => <circle key={`${a}-${b}`} cx={a} cy={b} r={5} fill="#b0aa9e" />))}
      </pattern>
    </defs>

    {/* cielo */}
    <Capa factor={0.15} paneo={paneo}>
      <rect x={-300} y={0} width={W + 600} height={700} fill="url(#cielo-fachada)" />
      <Nube x={180 + ((frame * 0.35) % 1400) - 200} y={120} s={0.9} />
      <Nube x={760 + ((frame * 0.22) % 1400) - 300} y={210} s={0.65} />
      {/* edificios lejanos */}
      {[[-200, 160, 170], [10, 210, 120], [250, 140, 90], [880, 190, 160], [1100, 150, 200]].map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={400} fill="#9fc3d8" stroke="#7fa6bf" strokeWidth={3} />
          {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={x + 20 + c * (w / 2 - 10)} y={y + 24 + r * 50} width={24} height={30} fill="#8ab4cc" />))}
        </g>
      ))}
    </Capa>

    {/* edificio */}
    <Capa factor={1} paneo={paneo}>
      {/* techo: tanque y antena */}
      <g>
        <path d="M 300 290 L 300 120 M 270 150 L 330 150 M 280 180 L 320 180 M 288 210 L 312 210" stroke={NEGRO} strokeWidth={5} strokeLinecap="round" />
        <rect x={760} y={210} width={190} height={80} fill="#7a7468" stroke={NEGRO} strokeWidth={OLF} />
        <rect x={775} y={80} width={160} height={140} rx={22} fill="#2a2e33" stroke={NEGRO} strokeWidth={OLF} />
        <ellipse cx={855} cy={82} rx={80} ry={16} fill="#3c4248" stroke={NEGRO} strokeWidth={OLF} />
        {[120, 160, 200].map((y) => <path key={y} d={`M 777 ${y} H 933`} stroke="#41474e" strokeWidth={6} />)}
        <path d="M 800 100 Q 805 150 798 200" stroke="#fff" strokeWidth={6} opacity={0.25} strokeLinecap="round" />
      </g>
      <rect x={-300} y={285} width={W + 600} height={PB_TOP - 285} fill="url(#ladrillo-fachada)" />
      <rect x={-300} y={270} width={W + 600} height={30} fill={HORMIGON} stroke={NEGRO} strokeWidth={OLF} />
      {/* manchas de humedad */}
      {[[120, 700, 70], [640, 420, 50], [980, 1120, 90]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 1.5} fill="#5a3a2a" opacity={0.12} />
      ))}

      {[1, 2, 3, 4].map((k) => BAHIAS.map((x, b) => <Ventana key={`${k}-${b}`} piso={k} x={x} top={PB_TOP - k * PISO_H} frame={frame} />))}

      {/* aires acondicionados que gotean */}
      {[[280, 3], [640, 1], [1000, 4]].map(([x, k]) => {
        const y = PB_TOP - k * PISO_H + 60;
        return (
          <g key={`${x}-${k}`}>
            <rect x={x} y={y} width={84} height={62} rx={6} fill="#e8e4da" stroke={NEGRO} strokeWidth={OLF} />
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${x + 12} ${y + 14 + i * 9} H ${x + 72}`} stroke="#9c968a" strokeWidth={3} />)}
            <path d={`M ${x + 70} ${y + 62} L ${x + 70} ${y + 80}`} stroke={NEGRO} strokeWidth={4} />
            <Gota x={x + 70} y={y + 88} caida={150} frame={frame} fase={x} />
            <Gota x={x + 70} y={y + 88} caida={150} frame={frame} fase={x + 17} />
          </g>
        );
      })}

      {/* sábana-protesta en el 4° */}
      <g transform={`rotate(${Math.sin(frame / 16) * 1.5} 540 ${PB_TOP - 4 * PISO_H + 150})`}>
        <path d={`M 440 ${PB_TOP - 4 * PISO_H + 150} L 640 ${PB_TOP - 4 * PISO_H + 150} L 636 ${PB_TOP - 4 * PISO_H + 290} Q 540 ${PB_TOP - 4 * PISO_H + 300} 444 ${PB_TOP - 4 * PISO_H + 290} Z`} fill="#f7f3ea" stroke={NEGRO} strokeWidth={OLF} strokeLinejoin="round" />
        <text x={540} y={PB_TOP - 4 * PISO_H + 210} textAnchor="middle" fontFamily={FUENTE_MANO} fontSize={38} fill="#c4161c">NO AL</text>
        <text x={540} y={PB_TOP - 4 * PISO_H + 256} textAnchor="middle" fontFamily={FUENTE_MANO} fontSize={38} fill="#c4161c">AUMENTO!!</text>
      </g>

      {/* ── planta baja ── */}
      <rect x={-300} y={PB_TOP} width={W + 600} height={PB_BOT - PB_TOP} fill={VERDE} />
      <rect x={-300} y={PB_TOP} width={W + 600} height={PB_BOT - PB_TOP} fill="url(#ladrillo-fachada)" opacity={0.08} />
      {[[60, 1420, 60], [300, 1480, 40], [700, 1500, 50]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r * 1.6} ry={r} fill="#5a6a4a" opacity={0.18} />)}
      <rect x={-300} y={PB_TOP - 10} width={W + 600} height={26} fill={HORMIGON} stroke={NEGRO} strokeWidth={OLF} />
      <path d={`M -300 ${PB_BOT - 40} H ${W + 300}`} stroke={sombra(VERDE, 0.8)} strokeWidth={40} />

      {/* entrada */}
      <rect x={340} y={PB_TOP + 26} width={400} height={64} rx={6} fill="#7d2a2a" stroke={NEGRO} strokeWidth={OLF} />
      <text x={540} y={PB_TOP + 74} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={40} fill="#f2d27a" letterSpacing={2}>TORRE MOLLA</text>
      <rect x={430} y={PB_TOP + 104} width={220} height={PB_BOT - PB_TOP - 104} fill="#5c4632" stroke={NEGRO} strokeWidth={OLF} />
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={442 + i * 104} y={PB_TOP + 116} width={92} height={PB_BOT - PB_TOP - 126} fill="#9fd0e6" stroke={NEGRO} strokeWidth={4} />
          <path d={`M ${452 + i * 104} ${PB_TOP + 200} l 40 -60 M ${460 + i * 104} ${PB_TOP + 240} l 50 -76`} stroke="#fff" strokeWidth={6} opacity={0.55} strokeLinecap="round" />
          <path d={`M ${442 + i * 104} ${PB_TOP + 220} H ${534 + i * 104}`} stroke={NEGRO} strokeWidth={4} />
        </g>
      ))}
      <rect x={520} y={PB_TOP + 230} width={10} height={44} rx={4} fill="#e8c43a" stroke={NEGRO} strokeWidth={2.5} />
      <rect x={550} y={PB_TOP + 230} width={10} height={44} rx={4} fill="#e8c43a" stroke={NEGRO} strokeWidth={2.5} />
      {/* número y portero eléctrico */}
      <rect x={668} y={PB_TOP + 112} width={84} height={40} rx={4} fill="#f4efe2" stroke={NEGRO} strokeWidth={4} />
      <text x={710} y={PB_TOP + 143} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={28} fill={NEGRO}>1469</text>
      <rect x={676} y={PB_TOP + 170} width={66} height={110} rx={6} fill="#b8bcc2" stroke={NEGRO} strokeWidth={4} />
      <rect x={686} y={PB_TOP + 180} width={46} height={22} rx={3} fill="#4a4e54" />
      {[0, 1, 2, 3].map((r) => [0, 1].map((c) => <circle key={`${r}${c}`} cx={697 + c * 24} cy={PB_TOP + 218 + r * 16} r={5} fill="#f4efe2" stroke={NEGRO} strokeWidth={2} />))}

      {/* cartel de la administración + bolsas de basura */}
      <CartelMano x={66} y={PB_TOP + 70} w={300} h={140} lineas={['NO TIRAR BASURA', 'LA ADMINISTRACIÓN']} fs={25} rot={-3} fondo="#d9b98a" tinta="#2a2a2a" />
      {[[110, 1530, 1], [190, 1540, 1.2], [270, 1535, 0.9], [160, 1500, 0.8]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M -50 20 Q -60 -40 -10 -50 L -6 -66 L 6 -66 L 10 -50 Q 60 -40 50 20 Z" fill="#26282c" stroke={NEGRO} strokeWidth={OLF} strokeLinejoin="round" />
          <path d="M -24 -20 Q -30 0 -20 12" stroke="#4a4e56" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      ))}

      {/* kiosco Chupe Tito */}
      <Kiosco x={790} frame={frame} />

      {/* vereda */}
      <rect x={-300} y={PB_BOT} width={W + 600} height={300} fill="url(#baldosa)" />
      <path d={`M -300 ${PB_BOT} H ${W + 300}`} stroke={NEGRO} strokeWidth={OLF} />
      <path d="M 360 1640 l 30 22 l -8 26 l 34 30 M 820 1760 l -26 18 l 10 24" fill="none" stroke="#7a756a" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={620} cy={1810} rx={110} ry={20} fill="#8fb4c8" opacity={0.7} />
      <rect x={-300} y={1858} width={W + 600} height={24} fill="#d8d2c4" stroke={NEGRO} strokeWidth={OLF} />
      <rect x={-300} y={1882} width={W + 600} height={60} fill="#4a4a50" />
    </Capa>
  </g>
);

// cables, poste y zapatillas colgadas: van delante de los personajes
export const FachadaAdelante: React.FC<Props> = ({ frame, paneo }) => {
  const c1: [number, number, number, number, number] = [60, 250, 1400, 190, 45];
  const [zx, zy] = puntoCable(...c1, 0.58);
  return (
    <Capa factor={1.35} paneo={paneo}>
      <Cable x1={c1[0]} y1={c1[1]} x2={c1[2]} y2={c1[3]} comba={c1[4]} frame={frame} />
      <Cable x1={60} y1={280} x2={1400} y2={300} comba={30} frame={frame} fase={1.3} grosor={4} />
      <Cable x1={60} y1={310} x2={560} y2={300} comba={22} frame={frame} fase={2.1} grosor={3.5} />
      <g transform={`translate(${zx} ${zy + Math.sin(frame / 20) * 8}) rotate(${Math.sin(frame / 13) * 10})`}>
        <path d="M 0 0 L -14 54 M 0 0 L 16 60" stroke={NEGRO} strokeWidth={3} />
        <Zapatilla x={-14} y={54} color="#e04a3a" />
        <Zapatilla x={16} y={60} color="#e04a3a" />
      </g>
      {/* poste */}
      <rect x={-10} y={220} width={64} height={1700} fill="#bdb6a6" stroke={NEGRO} strokeWidth={OLF} />
      <rect x={-10} y={220} width={18} height={1700} fill="#a59e8e" />
      {[250, 280, 310].map((y) => <circle key={y} cx={50} cy={y} r={9} fill="#3a3a3a" stroke={NEGRO} strokeWidth={3} />)}
      <CartelMano x={8} y={980} w={104} h={130} lineas={['SE', 'VENDE', 'COLCHÓN']} fs={22} rot={4} fondo="#fff7a8" tinta="#1a4ab8" frame={frame} />
    </Capa>
  );
};

const Zapatilla: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -14 -6 L 8 -6 Q 26 -2 28 12 L -16 12 Z" fill={color} stroke={NEGRO} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M -16 8 H 28" stroke="#fff" strokeWidth={5} />
  </g>
);

const Ventana: React.FC<{ piso: number; x: number; top: number; frame: number }> = ({ piso, x, top, frame }) => {
  const sem = `${piso}-${x}`;
  const r = (k: string) => random(`${sem}-${k}`);
  const cortinas = ['#e8c84a', '#d86a8a', '#7ab0d8', '#f4efe2', '#9ad07a', '#e88a4a'];
  const cort = cortinas[Math.floor(r('c') * cortinas.length)];
  const persiana = r('p') < 0.45 ? 0.2 + r('pp') * 0.5 : 0;
  const tele = piso === 1 && x === 900; // tele prendida
  const mirilla = piso === 2 && x === 180; // el del 2°C espiando
  const ropa = (piso === 2 && x === 900) || (piso === 4 && x === 180);
  const maceta = (piso === 3 && x === 540) || (piso === 1 && x === 180);
  const wy = top + 35;
  const wh = 150;
  return (
    <g>
      <rect x={x - 86} y={wy - 8} width={172} height={wh + 8} fill={HORMIGON} stroke={NEGRO} strokeWidth={OLF} />
      <rect x={x - 76} y={wy} width={152} height={wh} fill={tele ? '#3a5a9a' : '#2f4a5a'} />
      {tele && <rect x={x - 76} y={wy} width={152} height={wh} fill="#9fd0ff" opacity={0.25 + 0.35 * random(`tv-${Math.floor(frame / 3)}`)} />}
      {/* cortinas */}
      <path d={`M ${x - 76} ${wy} L ${x - 20} ${wy} Q ${x - 30} ${wy + 80} ${x - 46} ${wy + wh} L ${x - 76} ${wy + wh} Z`} fill={cort} stroke={NEGRO} strokeWidth={3} />
      <path d={`M ${x + 76} ${wy} L ${x + (mirilla ? 6 : 20)} ${wy} Q ${x + 30} ${wy + 80} ${x + 46} ${wy + wh} L ${x + 76} ${wy + wh} Z`} fill={cort} stroke={NEGRO} strokeWidth={3} />
      {mirilla && (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={x - 8 + s * 16} cy={wy + 62} r={12} fill="#f3cfae" stroke={NEGRO} strokeWidth={3} />
              <circle cx={x - 8 + s * 16 + Math.sin(frame / 25) * 3} cy={wy + 62} r={5} fill={NEGRO} />
            </g>
          ))}
        </g>
      )}
      <path d={`M ${x - 46} ${wy + 30} l 30 -24 M ${x + 30} ${wy + 40} l 24 -20`} stroke="#fff" strokeWidth={5} opacity={0.3} strokeLinecap="round" />
      {persiana > 0 && (
        <g>
          <rect x={x - 76} y={wy} width={152} height={wh * persiana} fill="#a89a80" stroke={NEGRO} strokeWidth={3} />
          {Array.from({ length: Math.floor((wh * persiana) / 12) }).map((_, i) => <path key={i} d={`M ${x - 76} ${wy + 12 + i * 12} H ${x + 76}`} stroke="#8a7e66" strokeWidth={2.5} />)}
        </g>
      )}
      <rect x={x - 76} y={wy} width={152} height={wh} fill="none" stroke={NEGRO} strokeWidth={4} />
      <path d={`M ${x} ${wy} V ${wy + wh}`} stroke={NEGRO} strokeWidth={4} />
      {maceta && (
        <g>
          {[-50, 40].map((dx, i) => (
            <g key={i}>
              <path d={`M ${x + dx - 18} ${top + 150} Q ${x + dx - 40} ${top + 100} ${x + dx - 10} ${top + 112} Q ${x + dx} ${top + 80} ${x + dx + 14} ${top + 112} Q ${x + dx + 42} ${top + 100} ${x + dx + 18} ${top + 150}`} fill="#4aa04a" stroke={NEGRO} strokeWidth={3.5} />
              <path d={`M ${x + dx - 22} ${top + 150} L ${x + dx + 22} ${top + 150} L ${x + dx + 16} ${top + 185} L ${x + dx - 16} ${top + 185} Z`} fill="#c8643a" stroke={NEGRO} strokeWidth={3.5} />
            </g>
          ))}
        </g>
      )}
      {/* balcón */}
      <rect x={x - 130} y={top + 185} width={260} height={22} fill={HORMIGON} stroke={NEGRO} strokeWidth={OLF} />
      <path d={`M ${x - 124} ${top + 122} H ${x + 124}`} stroke={NEGRO} strokeWidth={7} strokeLinecap="round" />
      {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M ${x - 120 + i * 24} ${top + 122} V ${top + 185}`} stroke={NEGRO} strokeWidth={4} />)}
      {ropa && <RopaColgada x1={x - 120} x2={x + 120} y={top + 84} frame={frame} semilla={sem} colores={['#e04a3a', '#f2c230', '#3a7ad8', '#ffffff', '#3aa86a']} />}
    </g>
  );
};

const Kiosco: React.FC<{ x: number; frame: number }> = ({ x, frame }) => {
  const top = PB_TOP + 20;
  return (
    <g>
      <rect x={x} y={top} width={420} height={66} fill="#f2c230" stroke={NEGRO} strokeWidth={OLF} />
      <text x={x + 150} y={top + 49} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={38} fill="#c4161c" stroke={NEGRO} strokeWidth={2}>KIOSCO</text>
      <rect x={x} y={top + 70} width={420} height={44} fill="#c4161c" stroke={NEGRO} strokeWidth={OLF} />
      <text x={x + 150} y={top + 104} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={32} fill="#fff" letterSpacing={3}>CHUPE TITO</text>
      {/* toldo a rayas */}
      <g transform={`translate(0 ${Math.sin(frame / 10) * 1.5})`}>
        {Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d={`M ${x + i * 60} ${top + 114} L ${x + i * 60 + 60} ${top + 114} L ${x + i * 60 + 64} ${top + 160} Q ${x + i * 60 + 32} ${top + 176} ${x + i * 60} ${top + 160} Z`} fill={i % 2 ? '#ffffff' : '#c4161c'} stroke={NEGRO} strokeWidth={4} strokeLinejoin="round" />
        ))}
      </g>
      {/* ventana con golosinas */}
      <rect x={x + 10} y={top + 176} width={290} height={134} fill="#fbe8b8" stroke={NEGRO} strokeWidth={OLF} />
      {[0, 1].map((fila) => (
        <g key={fila}>
          <path d={`M ${x + 10} ${top + 240 + fila * 62} H ${x + 300}`} stroke={NEGRO} strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((c) => {
            const col = ['#e04a3a', '#3a7ad8', '#f2c230', '#3aa86a', '#d86ab8'][(c + fila) % 5];
            return <rect key={c} x={x + 24 + c * 56} y={top + 194 + fila * 62} width={40} height={44} rx={fila === 1 ? 20 : 4} fill={col} stroke={NEGRO} strokeWidth={3} />;
          })}
        </g>
      ))}
      <rect x={x + 10} y={top + 176} width={290} height={134} fill="#ffffff" opacity={0.12} />
      <CartelMano x={x + 150} y={top + 196} w={130} h={54} lineas={['NO FÍO']} fs={30} rot={6} fondo="#ffffff" />
    </g>
  );
};
