import { registerRoot } from 'remotion';
import timing from './timing.json';
import { BEATS } from './beats';
import { EXTRA } from './props';
import { makeRoot } from '../../src/Video';

// Subtítulos: igual que litio-pileta-salar (sin tocar src/): hueco horizontal entre palabras de 32 px y 8 px más a cada lado de las
// palabras clave. Placas (tags): sin pop; aparecen por corte en su palabra (y la del plano 1 ya está en el cuadro 0).
if (typeof document !== 'undefined' && !document.getElementById('subs-gap')) {
  const st = document.createElement('style'); st.id = 'subs-gap';
  st.textContent = 'div[style*="gap: 6px 20px"]{column-gap:32px !important;left:100px !important;right:118px !important} div[style*="gap: 6px 20px"] > span[style*="padding: 0px 18px"]{margin:0 8px}'
    + ' div[style*="translate(-50%, -50%) scale"]{transform:translate(-50%,-50%) !important}';
  document.head.appendChild(st);
}
registerRoot(makeRoot(timing, BEATS, EXTRA));
