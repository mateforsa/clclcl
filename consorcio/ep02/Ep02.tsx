import React from 'react';
import { AbsoluteFill, Audio, Img, Composition, staticFile, useCurrentFrame, interpolate, spring, continueRender, delayRender } from 'remotion';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/900.css';
import timing from './public/timing.json';

// Episodio 2 · "Ascensor o parrilla" (guion del dueño de la cuenta, narrador solo)
const FPS = 30;
type Word = { w: string; t: number };
type Line = { id: string; quien: string; texto: string; subs: string; nombres: string[]; start: number; end: number; words: Word[] };
const LINES = (timing as any).lines as Line[];
const DUR = (timing as any).duration as number;
const ETIQUETA = ((timing as any).etiqueta ?? '') as string;
const L = (id: string) => LINES.find((l) => l.id === id)!;
const enLinea = (t: number, id: string) => t >= L(id).start && t < (LINES[LINES.indexOf(L(id)) + 1]?.start ?? DUR + 1);
const palabraT = (id: string, empieza: string) => L(id).words.find((w) => w.w.replace(/[¿?.,¡!:…]/g, '').startsWith(empieza))?.t ?? L(id).start;

const C = { pared: '#cfe0c3', humedad: '#b7cba9', madera: '#9c6b3f', maderaO: '#7a5130', piso: '#6d6a63', tinta: '#141414', amarillo: '#ffd60a', rojo: '#d62828' };
const txt = (size: number, color = '#fff', stroke = 14): React.CSSProperties => ({ fontFamily: 'Poppins', fontWeight: 900, fontSize: size, color, WebkitTextStroke: `${stroke}px #000`, paintOrder: 'stroke fill', lineHeight: 1.02 });

