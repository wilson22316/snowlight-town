// 室內：客廳、壁爐、聖誕大餐
import { roomConfig } from '../../config/rooms.js'
import { SHAPE_TINT } from '../../data/breads.js'
import { bake } from '../build/bake.js'
import { GIFT_COLORS, LIGHT_COLORS, giftBox, keepBaked, lightString, wreath } from '../build/props.js'
import { ball, box, cone, cyl, grp, lum, put, ring } from '../build/shapes.js'
import { glowSprite, sign } from '../build/textures.js'
import { makeSnowman } from '../characters/figures.js'
import { proxyBox } from '../core/pickables.js'
import { state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { insideUpdaters } from '../core/updaters.js'
import { TAU, V3, pick } from '../core/utils.js'
import { burst } from '../effects/particles.js'
import { toast } from '../ui.js'
import { breadModel } from '../zones/downtown/bakery.js'
import { exitHome } from './doors.js'
import { addRoom } from './entrances.js'
import { HOME_VARIANT, TREE_POS, candle, home, rebuildHomeTree, windowView } from './home.js'
import { pets } from './pets.js'
import { santaCookie, santaVisit } from './santaVisit.js'

export function buildInterior() {
  const sc = new THREE.Scene();
  home.scene = sc;
  sc.background = new THREE.Color('#150d1f');
  sc.add(new THREE.HemisphereLight('#ffe9cc', '#4a2f55', 0.5));
  sc.add(new THREE.AmbientLight('#6a4660', 0.28));
  const sun = new THREE.DirectionalLight('#ffe6c4', 0.38);
  sun.position.set(5, 13, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04;
  sc.add(sun);
  const fireLight = new THREE.PointLight('#ff8b3d', 1.25, 17, 1.5);
  fireLight.position.set(-3.2, 1.5, -3.9);
  const treeLight = new THREE.PointLight('#ffc27a', 0.5, 9, 1.6);
  treeLight.position.set(TREE_POS.x, 3, TREE_POS.z + 2.3);
  const tableLight = new THREE.PointLight('#ffb45a', 0, 8, 1.6);
  tableLight.position.set(-4.4, 2.6, 1.8);
  sc.add(fireLight, treeLight, tableLight);

  home.wallMat = new THREE.MeshLambertMaterial({ color: HOME_VARIANT.wall });
  home.lowMat = new THREE.MeshLambertMaterial({ color: HOME_VARIANT.low });
  home.rugMat = new THREE.MeshLambertMaterial({ color: HOME_VARIANT.rug });
  const wall = (w, x, z, ry) => {
    const g = grp(sc, x, 0, z, ry);
    const up = put(g, new THREE.PlaneGeometry(w, 7), home.wallMat, 0, 3.5, 0);
    const low = put(g, new THREE.PlaneGeometry(w, 1.5), home.lowMat, 0, 0.75, 0.02);
    up.castShadow = low.castShadow = false;
    up.userData.keep = low.userData.keep = true;
    const trim = grp(g);
    box(trim, w, 0.14, 0.12, '#f7eeda', 0, 1.55, 0.06);
    box(trim, w, 0.3, 0.16, '#f7eeda', 0, 0.15, 0.08);
    box(trim, w, 0.28, 0.24, '#6a4030', 0, 7.1, 0.0);
    for (let x2 = -w / 2 + 0.7; x2 < w / 2; x2 += 1.4) box(trim, 0.08, 1.15, 0.06, '#d8c7a8', x2, 0.86, 0.05);
    bake(trim);
  };
  wall(18, 0, -6, 0);
  wall(12, -9, 0, Math.PI / 2);
  wall(12, 9, 0, -Math.PI / 2);

  const g = grp(sc);
  for (let i = 0; i < 16; i++) box(g, 18, 0.2, 0.75, i % 3 === 0 ? '#8a5a3a' : i % 3 === 1 ? '#966442' : '#7f5234', 0, -0.1, -5.62 + i * 0.75);
  box(g, 18.6, 0.5, 12.6, '#3b2418', 0, -0.46, 0);
  const rug = put(sc, new THREE.CylinderGeometry(3.3, 3.3, 0.04, 48), home.rugMat, -1.0, 0.02, -0.6);
  rug.userData.keep = true; rug.castShadow = false;
  ring(g, 2.9, 0.045, '#f1e2bf', -1.0, 0.05, -0.6, TAU, 64).rotation.x = Math.PI / 2;
  ring(g, 2.45, 0.03, '#f1e2bf', -1.0, 0.05, -0.6, TAU, 64).rotation.x = Math.PI / 2;

  /* 壁爐 */
  const fx = -3.2;
  box(g, 4.5, 7, 0.95, '#8e4b3f', fx, 3.5, -5.52);
  for (let r = 0; r < 18; r++) for (let c = 0; c < 6; c++) {
    const bx = fx - 1.9 + c * 0.74 + (r % 2) * 0.28;
    if (r < 7 && Math.abs(bx - fx) < 1.4) continue;
    if ((r * 7 + c * 3) % 4 === 0) box(g, 0.64, 0.28, 0.05, (r + c) % 2 ? '#a25a49' : '#7c3f36', bx, 0.2 + r * 0.38, -5.03);
  }
  box(g, 2.5, 1.8, 0.08, '#170d10', fx, 1.05, -5.01);
  cyl(g, 1.25, 1.25, 0.07, '#170d10', fx, 1.9, -5.015, 24).rotation.x = Math.PI / 2;
  ring(g, 1.36, 0.14, '#c9bfd0', fx, 1.9, -4.98, Math.PI, 24);
  [-1.36, 1.36].forEach(k => box(g, 0.28, 1.9, 0.12, '#c9bfd0', fx + k, 0.95, -4.99));
  box(g, 5.1, 0.24, 1.5, '#5d3826', fx, 3.52, -5.2);
  box(g, 3.9, 0.18, 1.5, '#b7aec2', fx, 0.09, -4.5);
  [[-0.35, 0.42, 0.25], [0.35, 0.42, -0.3], [0, 0.66, 0.05]].forEach(([dx, y, a]) => cyl(g, 0.17, 0.17, 1.3, '#5a3822', fx + dx, y, -4.62, 9).rotation.set(0, a, Math.PI / 2));
  const flames = [['#ff6f25', 0.36, 1.15, -0.34], ['#ff8f2e', 0.42, 1.4, 0.08], ['#ffc13d', 0.27, 1.0, 0.36], ['#ffdf6e', 0.2, 0.78, -0.08], ['#fff3b8', 0.11, 0.48, 0.1]].map(([c, r, h, dx], i) => {
    const m = cone(sc, r, h, lum(c), fx + dx, 0.5 + h / 2, -4.66 + i * 0.06, 7);
    m.castShadow = false;
    return { m, r, h };
  });
  const fireGlow = glowSprite(sc, '#ff8a35', 3.8, fx, 1.1, -4.3, 0.6);
  insideUpdaters.push((dt, t) => {
    flames.forEach((f, i) => { const k = 0.8 + Math.sin(t * (10 + i * 3.1) + i * 2) * 0.17 + Math.sin(t * 21 + i) * 0.08; f.m.visible = !home.fireOut; f.m.scale.set(f.r * (1.12 - k * 0.12), f.h * k, f.r * 0.7); f.m.position.y = 0.5 + (f.h * k) / 2; });
    fireLight.intensity = home.fireOut ? 0.4 : 1.2 + Math.sin(t * 12) * 0.13 + Math.sin(t * 7.1) * 0.1;
    fireGlow.material.opacity = home.fireOut ? 0.14 : 0.5 + Math.sin(t * 9.4) * 0.09;
  });
  proxyBox('inside', sc, 2.6, 2.4, 0.9, fx, 1.25, -4.6, '撥一撥爐火', () => { burst(sc, V3(fx, 1.2, -4.4), { color: '#ffb04a', count: 30, speed: 2.2, size: 0.18, gravity: -0.7 }); toast('木柴劈啪一聲，火星往煙囪飄。'); });
  [[-1.55, '#c9374a'], [0, '#2f7a5c'], [1.55, '#c9374a']].forEach(([dx, c]) => {
    box(g, 0.42, 0.75, 0.16, c, fx + dx, 2.98, -4.38);
    box(g, 0.62, 0.32, 0.18, c, fx + dx + 0.12, 2.55, -4.38);
    box(g, 0.52, 0.2, 0.2, '#f6f1e6', fx + dx, 3.38, -4.38);
    ball(g, 0.07, lum('#ffd257'), fx + dx, 3.0, -4.27);
  });
  cyl(g, 0.46, 0.46, 0.2, '#5d3826', fx, 4.1, -5.0, 24).rotation.x = Math.PI / 2;
  cyl(g, 0.37, 0.37, 0.22, '#fbf4e2', fx, 4.1, -4.99, 24).rotation.x = Math.PI / 2;
  box(g, 0.035, 0.27, 0.02, '#2a1c14', fx, 4.2, -4.86);
  box(g, 0.2, 0.035, 0.02, '#2a1c14', fx + 0.08, 4.1, -4.86);
  ring(g, 0.72, 0.21, '#276b45', fx, 5.5, -4.94, TAU, 36);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ball(g, 0.08, lum(LIGHT_COLORS[i % 4]), fx + Math.cos(a) * 0.72, 5.5 + Math.sin(a) * 0.72, -4.72); }
  ball(g, 0.17, '#d63a4c', fx - 0.17, 4.79, -4.7, [1.4, 0.8, 0.7]); ball(g, 0.17, '#d63a4c', fx + 0.17, 4.79, -4.7, [1.4, 0.8, 0.7]);
  lightString(g, [-8.8, 6.7, -5.85], [-1.5, 6.7, -4.85], 0.5, 16);
  lightString(g, [-1.5, 6.7, -4.85], [8.8, 6.7, -5.85], 0.7, 22);

  /* 聖誕大餐 */
  const tx = -4.4, tz = 1.9, ty = 1.22;
  box(g, 3.8, 0.12, 2.3, '#7a4c30', tx, ty - 0.1, tz);
  box(g, 3.86, 0.05, 2.36, '#a82f3c', tx, ty - 0.025, tz);
  box(g, 3.9, 0.012, 0.8, '#f6efdc', tx, ty + 0.006, tz);
  [-1.65, 1.65].forEach(x => [-0.92, 0.92].forEach(z => box(g, 0.14, 1.1, 0.14, '#5d3826', tx + x, 0.55, tz + z)));
  [[-1.05, -1.65, 0], [1.05, -1.65, 0], [-1.05, 1.65, Math.PI], [1.05, 1.65, Math.PI]].forEach(([x, z, ry]) => {
    const c = grp(g, tx + x, 0, tz + z, ry);
    box(c, 0.85, 0.12, 0.8, '#8d5c3a', 0, 0.72, 0);
    box(c, 0.85, 0.95, 0.1, '#8d5c3a', 0, 1.2, -0.36);
    box(c, 0.76, 0.07, 0.68, '#2f6a58', 0, 0.81, 0.03);
    [-0.35, 0.35].forEach(a => [-0.32, 0.32].forEach(b => box(c, 0.09, 0.68, 0.09, '#5d3826', a, 0.34, b)));
  });
  cyl(g, 0.62, 0.55, 0.06, '#e9eefc', tx, ty + 0.04, tz, 24);
  ball(g, 1, '#b4662a', tx, ty + 0.33, tz, [0.45, 0.28, 0.33]);
  ball(g, 1, '#c8802f', tx - 0.05, ty + 0.46, tz, [0.3, 0.14, 0.24]);
  [-1, 1].forEach(s => { cyl(g, 0.12, 0.06, 0.4, '#a85a24', tx + 0.35, ty + 0.33, tz + s * 0.24, 8).rotation.z = -1.0; ball(g, 0.065, '#fbf3df', tx + 0.53, ty + 0.45, tz + s * 0.24); });
  [[-0.5, 0.2], [0.48, -0.28], [-0.42, -0.3], [0.1, 0.43]].forEach(([x, z], i) => ball(g, 0.07, i % 2 ? '#5f9a3f' : '#d63a4c', tx + x, ty + 0.1, tz + z));
  [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]].forEach(([x, z]) => {
    cyl(g, 0.31, 0.28, 0.035, '#fbf8f0', tx + x, ty + 0.03, tz + z, 20);
    ring(g, 0.25, 0.012, '#c9374a', tx + x, ty + 0.052, tz + z).rotation.x = Math.PI / 2;
    cyl(g, 0.085, 0.06, 0.24, '#9fd0e8', tx + x + (x > 0 ? -0.34 : 0.34), ty + 0.13, tz + z * 0.78, 10);
  });
  cyl(g, 0.25, 0.16, 0.18, '#f6f1e6', tx - 1.2, ty + 0.1, tz, 16); ball(g, 1, '#a82038', tx - 1.2, ty + 0.19, tz, [0.21, 0.07, 0.21]);
  const loaf = grp(g, tx + 1.22, ty + 0.01, tz, 0.7); loaf.scale.setScalar(1.9); breadModel(loaf, 'stollen', SHAPE_TINT.stollen);
  const pie = grp(g, tx + 0.02, ty + 0.01, tz - 0.78); cyl(pie, 0.29, 0.25, 0.14, '#c98a45', 0, 0.07, 0, 20); cyl(pie, 0.24, 0.24, 0.02, '#a8303a', 0, 0.15, 0, 20);
  box(pie, 0.44, 0.02, 0.05, '#e0ac62', 0, 0.165, 0.07); box(pie, 0.44, 0.02, 0.05, '#e0ac62', 0, 0.165, -0.07);
  home.candles = [];
  candle(g, tx - 0.62, ty, tz + 0.12, '#f6efdc'); candle(g, tx + 0.72, ty, tz - 0.14, '#c9374a');
  candle(g, tx - 0.55, ty, tz - 0.72, '#c9374a'); candle(g, tx + 0.58, ty, tz + 0.72, '#f6efdc');
  candle(g, fx - 2.05, 3.64, -4.75, '#f6efdc'); candle(g, fx + 2.05, 3.64, -4.75, '#f6efdc');
  proxyBox('inside', sc, 3.8, 0.8, 2.3, tx, 1.1, tz, '聖誕大餐', () => toast(pick(['烤火雞的皮脆脆的，蔓越莓醬剛剛好。', '史多倫要切薄片，一天吃一片。', '派還是熱的！'])));
  insideUpdaters.push((dt, t) => {
    home.candles.forEach((c, i) => { const k = 1 + Math.sin(t * (13 + i) + i * 3) * 0.14; c.flame.scale.set(0.052, 0.12 * k, 0.052); c.glow.scale.setScalar(1.05 * (0.92 + k * 0.1)); });
    tableLight.intensity = state.candles.filter(Boolean).length * 0.14;
  });

  /* 窗、書櫃、門 */
  const view = windowView();
  const win = grp(sc, -8.93, 3.75, -1.7, Math.PI / 2);
  const pane = put(win, new THREE.PlaneGeometry(3.2, 2.75), new THREE.MeshBasicMaterial({ map: view, toneMapped: false }), 0, 0, 0.02);
  pane.castShadow = false;
  const fr = grp(win);
  [[3.45, 0.16, 0, 1.45], [3.45, 0.24, 0, -1.47]].forEach(([w, h, x, y]) => box(fr, w, h, 0.34, '#f7eeda', x, y, 0.1));
  [-1.66, 0, 1.66].forEach(x => box(fr, x ? 0.16 : 0.09, 3.0, 0.14, '#f7eeda', x, 0, 0.08));
  box(fr, 3.3, 0.09, 0.12, '#f7eeda', 0, 0.1, 0.08);
  [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) ball(fr, 1, i % 2 ? '#a82f3c' : '#bb3a48', s * (1.95 + (i % 2) * 0.12), 0.95 - i * 0.75, 0.2, [0.28 - (i === 2 ? 0.1 : 0), 0.52, 0.16]); box(fr, 0.55, 0.09, 0.22, '#e8c968', s * 1.98, -0.55, 0.24); });
  box(fr, 4.7, 0.22, 0.3, '#6a4030', 0, 1.68, 0.18);
  bake(fr);
  const shelf = grp(g, -8.58, 0, 3.2, Math.PI / 2);
  box(shelf, 2.5, 3.5, 0.12, '#5d3826', 0, 1.75, -0.32);
  [-1.25, 1.25].forEach(x => box(shelf, 0.12, 3.5, 0.72, '#6d452c', x, 1.75, 0));
  [0.12, 0.98, 1.84, 2.7, 3.5].forEach((y, row) => {
    box(shelf, 2.5, 0.1, 0.72, '#6d452c', 0, y, 0);
    if (row > 3) return;
    let x = -1.1, i = row * 3;
    while (x < 0.95) { const w = 0.12 + ((i * 7) % 5) * 0.025, h = 0.48 + ((i * 3) % 4) * 0.07; box(shelf, w, h, 0.46, GIFT_COLORS[i % 6], x + w / 2, y + 0.05 + h / 2, 0.02); x += w + 0.025; i++; }
  });
  makeSnowman(shelf, 0.4, 0.05, 0.2, 0).position.y = 3.55;
  const exit = exitDoor(sc, g, 8.94, -2.9, 'inside', () => exitHome());

  /* 沙發與點心桌 */
  const sofa = grp(g, 7.2, 0, 1.7, -Math.PI / 2);
  box(sofa, 3.7, 0.55, 1.45, '#2f6a58', 0, 0.55, 0);
  box(sofa, 3.7, 1.35, 0.42, '#2f6a58', 0, 1.2, -0.6);
  [-1.95, 1.95].forEach(x => { box(sofa, 0.4, 0.95, 1.5, '#27594a', x, 0.75, 0); cyl(sofa, 0.23, 0.23, 1.52, '#27594a', x, 1.24, 0, 12).rotation.x = Math.PI / 2; });
  [-0.9, 0.9].forEach(x => ball(sofa, 1, '#397d69', x, 0.9, 0.1, [0.86, 0.18, 0.62]));
  ball(sofa, 1, '#c9374a', -1.2, 1.28, -0.24, [0.44, 0.42, 0.2]); ball(sofa, 1, '#f2e2b8', 1.2, 1.26, -0.24, [0.42, 0.4, 0.2]);
  [-1.7, 1.7].forEach(x => [-0.55, 0.55].forEach(z => box(sofa, 0.16, 0.3, 0.16, '#4a2c1c', x, 0.14, z)));
  proxyBox('inside', sc, 1.7, 1.9, 4.2, 7.2, 0.95, 1.7, '沙發', () => toast('沙發軟得讓人不想起來。'));
  const cx = 6.1, cz = -4.9;
  cyl(g, 0.6, 0.6, 0.09, '#8d5c3a', cx, 1.0, cz, 20); cyl(g, 0.09, 0.14, 0.95, '#5d3826', cx, 0.5, cz, 8); cyl(g, 0.36, 0.4, 0.08, '#5d3826', cx, 0.05, cz, 16);
  cyl(g, 0.34, 0.3, 0.035, '#fbf8f0', cx - 0.12, 1.07, cz + 0.06, 20);
  cyl(g, 0.12, 0.1, 0.34, '#f8fbff', cx + 0.32, 1.22, cz - 0.12, 12);
  home.cookies = [[-0.25, 0.1, 0], [-0.04, 0.18, 0], [-0.02, -0.05, 0], [-0.22, -0.07, 0.055], [-0.1, 0.05, 0.1]].map(([x, z, y]) => {
    const c = grp(sc, cx + x, 1.11 + y, cz + z);
    cyl(c, 0.12, 0.12, 0.05, '#c8873f', 0, 0, 0, 14);
    [[0.04, 0.03], [-0.05, -0.02], [0.01, -0.06]].forEach(([a, b]) => ball(c, 0.022, '#5c2f1c', a, 0.03, b));
    return bake(c);
  });
  proxyBox('inside', sc, 1.3, 0.8, 1.3, cx, 1.2, cz, '餅乾和牛奶', () => eatCookie());

  home.gifts = grp(sc);
  [[1.25, -2.55, 0.62, 0], [4.25, -2.5, 0.72, 2], [3.3, -1.5, 0.48, 3], [2.0, -1.75, 0.4, 4]].forEach(([x, z, s, i]) => giftBox(home.gifts, x, 0, z, s, GIFT_COLORS[i], GIFT_COLORS[(i + 5) % 6], x * 1.7));
  bake(home.gifts);
  bake(g);
  rebuildHomeTree();
  /* 走路時的牆和家具（軸對齊的方框、圓） */
  addRoom('home', {
    scene: sc, pick: 'inside', scale: roomConfig.scale, door: exit,
    bounds: { x0: -9, x1: 9, z0: -6, z1: 5.6 },
    boxes: [
      { x: -3.2, z: -4.9, hw: 2.3, hd: 1.15 },   // 壁爐
      { x: -4.4, z: 1.9, hw: 2.0, hd: 2.0 },     // 餐桌和椅子
      { x: -8.6, z: 3.2, hw: 0.45, hd: 1.35 },   // 書櫃
      { x: 7.25, z: 1.7, hw: 0.9, hd: 2.15 },    // 沙發
      { x: 2.75, z: -2.05, hw: 1.8, hd: 0.6 },   // 樹下的禮物
    ],
    circles: () => [
      { x: TREE_POS.x, z: TREE_POS.z, r: 1.4 },  // 聖誕樹
      { x: 6.1, z: -4.9, r: 0.65 },              // 點心桌
      ...pets.cats.map(c => ({ x: c.m.root.position.x, z: c.m.root.position.z, r: 0.45 })),
      ...pets.dogs.map(d => ({ x: d.m.root.position.x, z: d.m.root.position.z, r: 0.55 })),
    ],
    greet: () => toast('歡迎回家！走到聖誕樹、貓咪、狗狗旁邊互動，或直接點它們。'),
  });
}
/* 屋裡的門（右邊的牆上）：門板往屋裡拉開，門後是外面的夜色。我的家和店裡都用這個 */
export function exitDoor(sc, g, x, z, pick, onExit) {
  const d = grp(g, x, 0, z, -Math.PI / 2);
  box(d, 2.0, 3.7, 0.1, '#f7eeda', 0, 1.85, 0.03);
  box(d, 1.62, 3.44, 0.04, lum('#2c3a72'), 0, 1.74, 0.095);
  const pivot = grp(d, -0.86, 0, 0.06);
  box(pivot, 1.72, 3.52, 0.14, '#6b3527', 0.86, 1.76, 0);
  [0.95, 2.45].forEach(y => box(pivot, 1.2, 1.05, 0.05, '#7d4331', 0.86, y, 0.09));
  ball(pivot, 0.11, lum('#ffd257'), 1.46, 1.7, 0.16);
  wreath(pivot, 0.86, 2.75, 0.18, 1.5);
  keepBaked(pivot);
  sign(d, '出門', 0, 4.15, 0.14, 1.3, 0.55, { bg: '#2f6a46' });
  proxyBox(pick, sc, 0.5, 3.7, 2.0, x - 0.14, 1.85, z, '出門', onExit);
  return { x, z, nx: -1, nz: 0, pivot, open: 0, depth: 0.8 };   // n：從屋裡走過來的方向
}
export function eatCookie() {
  if (santaVisit.active) { santaCookie(); return; }
  const c = home.cookies.slice().reverse().find(v => v.visible);
  if (!c) { home.cookies.forEach(v => { v.visible = true; }); toast('又烤好一盤餅乾了！'); return; }
  c.visible = false;
  toast(home.cookies.some(v => v.visible) ? '喀滋！還熱熱的。' : '盤子空了…再點一下就有新的。');
}
export function updateHomeTreeLights(t) {
  const l = home.lights;
  if (!l) return;
  l.points.visible = state.treeLights;
  l.halo.visible = state.treeLights;
  l.star.rotation.y = Math.sin(t * 0.8) * 0.35;
  if (!state.treeLights) return;
  const col = l.points.geometry.attributes.color, set = ['#ff5668', '#ffd75a', '#5fe58c', '#6fb4ff', '#ff8fe0'].map(c => new THREE.Color(c));
  for (let i = 0; i < col.count; i++) { const c = set[i % 5], k = 0.45 + 0.65 * Math.max(0, Math.sin(t * (1.6 + (i % 7) * 0.33) + i * 2.1)); col.setXYZ(i, c.r * k, c.g * k, c.b * k); }
  col.needsUpdate = true;
}
insideUpdaters.push((dt, t) => updateHomeTreeLights(t));
