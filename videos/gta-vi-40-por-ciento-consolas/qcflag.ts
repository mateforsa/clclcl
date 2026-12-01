// Solo control de calidad (nunca en el render: entry.ts no lo importa). __QCMODE 1 = objetos clave en magenta, sin subtítulos, placas como
// marco verde transparente; 2 = solo subtítulos sobre negro, palabras alternadas en rojo y verde (para medir la separación);
// 3 = colores reales sin subtítulos ni placas (para medir la franja 290-390).
if (typeof window !== 'undefined') {
  const m = (window as any).__QCMODE ?? 0;
  (window as any).__QCF = m === 1;
  if (m && typeof document !== 'undefined') { const st = document.createElement('style');
    const SUB = 'div[style*="top: 15.5%"]';
    st.textContent = m === 1
      ? SUB + '{visibility:hidden !important} div[style*="translate(-50%"]{background:transparent !important;color:transparent !important;box-shadow:none !important;outline:4px solid #00ff00 !important;outline-offset:-4px}'
      : m === 2
        ? 'canvas{visibility:hidden !important} div[style*="translate(-50%"]{visibility:hidden !important} div[style*="radial-gradient"]{visibility:hidden !important} ' +
          SUB + ' > span{text-shadow:none !important} ' + SUB + ' > span:nth-child(odd){color:#ff0000 !important} ' + SUB + ' > span:nth-child(even){color:#00ff00 !important} ' +
          SUB + ' > span:nth-child(odd)[style*="padding: 0px 18px"]{background:#ff0000 !important} ' + SUB + ' > span:nth-child(even)[style*="padding: 0px 18px"]{background:#00ff00 !important}'
        : SUB + '{visibility:hidden !important} div[style*="translate(-50%"]{visibility:hidden !important}';
    document.head.appendChild(st); }
}
export {};