// ---------- fondo: el SUM del edificio
const SUM: React.FC<{ puerta?: number }> = ({ puerta = 0 }) => {
  const f = useCurrentFrame();
  const tubo = Math.sin(f * 1.3) > 0.95 ? 0.5 : 1;
  return (
    <AbsoluteFill style={{ background: C.pared }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <ellipse cx={160} cy={520} rx={130} ry={80} fill={C.humedad} />
        <ellipse cx={700} cy={380} rx={90} ry={130} fill={C.humedad} opacity={0.7} />
        <rect x={300} y={70} width={480} height={34} rx={17} fill="#fffdf0" opacity={tubo} stroke={C.tinta} strokeWidth={8} />
        <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={(1 - tubo) * 0.15} />
        {/* pasacalle */}
        <path d="M60 170 Q540 250 1020 170 L1020 270 Q540 350 60 270 Z" fill="#fff" stroke={C.tinta} strokeWidth={8} />
        <text x={540} y={268} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={58} fill={C.tinta}>REUNIÓN DE CONSORCIO</text>
        {/* puerta del SUM (se abre hacia adentro) */}
        <rect x={800} y={560} width={240} height={700} fill={puerta > 0 ? '#fff6c8' : C.maderaO} stroke={C.tinta} strokeWidth={10} />
        <g transform={`translate(800 560) scale(${1 - puerta * 0.85} 1)`}>
          <rect x={0} y={0} width={240} height={700} fill={C.madera} stroke={C.tinta} strokeWidth={10} />
          <rect x={30} y={40} width={180} height={260} fill="none" stroke={C.maderaO} strokeWidth={10} />
          <circle cx={205} cy={380} r={14} fill={C.amarillo} stroke={C.tinta} strokeWidth={6} />
          <text x={120} y={200} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={70} fill="#fff" stroke={C.tinta} strokeWidth={4}>SUM</text>
        </g>
        {/* friso de madera y piso */}
        <rect x={0} y={1260} width={1080} height={300} fill={C.madera} stroke={C.tinta} strokeWidth={8} />
        {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={i * 135} y1={1260} x2={i * 135} y2={1560} stroke={C.maderaO} strokeWidth={6} />)}
        <rect x={0} y={1560} width={1080} height={360} fill={C.piso} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- personaje recortado: rebota cuando el narrador lo nombra
const Pj: React.FC<{ src: string; x: number; y: number; h: number; t0?: number; flip?: boolean; extra?: string }> = ({ src, x, y, h, t0, flip, extra = '' }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const pop = t0 !== undefined ? spring({ frame: Math.max(0, (t - t0) * FPS), fps: FPS, config: { damping: 9 } }) : 1;
  const resp = Math.sin(f * 0.08) * 0.012;
  return (
    <Img src={staticFile(src)} style={{ position: 'absolute', left: x, top: y, height: h, transformOrigin: '50% 100%',
      transform: `${flip ? 'scaleX(-1)' : ''} translateY(${(1 - pop) * 120}px) scaleY(${0.9 + pop * 0.1 + resp}) ${extra}` }} />
  );
};

// ---------- cartel de votación con palo
const Cartel: React.FC<{ texto: string; x: number; y: number; t0: number; color?: string; rot?: number }> = ({ texto, x, y, t0, color = '#fff', rot = -5 }) => {
  const t = useCurrentFrame() / FPS;
  if (t < t0) return null;
  const s = spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: 8 } });
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateY(${(1 - s) * 500}px) rotate(${rot + Math.sin(t * 5) * 2}deg)`, transformOrigin: '50% 100%' }}>
      <div style={{ width: 420, padding: '22px 16px', background: color, border: '10px solid #141414', borderRadius: 16, textAlign: 'center', ...txt(62, C.tinta, 0) }}>{texto}</div>
      <div style={{ width: 26, height: 300, background: '#c89b63', border: '8px solid #141414', margin: '-4px auto 0' }} />
    </div>
  );
};

// ---------- objetos
const Parrilla: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x, top: y }} width={420 * s} height={520 * s} viewBox="0 0 420 520">
      {[0, 1, 2].map((k) => <path key={k} d={`M${120 + k * 90} ${150 - ((f * 3 + k * 40) % 120)} q -30 -40 0 -80 q 30 -40 0 -80`} stroke="#9a9a9a" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.7} />)}
      <rect x={20} y={200} width={380} height={40} rx={8} fill="#555" stroke="#141414" strokeWidth={8} />
      {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={45 + i * 47} y1={200} x2={45 + i * 47} y2={240} stroke="#141414" strokeWidth={6} />)}
      <path d="M40 240 L380 240 L340 330 L80 330 Z" fill="#2b2b2b" stroke="#141414" strokeWidth={8} />
      {[0, 1, 2, 3].map((k) => <circle key={k} cx={110 + k * 65} cy={228 - Math.abs(Math.sin(f * 0.4 + k)) * 6} r={14} fill="#ff7b00" />)}
      <line x1={110} y1={330} x2={70} y2={510} stroke="#141414" strokeWidth={16} />
      <line x1={310} y1={330} x2={350} y2={510} stroke="#141414" strokeWidth={16} />
    </svg>
  );
};

const Ascensor: React.FC<{ t: number }> = ({ t }) => {
  const s = spring({ frame: (t - L('N02').start) * FPS, fps: FPS, config: { damping: 10 } });
  return (
    <AbsoluteFill style={{ background: '#d9d4c7' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect x={170} y={300} width={740} height={1120} fill="#8d939a" stroke="#141414" strokeWidth={12} />
        <rect x={200} y={330} width={330} height={1060} fill="#b6bcc3" stroke="#141414" strokeWidth={8} />
        <rect x={550} y={330} width={330} height={1060} fill="#b6bcc3" stroke="#141414" strokeWidth={8} />
        <rect x={430} y={190} width={220} height={90} rx={12} fill="#141414" />
        <text x={540} y={258} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={64} fill="#ff3b3b">--</text>
        {/* cinta de peligro en cruz */}
        <g transform="translate(540 860)">
          {[-28, 28].map((r) => <g key={r} transform={`rotate(${r})`}><rect x={-520} y={-40} width={1040} height={80} fill={C.amarillo} stroke="#141414" strokeWidth={6} />
            {Array.from({ length: 13 }).map((_, i) => <path key={i} d={`M${-520 + i * 80} 40 L${-480 + i * 80} -40 L${-440 + i * 80} -40 L${-480 + i * 80} 40 Z`} fill="#141414" />)}</g>)}
        </g>
        {/* telaraña */}
        <path d="M910 300 L780 300 M910 300 L910 430 M910 300 L800 410 M830 300 Q850 330 910 340 M870 300 Q880 320 910 380" stroke="#555" strokeWidth={4} fill="none" />
      </svg>
      <div style={{ position: 'absolute', top: 560, width: '100%', textAlign: 'center', transform: `scale(${s}) rotate(-6deg)` }}>
        <span style={{ display: 'inline-block', background: '#fff', border: '12px solid #141414', padding: '10px 50px', ...txt(150, C.rojo, 0) }}>NO ANDA</span>
      </div>
    </AbsoluteFill>
  );
};

const Alambre: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useCurrentFrame() / FPS;
  const p = interpolate(t - t0, [0, 1.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  let d = 'M600 900';
  for (let i = 0; i < 14; i++) d += ` q 40 ${i % 2 ? 60 : -60} 30 ${i % 2 ? 0 : 0} t 20 ${i % 2 ? -50 : 50}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1080} height={1920} viewBox="0 0 1080 1920">
      <g transform="translate(700 760) rotate(-10)">
        {Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={i * 12} cy={0} rx={120} ry={80} fill="none" stroke="#9aa3ab" strokeWidth={12} />)}
        {Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={i * 12} cy={0} rx={120} ry={80} fill="none" stroke="#141414" strokeWidth={3} />)}
      </g>
      <path d={d} stroke="#9aa3ab" strokeWidth={10} fill="none" strokeDasharray={2000} strokeDashoffset={2000 * (1 - p)} />
      <text x={760} y={640} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={70} fill="#fff" stroke="#141414" strokeWidth={14} paintOrder="stroke">ALAMBRE</text>
    </svg>
  );
};

