// 住宅區：曼哈頓風格的褐石公寓
import { bake } from '../build/bake.js'
import { LIGHT_COLORS, bench, keepBaked, lamp, lightString, rod, wreath } from '../build/props.js'
import { ball, box, cone, cyl, grp, lum } from '../build/shapes.js'
import { glowSprite, sign } from '../build/textures.js'
import { makeSnowman } from '../characters/figures.js'
import { addCircle, addRect, spill, toWorld } from '../core/colliders.js'
import { proxyBall, proxyBox } from '../core/pickables.js'
import { chimneyTargets } from '../core/registry.js'
import { scene } from '../core/stage.js'
import { worldUpdaters } from '../core/updaters.js'
import { V3, clamp, pick, rng } from '../core/utils.js'
import { smokeAt } from '../effects/particles.js'
import { enterHome } from '../interior/doors.js'
import { addEntrance } from '../interior/entrances.js'
import { pine } from '../terrain/forest.js'
import { toast } from '../ui.js'

/* ---- 住宅區：曼哈頓風格的褐石公寓 ---- */
export const HOUSE_SPECS = [
  { x: -69.0, z: -13.2, face: 1, h: 10.8, c: '#9d4a3c', trim: '#eaddc6', door: '#2f5d46', chimney: 1, target: ['house-a', '紅磚公寓', '#3f6a5a', '#8a3a46'] },
  { x: -63.6, z: -13.2, face: 1, h: 12.0, c: '#704a3c', trim: '#d9c9ae', door: '#7d2433', tower: 1, escape: 1 },
  { x: -58.2, z: -13.2, face: 1, h: 11.2, c: '#b5654a', trim: '#f5ead3', door: '#a8222f', chimney: 1, home: 1 },
  { x: -52.8, z: -13.2, face: 1, h: 9.8, c: '#d6c19e', trim: '#8a5a45', door: '#33507a', escape: 1, tower: 1 },
  { x: -47.4, z: -13.2, face: 1, h: 11.6, c: '#7f3139', trim: '#e6d6c0', door: '#35323f', chimney: 1, target: ['house-c', '酒紅公寓', '#6b4a7d', '#2f7a5c'] },
  { x: -69.0, z: 1.4, face: -1, h: 8.2, c: '#8c5843', trim: '#e3d3b8', door: '#6b2f3a', tower: 1 },
  { x: -63.6, z: 1.4, face: -1, h: 7.6, c: '#dcc7a3', trim: '#7d5240', door: '#2f6a63', chimney: 1, target: ['house-b', '奶油色公寓', '#d9b97f', '#33507a'] },
  { x: -58.2, z: 1.4, face: -1, h: 8.8, c: '#a45040', trim: '#efe2cb', door: '#3c3f6b', escape: 1 },
  { x: -52.8, z: 1.4, face: -1, h: 7.4, c: '#63506d', trim: '#ddd3e6', door: '#8a3030' },
  { x: -47.4, z: 1.4, face: -1, h: 8.4, c: '#955f46', trim: '#e8d9be', door: '#2f5d46', tower: 1 }
];
export let homeMarker = null;
/* 自家門階：四階，每階高 0.32、深 0.4，從牆面往外 0.05～1.65。stoopH 是站在 (x, z) 的高度 */
export const homeStoop = { x: 0, z: 0, face: 1, d: 0 };
export function stoopH(x, z) {
  const s = homeStoop;
  if (!s.d) return 0;
  const lx = (x - s.x) * s.face - 1.25, lz = (z - s.z) * s.face - s.d / 2;
  if (Math.abs(lx) > 0.9 || lz < 0 || lz > 1.65) return 0;
  return 0.32 * clamp(Math.ceil((1.65 - lz) / 0.4), 1, 4);
}
export function brownstone(g, sp) {
  const { x, z, h, c, trim } = sp, w = 5.2, d = 6.4;
  const s = grp(g, x, 0, z, sp.face > 0 ? 0 : Math.PI);
  const glass = () => { const r = rng(); return r < 0.66 ? lum(pick(['#ffd27c', '#ffc364', '#ffe3a6'])) : r < 0.74 ? lum('#ff9d8a') : '#374573'; };
  const win = (wx, wy, wz, ww, wh) => {
    box(s, ww + 0.2, wh + 0.2, 0.08, trim, wx, wy, wz);
    box(s, ww, wh, 0.1, glass(), wx, wy, wz + 0.02);
    box(s, ww, 0.07, 0.05, trim, wx, wy + 0.08, wz + 0.08);
    box(s, ww + 0.34, 0.14, 0.26, '#d8d2e4', wx, wy - wh / 2 - 0.14, wz + 0.08);
    box(s, ww + 0.28, 0.07, 0.24, '#f3f6ff', wx, wy - wh / 2 - 0.045, wz + 0.1);
    box(s, ww + 0.28, 0.16, 0.16, trim, wx, wy + wh / 2 + 0.17, wz + 0.05);
  };
  box(s, w, h, d, c, 0, h / 2, 0);
  box(s, w + 0.1, 1.46, d + 0.1, '#6e5a62', 0, 0.73, 0);
  for (let i = 0; i < 4; i++) box(s, 1.7, 0.32 * (i + 1), 0.4, i % 2 ? '#a79aa6' : '#b6a9b4', 1.25, 0.16 * (i + 1), d / 2 + 1.45 - i * 0.4);
  [-0.88, 0.88].forEach(k => {
    rod(s, 1.25 + k, 1.0, d / 2 + 1.62, 1.25 + k, 2.15, d / 2 + 0.12, 0.045, '#1d2036');
    rod(s, 1.25 + k, 0.1, d / 2 + 1.62, 1.25 + k, 1.02, d / 2 + 1.62, 0.05, '#1d2036');
    ball(s, 0.1, '#eef3ff', 1.25 + k, 1.05, d / 2 + 1.62);
  });
  box(s, 1.42, 2.42, 0.1, trim, 1.25, 2.47, d / 2 + 0.07);
  if (sp.home) {   // 自家的門會開（往屋裡推），門後是暖暖的燈光
    box(s, 0.98, 2.04, 0.04, lum('#ffcf8a'), 1.25, 2.32, d / 2 + 0.115);
    const pivot = grp(s, 0.7, 1.28, d / 2 + 0.09);
    box(pivot, 1.1, 2.12, 0.14, sp.door, 0.55, 1.06, 0);
    wreath(pivot, 0.55, 1.42, 0.11, 0.85);
    keepBaked(pivot);
    const c = toWorld(x, z, s.rotation.y, 1.25, d / 2 + 0.09);
    addEntrance({ key: 'home', x: c.x, z: c.z, ry: s.rotation.y, pivot, depth: 0.95, stand: 2.31 });   // 出門時站在門階前面
  } else box(s, 1.1, 2.12, 0.14, sp.door, 1.25, 2.34, d / 2 + 0.09);
  box(s, 0.86, 0.3, 0.16, lum('#ffd68a'), 1.25, 3.54, d / 2 + 0.1);
  box(s, 1.7, 0.18, 0.4, trim, 1.25, 3.8, d / 2 + 0.2);
  if (!sp.home) wreath(s, 1.25, 2.7, d / 2 + 0.2, 0.85);
  box(s, 2.02, h - 0.55, 0.62, c, -1.2, (h - 0.55) / 2, d / 2 + 0.28);
  box(s, 2.12, 1.46, 0.7, '#6e5a62', -1.2, 0.73, d / 2 + 0.28);
  box(s, 2.2, 0.2, 0.82, '#eef3ff', -1.2, h - 0.45, d / 2 + 0.28);
  win(-1.2, 0.72, d / 2 + 0.66, 1.15, 0.62);
  let k = 0;
  for (let wy = 2.45; wy < h - 1.2; wy += 2.28, k++) {
    win(-1.2, wy, d / 2 + 0.62, 1.2, 1.35);
    if (k) win(1.25, wy + 0.18, d / 2 + 0.05, 1.05, 1.35);
    [-1.2, 1.2].forEach(bx => {
      box(s, 1.1, 1.3, 0.08, trim, bx, wy, -d / 2 - 0.01);
      box(s, 0.92, 1.12, 0.1, glass(), bx, wy, -d / 2 - 0.03);
    });
    [-1, 1].forEach(side => box(s, 0.1, 1.1, 0.8, glass(), side * (w / 2 + 0.01), wy, -0.9));
    if (sp.escape && k) {
      const fy = wy - 0.68, fz = d / 2 + 0.46;
      box(s, 1.85, 0.08, 0.82, '#1b1e31', 1.25, fy, fz);
      box(s, 1.85, 0.06, 0.06, '#1b1e31', 1.25, fy + 0.62, fz + 0.38);
      for (let j = -3; j <= 3; j++) box(s, 0.045, 0.62, 0.045, '#1b1e31', 1.25 + j * 0.3, fy + 0.31, fz + 0.38);
      [-0.16, 0.16].forEach(o => rod(s, 0.65 + o, fy - 2.25, fz + 0.2, 1.75 + o, fy, fz + 0.2, 0.03, '#1b1e31', 4));
      for (let j = 1; j < 7; j++) box(s, 0.38, 0.04, 0.06, '#1b1e31', 0.65 + (1.1 * j) / 7, fy - 2.25 + (2.25 * j) / 7, fz + 0.2);
    }
  }
  box(s, w + 0.32, 0.42, d + 0.34, trim, 0, h - 0.12, 0);
  for (let j = -2; j <= 2; j++) box(s, 0.2, 0.3, 0.2, trim, j * 1.12, h - 0.46, d / 2 + 0.13);
  box(s, w + 0.08, 0.28, d + 0.08, '#eef3ff', 0, h + 0.2, 0);
  for (let j = 0; j <= 11; j++) ball(s, 0.088, lum(LIGHT_COLORS[(j + Math.round(h)) % 4]), -w / 2 + (w / 11) * j, h - 0.2 - (j % 2) * 0.09, d / 2 + 0.24);
  if (sp.tower) {
    const tx = -0.95, tz = -1.15;
    [-0.62, 0.62].forEach(a => [-0.62, 0.62].forEach(b => rod(s, tx + a, h + 0.2, tz + b, tx + a * 0.8, h + 1.35, tz + b * 0.8, 0.06, '#23253a')));
    cyl(s, 1.02, 1.02, 1.55, '#8d5c3a', tx, h + 2.08, tz, 14);
    [1.55, 2.08, 2.62].forEach(y => cyl(s, 1.045, 1.045, 0.08, '#3a2a26', tx, h + y, tz, 14));
    cone(s, 1.16, 0.82, '#4b3144', tx, h + 3.26, tz, 14);
    cone(s, 0.62, 0.46, '#eef3ff', tx, h + 3.47, tz, 14);
  }
  if (sp.chimney) {
    box(s, 0.86, 1.8, 0.86, '#8b4438', 1.3, h + 1.12, -1.5);
    box(s, 1.08, 0.22, 1.08, '#eef3ff', 1.3, h + 2.08, -1.5);
    box(s, 0.54, 0.06, 0.54, '#1d1216', 1.3, h + 2.22, -1.5);
  }
  addRect(x, z, w / 2 + 0.06, d / 2 + 0.3, 0, sp.tower ? h + 4 : h + 2.4);
  if (sp.home) {   // 自家的門階走得上去：高度 0 的碰撞體只擋車不擋人，兩側的扶手擋人（高度見 stoopH）
    addRect(x + 1.25 * sp.face, z + 4.05 * sp.face, 0.85, 0.8, 0, 0);
    [-0.95, 0.95].forEach(k => addRect(x + (1.25 + k) * sp.face, z + 4.05 * sp.face, 0.07, 0.8, 0, 1.3));
    Object.assign(homeStoop, { x, z, face: sp.face, d });
  } else addRect(x + 1.25 * sp.face, z + 4.05 * sp.face, 0.85, 0.8, 0, 1.3);   // 門階：走路的人上不去，要走到門階前面
  spill(x + 1.25 * sp.face, z + sp.face * 5, 4.6, '#ffd093', 0.45);
  const cx = x + 1.3 * sp.face, cz = z - 1.5 * sp.face;
  if (sp.chimney && !sp.home) smokeAt({ x: cx, z: cz }, h + 2.5);
  if (sp.target) {
    const [id, name, wall, rug] = sp.target;
    chimneyTargets.push({ id, name, pos: V3(cx, h + 2.35, cz), variant: { title: name + '裡', wall, low: '#efe3cc', rug } });
  }
  if (sp.home) {
    const dz = d / 2 + 0.17;
    for (let j = 0; j <= 16; j++) { const a = (Math.PI * j) / 16; ball(s, 0.14, '#2c7a49', 1.25 - Math.cos(a) * 0.86, 3.72 + Math.sin(a) * 0.5, dz + 0.08); ball(s, 0.05, lum(LIGHT_COLORS[j % 4]), 1.25 - Math.cos(a) * 0.86, 3.72 + Math.sin(a) * 0.5, dz + 0.22); }
    [-0.86, 0.86].forEach(m => { for (let y = 1.5; y < 3.7; y += 0.24) ball(s, 0.13, '#2c7a49', 1.25 + m, y, dz); });
    glowSprite(scene, '#ffc26a', 6, x + 1.25, 2.8, z + 4.2, 0.35);
    homeMarker = grp(scene, x, h + 5.2, z);
    cone(homeMarker, 0.62, 1.15, lum('#ffd257'), 0, 0, 0, 4).rotation.x = Math.PI;
    ball(homeMarker, 0.3, lum('#fff2bf'), 0, 0.95, 0);
    homeMarker.children.forEach(m => { m.castShadow = false; });
    const halo = glowSprite(homeMarker, '#ffd257', 3.6, 0, 0.2, 0, 0.6);
    const baseY = h + 5.0;
    worldUpdaters.push((dt, t) => { homeMarker.position.y = baseY + Math.sin(t * 2.4) * 0.35; homeMarker.rotation.y = t * 1.4; halo.scale.setScalar(3.4 + Math.sin(t * 3) * 0.5); });
    proxyBall('world', homeMarker, 1.3, 0, 0.3, 0, '回我家', () => enterHome(), { xray: true });
    proxyBox('world', scene, w + 0.1, h, d + 1.3, x, h / 2, z + 0.4, '進我家', () => enterHome());
  } else {
    proxyBox('world', scene, w + 0.1, h, d + 0.8, x, h / 2, z, sp.target ? sp.target[1] : '公寓', () => toast(pick(['窗簾後面有人在掛聖誕襪。', '樓上傳來練唱聖誕歌的聲音。', '聞起來有人在烤餅乾。', '三樓的貓正盯著你看。'])), { quiet: true });
  }
}
export function buildResidential() {
  const g = grp(scene);
  HOUSE_SPECS.forEach(sp => brownstone(g, sp));
  box(g, 28.6, 0.16, 1.9, '#c3c8e2', -58.2, 0.01, -9.15);
  box(g, 28.6, 0.16, 1.9, '#c3c8e2', -58.2, 0.01, -2.9);
  const north = [[-66.3, -8.75], [-55.5, -8.75], [-44.0, -8.75]], south = [[-60.9, -3.3], [-50.1, -3.3]];
  north.concat(south).forEach(([x, z]) => lamp(g, x, z));
  [[0, 0], [1, 0], [1, 1], [2, 1]].forEach(([a, b]) => lightString(g, [north[a][0], 3.95, north[a][1]], [south[b][0], 3.95, south[b][1]], 0.5, 12));
  cyl(g, 0.22, 0.26, 0.78, '#d63a3a', -49.7, 0.45, -8.7, 10);
  ball(g, 0.24, '#d63a3a', -49.7, 0.86, -8.7);
  box(g, 0.68, 0.17, 0.17, '#e8b93a', -49.7, 0.6, -8.7);
  addCircle(-49.7, -8.7, 0.34, 1.4);
  const taxi = grp(g, -72.6, 0, -8.2, Math.PI / 2);   // 靠邊停，路中央要留給小紅車
  box(taxi, 1.62, 0.6, 3.1, '#f2bd2c', 0, 0.74, 0);
  box(taxi, 1.5, 0.62, 1.6, '#f2bd2c', 0, 1.32, -0.15);
  box(taxi, 1.53, 0.4, 1.34, '#9fc4e8', 0, 1.36, -0.15);
  box(taxi, 1.56, 0.1, 1.66, '#eef3ff', 0, 1.68, -0.15);
  box(taxi, 0.7, 0.26, 0.34, lum('#fff2c4'), 0, 1.86, -0.15);
  [-0.82, 0.82].forEach(wx => [-1.02, 1.02].forEach(wz => cyl(taxi, 0.38, 0.38, 0.26, '#15161f', wx, 0.42, wz, 12).rotation.z = Math.PI / 2));
  addRect(-72.6, -8.2, 1.6, 0.55, 0, 2.2);
  rod(g, -43.2, 0, -8.95, -43.2, 3.3, -8.95, 0.08, '#262e55');
  sign(g, '雪花大道', -43.2, 3.1, -8.84, 2.3, 0.56, { bg: '#1f6a4c', fg: '#ffffff', border: '#ffffff' });
  makeSnowman(g, -39.6, -12.6, 0.95, 0.9);
  addCircle(-39.6, -12.6, 0.8, 3);
  bench(g, -40.3, -15.6, 0.5);
  [[-38.2, -17.6, 0.95], [-42.4, -18.6, 1.15], [-39.2, 8.2, 1.05], [-43.5, 9.5, 0.85]].forEach(([x, z, sc]) => { pine(g, x, z, sc); addCircle(x, z, 0.55, 4); });
  bake(g);
}

