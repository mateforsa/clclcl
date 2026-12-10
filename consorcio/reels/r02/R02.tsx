import React from 'react';
import { AbsoluteFill, Audio, Img, Composition, staticFile, useCurrentFrame, interpolate, spring, continueRender, delayRender } from 'remotion';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/900.css';
import timing from './public/timing.json';

// Reel de prueba 2 · "Los vecinos no se ponen de acuerdo: ¿de qué color pintamos el hall?"
const FPS = 30;
type Word = { w: string; t: number };
type Line = { id: string; quien: string; nombres: string[]; start: number; end: number; words: Word[] };
const TM = timing as any;
const LINES = TM.lines as Line[];
const DUR = TM.duration as number;
const L = (id: string) => LINES.find((l) => l.id === id)!;

const C = { tinta: '#141414', amarillo: '#ffd60a', rojo: '#d62828', naranja: '#f57c00', pared: '#d9cdb4', piso1: '#e9e2d0', piso2: '#5a524a' };
const txt = (size: number, color = '#fff', stroke = 14): React.CSSProperties => ({ fontFamily: 'Poppins', fontWeight: 900, fontSize: size, color, WebkitTextStroke: `${stroke}px #000`, paintOrder: 'stroke fill', lineHeight: 1.05 });
const PJ: Record<string, { img: string; ar: number }> = {
  nitales: { img: 'jorge_nitales_administracion_v2.png', ar: 808 / 1162 },
  rosa: { img: 'rosa_melpito_6A_v2.png', ar: 807 / 1293 },
  elorto: { img: 'rosa_elorto_6B_v2.png', ar: 966 / 1213 },
  dolores: { img: 'dolores_delano_3B_v2.png', ar: 752 / 1150 },
  paco: { img: 'paco_gerte_PB_v2.png', ar: 854 / 1139 },
  lapija: { img: 'rosa_lapija_6C_v2.png', ar: 910 / 1126 },
  concha: { img: 'concha_tumadre_4A_v2.png', ar: 1080 / 1346 },
};
const FILAS: [string, string][] = [['BLANCO', '#ffffff'], ['GRIS', '#9e9e9e'], ['VERDE AGUA', '#8fd3c1'], ['EL MÁS BARATO', '#f3e9a6']];
const PISO = 1480;

// ---------- el hall: pared (se pinta de naranja), buzones, ascensor, maceta, piso en damero
const Hall: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = TM.pared as number[];
  const k = interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect width={1080} height={PISO} fill={C.pared} />
        <ellipse cx={180} cy={900} rx={120} ry={70} fill="#c4b698" /><ellipse cx={880} cy={760} rx={80} ry={110} fill="#c4b698" opacity={0.7} />
        <rect width={1080 * k} height={PISO} fill={C.naranja} />
        {k > 0 && k < 1 && <rect x={1080 * k - 30} y={0} width={60} height={PISO} fill="#ff9d2e" />}
        <g transform={`translate(0 ${PISO - 1250})`}>
        {/* buzones */}
        <rect x={40} y={720} width={190} height={260} fill="#b0b5ba" stroke={C.tinta} strokeWidth={8} />
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={55 + (i % 2) * 85} y={735 + Math.floor(i / 2) * 80} width={75} height={65} fill="#8c9196" stroke={C.tinta} strokeWidth={4} />)}
        {/* ascensor */}
        <rect x={820} y={640} width={230} height={610} fill="#9aa0a6" stroke={C.tinta} strokeWidth={8} />
        <line x1={935} y1={640} x2={935} y2={1250} stroke={C.tinta} strokeWidth={6} />
        {/* maceta con potus */}
        <rect x={660} y={1130} width={110} height={120} fill="#a0522d" stroke={C.tinta} strokeWidth={6} />
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={690 + i * 18} cy={1100 - (i % 2) * 40} rx={34} ry={20} fill="#3c8d3c" stroke={C.tinta} strokeWidth={4} transform={`rotate(${-30 + i * 20} ${690 + i * 18} ${1100 - (i % 2) * 40})`} />)}
        </g>
        {/* piso */}
        <rect y={PISO} width={1080} height={1920 - PISO} fill={C.piso1} />
        {Array.from({ length: 60 }).map((_, i) => (i + Math.floor(i / 10)) % 2 ? <rect key={i} x={(i % 10) * 108} y={PISO + Math.floor(i / 10) * 112} width={108} height={112} fill={C.piso2} /> : null)}
        <rect y={PISO - 12} width={1080} height={24} fill="#6b4a2b" stroke={C.tinta} strokeWidth={6} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- cartelera de votación
