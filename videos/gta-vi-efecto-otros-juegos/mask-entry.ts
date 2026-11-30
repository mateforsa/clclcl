// Solo para medir (no es el video): pinta de blanco TODOS los objetos 3D sobre negro y deja las placas como contorno rojo,
// sin subtítulos ni viñeta. Lo usa el control de "ninguna placa sobre objetos" del productor.
import { registerRoot } from 'remotion';
import timing from './timing.json';
import { BEATS } from './beats';
import { EXTRA } from './props';
import { makeRoot } from '../../src/Video';
if (typeof window !== 'undefined') (window as any).__MASK = true;
if (typeof document !== 'undefined' && !document.getElementById('mask-css')) {
  const st = document.createElement('style'); st.id = 'mask-css';
  st.textContent = 'div[style*="gap: 6px 20px"]{display:none !important} div[style*="radial-gradient"]{display:none !important}'
    + ' div[style*="translate(-50%, -50%)"]{background:transparent !important;color:transparent !important;box-shadow:none !important;outline:4px solid #ff0000 !important;outline-offset:-4px}';
  document.head.appendChild(st);
}
registerRoot(makeRoot(timing, BEATS, EXTRA));
