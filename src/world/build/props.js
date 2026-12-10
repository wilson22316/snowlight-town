// 共用小物件：窗、門、花圈、路燈、燈串、長椅、禮物盒、拐杖糖、棒棒糖
import { addCircle, addRect, spill } from '../core/colliders.js'
import { scene } from '../core/stage.js'
import { V3, lerp } from '../core/utils.js'
import { bake } from './bake.js'
import { ball, box, cone, cyl, grp, lum, ring } from './shapes.js'
import { glowSprite } from './textures.js'

/* ===== 05 市中心：聖誕樹廣場、商店街、百種麵包店、聖誕老人郵局 ===== */
export function rod(p, ax, ay, az, bx, by, bz, r, c, seg = 5) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, len = Math.hypot(dx, dy, dz) || 0.001;
  const m = cyl(p, r, r, len, c, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, seg);
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(dx / len, dy / len, dz / len));
  return m;
}
export function windowFrame(p, x, y, z, w, h, glass = '#ffd48a') {
  box(p, w + 0.18, h + 0.18, 0.1, '#f1e8d6', x, y, z + 0.02);
  box(p, w, h, 0.1, lum(glass), x, y, z + 0.05);
  box(p, 0.07, h, 0.05, '#7a5a46', x, y, z + 0.11);
  box(p, w, 0.07, 0.05, '#7a5a46', x, y, z + 0.11);
  box(p, w + 0.3, 0.13, 0.26, '#eef3ff', x, y - h / 2 - 0.13, z + 0.1);
}
export function wreath(p, x, y, z, s = 1) {
  ring(p, 0.27 * s, 0.1 * s, '#2c7a49', x, y, z);
  ball(p, 0.085 * s, '#d63a4c', x, y - 0.27 * s, z + 0.07);
  [0.9, 2.2, 3.9, 5.3].forEach(a => ball(p, 0.045 * s, lum('#ffd257'), x + Math.cos(a) * 0.27 * s, y + Math.sin(a) * 0.27 * s, z + 0.09));
}
export function door(p, x, z, color = '#6b3527') {
  box(p, 1.38, 2.38, 0.1, '#f1e8d6', x, 1.19, z + 0.02);
  box(p, 1.16, 2.22, 0.12, color, x, 1.11, z + 0.05);
  ball(p, 0.07, lum('#ffd257'), x + 0.38, 1.05, z + 0.14);
  wreath(p, x, 1.7, z + 0.15);
}
/* 會開的門（走得進去的店）：門板、門把、花圈放在門軸（左邊）的群組裡另外合併，不跟房子一起合併，才能轉。
   門後放一片暖色燈光，門往屋裡打開時看得到 */
