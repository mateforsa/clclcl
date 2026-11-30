// Solo control de calidad (nunca en el render): __QCMODE 1 = objetos clave en magenta, sin subtítulos, placas como marco verde
// transparente; 3 = colores reales sin subtítulos ni placas (para medir la franja 290-390).
if (typeof window !== 'undefined') {
  const m = (window as any).__QCMODE ?? 0;
  (window as any).__QCF = m === 1;
  if (m && typeof document !== 'undefined') { const st = document.createElement('style');
    st.textContent = 'div[style*="top: 15.5%"]{visibility:hidden !important}' + (m === 1
      ? 'div[style*="translate(-50%"]{background:transparent !important;color:transparent !important;box-shadow:none !important;outline:4px solid #00ff00 !important;outline-offset:-4px}'
      : 'div[style*="translate(-50%"]{visibility:hidden !important}');
    document.head.appendChild(st); }
}
export {};
