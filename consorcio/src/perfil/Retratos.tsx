import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import elenco from '../../elenco.json';
import { ELENCO, Personaje } from '../personajes/Personaje';

// Un cuadro por personaje (frame i = personaje i de elenco.json).
// v1: cuerpo entero, diseño original. v2: rediseño, de la cintura para arriba, mismo fondo y encuadre.
export const IDS = (elenco.personajes as { id: string }[]).map((p) => p.id);
export const RETRATO_W = 1080;
export const RETRATO_H = 1350;

export const Retratos: React.FC<{ variante: 'v1' | 'v2' }> = ({ variante }) => {
  const id = IDS[useCurrentFrame()];
  const c = ELENCO[id].cuerpo;
  const hy = -140 - 200 * c.alto - 112 * c.cabeza[1] + 14; // centro de la cabeza (local)
  if (variante === 'v2') {
    const esc = 2.75;
    return (
      <AbsoluteFill style={{ background: '#8fc6e0' }}>
        <svg width={RETRATO_W} height={RETRATO_H}>
          <Personaje id={id} variante="v2" expresion="feliz" x={540} y={560 - hy * esc} escala={esc} quieto />
        </svg>
      </AbsoluteFill>
    );
  }
  const esc = 1.75;
  return (
    <AbsoluteFill style={{ background: '#f2e6c8' }}>
      <svg width={RETRATO_W} height={RETRATO_H}>
        <ellipse cx={540} cy={1240} rx={220} ry={30} fill="#000" opacity={0.12} />
        <Personaje id={id} expresion="feliz" x={540} y={1240} escala={esc} quieto />
      </svg>
    </AbsoluteFill>
  );
};
