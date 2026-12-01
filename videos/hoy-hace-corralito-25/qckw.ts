// Solo control: keywords exactas (cada una igual a una palabra del plano) y sin choques de prefijo (el motor marca por prefijo).
import timing from './timing.json';
import { BEATS } from './beats';
const nk = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
let bad = 0;
for (const b of BEATS) { const tb = (timing as any).beats.find((x: any) => x.id === b.id); const ws: string[] = tb.words.map((w: any) => w.w);
  for (const k of b.keywords ?? []) { if (!ws.includes(k)) { console.log(b.id, 'keyword no exacta', k); bad++; }
    const hits = ws.filter((w) => nk(w).startsWith(nk(k))); if (hits.length !== ws.filter((w) => w === k).length || hits.some((h) => h !== k)) { console.log(b.id, 'prefijo choca', k, hits); bad++; } } }
console.log(bad ? 'FALLA ' + bad : 'keywords OK');
