import React from 'react';
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, interpolate, spring, continueRender, delayRender } from 'remotion';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/900.css';
import timing from './public/timing.json';

// Episodio 3 · "El grupo del edificio" — todo pasa en la pantalla de un chat (app inventada, sin marcas reales)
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
  'Elsa Capunta': { img: 'elsa_capunta_PBB_v2.png', color: '#b8860b' },
  'Concha Tumadre': { img: 'concha_tumadre_4A_v2.png', color: '#d84315', cara: '50% 24%' },
};
const CHAT_ABAJO = 1120, CHAT_ARRIBA = 215, ANCHO = 760, POR_LINEA = 27;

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

// ---------- foto que manda Rosa: la bolsa en el palier
const FotoBolsa: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={620} height={420} viewBox="0 0 620 420" style={{ borderRadius: 18, display: 'block' }}>
      <rect width={620} height={420} fill="#d8cfb4" />
      <rect x={0} y={300} width={620} height={120} fill="#9a8f7a" />
      {Array.from({ length: 7 }).map((_, i) => <line key={i} x1={i * 100} y1={300} x2={i * 100 - 60} y2={420} stroke="#7d7462" strokeWidth={4} />)}
      <rect x={380} y={40} width={180} height={270} fill="#7a5130" stroke={C.tinta} strokeWidth={6} />
      <rect x={430} y={70} width={80} height={44} rx={6} fill="#fff" stroke={C.tinta} strokeWidth={4} />
      <text x={470} y={104} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={30} fill={C.tinta}>6°</text>
      <circle cx={540} cy={180} r={9} fill={C.amarillo} />
      <path d="M130 330 Q110 200 190 190 L215 150 L240 190 Q330 200 300 330 Z" fill="#1d1d1d" stroke="#000" strokeWidth={5} />
      <path d="M200 160 Q215 135 232 160" stroke="#1d1d1d" strokeWidth={14} fill="none" />
      <path d="M160 250 Q190 230 220 255" stroke="#3a3a3a" strokeWidth={6} fill="none" />
      <ellipse cx={215} cy={340} rx={110} ry={14} fill="#5d5440" opacity={0.6} />
      {[0, 1, 2].map((k) => <circle key={k} cx={215 + Math.sin(f * 0.3 + k * 2) * 70} cy={120 + Math.cos(f * 0.37 + k) * 30} r={6} fill="#000" />)}
    </svg>
  );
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
  if (m.tipo === 'foto') cuerpo = <><FotoBolsa /><div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 42, marginTop: 10 }}>{m.texto}</div></>;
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
  const pos = [...visibles].reverse().map((m) => { y -= alto(m) + 18; return { m, y }; }).filter((p) => p.y + alto(p.m) > CHAT_ARRIBA - 50);
  const escribiendo = visibles.some((m) => m.tipo === 'escribiendo');
  const salio = t >= MSGS.find((m) => m.tipo === 'sistema')!.t;
  const sinLeer = t >= TM.sinLeer;
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      {/* dibujitos del fondo */}
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: 0.08 }}>
        {Array.from({ length: 40 }).map((_, i) => <text key={i} x={(i * 263) % 1080} y={(i * 157) % 1300 + 200} fontSize={60}>{['🏢', '🔑', '🧉', '🐈', '💸'][i % 5]}</text>)}
      </svg>
      {pos.map(({ m, y: yy }) => (
        <div key={m.t + m.de + m.texto} style={{ position: 'absolute', left: 30, right: 30, top: yy, opacity: m === ult ? interpolate(s, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }) : 1 }}>
          <Burbuja m={m} t={t} />
        </div>
      ))}
      {/* barra de arriba */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 200, background: C.barra, display: 'flex', alignItems: 'center', gap: 24, padding: '40px 30px 0', boxShadow: '0 3px 8px #0004' }}>
        <div style={{ color: '#fff', fontSize: 60, fontFamily: 'Poppins', fontWeight: 700 }}>‹</div>
        <div style={{ width: 100, height: 100, borderRadius: 50, background: '#f2d16b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60 }}>🏢</div>
        <div style={{ flex: 1 }}>
          <div style={{ color: '#fff', fontFamily: 'Poppins', fontWeight: 700, fontSize: 44 }}>Consorcio Torre Molla 🏢</div>
          <div style={{ color: escribiendo ? '#9ef0b0' : '#d8cbe8', fontFamily: 'Poppins', fontWeight: 600, fontSize: 30 }}>
            {escribiendo ? 'Concha Tumadre está escribiendo…' : `${salio ? 25 : 26} participantes`}</div>
        </div>
        {sinLeer && <div style={{ background: C.rojo, color: '#fff', fontFamily: 'Poppins', fontWeight: 900, fontSize: 40, borderRadius: 40, padding: '6px 22px', transform: `scale(${spring({ frame: (t - TM.sinLeer) * FPS, fps: FPS, config: { damping: 7 } })})` }}>180</div>}
      </div>
      {/* barra para escribir + teclado (abajo lo tapa Instagram) */}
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
      {sinLeer && (
        <div style={{ position: 'absolute', top: 260, width: '100%', display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.rojo, color: '#fff', fontFamily: 'Poppins', fontWeight: 900, fontSize: 52, padding: '16px 44px', borderRadius: 50, boxShadow: '0 4px 12px #0005',
            transform: `scale(${spring({ frame: (t - TM.sinLeer) * FPS, fps: FPS, config: { damping: 8 } })})` }}>180 MENSAJES SIN LEER</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- gancho: menú de silenciar
const Silenciar: React.FC<{ t: number }> = ({ t }) => {
  const a = L('N01').start, b = L('N02').start;
  if (t < a || t >= b) return null;
  const s = spring({ frame: (t - a) * FPS, fps: FPS, config: { damping: 12 } });
  const tSello = palabraT('N01', 'puede');
  const sello = t >= tSello ? spring({ frame: (t - tSello) * FPS, fps: FPS, config: { damping: 8 } }) : 0;
  const tSiempre = palabraT('N01', 'Consorcio');
  return (
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * s})`, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ transform: `scale(${s})`, width: 820, background: '#fff', borderRadius: 30, padding: '40px 50px', boxShadow: '0 10px 30px #0006', marginTop: -300 }}>
        <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 46, marginBottom: 20 }}>🔕 Silenciar notificaciones</div>
        {['8 horas', '1 semana', 'Siempre'].map((o) => (
          <div key={o} style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '18px 0', fontFamily: 'Poppins', fontWeight: 600, fontSize: 44 }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, border: `6px solid ${C.barra}`, background: o === 'Siempre' && t >= tSiempre ? C.barra : '#fff' }} />{o}
          </div>
        ))}
        <div style={{ position: 'relative', height: 0 }}>
          {sello > 0 && <div style={{ position: 'absolute', top: -300, left: 40, transform: `rotate(-14deg) scale(${2.2 - sello * 1.2})`, opacity: Math.min(1, sello * 2),
            border: `12px solid ${C.rojo}`, borderRadius: 20, padding: '10px 30px', ...txt(96, C.rojo, 0), background: '#ffffffd0' }}>NO SE PUEDE</div>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- cartel de votación
const Voto: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  if (t < TM.voto) return null;
  const s = spring({ frame: (t - TM.voto) * FPS, fps: FPS, config: { damping: 11 } });
  const op: [string, string][] = [['A', 'Dolores Delano'], ['B', 'Paco Gerte'], ['C', 'Concha Tumadre']];
  return (
    <AbsoluteFill style={{ background: `rgba(20,10,35,${0.82 * Math.min(1, s)})`, alignItems: 'center' }}>
      <div style={{ marginTop: 230, transform: `scale(${s})`, textAlign: 'center' }}>
        <div style={txt(92, '#fff')}>¿QUIÉN DEJÓ</div>
        <div style={txt(92, C.amarillo)}>LA BASURA?</div>
      </div>
      <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 26, width: 900 }}>
        {op.map(([letra, quien], k) => {
          const sk = spring({ frame: Math.max(0, (t - TM.voto - 0.25 - k * 0.2) * FPS), fps: FPS, config: { damping: 10 } });
          const tiembla = quien === 'Concha Tumadre' ? `translate(${Math.sin(f * 2.1) * 6}px, ${Math.cos(f * 2.7) * 5}px)` : '';
          return (
            <div key={letra} style={{ display: 'flex', alignItems: 'center', gap: 28, background: '#fff', borderRadius: 30, padding: '18px 30px', border: '8px solid #141414', transform: `translateX(${(1 - sk) * 1100}px) ${tiembla}` }}>
              <div style={{ ...txt(84, C.barra, 0), width: 70 }}>{letra}</div>
              <Avatar quien={quien} size={130} />
              <div style={{ fontFamily: 'Poppins', fontWeight: 900, fontSize: 56, color: C.tinta }}>{quien}</div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 50, ...txt(64, '#fff', 10), opacity: Math.min(1, Math.max(0, (t - TM.voto - 1) * 3)) }}>Comentá A, B o C 👇</div>
    </AbsoluteFill>
  );
};

// ---------- subtítulos (igual que los otros episodios)
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const line = LINES.find((l) => t >= l.start && t < l.end + 0.15);
  if (!line || t >= TM.voto) return null;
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

const Ep03: React.FC = () => {
  const ok = useFuentes();
  const f = useCurrentFrame(); const t = f / FPS;
  if (!ok) return null;
  const concha = t >= L('N11').start && t < L('N13').start; // regla: cuando aparece Concha, tiembla el plano
  const tiembla = concha ? `translate(${Math.sin(f * 2.1) * 12}px, ${Math.cos(f * 2.7) * 10}px)` : '';
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <AbsoluteFill style={{ transform: tiembla }}><Chat t={t} /></AbsoluteFill>
      <Silenciar t={t} />
      <Voto t={t} />
      <Subs t={t} />
      {TM.etiqueta && <div style={{ position: 'absolute', top: 40, right: 40, fontFamily: 'Poppins', fontWeight: 700, fontSize: 34, color: '#fff', background: C.rojo, padding: '8px 22px', borderRadius: 12 }}>{TM.etiqueta}</div>}
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};

// ---------- portada: el chat con el mensaje de Concha
const Portada: React.FC = () => {
  const ok = useFuentes();
  if (!ok) return null;
  const t = L('N11').start + 0.8;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: 'scale(1.45)', transformOrigin: '22% 62%' }}><Chat t={t} /></AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(#000b 0%, #0000 40%)' }} />
      <div style={{ position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', background: C.barra, padding: '30px 0 40px', boxShadow: '0 8px 20px #0006' }}>
        <div style={txt(120, '#fff', 16)}>EL GRUPO</div>
        <div style={txt(120, C.amarillo, 16)}>DEL EDIFICIO</div>
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition id="Ep03" component={Ep03} durationInFrames={Math.ceil(DUR * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
