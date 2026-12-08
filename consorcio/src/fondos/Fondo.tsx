import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FachadaAdelante, FachadaAtras } from './Fachada';
import { SumAdelante, SumAtras } from './Sum';
import { Capa, H, W } from './comun';

export type IdFondo = 'fachada' | 'sum';
const FONDOS: Record<IdFondo, { atras: React.FC<{ frame: number; paneo: number }>; adelante: React.FC<{ frame: number; paneo: number }> }> = {
  fachada: { atras: FachadaAtras, adelante: FachadaAdelante },
  sum: { atras: SumAtras, adelante: SumAdelante },
};
export const LISTA_FONDOS = Object.keys(FONDOS) as IdFondo[];

// Escenario: capas de fondo → personajes (factor 1) → capas de adelante.
export const Escenario: React.FC<{ fondo: IdFondo; paneo?: number; children?: React.ReactNode }> = ({ fondo, paneo = 0, children }) => {
  const frame = useCurrentFrame();
  const F = FONDOS[fondo];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <F.atras frame={frame} paneo={paneo} />
      <Capa factor={1} paneo={paneo}>{children}</Capa>
      <F.adelante frame={frame} paneo={paneo} />
    </svg>
  );
};
