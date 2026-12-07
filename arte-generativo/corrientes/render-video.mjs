// Render cuadro a cuadro de index.html → MP4 (H.264) vía ffmpeg.
// Uso: node render-video.mjs [segundos=12] [ancho=1080] [alto=1350] [semilla_hex]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const [secs = 12, w = 1080, h = 1350, seed] = process.argv.slice(2);
const fps = 30, frames = Math.round(+secs * fps);
const out = path.join(dir, `corrientes_${w}x${h}${seed ? '_' + seed : ''}.mp4`);

const url = pathToFileURL(path.join(dir, 'index.html')).href + `?record=1&w=${w}&h=${h}&dpr=1${seed ? '&seed=' + seed : ''}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(url);
await page.waitForFunction(() => window.__ready === true);

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-tune', 'grain', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out],
  { stdio: ['pipe', 'inherit', 'inherit'] });

const t0 = Date.now();
for (let f = 0; f < frames; f++) {
  const dataUrl = await page.evaluate(() => { window.renderFrame(); return document.getElementById('c').toDataURL('image/png'); });
  if (!ff.stdin.write(Buffer.from(dataUrl.split(',')[1], 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
  if (f % 60 === 0) process.stdout.write(`cuadro ${f}/${frames}\n`);
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
await browser.close();
console.log(`listo: ${out} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
if (errors.length) { console.error('errores de consola:', errors); process.exit(1); }
