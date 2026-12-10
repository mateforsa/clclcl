import React from 'react';
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, interpolate, spring, continueRender, delayRender } from 'remotion';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/900.css';
import timing from './public/timing.json';

// Reel de prueba 1 · "Tipos de vecinos en el grupo del edificio" — pantalla de chat (app inventada, sin marcas reales)
const FPS = 30;
type Word = { w: string; t: number };
type Line = { id: string; quien: string; nombres: string[]; start: number; end: number; words: Word[] };
type Msg = { t: number; de: string; tipo: 'texto' | 'foto' | 'audio' | 'sticker' | 'escribiendo' | 'sistema'; texto: string; hora: string; play?: number[]; rafaga?: boolean };
const TM = timing as any;
const LINES = TM.lines as Line[];
const MSGS = TM.mensajes as Msg[];
const DUR = TM.duration as number;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const palabraT = (id: string, p: string) => L(id).words.find((w) => w.w.replace(/[¿?.,¡!:…]/g, '').toLowerCase().startsWith(p.toLowerCase()))?.t ?? L(id).start;

const C = { fondo: '#ece3d3', barra: '#3d2a5c', burbuja: '#ffffff', tinta: '#141414', gris: '#8a8a8a', amarillo: '#ffd60a', rojo: '#d62828' };
const txt = (size: number, color = '#fff', stroke = 14): React.CSSProperties => ({ fontFamily: 'Poppins', fontWeight: 900, fontSize: size, color, WebkitTextStroke: `${stroke}px #000`, paintOrder: 'stroke fill', lineHeight: 1.05 });
const GENTE: Record<string, { img: string; color: string; cara?: string }> = {
  'Rosa Melpito': { img: 'rosa_melpito_6A_v2.png', color: '#c2185b' },
  'Dolores Delano': { img: 'dolores_delano_3B_v2.png', color: '#1e6fd9' },
  'Paco Gerte': { img: 'paco_gerte_PB_v2.png', color: '#2e7d32' },
  'Jorge Nitales': { img: 'jorge_nitales_administracion_v2.png', color: '#6a1b9a' },
  'Concha Tumadre': { img: 'concha_tumadre_4A_v2.png', color: '#d84315', cara: '50% 24%' },
};
const CHAT_ABAJO = 1120, CHAT_ARRIBA = 330, ANCHO = 760, POR_LINEA = 27;

const Avatar: React.FC<{ quien: string; size?: number }> = ({ quien, size = 84 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, border: '4px solid #fff', boxShadow: '0 2px 6px #0003',
    backgroundColor: '#bfe3f2', backgroundImage: `url(${staticFile(GENTE[quien].img)})`, backgroundSize: '210%', backgroundPosition: GENTE[quien].cara ?? '50% 6%', backgroundRepeat: 'no-repeat' }} />
);

const lineasDe = (s: string) => s.split('\n').reduce((a, p) => a + Math.max(1, Math.ceil(p.length / POR_LINEA)), 0);
const alto = (m: Msg) => {
  if (m.tipo === 'sistema') return 86;
  if (m.tipo === 'foto') return 640;
  if (m.tipo === 'audio') return 220;
  if (m.tipo === 'sticker') return 230;
  if (m.tipo === 'escribiendo') return 150;
  return 70 + lineasDe(m.texto) * 52 + 50;
};

