import React from 'react';
import { Composition, Still } from 'remotion';
import { HojaPersonajes, HOJA_W, HOJA_H } from './hoja/HojaPersonajes';
import { PruebaAnimacion } from './hoja/PruebaAnimacion';

export const Root: React.FC = () => (
  <>
    <Still id="HojaPersonajes" component={HojaPersonajes} width={HOJA_W} height={HOJA_H} />
    <Composition id="PruebaAnimacion" component={PruebaAnimacion} durationInFrames={150} fps={30} width={1080} height={1920} />
  </>
);
