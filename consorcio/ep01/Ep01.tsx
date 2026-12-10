import React from 'react';
import { AbsoluteFill, Audio, Img, Composition, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig, continueRender, delayRender } from 'remotion';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/900.css';
import timing from './public/timing.json';

const FPS = 30;
type Word = { w: string; t: number };
type Line = { id: string; quien: string; start: number; end: number; words: Word[]; nombres: string[] };
const LINES = (timing as any).lines as Line[];
const DUR = (timing as any).duration as number;
const ETIQUETA = ((timing as any).etiqueta ?? '') as string;
const L = (id: string) => LINES.find((l) => l.id === id)!;

// ---------- colores del SUM / edificio (info del consorcio: crema con humedad, zócalo verde gastado)
const C = { pared: '#efe3c4', humedad: '#d6c79f', zocalo: '#5f8f6a', escalon: '#b9a58a', borde: '#8c7a62', baranda: '#3b2f2a', tinta: '#141414', amarillo: '#ffd60a' };

// ---------- escalera (fondo dibujado en SVG, se desplaza al subir)
const Escalera: React.FC<{ subida: number; piso: string; sinCartel?: boolean }> = ({ subida, piso, sinCartel }) => {
  const f = useCurrentFrame();
  const tubo = Math.sin(f * 1.7) > 0.93 ? 0.55 : 1; // tubo fluorescente que titila
  const off = (subida * 260) % 260;
  return (
    <AbsoluteFill style={{ background: C.pared }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {/* manchas de humedad */}
        <ellipse cx={180} cy={420} rx={150} ry={90} fill={C.humedad} opacity={0.6} />
        <ellipse cx={900} cy={300} rx={110} ry={160} fill={C.humedad} opacity={0.5} />
        <ellipse cx={820} cy={980} rx={90} ry={60} fill={C.humedad} opacity={0.45} />
        {/* tubo fluorescente */}
        <rect x={340} y={90} width={400} height={34} rx={17} fill="#fffdf0" opacity={tubo} stroke={C.tinta} strokeWidth={8} />
        <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={(1 - tubo) * 0.18} />
        {/* cartel del piso */}
        <g transform="translate(760 520)" opacity={sinCartel ? 0 : 1}>
          <rect x={0} y={0} width={220} height={170} rx={14} fill="#fff" stroke={C.tinta} strokeWidth={8} />
          <text x={110} y={128} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={120} fill={C.tinta}>{piso}</text>
        </g>
        {/* escalones en diagonal, se mueven hacia abajo al subir */}
        <g transform={`translate(0 ${off})`}>
          {Array.from({ length: 12 }).map((_, i) => (
            <g key={i}>
              <rect x={-200 + i * 150} y={1880 - i * 130} width={1400} height={130} fill={C.escalon} stroke={C.borde} strokeWidth={6} />
              <rect x={-200 + i * 150} y={1880 - i * 130} width={1400} height={18} fill="#cdbb9e" />
            </g>
          ))}
        </g>
        {/* zócalo verde y baranda */}
        <path d="M0 1500 L1080 900 L1080 940 L0 1540 Z" fill={C.zocalo} opacity={0.85} />
        <path d="M0 1240 L1080 640" stroke={C.baranda} strokeWidth={22} strokeLinecap="round" />
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1={i * 150 + 40} y1={1240 - (i * 150 + 40) * 0.555} x2={i * 150 + 40} y2={1500 - (i * 150 + 40) * 0.555} stroke={C.baranda} strokeWidth={10} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- personaje recortado (PNG) que "habla" con rebote
const Pj: React.FC<{ src: string; x: number; y: number; h: number; habla?: boolean; flip?: boolean; extra?: string; o?: number }> = ({ src, x, y, h, habla, flip, extra = '', o = 1 }) => {
  const f = useCurrentFrame();
  const b = habla ? Math.abs(Math.sin(f * 0.55)) : 0;
  const resp = Math.sin(f * 0.08) * 0.01;
  return (
    <Img src={staticFile(src)} style={{ position: 'absolute', left: x, top: y, height: h, opacity: o, transformOrigin: '50% 100%',
      transform: `${flip ? 'scaleX(-1)' : ''} translateY(${-b * 14}px) scaleY(${1 + b * 0.025 + resp}) ${extra}` }} />
  );
};

// ---------- subtítulos: una palabra por vez; los nombres de doble sentido completos, amarillos y con temblor
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const line = LINES.find((l) => t >= l.start && t < l.end + 0.18);
  if (!line) return null;
  const ws = line.words;
  let i = ws.findIndex((w, k) => t >= w.t && (k + 1 >= ws.length || t < ws[k + 1].t));
  if (i < 0) return null;
  // ¿la palabra actual es parte de un nombre? mostrar el nombre entero
  let texto = ws[i].w, nombre = false;
  for (const n of line.nombres) {
    const p = n.split(' ');
    for (let s = Math.max(0, i - p.length + 1); s <= i; s++) {
      const tramo = ws.slice(s, s + p.length).map((w) => w.w.replace(/[¿?.,¡!…]/g, '')).join(' ');
      if (tramo === n) { texto = n; nombre = true; }
    }
  }
  const shake = nombre ? `translate(${Math.sin(f * 2.3) * 7}px, ${Math.cos(f * 2.9) * 6}px) rotate(${Math.sin(f * 1.9) * 2.5}deg)` : '';
  const pop = interpolate(t - ws[i].t, [0, 0.08], [0.85, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 1180, width: '100%', textAlign: 'center', fontFamily: 'Poppins', fontWeight: 900,
      fontSize: nombre ? 112 : 104, color: nombre ? C.amarillo : '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill',
      transform: `scale(${pop}) ${shake}`, letterSpacing: -1, padding: '0 40px' }}>{texto}</div>
  );
};

// ---------- planos
const enLinea = (t: number, id: string) => t >= L(id).start && t < L(id).end;
const habla = (t: number, quien: string) => LINES.some((l) => l.quien === quien && t >= l.start && t < l.end);

const Foto: React.FC<{ src: string; t0: number; t: number; sello?: string; rot?: number }> = ({ src, t0, t, sello, rot = -4 }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: Math.max(0, (t - t0) * fps), fps, config: { damping: 12 } });
  return (
    <div style={{ position: 'absolute', left: 140, top: 260, width: 800, height: 980, background: '#fff', border: '10px solid #141414', borderRadius: 18,
      transform: `scale(${s}) rotate(${rot}deg)`, boxShadow: '0 30px 0 rgba(0,0,0,.15)', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 30, bottom: 150, background: '#8fc6e0', overflow: 'hidden', border: '6px solid #141414' }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', bottom: -10, left: '50%', height: '105%', transform: 'translateX(-50%)' }} />
      </div>
      {sello && <div style={{ position: 'absolute', bottom: 34, width: '100%', textAlign: 'center', fontFamily: 'Poppins', fontWeight: 900, fontSize: 60, color: '#d62828' }}>{sello}</div>}
    </div>
  );
};