const Cartelera: React.FC<{ t: number }> = ({ t }) => {
  const votos = (TM.votos as number[][]).filter(([t0]) => t >= t0);
  const n = (i: number) => votos.filter(([, f]) => f === i).length;
  const ultimo = votos[votos.length - 1];
  const nar = t >= TM.naranja ? spring({ frame: (t - TM.naranja) * FPS, fps: FPS, config: { damping: 9 } }) : 0;
  const tiembla = t >= TM.concha[0] && t < TM.concha[1] ? `translate(${Math.sin(t * 63) * 6}px, ${Math.cos(t * 81) * 5}px)` : '';
  return (
    <div style={{ position: 'absolute', top: 210, left: 60, right: 60, background: '#c9965c', border: '10px solid #141414', borderRadius: 24, padding: '18px 26px 22px', transform: tiembla, boxShadow: '0 10px 0 #0003' }}>
      <div style={{ textAlign: 'center', ...txt(58, C.tinta, 0), background: '#fff', borderRadius: 12, padding: '4px 0 8px', border: '5px solid #141414' }}>🎨 COLOR DEL HALL</div>
      {FILAS.map(([nombre, col], i) => {
        const pop = ultimo && ultimo[1] === i ? spring({ frame: (t - ultimo[0]) * FPS, fps: FPS, config: { damping: 8 } }) : 1;
        return (
          <div key={nombre} style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 14, background: '#fffdf4', borderRadius: 12, padding: '8px 18px', border: '5px solid #141414' }}>
            <div style={{ width: 60, height: 60, borderRadius: 10, background: col, border: '5px solid #141414' }} />
            <div style={{ flex: 1, fontFamily: 'Poppins', fontWeight: 900, fontSize: 44, color: C.tinta }}>{nombre}</div>
            <div style={{ display: 'flex', gap: 10, transform: `scale(${pop})` }}>
              {Array.from({ length: n(i) }).map((_, k) => <div key={k} style={{ width: 14, height: 56, background: C.tinta, borderRadius: 4, transform: `rotate(${k % 2 ? 6 : -4}deg)` }} />)}
            </div>
          </div>
        );
      })}
      {nar > 0 && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: `rotate(-10deg) scale(${2.4 - nar * 1.4})`, opacity: Math.min(1, nar * 2), background: C.naranja, border: '12px solid #141414', borderRadius: 26, padding: '12px 46px', ...txt(130, '#fff', 14) }}>NARANJA</div>
        </div>
      )}
    </div>
  );
};

// ---------- media lata de pintura verde (la de Paco)
const Lata: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: 'absolute', left: x, top: y }} width={200} height={220} viewBox="0 0 200 220">
    <path d="M30 40 Q100 -10 170 40" stroke={C.tinta} strokeWidth={8} fill="none" />
    <rect x={20} y={40} width={160} height={170} rx={10} fill="#c0c6cc" stroke={C.tinta} strokeWidth={8} />
    <rect x={20} y={120} width={160} height={90} fill="#8fd3c1" stroke={C.tinta} strokeWidth={8} />
    <text x={100} y={95} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={30} fill={C.tinta}>½ LATA</text>
  </svg>
);

