import React from 'react';
import { AbsoluteFill, Audio, Composition, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import '@fontsource/poppins/500.css';
import timing from './public/timing.json';

// «El que riega hielo» · formato tipo Mildly Elsewhere: planos de 2-3 s, cámara siempre en movimiento,
// barrido con desenfoque entre planos, subtítulos blancos simples con sombra a ~65% del alto.
const FPS = 30, W = 1080, H = 1920, WHIP = 6; // frames de barrido de cada lado
type Shot = { img: string; a: number; b: number; mov: string; zoom: number; final: boolean };
type Sub = { a: number; b: number; l1: string; l2: string };
const T = timing as { duration: number; shots: Shot[]; subs: Sub[] };

const Plano: React.FC<{ s: Shot; i: number; dur: number }> = ({ s, i, dur }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], { easing: Easing.inOut(Easing.sin) });
  const fuerza = s.final ? 0.5 : 1;
  let sc = 1.12 * s.zoom, x = 0, y = 0, rot = 0;
  if (s.mov === 'in') sc *= 1 + 0.10 * p * fuerza;
  if (s.mov === 'out') sc *= 1.10 - 0.10 * p * fuerza;
  if (s.mov === 'izq') x = (40 - 80 * p) * fuerza;
  if (s.mov === 'der') x = (-40 + 80 * p) * fuerza;
  if (s.mov === 'arriba') y = (50 - 100 * p) * fuerza;
  if (s.mov === 'giro') { rot = (-1.5 + 3 * p) * fuerza; sc *= 1.04 + 0.04 * p; }
  // barrido: entra desde la derecha, sale hacia la izquierda, con desenfoque horizontal
  const dir = i % 2 === 0 ? 1 : -1;
  const ent = i === 0 ? 0 : interpolate(f, [0, WHIP], [1, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const sal = s.final ? 0 : interpolate(f, [dur - WHIP, dur], [0, 1], { extrapolateLeft: 'clamp', easing: Easing.in(Easing.cubic) });
  const dx = (ent * 0.6 - sal * 0.6) * W * dir;
  const blur = 38 * Math.max(ent, sal);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#000' }}>
      <div style={{ position: 'absolute', left: -W, top: 0, width: 3 * W, height: H, display: 'flex',
        transform: `translate(${x + dx}px, ${y}px) scale(${sc}) rotate(${rot}deg)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
        {[-1, 0, 1].map((k) => (   // copias espejadas a los costados: el barrido nunca deja negro
          <Img key={k} src={staticFile('img/' + s.img)} style={{ width: W, height: H, objectFit: 'cover', flexShrink: 0,
            transform: k !== 0 ? 'scaleX(-1)' : undefined }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Subtitulos: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const s = T.subs.find((x) => t >= x.a && t < x.b);
  if (!s) return null;
  const st: React.CSSProperties = { fontFamily: 'Poppins', fontWeight: 500, fontSize: 62, color: '#fff', lineHeight: 1.18,
    textShadow: '0 2px 10px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.6)', textAlign: 'center' };
  return (
    <AbsoluteFill style={{ top: H * 0.62, height: 'auto', alignItems: 'center', padding: '0 110px' }}>
      <div style={st}>{s.l1}</div>{s.l2 && <div style={st}>{s.l2}</div>}
    </AbsoluteFill>
  );
};

const Video: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    {T.shots.map((s, i) => {
      const from = Math.round(s.a * FPS), dur = Math.max(1, Math.round(s.b * FPS) - from);
      return <Sequence key={i} from={from} durationInFrames={dur}><Plano s={s} i={i} dur={dur} /></Sequence>;
    })}
    <Subtitulos />
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Helada" component={Video} durationInFrames={Math.round(T.duration * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="Prueba" component={Video} durationInFrames={20 * FPS} fps={FPS} width={W} height={H} />
  </>
);
