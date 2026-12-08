import React from 'react';
import type { Paleta } from './Personaje';

// Objeto fijo de cada personaje (v2). Se dibuja sostenido por la mano derecha;
// `mano` es el centro de la mano. Contorno negro como el resto del dibujo.
const N = '#161214';
const SW = 5;

export const LISTA_OBJETOS = [
  'llavero', 'carpeta', 'prismaticos', 'campanita', 'bolsa', 'celular', 'mate', 'chancleta', 'taza', 'empanadas',
  'leche', 'chori', 'billetera', 'botella', 'pesa', 'martillo', 'medialuna', 'tijera', 'enchufe', 'cable', 'sobre', 'cartel_calle',
];

export const Objeto: React.FC<{ tipo: string; mano: [number, number]; pal: Paleta }> = ({ tipo, mano, pal }) => {
  const [x, y] = mano;
  switch (tipo) {
    case 'llavero':
      return (
        <g>
          <circle cx={x} cy={y - 26} r={22} fill="none" stroke={N} strokeWidth={9} />
          <circle cx={x} cy={y - 26} r={22} fill="none" stroke="#c8ccd2" strokeWidth={4} />
          {[-40, -10, 20, 50].map((a, i) => (
            <g key={i} transform={`rotate(${a} ${x} ${y - 26})`}>
              <path d={`M ${x} ${y - 48} l 0 -34 l 8 0 m -8 10 l 6 0`} stroke={N} strokeWidth={7} strokeLinecap="round" fill="none" />
              <path d={`M ${x} ${y - 48} l 0 -34 l 8 0 m -8 10 l 6 0`} stroke={i % 2 ? '#e8c43a' : '#c8ccd2'} strokeWidth={3} strokeLinecap="round" fill="none" />
            </g>
          ))}
        </g>
      );
    case 'carpeta':
      return (
        <g transform={`rotate(-8 ${x} ${y})`}>
          <rect x={x - 50} y={y - 110} width={100} height={130} rx={6} fill={pal.acento === '#ffd84a' ? '#3a6ad8' : '#3a6ad8'} stroke={N} strokeWidth={SW} />
          <rect x={x - 36} y={y - 96} width={72} height={34} fill="#fbfbf4" stroke={N} strokeWidth={3} />
          <text x={x} y={y - 74} textAnchor="middle" fontFamily="'Permanent Marker', cursive" fontSize={15} fill="#c4161c">EXPENSAS</text>
          {[0, 1, 2].map((i) => <path key={i} d={`M ${x - 30} ${y - 46 + i * 16} H ${x + 30}`} stroke="#fff" strokeWidth={3} opacity={0.6} />)}
        </g>
      );
    case 'prismaticos':
      return (
        <g>
          {[-1, 1].map((s) => <rect key={s} x={x + s * 24 - 18} y={y - 70} width={36} height={64} rx={14} fill="#2a2a2a" stroke={N} strokeWidth={SW} />)}
          <rect x={x - 8} y={y - 58} width={16} height={26} fill="#4a4a4a" stroke={N} strokeWidth={3} />
          {[-1, 1].map((s) => <ellipse key={'l' + s} cx={x + s * 24} cy={y - 68} rx={14} ry={6} fill="#8fd0f0" stroke={N} strokeWidth={3} />)}
        </g>
      );
    case 'campanita':
      return (
        <g>
          <rect x={x - 5} y={y - 44} width={10} height={36} rx={4} fill="#7a4a22" stroke={N} strokeWidth={3} />
          <path d={`M ${x - 34} ${y - 44} Q ${x - 32} ${y - 100} ${x} ${y - 102} Q ${x + 32} ${y - 100} ${x + 34} ${y - 44} Z`} fill="#e8c43a" stroke={N} strokeWidth={SW} strokeLinejoin="round" />
          <circle cx={x} cy={y - 40} r={8} fill="#c8a030" stroke={N} strokeWidth={3} />
          <path d={`M ${x - 18} ${y - 86} q 6 -8 14 -8`} stroke="#fff" strokeWidth={4} opacity={0.6} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'bolsa':
      return (
        <g>
          <path d={`M ${x - 24} ${y - 4} Q ${x - 24} ${y - 40} ${x} ${y - 40} Q ${x + 24} ${y - 40} ${x + 24} ${y - 4}`} fill="none" stroke={N} strokeWidth={6} />
          <path d={`M ${x - 46} ${y + 4} L ${x + 46} ${y + 4} L ${x + 40} ${y + 96} L ${x - 40} ${y + 96} Z`} fill="#e8d8b8" stroke={N} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${x - 10} ${y + 4} q 4 -40 16 -46`} stroke="#3aa04a" strokeWidth={10} strokeLinecap="round" fill="none" />
          <path d={`M ${x - 10} ${y + 4} q 4 -40 16 -46`} stroke={N} strokeWidth={3} fill="none" opacity={0.5} />
          <circle cx={x + 20} cy={y} r={14} fill="#e04a3a" stroke={N} strokeWidth={3} />
          <circle cx={x - 26} cy={y} r={11} fill="#f2c230" stroke={N} strokeWidth={3} />
        </g>
      );
    case 'celular':
      return (
        <g transform={`rotate(-6 ${x} ${y})`}>
          <rect x={x - 30} y={y - 100} width={60} height={110} rx={10} fill="#2a2a2a" stroke={N} strokeWidth={SW} />
          <rect x={x - 24} y={y - 92} width={48} height={92} rx={4} fill="#e6f5e0" />
          <rect x={x - 24} y={y - 92} width={48} height={16} fill="#2a8a5a" />
          {[0, 1, 2].map((i) => <rect key={i} x={x - (i % 2 ? 2 : 20)} y={y - 70 + i * 22} width={22} height={14} rx={4} fill={i % 2 ? '#c8f0a8' : '#ffffff'} stroke={N} strokeWidth={1.5} />)}
        </g>
      );
    case 'mate':
      return (
        <g>
          <rect x={x - 62} y={y - 118} width={34} height={104} rx={10} fill="#3a8a5a" stroke={N} strokeWidth={SW} />
          <rect x={x - 58} y={y - 132} width={26} height={18} rx={4} fill="#2a2a2a" stroke={N} strokeWidth={3} />
          <path d={`M ${x - 18} ${y - 6} Q ${x - 26} ${y - 56} ${x} ${y - 60} Q ${x + 26} ${y - 56} ${x + 18} ${y - 6} Z`} fill="#b07a3e" stroke={N} strokeWidth={SW} strokeLinejoin="round" />
          <ellipse cx={x} cy={y - 58} rx={18} ry={5} fill="#5a8a2a" stroke={N} strokeWidth={2.5} />
          <path d={`M ${x + 4} ${y - 58} L ${x + 18} ${y - 98}`} stroke={N} strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${x + 4} ${y - 58} L ${x + 18} ${y - 98}`} stroke="#c8ccd2" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'chancleta':
      return (
        <g transform={`rotate(-30 ${x} ${y})`}>
          <path d={`M ${x - 22} ${y - 120} Q ${x} ${y - 136} ${x + 22} ${y - 120} L ${x + 18} ${y + 4} Q ${x} ${y + 14} ${x - 18} ${y + 4} Z`} fill="#3a7ad8" stroke={N} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${x - 20} ${y - 80} Q ${x} ${y - 50} ${x + 20} ${y - 80}`} fill="none" stroke={N} strokeWidth={11} />
          <path d={`M ${x - 20} ${y - 80} Q ${x} ${y - 50} ${x + 20} ${y - 80}`} fill="none" stroke="#f2c230" strokeWidth={6} />
        </g>
      );
    case 'taza':
      return (
        <g>
          <path d={`M ${x + 18} ${y - 34} q 18 2 16 16 q -2 12 -16 10`} fill="none" stroke={N} strokeWidth={SW + 1} />
          <rect x={x - 20} y={y - 46} width={40} height={44} rx={7} fill={pal.acento} stroke={N} strokeWidth={SW} />
          <path d={`M ${x - 6} ${y - 58} q 6 -10 0 -18 M ${x + 6} ${y - 60} q 6 -10 0 -18`} fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.85} />
        </g>
      );
    case 'empanadas':
      return (
        <g>
          <ellipse cx={x} cy={y - 14} rx={74} ry={18} fill="#f4f1ea" stroke={N} strokeWidth={SW} />
          {[[-34, -30], [0, -40], [34, -30], [-16, -56], [18, -58]].map(([dx, dy], i) => (
            <g key={i}>
              <path d={`M ${x + dx - 26} ${y + dy + 10} Q ${x + dx} ${y + dy - 26} ${x + dx + 26} ${y + dy + 10} Z`} fill="#e8b45a" stroke={N} strokeWidth={4} strokeLinejoin="round" />
              <path d={`M ${x + dx - 20} ${y + dy + 2} q 5 -6 10 0 t 10 0 t 10 0 t 10 0`} fill="none" stroke="#b8843a" strokeWidth={3} />
            </g>
          ))}
        </g>
      );
    case 'leche':
      return (
        <g transform={`rotate(-10 ${x} ${y})`}>
          <path d={`M ${x - 32} ${y - 8} Q ${x - 40} ${y - 70} ${x - 22} ${y - 112} L ${x + 22} ${y - 112} Q ${x + 40} ${y - 70} ${x + 32} ${y - 8} Z`} fill="#ffffff" stroke={N} strokeWidth={SW} strokeLinejoin="round" />
          <rect x={x - 28} y={y - 82} width={56} height={30} fill="#3a7ad8" />
          <text x={x} y={y - 61} textAnchor="middle" fontFamily="'Alfa Slab One', serif" fontSize={17} fill="#fff">LECHE</text>
          <path d={`M ${x - 22} ${y - 112} L ${x - 14} ${y - 124} L ${x + 22} ${y - 112}`} fill="#ffffff" stroke={N} strokeWidth={4} strokeLinejoin="round" />
        </g>
      );
    case 'chori':
      return (
        <g transform={`rotate(-15 ${x} ${y})`}>
          <path d={`M ${x - 70} ${y - 30} Q ${x} ${y - 66} ${x + 70} ${y - 30} Q ${x} ${y - 10} ${x - 70} ${y - 30} Z`} fill="#e8c07a" stroke={N} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${x - 62} ${y - 40} Q ${x} ${y - 60} ${x + 62} ${y - 40}`} fill="none" stroke={N} strokeWidth={20} strokeLinecap="round" />
          <path d={`M ${x - 62} ${y - 40} Q ${x} ${y - 60} ${x + 62} ${y - 40}`} fill="none" stroke="#a8402a" strokeWidth={13} strokeLinecap="round" />
          <path d={`M ${x - 40} ${y - 50} l 8 6 M ${x - 10} ${y - 56} l 8 6 M ${x + 20} ${y - 54} l 8 6`} stroke="#6a2010" strokeWidth={3} />
        </g>
      );
    case 'billetera':
      return (
        <g>
          <rect x={x - 46} y={y - 64} width={92} height={60} rx={8} fill="#6b3d1f" stroke={N} strokeWidth={SW} />
          <path d={`M ${x - 46} ${y - 40} H ${x + 46}`} stroke={N} strokeWidth={3} />
          <path d={`M ${x - 20} ${y - 70} q 6 -16 14 -4 M ${x + 10} ${y - 72} q 8 -14 14 -2`} stroke="#c8c8c8" strokeWidth={3} fill="none" strokeLinecap="round" />
          <circle cx={x + 30} cy={y - 90} r={4} fill="#c8c8c8" opacity={0.7} />
        </g>
      );
    case 'botella':
      return (
        <g transform={`rotate(12 ${x} ${y})`}>
          <path d={`M ${x - 22} ${y + 10} L ${x - 22} ${y - 70} Q ${x - 22} ${y - 92} ${x - 8} ${y - 100} L ${x - 8} ${y - 136} L ${x + 8} ${y - 136} L ${x + 8} ${y - 100} Q ${x + 22} ${y - 92} ${x + 22} ${y - 70} L ${x + 22} ${y + 10} Z`} fill="#4a8a3a" stroke={N} strokeWidth={SW} strokeLinejoin="round" />
          <rect x={x - 22} y={y - 60} width={44} height={36} fill="#f4efe2" />
          <path d={`M ${x - 12} ${y - 80} L ${x - 12} ${y}`} stroke="#fff" strokeWidth={4} opacity={0.4} />
        </g>
      );
    case 'pesa':
      return (
        <g>
          <rect x={x - 60} y={y - 12} width={120} height={18} rx={6} fill="#8a8a8a" stroke={N} strokeWidth={4} />
          {[-1, 1].map((s) => <rect key={s} x={x + s * 52 - 16} y={y - 42} width={32} height={78} rx={8} fill="#2a2a2a" stroke={N} strokeWidth={SW} />)}
        </g>
      );
    case 'martillo':
      return (
        <g transform={`rotate(-20 ${x} ${y})`}>
          <rect x={x - 8} y={y - 120} width={16} height={140} rx={5} fill="#b07a3e" stroke={N} strokeWidth={SW} />
          <path d={`M ${x - 46} ${y - 142} L ${x + 30} ${y - 142} Q ${x + 52} ${y - 136} ${x + 54} ${y - 118} L ${x + 30} ${y - 112} L ${x - 46} ${y - 112} Z`} fill="#8a8e94" stroke={N} strokeWidth={SW} strokeLinejoin="round" />
        </g>
      );
    case 'medialuna':
      return (
        <g transform={`rotate(-10 ${x} ${y})`}>
          <path d={`M ${x - 64} ${y - 20} Q ${x - 40} ${y - 90} ${x} ${y - 90} Q ${x + 40} ${y - 90} ${x + 64} ${y - 20} Q ${x + 40} ${y - 46} ${x} ${y - 48} Q ${x - 40} ${y - 46} ${x - 64} ${y - 20} Z`} fill="#e8a84a" stroke={N} strokeWidth={SW} strokeLinejoin="round" />
          {[-30, -10, 10, 30].map((dx) => <path key={dx} d={`M ${x + dx} ${y - 86} Q ${x + dx * 1.3} ${y - 66} ${x + dx * 1.1} ${y - 50}`} fill="none" stroke="#b8742a" strokeWidth={3.5} />)}
          <path d={`M ${x - 20} ${y - 80} q 14 -6 30 0`} stroke="#fff" strokeWidth={4} opacity={0.5} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'tijera':
      return (
        <g transform={`rotate(-30 ${x} ${y})`}>
          <path d={`M ${x - 4} ${y - 20} L ${x - 18} ${y - 120}`} stroke={N} strokeWidth={13} strokeLinecap="round" />
          <path d={`M ${x - 4} ${y - 20} L ${x - 18} ${y - 120}`} stroke="#c8ccd2" strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${x + 4} ${y - 20} L ${x + 18} ${y - 120}`} stroke={N} strokeWidth={13} strokeLinecap="round" />
          <path d={`M ${x + 4} ${y - 20} L ${x + 18} ${y - 120}`} stroke="#dfe2e6" strokeWidth={7} strokeLinecap="round" />
          {[-1, 1].map((s) => <circle key={s} cx={x + s * 18} cy={y + 6} r={16} fill="none" stroke={N} strokeWidth={10} />)}
          {[-1, 1].map((s) => <circle key={'r' + s} cx={x + s * 18} cy={y + 6} r={16} fill="none" stroke="#e04a3a" strokeWidth={5} />)}
          <circle cx={x} cy={y - 24} r={5} fill={N} />
        </g>
      );
    case 'enchufe':
      return (
        <g>
          <path d={`M ${x} ${y} Q ${x + 40} ${y + 30} ${x + 70} ${y + 10}`} fill="none" stroke={N} strokeWidth={7} />
          <rect x={x - 30} y={y - 74} width={60} height={60} rx={10} fill="#f4f1ea" stroke={N} strokeWidth={SW} />
          {[-1, 1].map((s) => <rect key={s} x={x + s * 12 - 4} y={y - 106} width={8} height={34} fill="#c8a030" stroke={N} strokeWidth={3} />)}
          <rect x={x - 4} y={y - 98} width={8} height={26} fill="#c8a030" stroke={N} strokeWidth={3} />
        </g>
      );
    case 'cable':
      return (
        <g>
          <circle cx={x} cy={y - 40} r={42} fill="none" stroke={N} strokeWidth={22} />
          <circle cx={x} cy={y - 40} r={42} fill="none" stroke="#c8643a" strokeWidth={14} />
          <circle cx={x} cy={y - 40} r={42} fill="none" stroke="#e08a5a" strokeWidth={3} strokeDasharray="6 8" />
          <path d={`M ${x + 40} ${y - 30} q 30 -20 20 -60 q -6 -20 14 -30`} fill="none" stroke={N} strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${x + 40} ${y - 30} q 30 -20 20 -60 q -6 -20 14 -30`} fill="none" stroke="#c8643a" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'sobre':
      return (
        <g transform={`rotate(-8 ${x} ${y})`}>
          <rect x={x - 56} y={y - 84} width={112} height={74} fill="#f4efe2" stroke={N} strokeWidth={SW} />
          <path d={`M ${x - 56} ${y - 84} L ${x} ${y - 44} L ${x + 56} ${y - 84}`} fill="none" stroke={N} strokeWidth={4} />
          <circle cx={x} cy={y - 46} r={10} fill="#c4161c" stroke={N} strokeWidth={3} />
        </g>
      );
    case 'cartel_calle':
      return (
        <g transform={`translate(${x + 4} ${y + 44}) scale(0.55) translate(${-x} ${-y})`}>
          <rect x={x - 5} y={y - 90} width={10} height={100} fill="#6a6e74" stroke={N} strokeWidth={3} />
          <rect x={x - 90} y={y - 150} width={180} height={60} rx={6} fill="#1a4ab8" stroke={N} strokeWidth={SW} />
          <rect x={x - 82} y={y - 142} width={164} height={44} rx={4} fill="none" stroke="#fff" strokeWidth={3} />
          <text x={x} y={y - 128} textAnchor="middle" fontFamily="'Alfa Slab One', serif" fontSize={12} fill="#fff">AV.</text>
          <text x={x} y={y - 107} textAnchor="middle" fontFamily="'Alfa Slab One', serif" fontSize={21} fill="#fff">ELSA CAPUNTA</text>
        </g>
      );
    default:
      return null;
  }
};
