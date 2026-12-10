// 市中心的店裡：7 間店共用一個房間，進門時換上那間店的顏色、貨品和店員（data/shops.js）
// 每間店的貨品、招牌、店員、可點的東西第一次進去時才做，之後切換顯示
import { roomConfig } from '../../config/rooms.js'
import { BREADS, BREAD_TINT, SHAPE_TINT } from '../../data/breads.js'
import { SHOP_ROOMS } from '../../data/shops.js'
import { bake } from '../build/bake.js'
import { lightString, wreath } from '../build/props.js'
import { ball, box, cyl, grp, lum, put, ring } from '../build/shapes.js'
import { sign } from '../build/textures.js'
import { makePerson } from '../characters/person.js'
import { proxyBall, proxyBox } from '../core/pickables.js'
import { THREE } from '../core/three.js'
import { insideUpdaters } from '../core/updaters.js'
import { clamp, pick } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { openBakery, openLetter, toast } from '../ui.js'
import { walk } from '../walk/walker.js'
import { breadModel } from '../zones/downtown/bakery.js'
import { addRoom, leaveRoom, rooms } from './entrances.js'
import { exitDoor } from './room.js'

export const shopRoom = { scene: null, wallMat: null, lowMat: null, floorMat: null, door: null, sets: {}, key: null };
export const SHOP_W = 14, SHOP_D = 10, SHOP_H = 6.4;   // 房間的寬、深、牆高（和我的家一樣，是給放大 1.32 倍的角色用的大小）
const BACK = { x: -2, z: -4.55, w: 8 }, LEFT = { x: -6.55, z: -0.5, w: 6 };      // 貨架
const COUNTER = { x: 4.4, z: -2.6, w: 3.6, d: 1.0, h: 1.25 }, CLERK_AT = { x: 4.4, z: -3.9 };
const TABLE = { x: -1.2, z: 0.6, w: 3.0, d: 1.8, h: 1.1 };
const BOARDS = [0.12, 0.98, 1.84, 2.7];   // 貨架每一層的高度
const WOOD = '#6d452c', WOOD2 = '#8d5c3a';