const Celu: React.FC<{ t: number }> = ({ t }) => {
  const l = L('L07');
  const paco = l.words.find((w) => w.w === 'Paco')!.t;
  const verPaco = t >= paco - 0.15;
  return (
    <AbsoluteFill style={{ background: '#2b2238' }}>
      <div style={{ position: 'absolute', left: 190, top: 170, width: 700, height: 1260, borderRadius: 70, background: '#141414', padding: 26 }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 50, background: '#8fc6e0', overflow: 'hidden', position: 'relative' }}>
          <div style={{ position: 'absolute', top: 0, width: '100%', height: 110, background: '#075e54', color: '#fff', fontFamily: 'Poppins', fontWeight: 700, fontSize: 40, display: 'flex', alignItems: 'center', paddingLeft: 30 }}>Galería · "pruebas" 📁</div>
          <Img src={staticFile(verPaco ? 'paco_gerte_PB_v2.png' : 'debora_melo_1A_v2.png')}
            style={{ position: 'absolute', bottom: -20, left: '50%', height: 900, transform: `translateX(-50%) rotate(${verPaco ? -14 : 0}deg)`, transformOrigin: '50% 100%' }} />
          {verPaco && <div style={{ position: 'absolute', right: 60, top: 220, fontFamily: 'Poppins', fontWeight: 900, fontSize: 110, color: '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill' }}>zzz</div>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const CartelPiso: React.FC<{ txt: string; t0: number; t: number }> = ({ txt, t0, t }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: Math.max(0, (t - t0) * fps), fps, config: { damping: 9, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ background: C.pared, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ width: 640, height: 520, background: '#fff', border: '16px solid #141414', borderRadius: 30, display: 'flex', justifyContent: 'center', alignItems: 'center',
        transform: `translateY(${(1 - s) * -900}px) rotate(${(1 - s) * 12 - 2}deg)`, fontFamily: 'Poppins', fontWeight: 900, fontSize: 330, color: '#141414' }}>{txt}</div>
    </AbsoluteFill>
  );
};

