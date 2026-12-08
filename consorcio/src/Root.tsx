import React from 'react';
import { Composition, Still } from 'remotion';
import { HojaPersonajes, HOJA_W, HOJA_H } from './hoja/HojaPersonajes';
import { PruebaAnimacion } from './hoja/PruebaAnimacion';
import { PruebaFondo } from './fondos/PruebaFondo';
import { Perfil } from './perfil/Perfil';
import { Retratos, IDS, RETRATO_W, RETRATO_H } from './perfil/Retratos';

export const Root: React.FC = () => (
  <>
    <Still id="HojaPersonajes" component={HojaPersonajes} width={HOJA_W} height={HOJA_H} />
    <Composition id="PruebaAnimacion" component={PruebaAnimacion} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="FondoFachada" component={PruebaFondo} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{ fondo: 'fachada' as const, conVecinos: false }} />
    <Composition id="FondoSum" component={PruebaFondo} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{ fondo: 'sum' as const, conVecinos: false }} />
    <Still id="Perfil" component={Perfil} width={1080} height={1080} defaultProps={{ variante: 'paco' as const, circulo: false }} />
    <Composition id="RetratosV1" component={Retratos} durationInFrames={IDS.length} fps={30} width={RETRATO_W} height={RETRATO_H} defaultProps={{ variante: 'v1' as const }} />
    <Composition id="RetratosV2" component={Retratos} durationInFrames={IDS.length} fps={30} width={RETRATO_W} height={RETRATO_H} defaultProps={{ variante: 'v2' as const }} />
  </>
);
