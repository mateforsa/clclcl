import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ELENCO, Expresion, Personaje, Pose } from '../personajes/Personaje';
import { FUENTE_TITULO } from '../fuentes';

type Toma = { expresion: Expresion; pose: Pose; boca?: number; cartel?: string };
const HOJA: { id: string; tomas: Toma[] }[] = [
  { id: 'pacoGerte', tomas: [{ expresion: 'canchero', pose: 'escoba' }, { expresion: 'sospecha', pose: 'parado' }, { expresion: 'risa', pose: 'señalar' }] },
  { id: 'jorgeNitales', tomas: [{ expresion: 'canchero', pose: 'parado' }, { expresion: 'feliz', pose: 'señalar', boca: 0.6 }, { expresion: 'enojado', pose: 'manos_cintura' }] },
  { id: 'remiroTuculo', tomas: [{ expresion: 'sospecha', pose: 'parado' }, { expresion: 'sorprendido', pose: 'parado' }, { expresion: 'vergüenza', pose: 'taza_en_mano' }] },
  { id: 'rosaMelpito', tomas: [{ expresion: 'enojado', pose: 'brazo_arriba_cartel', cartel: 'SÍ A LA PARRILLA', boca: 0.7 }, { expresion: 'feliz', pose: 'parado' }, { expresion: 'sospecha', pose: 'manos_cintura' }] },
  { id: 'rosaElorto', tomas: [{ expresion: 'feliz', pose: 'taza_en_mano' }, { expresion: 'sorprendido', pose: 'parado' }, { expresion: 'enojado', pose: 'señalar', boca: 0.5 }] },
  { id: 'rosaLapija', tomas: [{ expresion: 'canchero', pose: 'brazo_arriba_cartel', cartel: 'FUERA NITALES' }, { expresion: 'risa', pose: 'parado' }, { expresion: 'vergüenza', pose: 'parado' }] },
  { id: 'doloresDelano', tomas: [{ expresion: 'enojado', pose: 'taza_en_mano', boca: 0.45 }, { expresion: 'sorprendido', pose: 'parado' }, { expresion: 'vergüenza', pose: 'manos_cintura' }] },
  { id: 'conchaTumadre', tomas: [{ expresion: 'enojado', pose: 'manos_cintura', boca: 0.8 }, { expresion: 'risa', pose: 'parado' }, { expresion: 'sospecha', pose: 'señalar' }] },
];

export const HOJA_W = 2160;
export const HOJA_H = 3480;
const CARD_W = 1040;
const CARD_H = 790;

export const HojaPersonajes: React.FC = () => (
  <AbsoluteFill style={{ background: '#e9dcc0' }}>
    <svg width={HOJA_W} height={HOJA_H} viewBox={`0 0 ${HOJA_W} ${HOJA_H}`}>
      <defs>
        <pattern id="ladrillos" width="120" height="60" patternUnits="userSpaceOnUse">
          <rect width="120" height="60" fill="#e9dcc0" />
          <path d="M0 30 H120 M60 0 V30 M0 30 V60 M120 30 V60" stroke="#dccaa6" strokeWidth="4" />
        </pattern>
      </defs>
      <rect width={HOJA_W} height={HOJA_H} fill="url(#ladrillos)" />
      <text x={HOJA_W / 2} y={150} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={120} fill="#f2c230" stroke="#161214" strokeWidth={22} paintOrder="stroke" letterSpacing={4}>EL CONSORCIO</text>
      <text x={HOJA_W / 2} y={228} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={46} fill="#fff" stroke="#161214" strokeWidth={12} paintOrder="stroke">HOJA DE PERSONAJES · TORRE MOLLA</text>
      {HOJA.map((h, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cx = 30 + col * (CARD_W + 20);
        const cy = 280 + row * (CARD_H + 10);
        const d = ELENCO[h.id];
        return (
          <g key={h.id} transform={`translate(${cx} ${cy})`}>
            <rect width={CARD_W} height={CARD_H} rx={26} fill="#fbf4dc" stroke="#161214" strokeWidth={6} />
            <rect x={0} y={CARD_H - 120} width={CARD_W} height={120} rx={0} fill="#efe3c2" />
            <path d={`M 0 ${CARD_H - 120} H ${CARD_W}`} stroke="#161214" strokeWidth={4} />
            <text x={30} y={72} fontFamily={FUENTE_TITULO} fontSize={62} fill="#f2c230" stroke="#161214" strokeWidth={14} paintOrder="stroke">{d.nombre.toUpperCase()}</text>
            <text x={32} y={118} fontFamily="'DejaVu Sans', sans-serif" fontWeight={700} fontSize={28} fill="#3a2a20">{d.rol}</text>
            {h.tomas.map((t, j) => {
              const fx = 180 + j * 340;
              const fy = CARD_H - 70;
              return (
                <g key={j}>
                  <ellipse cx={fx} cy={fy + 4} rx={110} ry={16} fill="#000" opacity={0.15} />
                  <Personaje id={h.id} expresion={t.expresion} pose={t.pose} boca={t.boca ?? 0} cartel={t.cartel} x={fx} y={fy} escala={0.84} quieto />
                  <text x={fx} y={fy + 50} textAnchor="middle" fontFamily={FUENTE_TITULO} fontSize={30} fill="#161214">{t.expresion}</text>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);