const Gato: React.FC = () => (
  <svg width={300} height={260} viewBox="0 0 300 260" style={{ position: 'absolute', right: 30, top: 1380 }}>
    <path d="M60 240 Q40 120 110 110 L95 40 L140 95 L185 95 L215 40 L210 115 Q270 130 250 240 Z" fill="#f2a541" stroke="#141414" strokeWidth={10} />
    <circle cx={140} cy={150} r={10} fill="#141414" /><circle cx={195} cy={150} r={10} fill="#141414" />
    <path d="M250 220 Q300 180 285 120" stroke="#141414" strokeWidth={14} fill="none" strokeLinecap="round" />
  </svg>
);

const Escena: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const piso = t < L('L06').start ? 'PB' : t < L('L08').start ? '1°' : t < L('L11').start ? '2°' : '3°';
  const subida = interpolate(t, [L('L04').start, L('L11').end], [0, 6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hD = habla(t, 'dolores'), hL = habla(t, 'lucas');

  // --- planos especiales
  if (enLinea(t, 'L05')) return <><Escalera subida={subida} piso={piso} /><Foto src="cindy_nero_2A_v2.png" t0={L('L05').start} t={t} sello="DEBE 14 MESES" /></>;
  if (enLinea(t, 'L07')) return <Celu t={t} />;
  if (enLinea(t, 'L06')) return <CartelPiso txt="1°" t0={L('L06').start} t={t} />;
  if (enLinea(t, 'L08')) return <CartelPiso txt="2°" t0={L('L08').start} t={t} />;
  if (t >= L('L11').start && t < L('L11').start + 0.9) return <CartelPiso txt="3°" t0={L('L11').start} t={t} />;

  // --- primeros planos
  const primerPlano = (src: string, h: boolean, zoom: number) => (
    <><Escalera subida={subida} piso={piso} />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 60%' }}>
        <Pj src={src} x={540 - 330} y={600} h={1010} habla={h} />
      </AbsoluteFill></>
  );
  const z = (id: string) => interpolate(t, [L(id).start, L(id).end], [1, 1.08]);
  if (enLinea(t, 'L03') || enLinea(t, 'L09')) return primerPlano('lucas_trado_5B_v2.png', hL, z(enLinea(t, 'L03') ? 'L03' : 'L09'));
  if (enLinea(t, 'L10')) return primerPlano('dolores_delano_3B_v2.png', hD, z('L10'));
  // L02: corte a mitad de frase (Lucas con miedo → Dolores sonriendo)
  if (enLinea(t, 'L02')) {
    const mitad = L('L02').words.find((w) => w.w === 'Dolores')!.t - 0.1;
    if (t < mitad) return <><Escalera subida={0} piso={piso} /><Pj src="lucas_trado_5B_v2.png" x={210} y={600} h={1010} extra={`rotate(${Math.sin(f * 1.3) * 1.5}deg)`} />
      {[0, 1, 2].map((k) => <div key={k} style={{ position: 'absolute', left: 300 + k * 230, top: 560 + ((f * 6 + k * 70) % 160), width: 34, height: 50, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#7cc6ff', border: '6px solid #141414' }} />)}</>;
    return primerPlano('dolores_delano_3B_v2.png', false, z('L02'));
  }
  // L13: Lucas ya se fue; Dolores sola a cámara
  if (t >= L('L13').start) {
    if (t >= L('L13').end + 0.2) return null;
    return primerPlano('dolores_delano_3B_v2.png', hD, interpolate(t, [L('L13').start, L('L13').end], [1.05, 1.22]));
  }

  // --- plano general en la escalera (los dos)
  const salto = enLinea(t, 'L01') ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - (L('L01').end - 0.2)) / 0.35)) * Math.PI)) * 160 : 0;
  const agarre = t >= L('L12').start;
  return (
    <><Escalera subida={subida} piso={piso} />
      <Pj src="dolores_delano_3B.png" x={110} y={760} h={880} habla={hD} />
      <Pj src="lucas_trado_5B.png" x={agarre ? 520 : 600} y={640 - salto} h={920} habla={hL} flip />
      {agarre && <Gato />}
    </>
  );
};

