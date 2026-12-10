import React from 'react';
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, interpolate, spring, continueRender, delayRender } from 'remotion';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/900.css';
import timing from './public/timing.json';

// Reel de prueba 3 · "La administración respondiendo tu reclamo" — chat privado (app inventada, sin marcas reales)
const FPS = 30;
type Word = { w: string; t: number };
type Line = { id: string; quien: string; nombres: string[]; start: number; end: number; words: Word[] };
type Msg = { t: number; de: string; tipo: 'texto' | 'foto' | 'audio' | 'sticker' | 'escribiendo' | 'sistema'; texto: string; hora: string; play?: number[]; yo?: boolean };
const TM = timing as any;
const LINES = TM.lines as Line[];
const MSGS = TM.mensajes as Msg[];
const DUR = TM.duration as number;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const palabraT = (id: string, p: string) => L(id).words.find((w) => w.w.replace(/[¿?.,¡!:…]/g, '').toLowerCase().startsWith(p.toLowerCase()))?.t ?? L(id).start;

const C = { fondo: '#ece3d3', barra: '#3d2a5c', burbuja: '#ffffff', tinta: '#141414', gris: '#8a8a8a', amarillo: '#ffd60a', rojo: '#d62828' };
const txt = (size: number, color = '#fff', stroke = 14): React.CSSProperties => ({ fontFamily: 'Poppins', fontWeight: 900, fontSize: size, color, WebkitTextStroke: `${stroke}px #000`, paintOrder: 'stroke fill', lineHeight: 1.05 });
const NITALES = 'jorge_nitales_administracion_v2.png';
const LILA = '#e4d7f7';
const ABAJO = 1110, ARRIBA = 210, ANCHO = 780, POR_LINEA = 28;
const lineasDe = (s: string) => s.split('\n').reduce((a, p) => a + Math.max(1, Math.ceil(p.length / POR_LINEA)), 0);
const alto = (m: Msg) => m.tipo === 'sistema' ? 90 : m.tipo === 'foto' ? 520 : 40 + lineasDe(m.texto) * 54 + 44;

const FotoAscensor: React.FC = () => (
  <svg width={440} height={470} viewBox="0 0 440 470" style={{ borderRadius: 18, display: 'block' }}>
    <rect width={440} height={470} fill="#cdbf9f" />
    <rect x={70} y={40} width={300} height={400} fill="#8d939a" stroke="#141414" strokeWidth={8} />
    <line x1={220} y1={40} x2={220} y2={440} stroke="#141414" strokeWidth={6} />
    <rect x={95} y={150} width={250} height={110} rx={8} fill="#fff" stroke="#141414" strokeWidth={6} transform="rotate(-6 220 205)" />
    <text x={220} y={196} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={34} fill="#d62828" transform="rotate(-6 220 205)">FUERA DE</text>
    <text x={220} y={238} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={34} fill="#d62828" transform="rotate(-6 220 205)">SERVICIO</text>
    <rect x={380} y={200} width={40} height={80} rx={8} fill="#555" />
    <circle cx={400} cy={225} r={9} fill="#d62828" /><circle cx={400} cy={256} r={9} fill="#333" />
  </svg>
);

const Burbuja: React.FC<{ m: Msg; t: number; visto: boolean }> = ({ m, t, visto }) => {
  if (m.tipo === 'sistema') {
    const salto = m.texto !== 'HOY';
    return (
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: salto ? C.amarillo : '#fff3c4', color: salto ? C.tinta : '#5b4a00', fontFamily: 'Poppins', fontWeight: salto ? 900 : 700, fontSize: salto ? 40 : 32, padding: '12px 30px', borderRadius: 18, border: salto ? '5px solid #141414' : 'none' }}>{m.texto}</div>
      </div>
    );
  }
  const yo = !!m.yo;
  const cuerpo = m.tipo === 'foto' ? <FotoAscensor /> :
    <div style={{ fontFamily: 'Poppins', fontWeight: yo && m.texto.startsWith('¡¡') ? 900 : 600, fontSize: 44, lineHeight: '54px', color: C.tinta, whiteSpace: 'pre-wrap', maxWidth: ANCHO - 60 }}>{m.texto}</div>;
  return (
    <div style={{ display: 'flex', justifyContent: yo ? 'flex-end' : 'flex-start' }}>
      <div style={{ background: yo ? LILA : '#fff', borderRadius: yo ? '28px 28px 6px 28px' : '28px 28px 28px 6px', padding: m.tipo === 'foto' ? 10 : '16px 26px 10px', maxWidth: ANCHO, boxShadow: '0 2px 4px #0002' }}>
        {cuerpo}
        <div style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 26, color: C.gris, textAlign: 'right', paddingRight: m.tipo === 'foto' ? 10 : 0 }}>
          {m.hora}{yo && <span style={{ color: visto ? '#2f8fe8' : C.gris, fontWeight: 700 }}> ✓✓</span>}</div>
      </div>
    </div>
  );
};

