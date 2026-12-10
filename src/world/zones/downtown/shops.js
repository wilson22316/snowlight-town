// 市中心：商店街
import { GIFT_COLORS, LIGHT_COLORS, door, lamp, lightString, swingDoor, windowFrame } from '../../build/props.js'
import { ball, box, cyl, grp, lum, snowRoof } from '../../build/shapes.js'
import { sign } from '../../build/textures.js'
import { makePerson } from '../../characters/person.js'
import { addRect, spill, toWorld } from '../../core/colliders.js'
import { proxyBox } from '../../core/pickables.js'
import { scene } from '../../core/stage.js'
import { addEntrance } from '../../interior/entrances.js'
import { toast } from '../../ui.js'

/* ---- 商店 ---- */
export function shop(g, o) {
  const { x, z, ry, w = 7, h = 5, d = 6, wall, roof = '#7b3346', name, awning = ['#d63a4c', '#f5f1e8'] } = o;
  const doorX = o.doorX === undefined ? w / 2 - 1.2 : o.doorX;
  const s = grp(g, x, 0, z, ry);
  box(s, w, h, d, wall, 0, h / 2, 0);
  box(s, w + 0.2, 0.55, d + 0.2, '#5e5a82', 0, 0.27, 0);
  snowRoof(s, w + 0.9, 2.5, d + 0.7, roof, h);
  box(s, 0.86, 0.86, 0.1, lum('#ffd98c'), 0, h + 0.82, d / 2 + 0.37);
  box(s, 0.08, 0.9, 0.05, '#6a4a3a', 0, h + 0.82, d / 2 + 0.44);
  box(s, 0.72, 2.0, 0.72, '#8f4c45', -w * 0.27, h + 1.75, -d * 0.2);
  box(s, 0.92, 0.2, 0.92, '#eef3ff', -w * 0.27, h + 2.82, -d * 0.2);
  if (o.key) {   // 走得進去的店：門會開
    const pivot = swingDoor(s, doorX, d / 2), c = toWorld(x, z, ry, doorX, d / 2);
    addEntrance({ key: o.key, x: c.x, z: c.z, ry, pivot });
  } else door(s, doorX, d / 2);
  if (o.window !== false) {
    const l = -w / 2 + 0.45, r = doorX - 0.98, ww = r - l, cx = (l + r) / 2;
    windowFrame(s, cx, 1.55, d / 2, ww, 1.65);
    const n = Math.max(2, Math.floor(ww / 0.75));
    for (let i = 0; i < n; i++) {
      const ix = cx - ww / 2 + (ww / n) * (i + 0.5), c = (o.goods || GIFT_COLORS)[i % (o.goods || GIFT_COLORS).length];
      if (i % 2) box(s, 0.34, 0.34, 0.2, c, ix, 0.94, d / 2 + 0.2); else ball(s, 0.2, c, ix, 0.96, d / 2 + 0.2);
    }
  }
  const n = Math.round(w / 0.62), sw = w / n;
  for (let i = 0; i < n; i++) box(s, sw, 0.1, 1.15, awning[i % 2], -w / 2 + sw * (i + 0.5), 2.84, d / 2 + 0.5).rotation.x = 0.32;
  const sh = Math.min(1.05, h - 3.55);
  sign(s, name, 0, 3.2 + (h - 3.2) / 2, d / 2 + 0.09, Math.min(w * 0.84, 7), sh);
  const bulbs = Math.floor(w / 0.55);
  for (let i = 0; i <= bulbs; i++) ball(s, 0.085, lum(LIGHT_COLORS[i % 4]), -w / 2 + (w / bulbs) * i, h - 0.04, d / 2 + 0.43);
  [-1, 1].forEach(k => {
    box(s, 0.1, 1.25, 1.5, '#f1e8d6', k * (w / 2 + 0.01), 1.75, 0);
    box(s, 0.1, 1.08, 1.32, lum('#ffd48a'), k * (w / 2 + 0.035), 1.75, 0);
    box(s, 0.08, 1.1, 0.1, lum('#ffd48a'), k * (w / 2 + 0.01), 4.0, -1.4);
    box(s, 0.1, 0.9, 0.9, lum('#ffd48a'), k * (w / 2 + 0.01), 3.9, 0.9);
  });
  [-w / 4, w / 4].forEach(bx => box(s, 1.1, 1.1, 0.1, lum('#f7c77a'), bx, 2.2, -d / 2 - 0.02));
  addRect(x, z, w / 2 + 0.15, d / 2 + 0.15, ry, h + 2.6);
  const f = toWorld(x, z, ry, 0, d / 2 + 1.6);
  spill(f.x, f.z, 6, '#ffd49a', 0.55);
  return s;
}
export const facing = (x, z) => Math.atan2(-x, -z);
export function buildShops(g) {
  const list = [
    { key: 'toy', x: 0, z: -21.5, ry: 0, w: 8, wall: '#3f6f8f', roof: '#a33a46', name: '玩具店', say: '玩具店裡傳出發條火車的聲音。' },
    { key: 'cafe', x: -22.3, z: 3.2, ry: Math.PI / 2, w: 6.4, wall: '#a9785a', roof: '#4a5b86', name: '暖爐咖啡館', say: '熱可可上面加了三顆棉花糖。' },
    { key: 'florist', x: -17.2, z: 16.4, ry: facing(-17.2, 16.4), w: 6.2, wall: '#7a8f6a', roof: '#6b3a58', name: '冬青花店', say: '聖誕紅今天開得特別好。', goods: ['#d63a4c', '#2f8a5c', '#f4ecdc'] },
    { key: 'chocolate', x: 22.3, z: 3.2, ry: -Math.PI / 2, w: 6.4, wall: '#7c4a46', roof: '#335f55', name: '巧克力工坊', say: '整條街都是可可香。', goods: ['#6b3a24', '#a8683a', '#f3d9a8'] },
    { key: 'books', x: 17.2, z: 16.4, ry: facing(17.2, 16.4), w: 6.2, wall: '#5b5a93', roof: '#8a3d3d', name: '雪夜書店', say: '櫥窗擺著今年的聖誕故事書。' }
  ];
  list.forEach(o => {
    const h = 5;
    shop(g, o);
    const p = toWorld(o.x, o.z, o.ry, 0, 0.2);
    proxyBox('world', scene, o.w, h, 6.4, p.x, h / 2, p.z, o.name, () => toast(o.say), { ry: o.ry });
  });
  [[-6.6, 21.5, Math.PI / 2, '熱可可', ['#8a4a2a', '#f4ecdc']], [6.6, 21.5, -Math.PI / 2, '聖誕市集', ['#2f8a5c', '#f4ecdc']]].forEach(([x, z, ry, name, aw]) => {
    const s = grp(g, x, 0, z, ry);
    box(s, 3.6, 1.1, 1.6, '#9a6a42', 0, 0.55, 0);
    [-1.7, 1.7].forEach(k => cyl(s, 0.08, 0.08, 2.9, '#f1e8d6', k, 1.45, 0.65, 6));
    for (let i = 0; i < 8; i++) box(s, 0.5, 0.1, 2.0, aw[i % 2], -1.75 + i * 0.5, 2.95, 0).rotation.x = 0.2;
    sign(s, name, 0, 2.38, 0.86, 2.6, 0.55);
    for (let i = 0; i < 6; i++) ball(s, 0.17, GIFT_COLORS[i], -1.4 + i * 0.56, 1.27, 0.3);
    const v = makePerson({ coat: aw[0], hat: 'santa', scale: 0.9 });
    v.root.position.set(0, 0, -0.35);
    s.add(v.root);
    addRect(x, z, 1.85, 0.95, ry, 3.2);
    spill(x, z, 4.5, '#ffd49a', 0.5);
    proxyBox('world', scene, 1.9, 2.6, 3.7, x, 1.4, z, name, () => toast(name === '熱可可' ? '老闆遞給你一杯熱可可。' : '市集攤位上堆滿手作吊飾。'));
  });
  [[-4.1, 28], [4.1, 28], [-3.4, 16.5], [3.4, 16.5]].forEach(([x, z]) => lamp(g, x, z));
  lightString(g, [-3.4, 3.95, 16.5], [3.4, 3.95, 16.5], 0.45, 12);
}

