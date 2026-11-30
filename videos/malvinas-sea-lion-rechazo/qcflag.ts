// Solo para el bundle de control (qc.ts), nunca en el render: objetos clave en magenta, placas como contorno verde
// y palabras del subtítulo alternadas en rojo y cian (sin sombra) para medir uniones y placas cuadro por cuadro.
if (typeof window !== 'undefined') {
  (window as any).__QCF = true;
  const st = document.createElement('style'); st.id = 'qc-css';
  st.textContent = [
    'div[style*="translate(-50%"]{background:transparent !important;color:transparent !important;box-shadow:none !important;outline:6px solid #00ff00 !important;outline-offset:-6px}',
    'div[style*="gap: 6px 20px"] > span{text-shadow:none !important}',
    'div[style*="gap: 6px 20px"] > span:nth-child(odd){color:#ff0000 !important}',
    'div[style*="gap: 6px 20px"] > span:nth-child(even){color:#00ffff !important}',
    'div[style*="gap: 6px 20px"] > span:nth-child(odd)[style*="padding: 0px 18px"]{background:#ff0000 !important}',
    'div[style*="gap: 6px 20px"] > span:nth-child(even)[style*="padding: 0px 18px"]{background:#00ffff !important}',
  ].join('\n');
  document.head.appendChild(st);
}
export {};