/* ---- 房間（每間店都一樣的部分） ---- */
export function buildShopRoom() {
  const sc = new THREE.Scene();
  shopRoom.scene = sc;
  sc.userData.pick = 'shop';
  sc.background = new THREE.Color('#150d1f');
  sc.add(new THREE.HemisphereLight('#ffe9cc', '#4a2f55', 0.55));
  sc.add(new THREE.AmbientLight('#6a4660', 0.3));
  const sun = new THREE.DirectionalLight('#ffe6c4', 0.42);
  sun.position.set(4, 12, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 36 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04;
  sc.add(sun);
  const l1 = new THREE.PointLight('#ffc27a', 0.7, 12, 1.6), l2 = new THREE.PointLight('#ffc27a', 0.6, 12, 1.6);
  l1.position.set(COUNTER.x, 4.2, COUNTER.z + 1);
  l2.position.set(TABLE.x, 4.2, TABLE.z);
  sc.add(l1, l2);

  shopRoom.wallMat = new THREE.MeshLambertMaterial({ color: '#f3e2bf' });
  shopRoom.lowMat = new THREE.MeshLambertMaterial({ color: '#3f6f8f' });
  shopRoom.floorMat = new THREE.MeshLambertMaterial({ color: '#9a6a44' });
  const wall = (w, x, z, ry) => {
    const g = grp(sc, x, 0, z, ry);
    const up = put(g, new THREE.PlaneGeometry(w, SHOP_H), shopRoom.wallMat, 0, SHOP_H / 2, 0);
    const low = put(g, new THREE.PlaneGeometry(w, 1.5), shopRoom.lowMat, 0, 0.75, 0.02);
    up.castShadow = low.castShadow = false;
    up.userData.keep = low.userData.keep = true;
    const trim = grp(g);
    box(trim, w, 0.14, 0.12, '#f7eeda', 0, 1.55, 0.06);
    box(trim, w, 0.3, 0.16, '#f7eeda', 0, 0.15, 0.08);
    box(trim, w, 0.28, 0.24, '#6a4030', 0, SHOP_H + 0.1, 0);
    bake(trim);
  };
  wall(SHOP_W, 0, -SHOP_D / 2, 0);
  wall(SHOP_D, -SHOP_W / 2, 0, Math.PI / 2);
  wall(SHOP_D, SHOP_W / 2, 0, -Math.PI / 2);
  const floor = put(sc, new THREE.BoxGeometry(SHOP_W + 0.6, 0.5, SHOP_D + 0.6), shopRoom.floorMat, 0, -0.25, 0);
  floor.userData.keep = true;
  floor.castShadow = false;

  const g = grp(sc);
  for (let i = 1; i < 13; i++) box(g, SHOP_W, 0.012, 0.04, '#3b2418', 0, 0.006, -SHOP_D / 2 + (i * SHOP_D) / 13);   // 木板的縫
  shelfUnit(g, BACK.x, BACK.z, BACK.w, 0);
  shelfUnit(g, LEFT.x, LEFT.z, LEFT.w, Math.PI / 2);
  box(g, COUNTER.w, COUNTER.h - 0.08, COUNTER.d, '#7a4c30', COUNTER.x, (COUNTER.h - 0.08) / 2, COUNTER.z);
  box(g, COUNTER.w + 0.12, 0.08, COUNTER.d + 0.12, '#a07850', COUNTER.x, COUNTER.h - 0.04, COUNTER.z);
  box(g, COUNTER.w - 0.3, 0.7, 0.04, '#8d5c3a', COUNTER.x, 0.6, COUNTER.z + COUNTER.d / 2 + 0.01);
  lightString(g, [-SHOP_W / 2 + 0.2, SHOP_H - 0.45, -SHOP_D / 2 + 0.2], [SHOP_W / 2 - 0.2, SHOP_H - 0.45, -SHOP_D / 2 + 0.2], 0.6, 24);
  wreath(g, COUNTER.x, 4.4, -SHOP_D / 2 + 0.1, 1.6);
  shopRoom.door = exitDoor(sc, g, SHOP_W / 2 - 0.06, 1.4, 'shop', () => leaveRoom());
  bake(g);

  addRoom('shop', {
    scene: sc, pick: 'shop', scale: roomConfig.scale, door: shopRoom.door,
    bounds: { x0: -SHOP_W / 2, x1: SHOP_W / 2, z0: -SHOP_D / 2, z1: SHOP_D / 2 - 0.4 },
    boxes: [
      { x: BACK.x, z: BACK.z, hw: BACK.w / 2 + 0.1, hd: 0.5 },
      { x: LEFT.x, z: LEFT.z, hw: 0.5, hd: LEFT.w / 2 + 0.1 },
      { x: COUNTER.x + 0.2, z: -3.6, hw: 2.4, hd: 1.6 },   // 櫃檯和後面店員站的地方
      { x: TABLE.x, z: TABLE.z, hw: TABLE.w / 2 + 0.1, hd: TABLE.d / 2 + 0.1 },
    ],
    greet: () => { const s = shopRoom.sets[shopRoom.key]; if (s) say(s.clerk.root, '歡迎光臨！', 2.2, 2.5 * roomConfig.scale); },
  });
  /* 店員轉頭看角色、身體輕輕晃 */
  insideUpdaters.push((dt, t) => {
    const s = shopRoom.sets[shopRoom.key];
    if (!s || walk.room !== rooms.shop) return;
    const want = clamp(Math.atan2(walk.x - CLERK_AT.x, walk.z - CLERK_AT.z), -1.1, 1.1);
    s.clerk.root.rotation.y += (want - s.clerk.root.rotation.y) * Math.min(1, dt * 3);
    s.clerk.torso.rotation.y = Math.sin(t * 0.9) * 0.08;
  });
}
/* 貨架：背板、兩側、四層板子（在群組裡，正面朝 +z） */
function shelfUnit(p, x, z, w, ry) {
  const s = grp(p, x, 0, z, ry);
  box(s, w, 3.4, 0.08, WOOD, 0, 1.7, -0.36);
  [-1, 1].forEach(k => box(s, 0.1, 3.4, 0.8, WOOD2, (k * w) / 2, 1.7, 0));
  BOARDS.forEach(y => box(s, w, 0.08, 0.76, WOOD2, 0, y, 0));
  box(s, w + 0.1, 0.1, 0.82, WOOD2, 0, 3.4, 0);
}

/* ---- 貨品：每一種店擺的東西（p 是群組，x, y, z 是放的位置，i 是第幾個，c 是顏色） ---- */
const ITEMS = {
  toys(p, x, y, z, i, c) {
    const k = i % 4, col = c[i % c.length];
    if (k === 0) {
      box(p, 0.36, 0.36, 0.36, col, x, y + 0.18, z);
      box(p, 0.38, 0.38, 0.07, c[(i + 2) % c.length], x, y + 0.18, z);
      box(p, 0.07, 0.38, 0.38, c[(i + 2) % c.length], x, y + 0.18, z);
    } else if (k === 1) ball(p, 0.2, col, x, y + 0.2, z);
    else if (k === 2) {   // 泰迪熊
      ball(p, 0.17, '#a8683a', x, y + 0.17, z);
      ball(p, 0.13, '#a8683a', x, y + 0.42, z);
      [-1, 1].forEach(s => ball(p, 0.05, '#a8683a', x + s * 0.1, y + 0.53, z));
      ball(p, 0.045, '#f3d9a8', x, y + 0.4, z + 0.11);
    } else {   // 錫兵
      cyl(p, 0.07, 0.07, 0.14, '#2b3052', x, y + 0.07, z, 8);
      cyl(p, 0.08, 0.08, 0.24, '#c92f40', x, y + 0.26, z, 8);
      ball(p, 0.07, '#f0c4a2', x, y + 0.45, z);
      cyl(p, 0.06, 0.06, 0.16, '#1d1d24', x, y + 0.58, z, 8);
    }
  },
  books(p, x, y, z, i, c) {   // 一小排書
    let bx = x - 0.24;
    for (let j = 0; j < 5; j++) {
      const w = 0.07 + ((i + j) % 3) * 0.025, h = 0.42 + ((i * 3 + j) % 4) * 0.06;
      box(p, w, h, 0.42, c[(i + j) % c.length], bx + w / 2, y + h / 2, z);
      bx += w + 0.015;
    }
  },
  flowers(p, x, y, z, i, c) {   // 一盆聖誕紅
    cyl(p, 0.16, 0.12, 0.24, '#b5603a', x, y + 0.12, z, 10);
    ball(p, 0.15, '#2f6a3a', x, y + 0.32, z, [1.3, 0.6, 1.3]);
    for (let j = 0; j < 5; j++) { const a = j * 1.26 + i; ball(p, 0.08, c[i % c.length], x + Math.cos(a) * 0.12, y + 0.42, z + Math.sin(a) * 0.12, [1.3, 0.5, 1.3]); }
    ball(p, 0.04, lum('#ffd257'), x, y + 0.46, z);
  },
  chocolate(p, x, y, z, i, c) {
    if (i % 2) {   // 一盒巧克力
      box(p, 0.42, 0.12, 0.3, c[(i >> 1) % c.length], x, y + 0.06, z);
      box(p, 0.44, 0.025, 0.06, lum('#ffd257'), x, y + 0.125, z);
      box(p, 0.32, 0.1, 0.24, c[((i >> 1) + 2) % c.length], x, y + 0.18, z);
    } else {   // 一盤松露巧克力
      cyl(p, 0.22, 0.2, 0.03, '#f8f4ea', x, y + 0.02, z, 14);
      [[-0.09, 0], [0.09, 0], [0, 0.08], [0, -0.08], [0, 0]].forEach(([a, b], j) => ball(p, 0.05, j % 2 ? '#5a2f1c' : '#7a4426', x + a, y + 0.08, z + b));
    }
  },
  cafe(p, x, y, z, i, c) {
    if (i % 3 === 2) {   // 咖啡豆罐
      cyl(p, 0.13, 0.13, 0.34, '#e8dcc0', x, y + 0.17, z, 10);
      cyl(p, 0.12, 0.12, 0.2, '#5a2f1c', x, y + 0.11, z, 10);
      cyl(p, 0.14, 0.14, 0.05, '#6b3a24', x, y + 0.36, z, 10);
    } else for (let j = 0; j < 2; j++) {   // 兩個馬克杯
      const mx = x - 0.12 + j * 0.24, col = c[(i + j) % c.length];
      cyl(p, 0.09, 0.08, 0.18, col, mx, y + 0.09, z, 10);
      ring(p, 0.05, 0.015, col, mx + 0.1, y + 0.1, z);
    }
  },
  bread(p, x, y, z, i) {
    const b = BREADS[(i * 7) % BREADS.length], h = grp(p, x, y, z);
    h.scale.setScalar(1.5);
    breadModel(h, b.shape, BREAD_TINT[b.name] || SHAPE_TINT[b.shape]);
  },
  post(p, x, y, z, i) {
    if (i % 3 === 0) {   // 綁了麻繩的包裹
      box(p, 0.4, 0.3, 0.32, '#c98a45', x, y + 0.15, z);
      box(p, 0.03, 0.31, 0.33, '#e8d8b0', x, y + 0.15, z);
      box(p, 0.41, 0.31, 0.03, '#e8d8b0', x, y + 0.15, z);
    } else {   // 一疊信，上面貼了郵票
      for (let j = 0; j < 3; j++) box(p, 0.36, 0.03, 0.26, j === 1 ? '#f8f4ea' : '#efe6d2', x, y + 0.015 + j * 0.035, z);
      box(p, 0.06, 0.012, 0.07, '#d63a4c', x + 0.12, y + 0.11, z - 0.07);
    }
  },
};
/* 一排東西：從 x0 到 x1，每隔 step 放一個 */
export function shelfRow(p, s, x0, x1, y, z, step, i0) {
  let i = i0;
  for (let x = x0; x <= x1 + 0.001; x += step) ITEMS[s.goods](p, x, y, z, i++, s.colors);
  return i;
}
/* 中間的桌子：咖啡館是兩張小圓桌和椅子，其他店是擺滿東西的展示桌 */
function middle(p, s) {
  if (s.goods === 'cafe') {
    [[TABLE.x - 0.8, TABLE.z - 0.2], [TABLE.x + 0.8, TABLE.z + 0.3]].forEach(([x, z], k) => {
      cyl(p, 0.6, 0.6, 0.07, WOOD2, x, 1.05, z, 20);
      cyl(p, 0.07, 0.1, 1.0, WOOD, x, 0.5, z, 8);
      cyl(p, 0.32, 0.36, 0.06, WOOD, x, 0.03, z, 14);
      [-1, 1].forEach(sd => {
        const cx = x + sd * 0.95;
        box(p, 0.5, 0.08, 0.5, '#a82f3c', cx, 0.62, z);
        box(p, 0.08, 0.7, 0.5, WOOD, cx + sd * 0.24, 0.95, z);
        [-0.2, 0.2].forEach(a => [-0.2, 0.2].forEach(b => box(p, 0.06, 0.6, 0.06, WOOD, cx + a, 0.3, z + b)));
      });
      ITEMS.cafe(p, x, 1.09, z, k, s.colors);
    });
    return;
  }
  box(p, TABLE.w, 0.1, TABLE.d, WOOD2, TABLE.x, TABLE.h - 0.05, TABLE.z);
  box(p, TABLE.w + 0.04, 0.3, TABLE.d + 0.04, '#a82f3c', TABLE.x, TABLE.h - 0.2, TABLE.z);
  [-1, 1].forEach(a => [-1, 1].forEach(b => box(p, 0.1, TABLE.h - 0.1, 0.1, WOOD, TABLE.x + (a * (TABLE.w - 0.2)) / 2, (TABLE.h - 0.1) / 2, TABLE.z + (b * (TABLE.d - 0.2)) / 2)));
  const i = shelfRow(p, s, TABLE.x - 1.1, TABLE.x + 1.1, TABLE.h, TABLE.z - 0.42, 0.55, 3);
  shelfRow(p, s, TABLE.x - 0.85, TABLE.x + 0.85, TABLE.h, TABLE.z + 0.42, 0.55, i);
}
/* 櫃檯上：收銀機（咖啡館是咖啡機），旁邊擺兩樣這間店的東西 */
function counterTop(p, s) {
  const y = COUNTER.h, x = COUNTER.x, z = COUNTER.z;
  if (s.goods === 'cafe') {
    box(p, 0.62, 0.62, 0.46, '#c9ccd8', x + 1.1, y + 0.31, z - 0.1);
    box(p, 0.5, 0.06, 0.3, '#3a3c48', x + 1.1, y + 0.08, z + 0.1);
    cyl(p, 0.08, 0.08, 0.2, lum('#ffd257'), x + 1.1, y + 0.5, z + 0.14, 8).rotation.x = Math.PI / 2;
  } else {
    box(p, 0.5, 0.3, 0.4, '#2b3052', x + 1.1, y + 0.15, z - 0.05);
    box(p, 0.42, 0.14, 0.06, lum('#9fe0b0'), x + 1.1, y + 0.36, z + 0.06).rotation.x = -0.4;
  }
  ITEMS[s.goods](p, x - 0.9, y, z, 0, s.colors);
  ITEMS[s.goods](p, x - 0.2, y, z, 1, s.colors);
}

/* ---- 換成某一間店 ---- */
export function themeShop(key) {
  const s = SHOP_ROOMS.find(v => v.key === key);
  if (!s) return;
  shopRoom.wallMat.color.set(s.wall);
  shopRoom.lowMat.color.set(s.low);
  shopRoom.floorMat.color.set(s.floor);
  if (!shopRoom.sets[key]) shopRoom.sets[key] = buildSet(s);
  Object.keys(shopRoom.sets).forEach(k => { shopRoom.sets[k].root.visible = k === key; });
  shopRoom.key = key;
}
const COUNTER_CMD = { openBakery: () => openBakery(), openLetter: () => openLetter() };
function buildSet(s) {
  const sc = shopRoom.scene, root = grp(sc), goods = grp(root);
  let i = 0;
  BOARDS.forEach(y => { i = shelfRow(goods, s, BACK.x - BACK.w / 2 + 0.45, BACK.x + BACK.w / 2 - 0.45, y + 0.04, BACK.z + 0.02, 0.6, i); });
  const left = grp(goods, LEFT.x, 0, LEFT.z, Math.PI / 2);
  BOARDS.forEach(y => { i = shelfRow(left, s, -LEFT.w / 2 + 0.45, LEFT.w / 2 - 0.45, y + 0.04, 0.02, 0.6, i); });
  middle(goods, s);
  counterTop(goods, s);
  bake(goods);
  sign(root, s.name, BACK.x, 4.4, -SHOP_D / 2 + 0.06, 4.8, 0.9, { bg: s.signBg });
  const clerk = makePerson({ ...s.clerk, scale: roomConfig.scale });
  clerk.root.position.set(CLERK_AT.x, 0, CLERK_AT.z);
  root.add(clerk.root);
  let li = 0;
  const look = () => toast(pick(s.look));
  proxyBall('shop', clerk.root, 0.6, 0, 1.2, 0, '和店員聊聊', () => say(clerk.root, s.lines[li++ % s.lines.length], 2.6, 2.5 * roomConfig.scale));
  proxyBox('shop', root, BACK.w, 3.4, 0.9, BACK.x, 1.7, BACK.z, '看看貨架', look);
  proxyBox('shop', root, 0.9, 3.4, LEFT.w, LEFT.x, 1.7, LEFT.z, '看看貨架', look);
  proxyBox('shop', root, TABLE.w, 1.3, TABLE.d, TABLE.x, 0.65, TABLE.z, s.goods === 'cafe' ? '喝杯熱可可' : '看看桌上的東西', look);
  if (s.counter) proxyBox('shop', root, COUNTER.w, COUNTER.h, COUNTER.d, COUNTER.x, COUNTER.h / 2, COUNTER.z, s.counter.label, () => COUNTER_CMD[s.counter.cmd]());
  return { root, clerk };
}