// ---------- burbuja
const Burbuja: React.FC<{ m: Msg; t: number }> = ({ m, t }) => {
  const f = useCurrentFrame();
  if (m.tipo === 'sistema') return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff3c4', color: '#5b4a00', fontFamily: 'Poppins', fontWeight: 700, fontSize: 34, padding: '14px 30px', borderRadius: 18, boxShadow: '0 1px 3px #0002' }}>{m.texto}</div>
    </div>
  );
  const g = GENTE[m.de];
  const concha = m.de === 'Concha Tumadre';
  const tiembla = concha ? `translate(${Math.sin(f * 2.1) * 5}px, ${Math.cos(f * 2.7) * 4}px)` : '';
  let cuerpo: React.ReactNode = null;
  if (m.tipo === 'texto') cuerpo = <div style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 42, lineHeight: '52px', color: C.tinta, whiteSpace: 'pre-wrap', maxWidth: ANCHO - 60 }}>{m.texto}</div>;
  if (m.tipo === 'sticker') cuerpo = <div style={{ fontSize: 150, lineHeight: '170px', transform: `rotate(${Math.sin(f * 0.25) * 8}deg)` }}>👍</div>;
  if (m.tipo === 'escribiendo') cuerpo = (
    <div style={{ display: 'flex', gap: 14, padding: '18px 10px' }}>
      {[0, 1, 2].map((k) => <div key={k} style={{ width: 22, height: 22, borderRadius: 11, background: C.gris, transform: `translateY(${Math.sin(f * 0.5 - k) * 8}px)` }} />)}
    </div>
  );
  if (m.tipo === 'audio') {
    const [a, b] = m.play!;
    const seg = Math.max(0, Math.min(t, b) - a);
    const prog = t >= a ? seg / 252 : 0;
    const sonando = t >= a && t < b;
    cuerpo = (
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, width: 680 }}>
        <div style={{ width: 0, height: 0, borderTop: '28px solid transparent', borderBottom: '28px solid transparent', borderLeft: `44px solid ${sonando ? g.color : C.gris}` }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6, height: 90 }}>
          {Array.from({ length: 24 }).map((_, i) => {
            const h = 18 + Math.abs(Math.sin(i * 1.7) * 50) + (sonando && Math.abs(i / 24 - prog) < 0.05 ? 20 : 0);
            return <div key={i} style={{ width: 8, height: h, borderRadius: 4, background: i / 24 <= prog + 0.01 && t >= a ? g.color : '#c8c8c8' }} />;
          })}
        </div>
        <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 34, color: C.gris, whiteSpace: 'nowrap' }}>{t >= a ? `0:0${Math.floor(seg)}` : ''} / {m.texto}</div>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, transform: tiembla }}>
      <Avatar quien={m.de} />
      <div style={{ background: m.tipo === 'sticker' ? 'transparent' : C.burbuja, borderRadius: '28px 28px 28px 6px', padding: m.tipo === 'sticker' ? 0 : '16px 26px 12px', maxWidth: ANCHO, boxShadow: m.tipo === 'sticker' ? 'none' : '0 2px 4px #0002' }}>
        {m.tipo !== 'sticker' && <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 32, color: g.color, marginBottom: 4 }}>{m.de}</div>}
        {cuerpo}
        {m.tipo !== 'sticker' && m.tipo !== 'escribiendo' && <div style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 26, color: C.gris, textAlign: 'right' }}>{m.hora}</div>}
      </div>
    </div>
  );
};

