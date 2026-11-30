import * as THREE from 'three';
import { BEATS } from './beats';
// boxes por beat: [x0,x1,y0,y1,z0,z1]
const BX: Record<string, number[][]> = JSON.parse(process.argv[2] ?? '{}');
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
for (const b of BEATS) {
  const boxes = BX[b.id]; if (!boxes) continue;
  let r: number[] = [];
  for (const k of [0, 0.5, 1]) {
    const cam = new THREE.PerspectiveCamera(b.cam.fov ?? 42, 1080 / 1920, 0.1, 200);
    cam.setViewOffset(1080, 1920, 0, -1920 * (b.cam.shift ?? 0.05), 1080, 1920);
    const c = b.cam, lt = c.lookTo ?? c.look;
    cam.position.set(lerp(c.from[0], c.to[0], k), lerp(c.from[1], c.to[1], k), lerp(c.from[2], c.to[2], k));
    cam.lookAt(lerp(c.look[0], lt[0], k), lerp(c.look[1], lt[1], k), lerp(c.look[2], lt[2], k)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const bx of boxes) for (const x of [bx[0], bx[1]]) for (const y of [bx[2], bx[3]]) for (const z of [bx[4], bx[5]]) {
      const v = new THREE.Vector3(x, y, z).project(cam); const px = (v.x + 1) / 2 * 1080, py = (1 - v.y) / 2 * 1920;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    r.push(Math.round(x0), Math.round(x1), Math.round(y0), Math.round(y1));
  }
  console.log(b.id, 'k0 x', r[0], r[1], 'y', r[2], r[3], '| k.5 x', r[4], r[5], 'y', r[6], r[7], '| k1 x', r[8], r[9], 'y', r[10], r[11]);
}