// ---------- rodillo de Concha
const Rodillo: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <svg style={{ position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%' }} width={200} height={420} viewBox="0 0 200 420">
    <rect x={20} y={10} width={160} height={70} rx={30} fill={C.naranja} stroke={C.tinta} strokeWidth={8} />
    <path d="M100 80 L100 130 L150 130 L150 160 L100 160 L100 410" stroke={C.tinta} strokeWidth={14} fill="none" />
  </svg>
);

// ---------- personaje en el centro
const Centro: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const esc = TM.escena as [number, string][];
  const i = esc.findIndex(([t0], k) => t >= t0 && (k + 1 >= esc.length || t < esc[k + 1][0]));
  const [t0, quien] = esc[i];
  if (quien === 'todos') {
    const fila = ['rosa', 'elorto', 'nitales', 'dolores', 'paco', 'lapija'];
    return <>{fila.map((q, k) => {
      const h = 430, w = h * PJ[q].ar;
      return <Img key={q} src={staticFile(PJ[q].img)} style={{ position: 'absolute', height: h, left: 150 + k * 156 - w / 2, top: PISO - h + 30 + (k % 2) * 40 }} />;
    })}</>;
  }
  const s = spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: 11 } });
  const h = quien === 'concha' ? 720 : 660, w = h * PJ[quien].ar;
  const salta = quien === 'lapija' ? Math.abs(Math.sin((t - t0) * 9)) * -40 : 0;
  const tiembla = quien === 'concha' ? `translate(${Math.sin(f * 2.1) * 10}px, ${Math.cos(f * 2.7) * 8}px)` : '';
  const resp = Math.sin(f * 0.08) * 0.012;
  return (
    <>
      <Img src={staticFile(PJ[quien].img)} style={{ position: 'absolute', height: h, left: 540 - w / 2, top: PISO - h + 20 + salta, transformOrigin: '50% 100%',
        transform: `translateX(${(1 - s) * (i % 2 ? 1100 : -1100)}px) scaleY(${1 + resp}) ${tiembla}` }} />
      {quien === 'paco' && <Lata x={760} y={PISO - 230} />}
      {quien === 'lapija' && <div style={{ position: 'absolute', left: 760, top: 1000, display: 'flex', gap: 12 }}>
        {FILAS.slice(0, 3).map(([n, col]) => <div key={n} style={{ width: 70, height: 70, borderRadius: 35, background: col, border: '6px solid #141414' }} />)}</div>}
      {quien === 'concha' && t >= TM.naranja - 0.6 && <Rodillo x={760} y={PISO - 520} rot={Math.sin(t * 6) * 18} />}
    </>
  );
};

const Subs: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const line = LINES.find((l) => t >= l.start && t < l.end + 0.15);
  if (!line || t >= TM.final) return null;
  const ws = line.words;
  const i = ws.findIndex((w, k) => t >= w.t && (k + 1 >= ws.length || t < ws[k + 1].t));
  if (i < 0) return null;
  let texto = ws[i].w, nombre = false;
  for (const n of line.nombres) {
    const p = n.split(' ');
    for (let s = Math.max(0, i - p.length + 1); s <= i; s++)
      if (ws.slice(s, s + p.length).map((w) => w.w.replace(/[¿?.,¡!:…]/g, '')).join(' ') === n) { texto = n; nombre = true; }
  }
  const shake = nombre ? `translate(${Math.sin(f * 2.3) * 7}px, ${Math.cos(f * 2.9) * 6}px) rotate(${Math.sin(f * 1.9) * 2.5}deg)` : '';
  const pop = interpolate(t - ws[i].t, [0, 0.08], [0.85, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 1520, width: '100%', textAlign: 'center', ...txt(nombre ? 108 : 100, nombre ? C.amarillo : '#fff'),
      transform: `scale(${pop}) ${shake}`, letterSpacing: -1, padding: '0 40px' }}>{texto}</div>
  );
};