const Resultado: React.FC<{ t: number }> = ({ t }) => {
  const filas: [string, string, string, number][] = [
    ['ASCENSOR', 'ROTO', '#141414', palabraT('N13', 'ascensor')],
    ['PARRILLA', 'DE CONCHA', '#141414', palabraT('N13', 'parrilla')],
    ['EXPENSAS', '+40%', C.rojo, palabraT('N13', '40')],
  ];
  return (
    <AbsoluteFill style={{ background: '#2f5d50', alignItems: 'center' }}>
      <div style={{ marginTop: 150, ...txt(96, C.amarillo, 14) }}>RESULTADO</div>
      <div style={{ marginTop: 40, width: 920, background: '#fff', border: '12px solid #141414', borderRadius: 24, padding: '30px 40px' }}>
        {filas.map(([a, b, col, t0]) => {
          const s = t >= t0 ? spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping: 9 } }) : 0;
          return (
            <div key={a} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '22px 0', borderBottom: '6px dashed #bbb', opacity: s > 0 ? 1 : 0.15 }}>
              <span style={txt(64, C.tinta, 0)}>{a}</span>
              <span style={{ ...txt(a === 'EXPENSAS' ? 104 : 64, col, 0), transform: `scale(${0.4 + s * 0.6})` }}>{b}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- subtítulos: una palabra por vez; los nombres completos, amarillos y con temblor
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const line = LINES.find((l) => t >= l.start && t < l.end + 0.15);
  if (!line) return null;
  const ws = line.words;
  const i = ws.findIndex((w, k) => t >= w.t && (k + 1 >= ws.length || t < ws[k + 1].t));
  if (i < 0) return null;
  let texto = ws[i].w, nombre = false;
  for (const n of line.nombres) {
    const p = n.split(' ');
    for (let s = Math.max(0, i - p.length + 1); s <= i; s++) {
      if (ws.slice(s, s + p.length).map((w) => w.w.replace(/[¿?.,¡!:…]/g, '')).join(' ') === n) { texto = n; nombre = true; }
    }
  }
  const shake = nombre ? `translate(${Math.sin(f * 2.3) * 7}px, ${Math.cos(f * 2.9) * 6}px) rotate(${Math.sin(f * 1.9) * 2.5}deg)` : '';
  const pop = interpolate(t - ws[i].t, [0, 0.08], [0.85, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 1180, width: '100%', textAlign: 'center', ...txt(nombre ? 112 : 104, nombre ? C.amarillo : '#fff'),
      transform: `scale(${pop}) ${shake}`, letterSpacing: -1, padding: '0 40px' }}>{texto}</div>
  );
};