export function swingDoor(p, x, z, color = '#6b3527') {
  box(p, 1.38, 2.38, 0.1, '#f1e8d6', x, 1.19, z + 0.02);
  box(p, 1.1, 2.18, 0.04, lum('#ffcf8a'), x, 1.1, z + 0.08);
  const pivot = grp(p, x - 0.58, 0, z + 0.05);
  box(pivot, 1.16, 2.22, 0.12, color, 0.58, 1.11, 0);
  ball(pivot, 0.07, lum('#ffd257'), 0.96, 1.05, 0.09);
  wreath(pivot, 0.58, 1.7, 0.1);
  return keepBaked(pivot);
}
/* 合併一個會動的群組，並標記成不要再被外面的群組合併 */
export function keepBaked(g) {
  bake(g).children.forEach(m => { m.userData.keep = true; });
  return g;
}
export const LIGHT_COLORS = ['#ff5a6a', '#ffd257', '#5fe08c', '#6fb4ff'];
export function lamp(g, x, z, y = 0) {
  cyl(g, 0.09, 0.13, 3.3, '#262e55', x, y + 1.65, z, 8);
  box(g, 0.6, 0.1, 0.6, '#262e55', x, y + 3.28, z);
  box(g, 0.44, 0.5, 0.44, lum('#ffdc92'), x, y + 3.58, z);
  cone(g, 0.46, 0.32, '#262e55', x, y + 3.99, z, 4).rotation.y = Math.PI / 4;
  ball(g, 0.12, '#eef3ff', x, y + 4.16, z);
  glowSprite(scene, '#ffbf66', 3.4, x, y + 3.58, z, 0.45);
  spill(x, z, 5.2, '#ffd093', 0.62);
  addCircle(x, z, 0.28, 4.2);
}
export function lightString(g, a, b, sag = 0.8, n = 16) {
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), z = lerp(a[2], b[2], t);
    ball(g, 0.095, lum(LIGHT_COLORS[i % 4]), x, y, z);
    if (i) {
      const s = (i - 1) / n;
      rod(g, lerp(a[0], b[0], s), lerp(a[1], b[1], s) - sag * 4 * s * (1 - s) + 0.07, lerp(a[2], b[2], s), x, y + 0.07, z, 0.015, '#222a4a', 3);
    }
  }
}
export function bench(g, x, z, ry) {
  const s = grp(g, x, 0, z, ry);
  box(s, 2.2, 0.13, 0.62, '#8a5a36', 0, 0.55, 0);
  box(s, 2.2, 0.5, 0.1, '#8a5a36', 0, 1.0, -0.32);
  box(s, 2.2, 0.07, 0.6, '#eef3ff', 0, 0.64, 0.01);
  [-0.9, 0.9].forEach(k => { box(s, 0.12, 0.55, 0.6, '#262e55', k, 0.28, 0); });
  addRect(x, z, 1.15, 0.4, ry, 1.2);
}
export function giftBox(p, x, y, z, s, color, rib, ry = 0) {
  const g = grp(p, x, y, z, ry);
  box(g, s, s * 0.8, s, color, 0, s * 0.4, 0);
  box(g, s * 1.03, s * 0.81, s * 0.17, rib, 0, s * 0.4, 0);
  box(g, s * 0.17, s * 0.81, s * 1.03, rib, 0, s * 0.4, 0);
  ball(g, s * 0.13, rib, -s * 0.12, s * 0.87, 0, [1.3, 0.8, 1]);
  ball(g, s * 0.13, rib, s * 0.12, s * 0.87, 0, [1.3, 0.8, 1]);
  return g;
}
export const GIFT_COLORS = ['#d63a4c', '#2f8a5c', '#3f6fd1', '#8b52b8', '#e0912f', '#f4ecdc'];


export function candyCane(p, x, z, h, r = 0.16, curl = 1, y = 0) {
  const n = Math.max(3, Math.round(h / 0.34));
  for (let i = 0; i < n; i++) cyl(p, r, r, h / n, i % 2 ? '#fbf6f2' : '#d7323f', x, y + ((i + 0.5) * h) / n, z, 8);
  const R = Math.max(0.18, h * 0.13);
  let prev = [x, y + h, z];
  for (let k = 1; k <= 7; k++) {
    const a = (k / 7) * Math.PI;
    const cur = [x + curl * R * (1 - Math.cos(a)), y + h + R * Math.sin(a), z];
    rod(p, prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], r, k % 2 ? '#d7323f' : '#fbf6f2', 8);
    ball(p, r, k % 2 ? '#d7323f' : '#fbf6f2', cur[0], cur[1], cur[2]);
    prev = cur;
  }
}
export function lollipop(p, x, z, h, color) {
  cyl(p, 0.13, 0.13, h, '#fbf6f2', x, h / 2, z, 8);
  cyl(p, 1.0, 1.0, 0.3, color, x, h + 0.85, z, 22).rotation.x = Math.PI / 2;
  ring(p, 0.68, 0.09, '#fff6f4', x, h + 0.85, z + 0.16);
  ring(p, 0.36, 0.085, '#fff6f4', x, h + 0.85, z + 0.16);
  ball(p, 0.12, '#fff6f4', x, h + 0.85, z + 0.16);
}
