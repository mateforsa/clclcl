// Solo control: keywords exactas, choques de prefijo y renglones de subtítulos.
import timing from './timing.json';
import { BEATS } from './beats';
const nk = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
let bad = 0;
for (const b of BEATS) {
  const tb = (timing as any).beats.find((x: any) => x.id === b.id); const words: string[] = tb.words.map((w: any) => w.w);
  for (const k of b.keywords ?? []) {
    if (!words.includes(k)) { console.log(b.id, 'keyword no exacta:', k); bad++; }
    const hits = words.filter((w) => nk(w).startsWith(nk(k))); const exact = words.filter((w) => nk(w) === nk(k));
    if (hits.length !== exact.length) { console.log(b.id, 'choque de prefijo:', k, '->', hits); bad++; }
  }
  // renglones (misma regla que Subtitles)
  const out: any[][] = []; let cur: any[] = []; let len = 0;
  for (const w of tb.words) { cur.push(w); len += w.w.length; if (/[.?!:]$/.test(w.w) || cur.length >= 3 || len >= 15) { out.push(cur); cur = []; len = 0; } }
  if (cur.length) { if (cur.length === 1 && out.length && !/[.?!:]$/.test(out[out.length - 1][out[out.length - 1].length - 1].w)) out[out.length - 1].push(...cur); else out.push(cur); }
  const kw = (b.keywords ?? []).map(nk);
  for (const ch of out) { const ws = ch.map((w: any) => w.w); const flag: string[] = [];
    for (let i = 0; i + 1 < ch.length; i++) { const a = ch[i], c = ch[i + 1]; const ka = kw.some((k) => nk(a.w).startsWith(k)), kc = kw.some((k) => nk(c.w).startsWith(k));
      if (a.w.length + c.w.length > 20 && !ka && !kc) flag.push(`LARGAS: ${a.w}+${c.w}`);
      if (c.s - a.e < 0.04 && a.w.length + c.w.length > 16 && !ka && !kc) flag.push(`TRANSICIÓN: ${a.w}+${c.w} (${(c.s - a.e).toFixed(3)})`); }
    console.log(b.id, ws.join(' | '), flag.length ? '  <<< ' + flag.join('; ') : ''); bad += flag.length; }
}
console.log('problemas:', bad);
