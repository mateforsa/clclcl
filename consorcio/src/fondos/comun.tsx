import React from 'react';
import { random } from 'remotion';
import { FUENTE_MANO } from '../fuentes';
import { sombra } from '../personajes/Personaje';

export const W = 1080;
export const H = 1920;
export const NEGRO = '#161214';
export const OLF = 5; // contorno de fondos (un poco más fino que personajes)

// Cuánto se mueve cada capa con un paneo de -1..1 (en px a factor 1)
export const PANEO_PX = 140;

export const Capa: React.FC<{ factor: number; paneo: number; children: React.ReactNode }> = ({ factor, paneo, children }) => (
  <g transform={`translate(${-paneo * factor * PANEO_PX} 0)`}>{children}</g>
);

// ── patrones ──
export const PatronLadrillo: React.FC<{ id: string; color: string; junta: string; w?: number; h?: number }> = ({ id, color, junta, w = 64, h = 30 }) => (
  <pattern id={id} width={w} height={h * 2} patternUnits="userSpaceOnUse">
    <rect width={w} height={h * 2} fill={color} />
    <rect x={4} y={4} width={w / 2 - 8} height={h - 8} fill={sombra(color, 0.94)} />
    <rect x={w / 2 + 6} y={h + 4} width={w / 2 - 10} height={h - 8} fill={sombra(color, 1.06 > 1 ? 0.97 : 0.97)} />
    <path d={`M0 ${h} H${w} M0 ${h * 2} H${w} M${w / 2} 0 V${h} M0 ${h} V${h * 2} M${w} ${h} V${h * 2}`} stroke={junta} strokeWidth={3} />
  </pattern>
);

// ── cartel escrito a mano (cartón o papel pegado con cinta) ──
export const CartelMano: React.FC<{
  x: number; y: number; w: number; h: number; lineas: string[]; rot?: number;
  fondo?: string; tinta?: string; fs?: number; cinta?: boolean; frame?: number; vaiven?: number;
}> = ({ x, y, w, h, lineas, rot = 0, fondo = '#f5ecd2', tinta = '#c4161c', fs = 40, cinta = true, frame = 0, vaiven = 0 }) => {
  const r = rot + Math.sin(frame / 11 + x) * vaiven;
  return (
    <g transform={`rotate(${r} ${x + w / 2} ${y})`}>
      <rect x={x + 6} y={y + 8} width={w} height={h} fill="#000" opacity={0.18} />
      <rect x={x} y={y} width={w} height={h} fill={fondo} stroke={NEGRO} strokeWidth={4} />
      {lineas.map((l, i) => (
        <text key={i} x={x + w / 2} y={y + h / 2 + (i - (lineas.length - 1) / 2) * fs * 1.1 + fs * 0.36}
          textAnchor="middle" fontFamily={FUENTE_MANO} fontSize={fs} fill={tinta}>{l}</text>
      ))}
      {cinta && [x + 10, x + w - 54].map((cx, i) => (
        <rect key={i} x={cx} y={y - 12} width={44} height={22} fill="#f3e7a8" opacity={0.85} transform={`rotate(${i ? 12 : -12} ${cx + 22} ${y})`} />
      ))}
    </g>
  );
};

// ── silla plástica (monobloc), vista de frente ──
export const SillaPlastica: React.FC<{ x: number; y: number; s?: number; color?: string; rot?: number }> = ({ x, y, s = 1, color = '#f4f1ea', rot = 0 }) => {
  const sc = sombra(color, 0.82);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      {/* patas */}
      {[-1, 1].map((k) => (
        <path key={k} d={`M ${k * 62} -100 L ${k * 78} 0 L ${k * 60} 0 L ${k * 48} -96 Z`} fill={sc} stroke={NEGRO} strokeWidth={OLF} strokeLinejoin="round" />
      ))}
      {/* respaldo */}
      <path d="M -70 -110 L -76 -250 Q -78 -282 -46 -284 L 46 -284 Q 78 -282 76 -250 L 70 -110 Z" fill={color} stroke={NEGRO} strokeWidth={OLF} strokeLinejoin="round" />
      {[-30, -10, 10, 30].map((sx) => (
        <rect key={sx} x={sx - 5} y={-262} width={10} height={70} rx={5} fill={sc} stroke={NEGRO} strokeWidth={3} />
      ))}
      {/* asiento */}
      <path d="M -88 -120 Q 0 -140 88 -120 L 82 -92 Q 0 -104 -82 -92 Z" fill={color} stroke={NEGRO} strokeWidth={OLF} strokeLinejoin="round" />
      {/* apoyabrazos */}
      {[-1, 1].map((k) => (
        <path key={'a' + k} d={`M ${k * 74} -200 Q ${k * 100} -196 ${k * 96} -170 L ${k * 86} -118 L ${k * 72} -118 Z`} fill={color} stroke={NEGRO} strokeWidth={OLF} strokeLinejoin="round" />
      ))}
    </g>
  );
};