// ---------- planos
const Hook: React.FC<{ t0: number }> = ({ t0 }) => (
  <><SUM />
    <Pj src="rosa_melpito_6A_v2.png" x={-90} y={640} h={980} t0={t0} extra="rotate(4deg)" />
    <Pj src="rosa_elorto_6B_v2.png" x={470} y={680} h={940} t0={t0 + 0.15} flip extra="rotate(4deg)" />
    <Parrilla x={330} y={900} s={0.9} />
    <Cartel texto="PRIMERO EL ASCENSOR" x={40} y={330} t0={t0 + 0.3} rot={-6} />
    <Cartel texto="SÍ A LA PARRILLA" x={610} y={370} t0={t0 + 0.45} color={C.amarillo} rot={6} /></>
);

const PrimerPlano: React.FC<{ src: string; t0: number; zoom?: number; children?: React.ReactNode }> = ({ src, t0, zoom = 1, children }) => (
  <><SUM />
    <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 55%' }}>
      <Pj src={src} x={540 - 380} y={560} h={1080} t0={t0} />
      {children}
    </AbsoluteFill></>
);

const Escena: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const z = (id: string, a = 1, b = 1.08) => interpolate(t, [L(id).start, L(id).end], [a, b], { extrapolateRight: 'clamp' });
  if (enLinea(t, 'N01')) return <Hook t0={L('N01').start} />;
  if (enLinea(t, 'N02')) return <Ascensor t={t} />;
  if (enLinea(t, 'N03')) return (
    <><SUM />
      <Pj src="jorge_nitales_administracion_v2.png" x={140} y={560} h={1000} t0={palabraT('N03', 'Jorge')} />
      <svg style={{ position: 'absolute', left: 0, top: 1240 }} width={1080} height={400}><rect x={60} y={20} width={960} height={60} fill={C.madera} stroke={C.tinta} strokeWidth={8} /><rect x={110} y={80} width={30} height={300} fill={C.maderaO} /><rect x={940} y={80} width={30} height={300} fill={C.maderaO} /></svg>
      <svg style={{ position: 'absolute', left: 760, top: 1060, transform: `rotate(${t > palabraT('N03', 'llamó') ? Math.sin(f * 1.5) * 18 : 0}deg)`, transformOrigin: '50% 100%' }} width={200} height={200} viewBox="0 0 200 200">
        <rect x={88} y={10} width={24} height={60} rx={8} fill={C.maderaO} stroke={C.tinta} strokeWidth={6} />
        <path d="M40 170 Q40 70 100 70 Q160 70 160 170 Z" fill={C.amarillo} stroke={C.tinta} strokeWidth={8} />
        <rect x={25} y={165} width={150} height={22} rx={8} fill={C.amarillo} stroke={C.tinta} strokeWidth={8} />
      </svg></>
  );
  if (enLinea(t, 'N04')) return <PrimerPlano src="rosa_melpito_6A_v2.png" t0={palabraT('N04', 'Rosa')} zoom={z('N04')}><Cartel texto="PRIMERO EL ASCENSOR" x={560} y={330} t0={palabraT('N04', 'primero')} rot={6} /></PrimerPlano>;
  if (enLinea(t, 'N05')) return <PrimerPlano src="rosa_elorto_6B_v2.png" t0={palabraT('N05', 'Rosa')} zoom={z('N05')}><Cartel texto="SÍ A LA PARRILLA" x={40} y={330} t0={palabraT('N05', 'parrilla') - 0.25} color={C.amarillo} rot={-6} /></PrimerPlano>;
  if (enLinea(t, 'N06')) return <PrimerPlano src="rosa_lapija_6C_v2.png" t0={palabraT('N06', 'Rosa')} zoom={z('N06')}><Cartel texto="ME ABSTENGO" x={560} y={360} t0={palabraT('N06', 'abstuvo')} color="#e6e6e6" rot={4} /></PrimerPlano>;
  if (enLinea(t, 'N07')) return (
    <><PrimerPlano src="rosa_lapija_6C_v2.png" t0={-1} zoom={interpolate(t, [L('N07').start, L('N08').start], [1.15, 1.3])}><Cartel texto="ME ABSTENGO" x={560} y={360} t0={-1} color="#e6e6e6" rot={4} /></PrimerPlano>
      <AbsoluteFill style={{ background: '#000', opacity: 0.35 }} /></>
  );
  if (enLinea(t, 'N08')) return (
    <PrimerPlano src="dolores_delano_3B_v2.png" t0={L('N08').start} zoom={z('N08')}>
      {t > palabraT('N08', 'tres') && <div style={{ position: 'absolute', left: 520, top: 400, transform: 'rotate(8deg)', ...txt(96, '#fff') }}>3 PISOS</div>}
      {t > palabraT('N08', 'duele') && ['¡AY!', '¡AY!'].map((a, k) => <div key={k} style={{ position: 'absolute', left: k ? 90 : 700, top: k ? 640 : 700, transform: `rotate(${k ? -12 : 10}deg) scale(${1 + Math.abs(Math.sin(f * 0.5 + k)) * 0.15})`, ...txt(90, C.rojo, 12) }}>{a}</div>)}
    </PrimerPlano>
  );
  if (enLinea(t, 'N09')) return (
    <><SUM /><Pj src="paco_gerte_PB_v2.png" x={60} y={600} h={1000} t0={palabraT('N09', 'Paco')} />
      {t > palabraT('N09', 'alambre') - 0.3 && <Alambre t0={palabraT('N09', 'alambre') - 0.3} />}</>
  );
  if (enLinea(t, 'N10')) {
    const abre = interpolate(t, [palabraT('N10', 'se'), palabraT('N10', 'SUM') + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return <AbsoluteFill style={{ transform: `scale(${interpolate(t, [L('N10').start, L('N11').start], [1, 1.5])})`, transformOrigin: '85% 47%' }}><SUM puerta={abre} /></AbsoluteFill>;
  }
  // Concha: siempre con temblor (regla de la serie)
  const tiembla = `translate(${Math.sin(f * 2.1) * 14}px, ${Math.cos(f * 2.7) * 12}px) rotate(${Math.sin(f * 1.7) * 1.2}deg)`;
  if (enLinea(t, 'N11')) return (
    <AbsoluteFill style={{ transform: tiembla }}>
      <AbsoluteFill style={{ background: '#fff6c8' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #fffbe6 0%, #ffe680 45%, #b88a2a 100%)' }} />
      <Pj src="concha_tumadre_4A_v2.png" x={540 - 470} y={520} h={1170} t0={L('N11').start} />
    </AbsoluteFill>
  );
  if (enLinea(t, 'N12')) return (
    <AbsoluteFill style={{ transform: tiembla }}>
      <SUM puerta={1} />
      <Pj src="concha_tumadre_4A_v2.png" x={-50} y={560} h={1060} />
      {t > palabraT('N12', 'Traía') - 0.2 && <AbsoluteFill style={{ transform: `translateX(${interpolate(t, [palabraT('N12', 'Traía') - 0.2, palabraT('N12', 'Traía') + 0.3], [700, 0], { extrapolateRight: 'clamp' })}px)` }}><Parrilla x={560} y={760} s={1.2} /></AbsoluteFill>}
    </AbsoluteFill>
  );
  if (enLinea(t, 'N13')) return <Resultado t={t} />;
  if (enLinea(t, 'N14')) {
    const tConcha = palabraT('N14', 'Concha');
    return (
      <AbsoluteFill>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 540, height: 1920, background: '#f7a8c4', overflow: 'hidden' }}>
          <Pj src="rosa_melpito_6A_v2.png" x={-150} y={420} h={900} t0={palabraT('N14', 'Rosa')} />
        </div>
        <div style={{ position: 'absolute', left: 540, top: 0, width: 540, height: 1920, background: C.amarillo, overflow: 'hidden', transform: t > tConcha ? tiembla : '' }}>
          <Pj src="concha_tumadre_4A_v2.png" x={-200} y={400} h={920} t0={tConcha} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 16, height: 1920, marginLeft: 532, background: '#141414' }} />
        <div style={{ position: 'absolute', top: 160, width: '100%', textAlign: 'center', ...txt(200, '#fff', 18), transform: `scale(${1 + Math.abs(Math.sin(f * 0.3)) * 0.08})` }}>VS</div>
      </AbsoluteFill>
    );
  }
  return <Hook t0={L('N15').start - 0.4} />; // N15: vuelve al plano del principio (loop)
};

