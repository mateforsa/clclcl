import { registerRoot, getInputProps } from 'remotion';
import timing from './timing.json';
import { BEATS } from './beats';
import { EXTRA } from './props';
import { makeRoot } from '../../src/Video';

// Subtítulos (como litio-pileta-salar, sin tocar src/): hueco horizontal entre palabras de 32 px y 8 px extra a cada lado
// del recuadro de las palabras clave, para que la unión entre palabras no baje de 14 px.
// Modo máscara ({mask:true}): se esconden viñeta, carteles y subtítulos; solo queda el 3D en magenta (ver props.tsx).
if (typeof document !== 'undefined' && !document.getElementById('subs-gap')) {
  const st = document.createElement('style'); st.id = 'subs-gap';
  st.textContent = 'div[style*="gap: 6px 20px"]{column-gap:32px !important;left:100px !important;right:118px !important} div[style*="gap: 6px 20px"] > span[style*="padding: 0px 18px"]{margin:0 8px}'
    + ((getInputProps() as any).mask ? ' div[style*="radial-gradient"],div[style*="Poppins"]{display:none !important}' : '');
  document.head.appendChild(st);
}
registerRoot(makeRoot(timing, BEATS, EXTRA));
