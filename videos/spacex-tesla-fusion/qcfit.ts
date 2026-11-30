// Solo control: busca distancia, corrimiento lateral y shift de cámara para que los objetos clave entren en x 60-950, y 500-1215.
import * as THREE from 'three';
import { BEATS } from './beats';
const BX: Record<string, number[][]> = JSON.parse(process.argv[2]);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cam = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 200);
const bounds = (c: any, shift: number) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const k of [0, 0.5, 1]) { cam.fov = c.fov ?? 42; cam.setViewOffset(1080, 1920, 0, -1920 * shift, 1080, 1920); const lt = c.lookTo ?? c.look;
    cam.position.set(lerp(c.from[0], c.to[0], k), lerp(c.from[1], c.to[1], k), lerp(c.from[2], c.to[2], k));
    cam.lookAt(lerp(c.look[0], lt[0], k), lerp(c.look[1], lt[1], k), lerp(c.look[2], lt[2], k)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    for (const bx of c.boxes) for (const x of [bx[0], bx[1]]) for (const y of [bx[2], bx[3]]) for (const z of [bx[4], bx[5]]) {
      const v = new THREE.Vector3(x, y, z).project(cam); const px = (v.x + 1) / 2 * 1080, py = (1 - v.y) / 2 * 1920;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } }
  return [x0, x1, y0, y1]; };
const r2 = (v: number[]) => v.map((x) => Math.round(x * 100) / 100);
for (const b of BEATS) {
  const boxes = BX[b.id]; if (!boxes) continue; const c0 = b.cam; let best: any = null;
  for (let s = 0.7; s <= 2.2 && !best; s += 0.02) for (let dx = -0.6; dx <= 0.6001; dx += 0.05) for (let sh = -0.22; sh <= 0.1; sh += 0.01) {
    const L = c0.look, LT = c0.lookTo ?? c0.look;
    const mv = (p: number[], o: number[]) => [o[0] + dx + (p[0] - o[0]) * s, o[1] + (p[1] - o[1]) * s, o[2] + (p[2] - o[2]) * s];
    const c = { ...c0, boxes, from: mv(c0.from, L), to: mv(c0.to, LT), look: [L[0] + dx, L[1], L[2]], lookTo: c0.lookTo ? [LT[0] + dx, LT[1], LT[2]] : undefined };
    const [x0, x1, y0, y1] = bounds(c, sh);
    if (x0 >= 60 && x1 <= 950 && y0 >= 500 && y1 <= Number(process.env.YMAX ?? 1215)) { best = { s, dx, sh, c, bb: [x0, x1, y0, y1] }; break; } }
  if (!best) { console.log(b.id, 'SIN SOLUCIÓN'); continue; }
  const c = best.c; console.log(b.id, `cam: { from: [${r2(c.from)}], to: [${r2(c.to)}], look: [${r2(c.look)}]${c.lookTo ? `, lookTo: [${r2(c.lookTo)}]` : ''}, fov: 44, shift: ${best.sh.toFixed(2)} }`, 's', best.s.toFixed(2), 'bb', best.bb.map(Math.round));
}