const CartelFinal: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();
  const t0 = L('L13').end + 0.2;
  if (t < t0) return null;
  const s = spring({ frame: (t - t0) * fps, fps, config: { damping: 11 } });
  return (
    <AbsoluteFill style={{ background: '#2b2238', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
      <div style={{ transform: `scale(${s})`, textAlign: 'center', fontFamily: 'Poppins', fontWeight: 900, fontSize: 96, lineHeight: 1.1, color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', padding: '0 70px' }}>
        ¿Quién es la <span style={{ color: C.amarillo }}>Dolores</span> de tu edificio? 👇
      </div>
      <Img src={staticFile('dolores_delano_3B_v2.png')} style={{ height: 620, marginTop: 70, transform: `translateY(${(1 - s) * 400}px)` }} />
    </AbsoluteFill>
  );
};

const Ep01: React.FC = () => {
  const [ok, setOk] = React.useState(false); const [h] = React.useState(() => delayRender('fuentes'));
  React.useEffect(() => { Promise.all([700, 900].map((w) => document.fonts.load(`${w} 40px Poppins`, 'Añ0¿'))).then(() => { setOk(true); continueRender(h); }); }, [h]);
  const f = useCurrentFrame(); const t = f / FPS;
  if (!ok) return null;
  return (
    <AbsoluteFill style={{ background: C.pared }}>
      <Escena />
      <Subs t={t} />
      <CartelFinal t={t} />
      {ETIQUETA && <div style={{ position: 'absolute', top: 40, left: 40, fontFamily: 'Poppins', fontWeight: 700, fontSize: 34, color: '#fff', background: '#d62828', padding: '8px 22px', borderRadius: 12 }}>{ETIQUETA}</div>}
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};

// ---------- portada (1 cuadro). El texto queda dentro del recorte 3:4 de la grilla de Instagram (y 240-1680).
const Portada: React.FC = () => {
  const [ok, setOk] = React.useState(false); const [h] = React.useState(() => delayRender('fuentes'));
  React.useEffect(() => { Promise.all([700, 900].map((w) => document.fonts.load(`${w} 40px Poppins`, 'Añ0¿°'))).then(() => { setOk(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  const txt = { fontFamily: 'Poppins', fontWeight: 900, lineHeight: 1.02, WebkitTextStroke: '14px #000', paintOrder: 'stroke fill' } as React.CSSProperties;
  return (
    <AbsoluteFill style={{ background: C.pared }}>
      <Escalera subida={0} piso="3°" sinCartel />
      <Img src={staticFile('lucas_trado_5B_v2.png')} style={{ position: 'absolute', left: 560, top: 820, height: 860, transform: 'rotate(4deg)' }} />
      {[0, 1, 2].map((k) => <div key={k} style={{ position: 'absolute', left: 640 + k * 150, top: 780 + k * 40, width: 40, height: 58, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#7cc6ff', border: '7px solid #141414' }} />)}
      <Img src={staticFile('dolores_delano_3B_v2.png')} style={{ position: 'absolute', left: -40, top: 700, height: 1180 }} />
      <div style={{ position: 'absolute', top: 290, width: '100%', textAlign: 'center' }}>
        <div style={{ ...txt, fontSize: 150, color: '#fff' }}>3 PISOS</div>
        <div style={{ ...txt, fontSize: 100, color: C.amarillo }}>CON LA DEL 3°B</div>
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition id="Ep01" component={Ep01} durationInFrames={Math.ceil(DUR * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