// ── nube ──
export const Nube: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -120 20 Q -130 -20 -80 -24 Q -70 -70 -20 -60 Q 10 -100 60 -66 Q 110 -74 112 -30 Q 150 -20 130 20 Z" fill="#ffffff" stroke={NEGRO} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -100 14 L 116 14" stroke="#d6eef8" strokeWidth={10} strokeLinecap="round" />
  </g>
);

// ── gota que cae en bucle (aire acondicionado) ──
export const Gota: React.FC<{ x: number; y: number; caida: number; frame: number; periodo?: number; fase?: number }> = ({ x, y, caida, frame, periodo = 34, fase = 0 }) => {
  const t = ((frame + fase) % periodo) / periodo;
  const dy = t < 0.35 ? 0 : ((t - 0.35) / 0.65) ** 2 * caida;
  const sc = t < 0.35 ? 0.4 + (t / 0.35) * 0.6 : 1;
  return (
    <path transform={`translate(${x} ${y + dy}) scale(${sc})`} d="M 0 -10 Q 8 4 0 10 Q -8 4 0 -10 Z" fill="#8fd0f0" stroke={NEGRO} strokeWidth={2.5} />
  );
};

// ── ropa colgada que se balancea ──
const PRENDAS = ['remera', 'medias', 'calzon', 'toalla', 'remera', 'medias'] as const;
export const RopaColgada: React.FC<{ x1: number; x2: number; y: number; frame: number; semilla: string; colores: string[] }> = ({ x1, x2, y, frame, semilla, colores }) => {
  const n = Math.max(2, Math.floor((x2 - x1) / 70));
  const comba = 18;
  const yAt = (x: number) => y + comba * Math.sin(((x - x1) / (x2 - x1)) * Math.PI);
  return (
    <g>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + comba * 2} ${x2} ${y}`} fill="none" stroke={NEGRO} strokeWidth={2.5} />
      {Array.from({ length: n }).map((_, i) => {
        const px = x1 + ((i + 0.5) / n) * (x2 - x1);
        const py = yAt(px);
        const tipo = PRENDAS[Math.floor(random(`${semilla}-${i}`) * PRENDAS.length)];
        const col = colores[i % colores.length];
        const ang = Math.sin(frame / 14 + i * 1.7) * 6;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${ang})`}>
            {tipo === 'remera' && <path d="M -26 0 L -10 0 Q 0 8 10 0 L 26 0 L 34 16 L 22 22 L 20 54 L -20 54 L -22 22 L -34 16 Z" fill={col} stroke={NEGRO} strokeWidth={3.5} strokeLinejoin="round" />}
            {tipo === 'medias' && <g>{[-8, 8].map((o) => <path key={o} d={`M ${o - 6} 0 L ${o + 6} 0 L ${o + 6} 30 Q ${o + 18} 32 ${o + 16} 42 L ${o - 6} 42 Z`} fill={col} stroke={NEGRO} strokeWidth={3} strokeLinejoin="round" />)}</g>}
            {tipo === 'calzon' && <path d="M -22 0 L 22 0 L 20 18 Q 8 22 4 34 L -4 34 Q -8 22 -20 18 Z" fill={col} stroke={NEGRO} strokeWidth={3.5} strokeLinejoin="round" />}
            {tipo === 'toalla' && <g><rect x={-24} y={0} width={48} height={64} fill={col} stroke={NEGRO} strokeWidth={3.5} /><path d="M -24 52 H 24" stroke="#fff" strokeWidth={4} /></g>}
            <rect x={-4} y={-8} width={8} height={14} fill="#e8c35a" stroke={NEGRO} strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

// ── cable de luz colgando con comba ──
export const Cable: React.FC<{ x1: number; y1: number; x2: number; y2: number; comba: number; frame: number; fase?: number; grosor?: number }> = ({ x1, y1, x2, y2, comba, frame, fase = 0, grosor = 5 }) => {
  const c = comba + Math.sin(frame / 20 + fase) * 4;
  return <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 + c * 2} ${x2} ${y2}`} fill="none" stroke={NEGRO} strokeWidth={grosor} strokeLinecap="round" />;
};
export const puntoCable = (x1: number, y1: number, x2: number, y2: number, comba: number, t: number): [number, number] => {
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 + comba * 2;
  const a = (1 - t) * (1 - t);
  const b = 2 * (1 - t) * t;
  const c = t * t;
  return [a * x1 + b * cx + c * x2, a * y1 + b * cy + c * y2];
};
