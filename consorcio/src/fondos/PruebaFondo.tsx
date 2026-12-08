import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { Personaje } from '../personajes/Personaje';
import { Escenario, IdFondo } from './Fondo';

// Muestra de un fondo: paneo de lado a lado + push-in lento; opcionalmente con vecinos.
export const PruebaFondo: React.FC<{ fondo: IdFondo; conVecinos: boolean }> = ({ fondo, conVecinos }) => {
  const f = useCurrentFrame();
  const paneo = interpolate(f, [0, 149], [-1, 1], { easing: Easing.inOut(Easing.sin) });
  const zoom = interpolate(f, [0, 149], [1, 1.06]);
  return (
    <AbsoluteFill style={{ background: '#000', transform: `scale(${zoom})` }}>
      <Escenario fondo={fondo} paneo={paneo}>
        {conVecinos && fondo === 'fachada' && (
          <>
            <Personaje id="pacoGerte" expresion="canchero" pose="escoba" x={300} y={1790} escala={1.25} />
            <Personaje id="remiroTuculo" expresion="sospecha" x={760} y={1790} escala={1.25} espejo />
          </>
        )}
        {conVecinos && fondo === 'sum' && (
          <>
            <Personaje id="rosaMelpito" expresion="enojado" pose="brazo_arriba_cartel" cartel="SÍ A LA PARRILLA" x={290} y={1800} escala={1.2} />
            <Personaje id="jorgeNitales" expresion="canchero" x={600} y={1790} escala={1.2} espejo />
            <Personaje id="doloresDelano" expresion="sospecha" pose="taza_en_mano" x={900} y={1830} escala={1.15} espejo />
          </>
        )}
      </Escenario>
    </AbsoluteFill>
  );
};
