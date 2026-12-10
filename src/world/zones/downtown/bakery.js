// 市中心：百種麵包店
import { BREADS, BREAD_TINT, SHAPE_TINT } from '../../../data/breads.js'
import { windowFrame } from '../../build/props.js'
import { ball, box, cone, cyl, grp, lam, put, ring, starGeo } from '../../build/shapes.js'
import { glowSprite, sign } from '../../build/textures.js'
import { addRect, toWorld } from '../../core/colliders.js'
import { proxyBox } from '../../core/pickables.js'
import { camera, renderer, scene } from '../../core/stage.js'
import { tween } from '../../core/tween.js'
import { V3, linear } from '../../core/utils.js'
import { smokeAt } from '../../effects/particles.js'
import { openBakery, toast } from '../../ui.js'
import { facing, shop } from './shops.js'

export function breadModel(g, shape, c) {
  const e = (x, y, z, sx, sy, sz, col) => ball(g, 1, col || c, x, y, z, [sx, sy, sz]);
  switch (shape) {
    case 'bun': e(0, 0.075, 0, 0.15, 0.1, 0.14); e(0.02, 0.165, 0.02, 0.035, 0.012, 0.035, '#fff0c4'); break;
    case 'melon': e(0, 0.085, 0, 0.155, 0.12, 0.155); box(g, 0.25, 0.014, 0.018, '#b8893a', 0, 0.202, 0); box(g, 0.018, 0.014, 0.25, '#b8893a', 0, 0.202, 0); break;
    case 'baguette': e(0, 0.07, 0, 0.068, 0.062, 0.22); [-0.1, 0, 0.1].forEach(z => box(g, 0.1, 0.012, 0.025, '#f0cf8e', 0, 0.133, z).rotation.y = 0.55); break;
    case 'croissant': for (let k = -2; k <= 2; k++) e(Math.sin(k * 0.55) * 0.14, 0.065, -Math.cos(k * 0.55) * 0.13 + 0.1, 0.062 - Math.abs(k) * 0.012, 0.062 - Math.abs(k) * 0.012, 0.075 - Math.abs(k) * 0.008); break;
    case 'donut': ring(g, 0.095, 0.052, c, 0, 0.06, 0).rotation.x = Math.PI / 2; ring(g, 0.095, 0.036, '#f58aa8', 0, 0.092, 0).rotation.x = Math.PI / 2; break;
    case 'bagel': ring(g, 0.095, 0.058, c, 0, 0.062, 0).rotation.x = Math.PI / 2; [0, 2.1, 4.2].forEach(a => e(Math.cos(a) * 0.095, 0.118, Math.sin(a) * 0.095, 0.014, 0.008, 0.02, '#fff2cf')); break;
    case 'pretzel': ring(g, 0.062, 0.028, c, -0.058, 0.035, 0.03).rotation.x = Math.PI / 2; ring(g, 0.062, 0.028, c, 0.058, 0.035, 0.03).rotation.x = Math.PI / 2; ring(g, 0.115, 0.028, c, 0, 0.045, 0.01, Math.PI).rotation.x = -Math.PI / 2; break;
    case 'braid': for (let k = -2; k <= 2; k++) e((k % 2) * 0.035, 0.07, k * 0.07, 0.085, 0.065, 0.06); break;
    case 'boule': e(0, 0.075, 0, 0.165, 0.125, 0.165); box(g, 0.19, 0.012, 0.028, '#e8c48a', 0, 0.2, 0); box(g, 0.028, 0.012, 0.19, '#e8c48a', 0, 0.2, 0); break;
    case 'flat': cyl(g, 0.165, 0.175, 0.05, c, 0, 0.028, 0, 12); [[0.06, 0.03], [-0.07, -0.02], [0, -0.08], [-0.02, 0.07]].forEach(([x, z], i) => e(x, 0.057, z, 0.028, 0.012, 0.028, i % 2 ? '#a86a34' : '#f6e0ac')); break;
    case 'hotdog': e(0, 0.07, 0, 0.095, 0.075, 0.185); e(0, 0.135, 0, 0.04, 0.033, 0.2, '#b4503a'); box(g, 0.016, 0.012, 0.27, '#f6cf4a', 0, 0.172, 0); break;
    case 'loaf': box(g, 0.23, 0.1, 0.27, c, 0, 0.05, 0); e(0, 0.1, 0, 0.118, 0.07, 0.14); break;
    case 'toast': box(g, 0.24, 0.18, 0.2, c, 0, 0.09, 0); e(-0.06, 0.18, 0, 0.07, 0.06, 0.1, '#bd8445'); e(0.06, 0.18, 0, 0.07, 0.06, 0.1, '#bd8445'); box(g, 0.2, 0.14, 0.012, '#f8e9c4', 0, 0.09, 0.103); break;
    case 'sandwich': box(g, 0.25, 0.055, 0.22, c, 0, 0.028, 0); box(g, 0.24, 0.035, 0.21, '#e86a5c', 0, 0.072, 0); box(g, 0.245, 0.02, 0.215, '#7db356', 0, 0.098, 0); box(g, 0.25, 0.055, 0.22, c, 0, 0.135, 0); break;
    case 'swirl': cyl(g, 0.145, 0.155, 0.09, c, 0, 0.046, 0, 12); ring(g, 0.085, 0.017, '#8a4a28', 0, 0.094, 0).rotation.x = Math.PI / 2; e(0, 0.095, 0, 0.035, 0.022, 0.035, '#8a4a28'); break;
    case 'dome': cyl(g, 0.12, 0.1, 0.12, '#8e3a34', 0, 0.06, 0, 12); e(0, 0.14, 0, 0.135, 0.115, 0.135); [[0.05, 0.05], [-0.06, 0.01], [0.01, -0.06]].forEach(([x, z]) => e(x, 0.24, z, 0.018, 0.012, 0.018, '#6d2438')); break;
    case 'star': put(g, starGeo(0.18, 0.09, 0.085), lam(c), 0, 0.05, 0).rotation.x = -Math.PI / 2; e(0, 0.1, 0, 0.045, 0.025, 0.045, '#fff4d2'); break;
    case 'tree': [[-0.1, 0.1], [0, 0.1], [0.1, 0.1], [-0.05, 0.02], [0.05, 0.02], [0, -0.06]].forEach(([x, z], i) => e(x, 0.055, z, 0.062, 0.055, 0.058, i % 2 ? c : '#b9a042')); e(0, 0.04, 0.17, 0.035, 0.035, 0.04, '#8a5a30'); e(0, 0.1, -0.12, 0.03, 0.025, 0.03, '#d63a4c'); break;
    case 'cube': box(g, 0.2, 0.13, 0.2, c, 0, 0.067, 0); e(0, 0.134, 0, 0.09, 0.02, 0.09, '#f4d795'); break;
    case 'stick': [-0.065, 0, 0.065].forEach((x, i) => cyl(g, 0.024, 0.024, 0.34, c, x, 0.03 + (i % 2) * 0.012, 0, 6).rotation.x = Math.PI / 2); break;
    case 'ball': e(-0.07, 0.075, 0.02, 0.082, 0.075, 0.082); e(0.08, 0.075, 0.03, 0.078, 0.072, 0.078); e(0, 0.07, -0.09, 0.074, 0.07, 0.074); break;
    case 'cone': cone(g, 0.095, 0.3, c, 0, 0.09, 0, 9).rotation.x = -Math.PI / 2; e(0, 0.09, 0.15, 0.08, 0.08, 0.035, '#5c2f1c'); break;
    case 'boat': e(0, 0.065, 0, 0.115, 0.065, 0.2); e(0, 0.11, 0, 0.075, 0.03, 0.13, '#f6dc74'); e(0, 0.135, 0, 0.04, 0.025, 0.04, '#f29a30'); break;
    case 'stollen': e(0, 0.075, 0, 0.12, 0.085, 0.2); e(0, 0.13, 0, 0.095, 0.045, 0.17, '#fdfaf4'); break;
    default: e(0, 0.08, 0, 0.14, 0.1, 0.14);
  }
}
export const BAKERY = { x: -16.2, z: -14.2, w: 11.2, h: 5.8, d: 7 };
BAKERY.ry = facing(BAKERY.x, BAKERY.z);
export const breadSpots = [];
export function buildBakery(g) {
  const { x, z, ry, w, h, d } = BAKERY;
  const s = shop(g, { key: 'bakery', x, z, ry, w, h, d, wall: '#c98a55', roof: '#6d3b2c', name: '百種麵包店', awning: ['#e0912f', '#fff2d8'], doorX: 4.45, window: false });
  windowFrame(s, -2.8, 1.7, d / 2, 3.2, 1.65, '#ffe0a2');
  windowFrame(s, 1.3, 1.7, d / 2, 3.2, 1.65, '#ffe0a2');
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.34;
    ball(s, 1, k % 2 ? '#e0a047' : '#cd8a38', Math.sin(a) * 2.2, h + 2.15 + Math.cos(a) * 1.35 - 0.7, d / 2 + 0.62, [0.56 - Math.abs(k) * 0.09, 0.46 - Math.abs(k) * 0.075, 0.34]).rotation.z = -a;
  }
  const x0 = -4.9;
  for (let i = 0; i < 5; i++) {
    const tz = d / 2 + 2.78 - i * 0.5, ty = 0.62 + i * 0.34;
    box(s, 8.15, ty, 0.5, i % 2 ? '#8a5a36' : '#9c6a40', x0 + 3.8, ty / 2, tz);
    box(s, 8.2, 0.05, 0.05, '#f6eedc', x0 + 3.8, ty - 0.02, tz + 0.26);
    for (let j = 0; j < 20; j++) {
      const n = i * 20 + j, b = BREADS[n];
      const holder = grp(s, x0 + j * 0.4, ty, tz);
      breadModel(holder, b.shape, BREAD_TINT[b.name] || SHAPE_TINT[b.shape]);
      const p = toWorld(x, z, ry, x0 + j * 0.4, tz);
      breadSpots[n] = V3(p.x, ty + 0.1, p.z);
    }
  }
  sign(s, '現烤一百種', x0 + 3.8, 0.31, d / 2 + 3.05, 3.2, 0.44, { bg: '#fbf0d6', fg: '#6b3a1c', border: '#a8683a' });
  const st = toWorld(x, z, ry, x0 + 3.8, d / 2 + 1.75);
  addRect(st.x, st.z, 4.2, 1.35, ry, 2.4);
  proxyBox('world', scene, 8.3, 2.1, 2.7, st.x, 1.25, st.z, '看看是哪一種麵包', (hit, ev) => pickBreadAt(ev), { ry });
  const bd = toWorld(x, z, ry, 0, 0);
  proxyBox('world', scene, w, 4.6, d + 0.5, bd.x, 5.2, bd.z, '打開麵包目錄', () => openBakery(), { ry });
  smokeAt(toWorld(x, z, ry, -w * 0.27, -d * 0.2), h + 3.0);
}
export let breadMark = null;
export function pickBreadAt(ev) {
  if (!ev) return openBakery();
  const rect = renderer.domElement.getBoundingClientRect(), v = V3();
  let best = -1, bd = 1e9;
  breadSpots.forEach((p, i) => {
    v.copy(p).project(camera);
    const sx = (v.x * 0.5 + 0.5) * rect.width + rect.left, sy = (-v.y * 0.5 + 0.5) * rect.height + rect.top;
    const dd = Math.hypot(sx - ev.x, sy - ev.y);
    if (dd < bd) { bd = dd; best = i; }
  });
  if (best < 0 || camera.position.distanceTo(breadSpots[best]) > 55) { openBakery(); return; }
  const b = BREADS[best];
  if (!breadMark) breadMark = glowSprite(scene, '#fff0a8', 0.9, 0, 0, 0, 0.9);
  breadMark.position.copy(breadSpots[best]);
  breadMark.visible = true;
  toast(`第 ${best + 1} 號：${b.name}（${b.cat}）`);
  tween(2.4, k => { breadMark.scale.setScalar(0.65 + Math.sin(k * 20) * 0.18); if (k >= 1) breadMark.visible = false; }, linear);
}
