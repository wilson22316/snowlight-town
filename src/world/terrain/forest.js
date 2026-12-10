// 松樹與雪堆
import { bake } from '../build/bake.js'
import { ball, cone, cyl, grp } from '../build/shapes.js'
import { addCircle } from '../core/colliders.js'
import { scene } from '../core/stage.js'
import { TAU, pick, rand } from '../core/utils.js'
import { FARM, LAKE, MOUNTAIN, PARK, coastR, distToRoad, sledSamples } from './layout.js'

/* ---- 松樹與雪堆 ---- */
export function pine(p, x, z, s = 1, y = 0, tint) {
  const c = tint || pick(['#1f5c48', '#256a4f', '#2b7258', '#1c5250', '#31785a']);
  cyl(p, 0.17 * s, 0.25 * s, 0.9 * s, '#5d3d28', x, y + 0.45 * s, z, 6);
  const ry = rand(0, TAU);
  [[1.38, 1.65, 1.5], [1.08, 1.45, 2.4], [0.76, 1.3, 3.22]].forEach(([r, h, cy]) => {
    cone(p, r * s, h * s, c, x, y + cy * s, z, 7).rotation.y = ry;
    cone(p, r * s * 0.5, h * s * 0.46, '#e9f0ff', x, y + (cy + h * 0.285) * s, z, 7).rotation.y = ry;
  });
}
export function isOpenGround(x, z, m = 0) {
  const r = Math.hypot(x, z);
  if (r > coastR(Math.atan2(z, x)) - 3 - m) return false;
  if (r < 37 + m) return false;
  if (distToRoad(x, z) < 4.2 + m) return false;
  if (Math.hypot(x - MOUNTAIN.x, z - MOUNTAIN.z) < MOUNTAIN.r + 2.5 + m) return false;
  if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 3.5 + m) return false;
  if (x > FARM.x0 - 3 - m && x < FARM.x1 + 3 + m && z > FARM.z0 - 3 - m && z < FARM.z1 + 3 + m) return false;
  if (Math.hypot(x - PARK.x, z - PARK.z) < PARK.r + 2.5 + m) return false;
  if (x > -78 && x < -35 && z > -22 && z < 11) return false;          // 住宅區
  if (Math.hypot(x - 40, z + 43) < 17 + m) return false;              // 薑餅屋
  if (Math.hypot(x - 14, z + 52) < 11 + m) return false;              // 滑雪旅館
  if (Math.hypot(x + 46, z - 47) < 13 + m) return false;              // 湖邊小屋
  if (Math.hypot(x + 6, z - 42) < 7 + m || Math.hypot(x - 7, z - 53) < 8 + m) return false; // 雪橇停車處
  if (sledSamples.some(p => Math.hypot(p.x - x, p.z - z) < 3.6 + m)) return false;       // 雪橇路線
  return true;
}
export function buildForest() {
  const chunks = [grp(scene), grp(scene), grp(scene), grp(scene)];
  const placed = [];
  let tries = 0;
  while (placed.length < 250 && tries++ < 9000) {
    const a = rand(0, TAU), r = Math.sqrt(rand(0.15, 1)) * 94, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!isOpenGround(x, z)) continue;
    if (placed.some(p => Math.hypot(p[0] - x, p[1] - z) < 3.1)) continue;
    const s = rand(0.65, 1.35);
    placed.push([x, z]);
    pine(chunks[(x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)], x, z, s);
    addCircle(x, z, 0.5 * s, 4 * s);
  }
  let m = 0; tries = 0;
  while (m < 90 && tries++ < 3000) {
    const x = rand(-84, 84), z = rand(-90, 84);
    if (!isOpenGround(x, z, -1)) continue;
    const g = chunks[(x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)];
    if (m % 4 === 0) ball(g, rand(0.4, 0.9), '#7d8bb5', x, 0.12, z, [1.2, 0.7, 1]);
    ball(g, rand(0.5, 1.5), '#e4ebfd', x + 0.6, -0.05, z + 0.4, [1.4, 0.36, 1.1]);
    m++;
  }
  chunks.forEach(c => bake(c));
}
