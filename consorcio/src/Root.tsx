import React from 'react';
import { Composition, Still } from 'remotion';
import { HojaPersonajes, HOJA_W, HOJA_H } from './hoja/HojaPersonajes';
import { PruebaAnimacion } from './hoja/PruebaAnimacion';
import { PruebaFondo } from './fondos/PruebaFondo';
import { Perfil } from './perfil/Perfil';

export const Root: React.FC = () => (
  <>
    <Still id="HojaPersonajes" component={HojaPersonajes} width={HOJA_W} height={HOJA_H} />
    <Composition id="PruebaAnimacion" component={PruebaAnimacion} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="FondoFachada" component={PruebaFondo} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{ fondo: 'fachada' as const, conVecinos: false }} />
    <Composition id="FondoSum" component={PruebaFondo} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{ fondo: 'sum' as const, conVecinos: false }} />
    <Still id="Perfil" component={Perfil} width={1080} height={1080} defaultProps={{ variante: 'paco' as const, circulo: false }} />
  </>
);