const Chat: React.FC<{ t: number }> = ({ t }) => {
  const visibles = MSGS.filter((m) => m.t <= t);
  const ult = visibles[visibles.length - 1];
  const s = ult && ult.t > 0 ? spring({ frame: (t - ult.t) * FPS, fps: FPS, config: { damping: 14, mass: 0.6 } }) : 1;
  let y = ABAJO + (ult ? (1 - s) * (alto(ult) + 20) : 0);
  const pos = [...visibles].reverse().map((m) => { y -= alto(m) + 20; return { m, y }; }).filter((p) => p.y + alto(p.m) > ARRIBA - 100);
  const ultN = [...visibles].reverse().find((m) => m.de === 'Jorge Nitales');
  const enLinea = ultN && t - ultN.t < 2.2;
  const estado = enLinea ? 'en línea' : visibles.length > 6 ? 'últ. vez hace 2 meses' : visibles.length > 4 ? 'últ. vez hace 3 semanas' : 'últ. vez hoy 06:12';
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: 0.08 }}>
        {Array.from({ length: 40 }).map((_, i) => <text key={i} x={(i * 263) % 1080} y={(i * 157) % 1300 + 200} fontSize={60}>{['🏢', '🔑', '🧾', '🛗', '💸'][i % 5]}</text>)}
      </svg>
      {pos.map(({ m, y: yy }) => {
        const vistoT = MSGS.find((x) => x.t > m.t && x.de === 'Jorge Nitales')?.t;
        return (
          <div key={m.t + m.texto + m.tipo} style={{ position: 'absolute', left: 30, right: 30, top: yy, opacity: m === ult ? interpolate(s, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }) : 1 }}>
            <Burbuja m={m} t={t} visto={(vistoT !== undefined && t >= vistoT - 0.6) || t - m.t > 1.2} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 200, background: C.barra, display: 'flex', alignItems: 'center', gap: 24, padding: '40px 30px 0', boxShadow: '0 3px 8px #0004' }}>
        <div style={{ color: '#fff', fontSize: 60, fontFamily: 'Poppins', fontWeight: 700 }}>‹</div>
        <div style={{ width: 100, height: 100, borderRadius: 50, border: '4px solid #fff', backgroundColor: '#bfe3f2', backgroundImage: `url(${staticFile(NITALES)})`, backgroundSize: '210%', backgroundPosition: '50% 6%', backgroundRepeat: 'no-repeat' }} />
        <div style={{ flex: 1 }}>
          <div style={{ color: '#fff', fontFamily: 'Poppins', fontWeight: 700, fontSize: 44 }}>Jorge Nitales · Adm.</div>
          <div style={{ color: enLinea ? '#9ef0b0' : '#d8cbe8', fontFamily: 'Poppins', fontWeight: 600, fontSize: 30 }}>{estado}</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1330, left: 24, right: 24, height: 100, display: 'flex', gap: 18 }}>
        <div style={{ flex: 1, background: '#fff', borderRadius: 50, fontFamily: 'Poppins', fontWeight: 600, fontSize: 36, color: '#aaa', display: 'flex', alignItems: 'center', paddingLeft: 40 }}>Escribí un mensaje</div>
        <div style={{ width: 100, height: 100, borderRadius: 50, background: C.barra, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50 }}>🎤</div>
      </div>
      <div style={{ position: 'absolute', top: 1460, left: 0, right: 0, bottom: 0, background: '#d4d0cb', display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 12, padding: 24 }}>
        {'QWERTYUIOPASDFGHJKLÑZXCVBNM'.split('').map((k) => (
          <div key={k} style={{ background: '#fff', borderRadius: 12, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Poppins', fontWeight: 600, fontSize: 40, color: '#444' }}>{k}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- salto de tiempo: hojas de calendario que vuelan
const Salto: React.FC<{ t: number }> = ({ t }) => {
  const s0 = (TM.saltos as number[][]).find(([a, b]) => t >= a && t < b);
  if (!s0) return null;
  const [a, b] = s0;
  const k = (t - a) / (b - a);
  const op = Math.min(1, k * 6, (1 - k) * 6);
  const texto = MSGS.find((m) => m.tipo === 'sistema' && Math.abs(m.t - a) < 0.01)!.texto;
  return (
    <AbsoluteFill style={{ background: `rgba(20,10,35,${0.8 * op})`, alignItems: 'center', justifyContent: 'center', opacity: op }}>
      <div style={{ position: 'relative', width: 420, height: 420, marginTop: -260 }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const v = Math.max(0, (t - a) * 3 - i * 0.35);
          return (
            <div key={i} style={{ position: 'absolute', inset: 0, background: '#fff', border: '10px solid #141414', borderRadius: 24, transform: `translate(${v * 700}px, ${-v * 300}px) rotate(${v * 50}deg)`, opacity: v > 1.5 ? 0 : 1, zIndex: 10 - i }}>
              <div style={{ height: 110, background: C.rojo, borderRadius: '12px 12px 0 0' }} />
              <div style={{ textAlign: 'center', ...txt(200, C.tinta, 0), lineHeight: '280px' }}>{[3, 9, 17, 24, 2, 11][i]}</div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 160, ...txt(110, C.amarillo, 16), transform: `rotate(-4deg)`, textAlign: 'center' }}>{texto}</div>
    </AbsoluteFill>
  );
};

const Sello: React.FC<{ t: number }> = ({ t }) => {
  if (t < TM.sello || t >= L('N10').start) return null;
  const s = spring({ frame: (t - TM.sello) * FPS, fps: FPS, config: { damping: 8 } });
  return (
    <div style={{ position: 'absolute', top: 330, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{ transform: `rotate(-12deg) scale(${2.2 - s * 1.2})`, opacity: Math.min(1, s * 2), border: `14px solid ${C.rojo}`, borderRadius: 24, padding: '6px 40px', background: '#ffffffd8', ...txt(170, C.rojo, 0) }}>+15%</div>
    </div>
  );
};

const Gancho: React.FC<{ t: number }> = ({ t }) => {
  if (t >= L('N02').start) return null;
  const s = spring({ frame: t * FPS, fps: FPS, config: { damping: 10 } });
  return (
    <AbsoluteFill style={{ background: 'rgba(20,10,35,0.55)', alignItems: 'center' }}>
      <div style={{ marginTop: 330, transform: `scale(${s}) rotate(-3deg)`, textAlign: 'center', background: C.barra, padding: '40px 50px', borderRadius: 30, border: '10px solid #141414' }}>
        <div style={txt(96, '#fff')}>LA ADMINISTRACIÓN</div>
        <div style={txt(96, '#fff')}>RESPONDIENDO</div>
        <div style={txt(110, C.amarillo)}>TU RECLAMO</div>
      </div>
    </AbsoluteFill>
  );
};

const Final: React.FC<{ t: number }> = ({ t }) => {
  if (t < TM.final) return null;
  const s = spring({ frame: (t - TM.final) * FPS, fps: FPS, config: { damping: 11 } });
  const s2 = spring({ frame: Math.max(0, t - TM.final - 1.3) * FPS, fps: FPS, config: { damping: 9 } });
  return (
    <AbsoluteFill style={{ background: `rgba(20,10,35,${0.85 * Math.min(1, s)})`, alignItems: 'center' }}>
      <div style={{ marginTop: 330, transform: `scale(${s})`, textAlign: 'center' }}>
        <div style={txt(92, '#fff')}>¿TU ADMINISTRACIÓN</div>
        <div style={txt(92, '#fff')}>TAMBIÉN</div>
        <div style={txt(110, C.amarillo)}>CONTESTA ASÍ?</div>
      </div>
      <div style={{ marginTop: 80, transform: `scale(${s2})`, background: '#fff', border: '8px solid #141414', borderRadius: 30, padding: '24px 40px', fontFamily: 'Poppins', fontWeight: 900, fontSize: 54, color: C.tinta }}>📤 Pasalo al grupo<br />de tu edificio</div>
    </AbsoluteFill>
  );
};

const Subs: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const line = LINES.find((l) => t >= l.start && t < l.end + 0.15);
  if (!line || t >= TM.final || (TM.saltos as number[][]).some(([a, b]) => t >= a && t < b)) return null;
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
    <div style={{ position: 'absolute', top: 1170, width: '100%', textAlign: 'center', ...txt(nombre ? 104 : 96, nombre ? C.amarillo : '#fff'),
      transform: `scale(${pop}) ${shake}`, letterSpacing: -1, padding: '0 40px' }}>{texto}</div>
  );
};


const useFuentes = () => {
  const [ok, setOk] = React.useState(false); const [h] = React.useState(() => delayRender('fuentes'));
  React.useEffect(() => { Promise.all([600, 700, 900].map((w) => document.fonts.load(`${w} 40px Poppins`, 'Añ0¿°'))).then(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok;
};

const Reel: React.FC = () => {
  const ok = useFuentes();
  const t = useCurrentFrame() / FPS;
  if (!ok) return null;
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <Chat t={t} />
      <Sello t={t} />
      <Salto t={t} />
      <Gancho t={t} />
      <Final t={t} />
      <Subs t={t} />
      {TM.etiqueta && <div style={{ position: 'absolute', top: 40, right: 40, fontFamily: 'Poppins', fontWeight: 700, fontSize: 34, color: '#fff', background: C.rojo, padding: '8px 22px', borderRadius: 12 }}>{TM.etiqueta}</div>}
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};

const Portada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return null;
  return (
    <AbsoluteFill>
      <Chat t={L('N11').end + 0.3} />
      <AbsoluteFill style={{ background: 'linear-gradient(#000c 0%, #0000 45%)' }} />
      <div style={{ position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center', background: C.barra, padding: '30px 0 40px', boxShadow: '0 8px 20px #0006' }}>
        <div style={txt(96, '#fff', 14)}>LA ADMINISTRACIÓN</div>
        <div style={txt(110, C.amarillo, 16)}>RESPONDIENDO</div>
        <div style={txt(110, C.amarillo, 16)}>TU RECLAMO</div>
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition id="R03" component={Reel} durationInFrames={Math.ceil(DUR * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