// ---------- pantalla del chat
const Chat: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const concha = MSGS.find((m) => m.tipo === 'texto' && m.de === 'Concha Tumadre')!;
  const visibles = MSGS.filter((m) => m.t <= t && !(m.tipo === 'escribiendo' && t >= concha.t));
  const ult = visibles[visibles.length - 1];
  const s = ult && ult.t > 0 ? spring({ frame: (t - ult.t) * FPS, fps: FPS, config: { damping: 14, mass: 0.6 } }) : 1;
  let y = CHAT_ABAJO + (ult ? (1 - s) * (alto(ult) + 18) : 0);
  const pos = [...visibles].reverse().map((m) => { y -= alto(m) + 18; return { m, y }; }).filter((p) => p.y + alto(p.m) > CHAT_ARRIBA - 150);
  const escribiendo = visibles.some((m) => m.tipo === 'escribiendo');
  const fuera = visibles.filter((m) => m.tipo === 'sistema').length;
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: 0.08 }}>
        {Array.from({ length: 40 }).map((_, i) => <text key={i} x={(i * 263) % 1080} y={(i * 157) % 1300 + 200} fontSize={60}>{['🏢', '🔑', '🧉', '🐈', '💸'][i % 5]}</text>)}
      </svg>
      {pos.map(({ m, y: yy }) => (
        <div key={m.t + m.de + m.texto} style={{ position: 'absolute', left: 30, right: 30, top: yy, opacity: m === ult ? interpolate(s, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }) : 1 }}>
          <Burbuja m={m} t={t} />
        </div>
      ))}
      <div style={{ position: 'absolute', top: 190, left: 0, right: 0, height: 180, background: `linear-gradient(${C.fondo} 75%, ${C.fondo}00)` }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 200, background: C.barra, display: 'flex', alignItems: 'center', gap: 24, padding: '40px 30px 0', boxShadow: '0 3px 8px #0004' }}>
        <div style={{ color: '#fff', fontSize: 60, fontFamily: 'Poppins', fontWeight: 700 }}>‹</div>
        <div style={{ width: 100, height: 100, borderRadius: 50, background: '#f2d16b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60 }}>🏢</div>
        <div style={{ flex: 1 }}>
          <div style={{ color: '#fff', fontFamily: 'Poppins', fontWeight: 700, fontSize: 44 }}>Consorcio Torre Molla 🏢</div>
          <div style={{ color: escribiendo ? '#9ef0b0' : fuera ? '#ffb3b3' : '#d8cbe8', fontFamily: 'Poppins', fontWeight: 600, fontSize: 30 }}>
            {escribiendo ? 'Concha Tumadre está escribiendo…' : `${26 - fuera} participantes`}</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1330, left: 24, right: 24, height: 100, display: 'flex', gap: 18 }}>
        <div style={{ flex: 1, background: '#fff', borderRadius: 50, fontFamily: 'Poppins', fontWeight: 600, fontSize: 36, color: '#aaa', display: 'flex', alignItems: 'center', paddingLeft: 40 }}>Escribí un mensaje</div>
        <div style={{ width: 100, height: 100, borderRadius: 50, background: C.barra, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50 }}>🎤</div>
      </div>
      <div style={{ position: 'absolute', top: 1460, left: 0, right: 0, bottom: 0, background: '#d4d0cb', display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 12, padding: 24 }}>
        {'QWERTYUIOPASDFGHJKLÑZXCVBNM'.split('').map((k, i) => (
          <div key={k} style={{ background: '#fff', borderRadius: 12, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Poppins', fontWeight: 600, fontSize: 40, color: '#444',
            opacity: escribiendo && Math.floor(f / 4) % 27 === i ? 0.4 : 1 }}>{k}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- cartel del tipo de vecino (número + descripción), arriba del chat
const Tipo: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const tipos = TM.tipos as [number, string, number][];
  const act = [...tipos].reverse().find(([, , t0]) => t >= t0);
  if (!act || t >= TM.final) return null;
  const [n, texto, t0] = act;
  const s = spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: 10 } });
  const tiembla = n === 5 && t >= TM.concha[0] && t < TM.concha[1] ? `translate(${Math.sin(f * 2.1) * 6}px, ${Math.cos(f * 2.7) * 5}px)` : '';
  return (
    <div style={{ position: 'absolute', top: 222, left: 30, right: 30, display: 'flex', alignItems: 'center', gap: 20, transform: `translateX(${(1 - s) * -1100}px) ${tiembla}` }}>
      <div style={{ width: 120, height: 120, borderRadius: 60, background: C.amarillo, border: '8px solid #141414', display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt(84, C.tinta, 0), flexShrink: 0 }}>{n}</div>
      <div style={{ background: '#141414', color: '#fff', fontFamily: 'Poppins', fontWeight: 900, fontSize: 44, lineHeight: 1.1, padding: '14px 26px', borderRadius: 20 }}>{texto}</div>
    </div>
  );
};

