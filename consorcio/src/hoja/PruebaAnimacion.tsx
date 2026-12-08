import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Personaje } from '../personajes/Personaje';

// Prueba rápida: parpadeo, respiración y boca simulada.
export const PruebaAnimacion: React.FC = () => {
  const f = useCurrentFrame();
  const boca = Math.max(0, Math.sin(f / 2.3) * 0.5 + Math.sin(f / 5.1) * 0.5);
  return (
    <AbsoluteFill style={{ background: '#8fc6e0' }}>
      <svg width={1080} height={1920}>
        <Personaje id="pacoGerte" expresion="canchero" pose="escoba" boca={boca} x={330} y={1500} escala={1.5} />
        <Personaje id="conchaTumadre" expresion="enojado" pose="manos_cintura" x={790} y={1500} escala={1.5} espejo />
      </svg>
    </AbsoluteFill>
  );
};