const Final: React.FC<{ t: number }> = ({ t }) => {
  if (t < TM.final) return null;
  const s = spring({ frame: (t - TM.final) * FPS, fps: FPS, config: { damping: 11 } });
  const op: [string, string, string][] = [['A', 'BLANCO', '#ffffff'], ['B', 'GRIS', '#9e9e9e'], ['C', 'VERDE AGUA', '#8fd3c1'], ['D', 'NARANJA', C.naranja]];
  return (
    <AbsoluteFill style={{ background: `rgba(20,10,35,${0.85 * Math.min(1, s)})`, alignItems: 'center' }}>
      <div style={{ marginTop: 250, transform: `scale(${s})`, textAlign: 'center' }}>
        <div style={txt(96, '#fff')}>¿VOS QUÉ COLOR</div>
        <div style={txt(110, C.amarillo)}>VOTABAS?</div>
      </div>
      <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 22, width: 860 }}>
        {op.map(([l, n, col], k) => {
          const sk = spring({ frame: Math.max(0, (t - TM.final - 0.2 - k * 0.15) * FPS), fps: FPS, config: { damping: 10 } });
          return (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 26, background: '#fff', borderRadius: 26, padding: '14px 28px', border: '8px solid #141414', transform: `translateX(${(1 - sk) * 1100}px)` }}>
              <div style={{ ...txt(80, '#3d2a5c', 0), width: 64 }}>{l}</div>
              <div style={{ width: 100, height: 100, borderRadius: 16, background: col, border: '6px solid #141414' }} />
              <div style={{ fontFamily: 'Poppins', fontWeight: 900, fontSize: 60, color: C.tinta }}>{n}</div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 44, ...txt(64, '#fff', 10), opacity: Math.min(1, Math.max(0, (t - TM.final - 1) * 3)) }}>Comentá la letra 👇</div>
    </AbsoluteFill>
  );
};

const useFuentes = () => {
  const [ok, setOk] = React.useState(false); const [h] = React.useState(() => delayRender('fuentes'));
  React.useEffect(() => { Promise.all([600, 700, 900].map((w) => document.fonts.load(`${w} 40px Poppins`, 'Añ0¿°'))).then(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok;
};

const Escena: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const tiembla = t >= TM.concha[0] && t < L('N13').start ? `translate(${Math.sin(f * 2.1) * 12}px, ${Math.cos(f * 2.7) * 10}px)` : ''; // regla: Concha → tiembla el plano
  return (
    <AbsoluteFill style={{ transform: tiembla }}>
      <Hall t={t} />
      <Centro t={t} />
      <Cartelera t={t} />
    </AbsoluteFill>
  );
};

const Reel: React.FC = () => {
  const ok = useFuentes();
  const t = useCurrentFrame() / FPS;
  if (!ok) return null;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Escena t={t} />
      <Final t={t} />
      <Subs t={t} />
      {TM.etiqueta && <div style={{ position: 'absolute', top: 40, right: 40, fontFamily: 'Poppins', fontWeight: 700, fontSize: 34, color: '#fff', background: C.rojo, padding: '8px 22px', borderRadius: 12 }}>{TM.etiqueta}</div>}
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};

// ---------- portada: Concha con el rodillo, la cartelera con NARANJA
const Portada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return null;
  return (
    <AbsoluteFill>
      <Escena t={TM.naranja + 0.7} />
      <div style={{ position: 'absolute', top: 1500, left: 0, right: 0, textAlign: 'center', background: '#3d2a5c', padding: '26px 0 34px', boxShadow: '0 8px 20px #0006' }}>
        <div style={txt(92, '#fff', 14)}>¿DE QUÉ COLOR</div>
        <div style={txt(92, C.amarillo, 14)}>PINTAMOS EL HALL?</div>
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition id="R02" component={Reel} durationInFrames={Math.ceil(DUR * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
