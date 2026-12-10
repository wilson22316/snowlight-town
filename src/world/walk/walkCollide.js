// 步行：哪裡走得到、碰撞
import { WALK } from '../../config/movement.js'
import { VEH_BOX } from '../../config/vehicles.js'
import { TAU, clamp } from '../core/utils.js'
import { ISLAND, coastR, islandR } from '../terrain/layout.js'
import { drive, pushOut } from '../vehicles/drive.js'
import { vehicles } from '../vehicles/vehicles.js'
import { stoopH } from '../zones/residential.js'
import { mountainH } from '../zones/ski.js'
import { walk, walkP } from './walker.js'

/* ---- 哪裡走得到 ---- */
export function landOf(x, z, m = 1.6) {
  if (Math.hypot(x, z) < coastR(Math.atan2(z, x)) - m) return 'main';
  const dx = x - ISLAND.x, dz = z - ISLAND.z;
  if (Math.hypot(dx, dz) < islandR(Math.atan2(dz, dx)) - m) return 'island';
  return null;
}
/* 停在地上的交通工具會擋路：半寬、半長、中心往車頭多遠（跟點擊範圍一樣大） */
export function pushVehicles(p, r) {
  let hit = false;
  for (const key in vehicles) {
    const v = vehicles[key];
    if (drive.v === v || v.alt > 1.2) continue;
    const [hw, hd, off] = VEH_BOX[key], sin = Math.sin(v.heading), cos = Math.cos(v.heading);
    const cx = v.x + sin * off, cz = v.z + cos * off, dx = p.x - cx, dz = p.z - cz;
    if (Math.abs(dx) > hw + hd + r || Math.abs(dz) > hw + hd + r) continue;
    let lx = cos * dx - sin * dz, lz = sin * dx + cos * dz;
    const ex = lx - clamp(lx, -hw, hw), ez = lz - clamp(lz, -hd, hd), d = Math.hypot(ex, ez);
    if (d >= r) continue;
    if (d > 0.001) { lx += (ex / d) * (r - d); lz += (ez / d) * (r - d); }
    else if (hw - Math.abs(lx) < hd - Math.abs(lz)) lx = Math.sign(lx || 1) * (hw + r);
    else lz = Math.sign(lz || 1) * (hd + r);
    p.x = cx + cos * lx + sin * lz; p.z = cz - sin * lx + cos * lz;
    hit = true;
  }
  return hit;
}
export function walkable(x, z, r = 0.8) {
  if (!landOf(x, z, 1.8)) return false;
  if (pushOut(x, z, r, 0).hit) return false;      // alt = 0：高度 0 的山丘碰撞體不擋人，山可以爬
  walkP.x = x; walkP.z = z;
  return !pushVehicles(walkP, r);
}
/* 從 (x, z) 一圈圈往外找最近、走得到又沒被擋住的地方 */
export function freeSpot(x, z, maxR = 26) {
  for (let r = 0; r <= maxR; r += 1.5) {
    const n = r ? Math.round(r * 2.4) + 4 : 1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + r * 0.37, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (walkable(px, pz)) return { x: px, z: pz };
    }
  }
  return null;
}
export function clampLand(p) {
  if (walk.land === 'island') {
    const dx = p.x - ISLAND.x, dz = p.z - ISLAND.z, d = Math.hypot(dx, dz), lim = islandR(Math.atan2(dz, dx)) - 1.4;
    if (d > lim) { p.x = ISLAND.x + (dx * lim) / d; p.z = ISLAND.z + (dz * lim) / d; }
  } else {
    const d = Math.hypot(p.x, p.z), lim = coastR(Math.atan2(p.z, p.x)) - 1.6;
    if (d > lim) { p.x *= lim / d; p.z *= lim / d; }
  }
}
/* 地面高度：屋裡是 0；戶外是山坡，或自家的門階 */
export const groundAt = (x, z) => (walk.room ? 0 : Math.max(mountainH(x, z), stoopH(x, z)));
/* 屋裡：房間的牆（bounds）和家具（boxes 方框、circles 圓） */
export function roomCollide(x, z) {
  const R = walk.room, r = WALK.radius * R.scale, b = R.bounds;
  R.boxes.forEach(o => {
    const ex = x - clamp(x, o.x - o.hw, o.x + o.hw), ez = z - clamp(z, o.z - o.hd, o.z + o.hd), d = Math.hypot(ex, ez);
    if (d >= r) return;
    if (d > 0.001) { x += (ex / d) * (r - d); z += (ez / d) * (r - d); }
    else if (o.hw - Math.abs(x - o.x) < o.hd - Math.abs(z - o.z)) x = o.x + Math.sign(x - o.x || 1) * (o.hw + r);   // 在方框裡面：從最近的邊推出去
    else z = o.z + Math.sign(z - o.z || 1) * (o.hd + r);
  });
  if (R.circles) R.circles().forEach(c => {
    const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + r;
    if (d < m && d > 0.001) { x = c.x + (dx / d) * m; z = c.z + (dz / d) * m; }
  });
  walkP.x = clamp(x, b.x0 + r, b.x1 - r);
  walkP.z = clamp(z, b.z0 + r, b.z1 - r);
  return walkP;
}
export function walkCollide(x, z) {
  const r = pushOut(x, z, WALK.radius, 0);
  walkP.x = r.x; walkP.z = r.z;
  pushVehicles(walkP, WALK.radius);
  clampLand(walkP);
  return walkP;
}