// ---------- gancho: título sobre el chat
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const a = L('N01').start, b = L('N02').start;
  if (t >= b) return null;
  const s = spring({ frame: Math.max(0, t - a) * FPS, fps: FPS, config: { damping: 10 } });
  return (
    <AbsoluteFill style={{ background: 'rgba(20,10,35,0.55)', alignItems: 'center' }}>
      <div style={{ marginTop: 360, transform: `scale(${s}) rotate(-3deg)`, textAlign: 'center', background: C.barra, padding: '40px 50px', borderRadius: 30, border: '10px solid #141414' }}>
        <div style={txt(100, '#fff')}>TIPOS DE</div>
        <div style={txt(100, '#fff')}>VECINOS EN</div>
        <div style={txt(100, C.amarillo)}>EL GRUPO DEL</div>
        <div style={txt(100, C.amarillo)}>EDIFICIO</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- final: ¿y vos cuál sos?
const Final: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  if (t < TM.final) return null;
  const s = spring({ frame: (t - TM.final) * FPS, fps: FPS, config: { damping: 11 } });
  const op: [string, string, string][] = [['1', 'Rosa Melpito', 'audios de 4 min'], ['2', 'Dolores Delano', 'pregunta de nuevo'], ['3', 'Paco Gerte', 'pulgar 👍'],
    ['4', 'Jorge Nitales', 'solo cobra'], ['5', 'Concha Tumadre', 'nunca escribe']];
  return (
    <AbsoluteFill style={{ background: `rgba(20,10,35,${0.85 * Math.min(1, s)})`, alignItems: 'center' }}>
      <div style={{ marginTop: 220, transform: `scale(${s})`, textAlign: 'center' }}>
        <div style={txt(96, '#fff')}>¿Y VOS</div>
        <div style={txt(96, C.amarillo)}>CUÁL SOS?</div>
      </div>
      <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 18, width: 940 }}>
        {op.map(([n, quien, que], k) => {
          const sk = spring({ frame: Math.max(0, (t - TM.final - 0.2 - k * 0.15) * FPS), fps: FPS, config: { damping: 10 } });
          const tiembla = quien === 'Concha Tumadre' ? `translate(${Math.sin(f * 2.1) * 6}px, ${Math.cos(f * 2.7) * 5}px)` : '';
          return (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 22, background: '#fff', borderRadius: 26, padding: '10px 24px', border: '7px solid #141414', transform: `translateX(${(1 - sk) * 1100}px) ${tiembla}` }}>
              <div style={{ ...txt(76, C.barra, 0), width: 56 }}>{n}</div>
              <Avatar quien={quien} size={104} />
              <div>
                <div style={{ fontFamily: 'Poppins', fontWeight: 900, fontSize: 46, color: C.tinta, lineHeight: 1.1 }}>{quien}</div>
                <div style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 34, color: C.gris, lineHeight: 1.1 }}>{que}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 40, ...txt(64, '#fff', 10), opacity: Math.min(1, Math.max(0, (t - TM.final - 1) * 3)) }}>Comentá el número 👇</div>
    </AbsoluteFill>
  );
};

const Subs: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const line = LINES.find((l) => t >= l.start && t < l.end + 0.15);
  if (!line || t >= TM.final || t < L('N02').start) return null;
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
  const f = useCurrentFrame(); const t = f / FPS;
  if (!ok) return null;
  const concha = t >= TM.concha[0] && t < TM.concha[1]; // regla: cuando nombran a Concha, tiembla el plano
  const tiembla = concha ? `translate(${Math.sin(f * 2.1) * 12}px, ${Math.cos(f * 2.7) * 10}px)` : '';
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <AbsoluteFill style={{ transform: tiembla }}><Chat t={t} /></AbsoluteFill>
      <Tipo t={t} />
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
      <Chat t={L('N07').end + 0.5} />
      <AbsoluteFill style={{ background: 'rgba(20,10,35,0.45)' }} />
      <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', background: C.barra, padding: '30px 0 40px', boxShadow: '0 8px 20px #0006', transform: 'rotate(-3deg)' }}>
        <div style={txt(110, '#fff', 16)}>TIPOS DE VECINOS</div>
        <div style={txt(110, C.amarillo, 16)}>EN EL GRUPO</div>
        <div style={txt(70, '#fff', 12)}>¿cuál sos vos?</div>
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition id="R01" component={Reel} durationInFrames={Math.ceil(DUR * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
