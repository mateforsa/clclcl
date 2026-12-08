import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Personaje } from '../personajes/Personaje';
import { FUENTE_TITULO } from '../fuentes';
import { PatronLadrillo } from '../fondos/comun';

// Fotos de perfil 1080×1080. Todo lo importante dentro del círculo central.
export type VarPerfil = 'paco' | 'mirilla' | 'logo';
const NEGRO = '#161214';

export const Perfil: React.FC<{ variante: VarPerfil; circulo?: boolean }> = ({ variante, circulo = false }) => (
  <AbsoluteFill style={{ background: circulo ? '#ffffff' : 'transparent' }}>
    <svg width={1080} height={1080} viewBox="0 0 1080 1080">
      <defs>
        <clipPath id="circ"><circle cx={540} cy={540} r={540} /></clipPath>
        <PatronLadrillo id="lad-perfil" color="#c0623e" junta="#9c4a2c" w={96} h={44} />
        <radialGradient id="cielo-p" cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#c4e7f6" />
          <stop offset="1" stopColor="#6fbbe6" />
        </radialGradient>
        <radialGradient id="vineta" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.85} />
        </radialGradient>
      </defs>
      <g clipPath={circulo ? 'url(#circ)' : undefined}>
        {variante === 'paco' && (
          <g>
            <rect width={1080} height={1080} fill="url(#cielo-p)" />
            <rect y={620} width={1080} height={460} fill="url(#lad-perfil)" />
            <path d="M 0 620 H 1080" stroke={NEGRO} strokeWidth={8} />
            {[[60, 300], [880, 300]].map(([x, y], i) => (
              <g key={i}>
                <rect x={x} y={y} width={140} height={320} fill="#cfc4ad" stroke={NEGRO} strokeWidth={6} />
                <rect x={x + 20} y={y + 24} width={100} height={130} fill="#2f4a5a" stroke={NEGRO} strokeWidth={5} />
              </g>
            ))}
            <Personaje id="pacoGerte" expresion="canchero" pose="escoba" x={540} y={1640} escala={2.55} quieto />
          </g>
        )}
        {variante === 'mirilla' && (
          <g>
            <rect width={1080} height={1080} fill="#e8d9b0" />
            <Personaje id="remiroTuculo" expresion="sospecha" x={540} y={1900} escala={3.3} quieto />
            <rect width={1080} height={1080} fill="url(#vineta)" />
            <circle cx={540} cy={540} r={500} fill="none" stroke="#b8862e" strokeWidth={60} />
            <circle cx={540} cy={540} r={470} fill="none" stroke={NEGRO} strokeWidth={8} />
            <circle cx={540} cy={540} r={530} fill="none" stroke={NEGRO} strokeWidth={8} />
            <path d="M 260 230 Q 330 170 420 150" stroke="#fff" strokeWidth={22} strokeLinecap="round" opacity={0.35} fill="none" />
          </g>
        )}
        {variante === 'logo' && (
          <g>
            <rect width={1080} height={1080} fill="#f2c230" />
            {/* edificio */}
            <g transform="translate(540 120)">
              <rect x={-200} y={60} width={400} height={420} fill="url(#lad-perfil)" stroke={NEGRO} strokeWidth={10} />
              <rect x={-60} y={-40} width={120} height={100} rx={16} fill="#2a2e33" stroke={NEGRO} strokeWidth={10} />
              {[0, 1, 2].map((r) => [-1, 0, 1].map((c) => (
                <g key={`${r}${c}`}>
                  <rect x={c * 125 - 42} y={100 + r * 120} width={84} height={80} fill={r === 1 && c === -1 ? '#f2e27a' : '#2f4a5a'} stroke={NEGRO} strokeWidth={7} />
                  <path d={`M ${c * 125 - 52} ${190 + r * 120} H ${c * 125 + 52}`} stroke={NEGRO} strokeWidth={9} />
                </g>
              )))}
            </g>
            <rect x={150} y={600} width={780} height={250} rx={24} fill="#7d2a2a" stroke={NEGRO} strokeWidth={12} />
            <text x={540} y={700} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={76} fill="#f2d27a">EL</text>
            <text x={540} y={810} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={112} fill="#f2d27a">CONSORCIO</text>
          </g>
        )}
      </g>
      {circulo && <circle cx={540} cy={540} r={536} fill="none" stroke="#ddd" strokeWidth={6} />}
    </svg>
  </AbsoluteFill>
);