const Ep02: React.FC = () => {
  const [ok, setOk] = React.useState(false); const [h] = React.useState(() => delayRender('fuentes'));
  React.useEffect(() => { Promise.all([700, 900].map((w) => document.fonts.load(`${w} 40px Poppins`, 'Añ0¿°%'))).then(() => { setOk(true); continueRender(h); }); }, [h]);
  const t = useCurrentFrame() / FPS;
  if (!ok) return null;
  return (
    <AbsoluteFill style={{ background: C.pared }}>
      <Escena t={t} />
      <Subs t={t} />
      {ETIQUETA && <div style={{ position: 'absolute', top: 40, left: 40, fontFamily: 'Poppins', fontWeight: 700, fontSize: 34, color: '#fff', background: C.rojo, padding: '8px 22px', borderRadius: 12 }}>{ETIQUETA}</div>}
      <Audio src={staticFile('mix.wav')} />
    </AbsoluteFill>
  );
};

// ---------- portada
const Portada: React.FC = () => {
  const [ok, setOk] = React.useState(false); const [h] = React.useState(() => delayRender('fuentes'));
  React.useEffect(() => { Promise.all([700, 900].map((w) => document.fonts.load(`${w} 40px Poppins`, 'Añ0¿°'))).then(() => { setOk(true); continueRender(h); }); }, [h]);
  if (!ok) return null;
  return (
    <AbsoluteFill style={{ background: C.pared }}>
      <SUM />
      <Img src={staticFile('rosa_melpito_6A_v2.png')} style={{ position: 'absolute', left: -110, top: 760, height: 950, transform: 'rotate(5deg)' }} />
      <Img src={staticFile('concha_tumadre_4A_v2.png')} style={{ position: 'absolute', left: 430, top: 720, height: 1000, transform: 'scaleX(-1) rotate(4deg)' }} />
      <Parrilla x={340} y={1040} s={0.85} />
      <div style={{ position: 'absolute', top: 330, width: '100%', textAlign: 'center' }}>
        <div style={txt(140, '#fff', 16)}>¿ASCENSOR</div>
        <div style={txt(140, C.amarillo, 16)}>O PARRILLA?</div>
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition id="Ep02" component={Ep02} durationInFrames={Math.ceil(DUR * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
