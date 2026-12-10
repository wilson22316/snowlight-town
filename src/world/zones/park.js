// 聖誕遊樂園：摩天輪、旋轉木馬、雲霄飛車
import { ride, startRide } from '../activities/ride.js'
import { bake } from '../build/bake.js'
import { GIFT_COLORS, LIGHT_COLORS, lamp, lightString, lollipop, rod } from '../build/props.js'
import { ball, box, cone, cyl, grp, lum, mat, put, ring, starGeo } from '../build/shapes.js'
import { glowSprite, sign } from '../build/textures.js'
import { makeHorse, makeSnowman } from '../characters/figures.js'
import { makePerson, sitPose } from '../characters/person.js'
import { addCircle, addRect, spill } from '../core/colliders.js'
import { proxyBall, proxyBox } from '../core/pickables.js'
import { rides } from '../core/registry.js'
import { scene } from '../core/stage.js'
import { THREE } from '../core/three.js'
import { tween } from '../core/tween.js'
import { worldUpdaters } from '../core/updaters.js'
import { TAU, V3, lerp, linear } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { PARK } from '../terrain/layout.js'
import { toast } from '../ui.js'

/* ===== 09 聖誕遊樂園：摩天輪、旋轉木馬、雲霄飛車 ===== */
export const FERRIS = { x: 63.5, z: -7, y: 12.4, R: 10, a: 0, n: 10 };
export const COASTER_PTS = [[60, 1.4, 1], [68, 1.8, -0.5], [73.5, 4.8, 3], [74, 9.6, 10], [68.5, 7, 16], [62, 2.6, 16.5], [59.5, 6.2, 11], [66, 4.4, 7.5], [60.5, 1.6, 5.5]];

export function buildParkBorder(g) {
  const { x, z, r } = PARK;
  const pt = a => [x + Math.cos(a) * r, z + Math.sin(a) * r];
  const seg = (a, b, i) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    box(g, 0.2, 1.25, 0.2, i % 2 ? '#fbf6f2' : '#d7404f', a[0], 0.62, a[1]);
    ball(g, 0.15, lum(LIGHT_COLORS[i % 4]), a[0], 1.38, a[1]);
    [0.5, 0.95].forEach(y => rod(g, a[0], y, a[1], b[0], y, b[1], 0.06, '#f3ece8', 5));
    addRect((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, len / 2, 0.18, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 1.4);
  };
  const a0 = -Math.PI + 0.42, a1 = Math.PI - 0.42, n = 38;
  for (let i = 0; i < n; i++) seg(pt(lerp(a0, a1, i / n)), pt(lerp(a0, a1, (i + 1) / n)), i);
  seg([43.5, 5.2], pt(a1), 1);
  seg(pt(a0), [43.5, -1.2], 0);
  [-1.2, 5.2].forEach(gz => {
    for (let k = 0; k < 12; k++) cyl(g, 0.36, 0.36, 0.45, k % 2 ? '#fbf6f2' : '#d7323f', 43.5, 0.22 + k * 0.45, gz, 12);
    ball(g, 0.52, '#6fd36e', 43.5, 5.65, gz);
    put(g, starGeo(0.45, 0.2, 0.18), lum('#ffd54a'), 43.5, 6.5, gz).rotation.y = Math.PI / 2;
    addCircle(43.5, gz, 0.45, 6);
  });
  box(g, 0.22, 0.22, 6.4, '#d7323f', 43.5, 5.15, 2);
  [-1, 1].forEach(s => { sign(g, '聖誕遊樂園', 43.5 + s * 0.2, 4.4, 2, 5.6, 1.12, { bg: '#8a2f6a' }).rotation.y = s * Math.PI / 2; });
  lightString(g, [43.5, 6.0, -1.2], [43.5, 6.0, 5.2], -0.8, 16);
}

export function buildFerris(g) {
  const { x, z, y, R, n } = FERRIS;
  [-1.65, 1.65].forEach(dz => {
    [-5.2, 5.2].forEach(dx => rod(g, x + dx, 0, z + dz, x, y, z + dz, 0.28, '#e9eefc', 8));
    rod(g, x - 2.6, y / 2, z + dz, x + 2.6, y / 2, z + dz, 0.15, '#e9eefc', 6);
  });
  rod(g, x, y, z - 1.9, x, y, z + 1.9, 0.34, '#d7404f', 10);
  box(g, 12, 0.35, 4.6, '#7a6a9a', x, 0.17, z);
  const wheel = grp(scene, x, y, z);
  [-0.95, 0.95].forEach(dz => {
    ring(wheel, R, 0.15, '#f06a86', 0, 0, dz, TAU, 80);
    ring(wheel, R * 0.55, 0.09, '#f3ece8', 0, 0, dz, TAU, 48);
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU; rod(wheel, 0, 0, dz, Math.cos(a) * R, Math.sin(a) * R, dz, 0.055, '#f3ece8', 4); }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; ball(wheel, 0.14, lum(LIGHT_COLORS[i % 4]), Math.cos(a) * R, Math.sin(a) * R, dz + Math.sign(dz) * 0.18); }
    put(wheel, starGeo(1.5, 0.68, 0.2), lum('#ffd54a'), 0, 0, dz * 2);
  });
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; rod(wheel, Math.cos(a) * R, Math.sin(a) * R, -0.95, Math.cos(a) * R, Math.sin(a) * R, 0.95, 0.09, '#c9d2e6', 6); }
  bake(wheel, { cast: false });
  const cabins = [];
  for (let i = 0; i < n; i++) {
    const c = grp(scene), col = GIFT_COLORS[i % 5];
    rod(c, 0, 0, 0, 0, -0.5, 0, 0.05, '#c9d2e6', 4);
    cone(c, 1.0, 0.5, col, 0, -0.45, 0, 8);
    ball(c, 0.12, '#eef3ff', 0, -0.17, 0);
    box(c, 1.45, 0.12, 1.15, col, 0, -2.2, 0);
    [-0.7, 0.7].forEach(kx => box(c, 0.08, 0.72, 1.15, col, kx, -1.8, 0));
    [-0.55, 0.55].forEach(kz => box(c, 1.45, 0.72, 0.07, col, 0, -1.8, kz));
    box(c, 1.47, 0.08, 1.18, lum('#fff2c4'), 0, -1.43, 0).visible = false;
    [-0.68, 0.68].forEach(kx => [-0.53, 0.53].forEach(kz => rod(c, kx, -1.45, kz, kx * 0.85, -0.6, kz * 0.85, 0.03, '#f3ece8', 4)));
    ball(c, 0.1, lum('#ffd98c'), 0, -0.72, 0);
    c.children.filter(m => !m.visible).forEach(m => c.remove(m));
    bake(c, { cast: false });
    if (i % 3 === 1) {
      const p = makePerson({ coat: GIFT_COLORS[(i + 2) % 5], hatColor: GIFT_COLORS[(i + 4) % 6], scale: 0.62 });
      sitPose(p);
      p.root.position.set(0, -2.5, -0.1);
      c.add(p.root);
    }
    cabins.push(c);
  }
  const place = () => cabins.forEach((c, i) => {
    const a = FERRIS.a + (i / n) * TAU;
    c.position.set(x + Math.cos(a) * R, y + Math.sin(a) * R, z);
  });
  place();
  worldUpdaters.push((dt, t) => {
    FERRIS.a += dt * 0.15;
    wheel.rotation.z = FERRIS.a;
    place();
    cabins.forEach((c, i) => { c.rotation.z = Math.sin(t * 1.3 + i) * 0.035; });
  });
  rides.ferris = {
    name: '聖誕摩天輪：拖曳畫面看看四周',
    begin() { FERRIS.a = -Math.PI / 2 - 0.12; },
    pose(eye, fwd) {
      const p = cabins[0].position;
      eye.set(p.x, p.y - 1.08, p.z);
      fwd.set(-0.78, -0.2, 0.6).normalize();
    }
  };
  addRect(x, z, 6.1, 2.4, 0, y + R + 1);
  spill(x, z + 2, 10, '#ffa9c4', 0.35);
  proxyBox('world', scene, R * 2, R * 2 + 1, 3, x, y, z, '搭摩天輪', () => startRide('ferris'), { reach: 6.5 });   // 走路時：站在摩天輪前面不用貼到底座就能按
}

export function buildCarousel(g) {
  const x = 51.5, z = 11.5;
  cyl(g, 5.5, 5.7, 0.28, '#8a6aa8', x, 0.14, z, 32);
  const sp = grp(scene, x, 0, z);
  cyl(sp, 5.05, 5.05, 0.3, '#f3dfb4', 0, 0.42, 0, 32);
  cyl(sp, 0.75, 0.85, 4.3, '#f3ece8', 0, 2.6, 0, 16);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; box(sp, 0.42, 1.5, 0.08, lum('#ffe2a0'), Math.sin(a) * 0.8, 2.4, Math.cos(a) * 0.8).rotation.y = a; }
  for (let i = 0; i < 16; i++) {
    const geo = new THREE.ConeGeometry(5.5, 2.1, 2, 1, true, (i / 16) * TAU, TAU / 16);
    put(sp, geo, mat(i % 2 ? '#fbf6f2' : '#d7404f'), 0, 5.65, 0);
    const a = ((i + 0.5) / 16) * TAU;
    box(sp, 2.15, 0.45, 0.12, i % 2 ? '#d7404f' : '#fbf6f2', Math.sin(a) * 5.38, 4.45, Math.cos(a) * 5.38).rotation.y = a;
    ball(sp, 0.13, lum(LIGHT_COLORS[i % 4]), Math.sin(a) * 5.5, 4.18, Math.cos(a) * 5.5);
  }
  cyl(sp, 5.3, 5.3, 0.06, '#f3dfb4', 0, 4.62, 0, 32);
  ball(sp, 0.4, '#e8b93a', 0, 6.85, 0);
  put(sp, starGeo(0.55, 0.25, 0.2), lum('#ffd54a'), 0, 7.55, 0);
  bake(sp, { cast: false });
  const horses = [];
  const coats = ['#f4efe6', '#b87c4a', '#e9e4f6', '#5f4a42', '#f0cda0', '#d9d9e4', '#a86a44', '#f7f2ea'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, h = grp(sp, Math.sin(a) * 3.75, 1.7, Math.cos(a) * 3.75, a + Math.PI / 2);
    h.add(makeHorse(coats[i], GIFT_COLORS[(i + 2) % 6], GIFT_COLORS[i % 5]));
    cyl(sp, 0.055, 0.055, 4.1, '#e8c968', Math.sin(a) * 3.75, 2.55, Math.cos(a) * 3.75, 6);
    horses.push(h);
  }
  let boost = 0;
  worldUpdaters.push((dt, t) => {
    if (boost > 0) boost -= dt;
    sp.rotation.y += dt * (boost > 0 ? 1.9 : 0.5);
    horses.forEach((h, i) => { h.position.y = 1.72 + Math.sin(t * (boost > 0 ? 6 : 3) + i * 2.2) * 0.32; });
  });
  addCircle(x, z, 5.7, 7.5);
  spill(x, z, 10, '#ffd2a0', 0.45);
  glowSprite(scene, '#ffcf80', 9, x, 3.4, z, 0.25);
  proxyBox('world', scene, 10.6, 6.4, 10.6, x, 3.4, z, '讓旋轉木馬轉快一點', () => { boost = 5; toast('音樂變快了，旋轉木馬轉起來囉！'); });
}

export function buildCoaster(g) {
  const curve = new THREE.CatmullRomCurve3(COASTER_PTS.map(([x, y, z]) => V3(x, y, z)), true, 'centripetal');
  const len = curve.getLength(), N = 180;
  const side = (i, s) => {
    const u = (i % N) / N, p = curve.getPointAt(u), t = curve.getTangentAt(u), l = Math.hypot(t.x, t.z) || 1;
    return V3(p.x + (t.z / l) * 0.46 * s, p.y, p.z - (t.x / l) * 0.46 * s);
  };
  [-1, 1].forEach(s => {
    const pts = [];
    for (let i = 0; i < N; i++) pts.push(side(i, s));
    put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), N * 2, 0.1, 5, true), mat('#ff6a5a'));
  });
  for (let i = 0; i < N; i += 3) { const a = side(i, -1), b = side(i, 1); rod(g, a.x, a.y - 0.08, a.z, b.x, b.y - 0.08, b.z, 0.07, '#e9eefc', 4); }
  for (let i = 0; i < N; i += 9) {
    const p = curve.getPointAt(i / N);
    if (p.y < 0.9) continue;
    cyl(g, 0.11, 0.15, p.y - 0.15, '#7f8cc4', p.x, (p.y - 0.15) / 2, p.z, 6);
  }
  const maxY = Math.max(...COASTER_PTS.map(p => p[1]));
  const cars = [0, 1, 2].map(i => {
    const c = grp(scene), col = ['#2f8a5c', '#3f6fd1', '#8b52b8'][i];
    box(c, 1.15, 0.38, 1.55, col, 0, 0.32, 0);
    [-0.54, 0.54].forEach(kx => box(c, 0.1, 0.34, 1.55, col, kx, 0.66, 0));
    box(c, 1.15, 0.66, 0.14, col, 0, 0.78, -0.72);
    ball(c, 1, col, 0, 0.42, 0.76, [0.57, 0.3, 0.3]);
    ball(c, 0.13, lum('#fff2b0'), 0, 0.46, 1.05);
    box(c, 1.18, 0.08, 1.58, '#ffd257', 0, 0.5, 0);
    bake(c, { cast: false });
    if (i) {
      const p = makePerson({ coat: GIFT_COLORS[i], hatColor: GIFT_COLORS[i + 2], scale: 0.62 });
      sitPose(p);
      p.arms[0].rotation.set(0, 0, -2.7); p.arms[1].rotation.set(0, 0, 2.7);
      p.root.position.set(0, 0.1, -0.2);
      c.add(p.root);
    }
    return c;
  });
  const ride = { u: 0, v: 4, tan: V3() };
  const put3 = () => cars.forEach((c, i) => {
    const u = ((ride.u - (i * 1.95) / len) % 1 + 1) % 1;
    curve.getPointAt(u, c.position);
    c.lookAt(c.position.clone().add(curve.getTangentAt(u)));
  });
  put3();
  worldUpdaters.push(dt => {
    const y = curve.getPointAt(ride.u).y;
    const target = Math.sqrt(11 * Math.max(0, maxY - y)) + 3;
    ride.v += (target - ride.v) * Math.min(1, dt * 2.5);
    ride.u = (ride.u + (ride.v * dt) / len) % 1;
    put3();
  });
  rides.coaster = {
    name: '聖誕雲霄飛車：抓緊了！',
    begin() { ride.u = 0.02; ride.v = 3; },
    pose(eye, fwd) {
      curve.getTangentAt(ride.u, fwd);
      cars[0].updateMatrixWorld(true);
      cars[0].localToWorld(eye.set(0, 1.5, -0.15));   // 眼睛固定在車廂座標上，爬坡俯衝時車身不會擠進畫面
      fwd.y -= 0.16;
      fwd.normalize();
    }
  };
  addCircle(66.8, 8, 9.2, 11);
  proxyBox('world', scene, 15, 10.5, 17.5, 66.8, 5.3, 8, '搭雲霄飛車', () => startRide('coaster'), { reach: 3.5 });
}

export function buildPark() {
  const g = grp(scene);
  buildParkBorder(g);
  buildFerris(g);
  buildCarousel(g);
  buildCoaster(g);

  const bx = 46, bz = -6.4;
  box(g, 2.5, 2.4, 2.1, '#f0cf8c', bx, 1.2, bz);
  for (let i = 0; i < 6; i++) box(g, 0.48, 0.14, 2.7, i % 2 ? '#fbf6f2' : '#d7404f', bx - 1.2 + i * 0.48, 2.58, bz);
  cone(g, 1.55, 1.0, '#d7404f', bx, 3.15, bz, 4).rotation.y = Math.PI / 4;
  box(g, 0.1, 0.9, 1.4, lum('#ffd98c'), bx - 1.26, 1.45, bz);
  sign(g, '售票亭', bx - 1.35, 2.18, bz, 1.7, 0.46).rotation.y = -Math.PI / 2;
  addRect(bx, bz, 1.35, 1.15, 0, 3.6);
  proxyBox('world', scene, 2.7, 3.4, 2.4, bx, 1.7, bz, '售票亭', () => toast('今晚遊樂園免費！點摩天輪或雲霄飛車就能搭。'));

  const v = makePerson({ coat: '#8b52b8', hat: 'santa', scale: 0.95 });
  v.root.position.set(46.6, 0, -2.9);
  v.root.rotation.y = -Math.PI / 2;
  scene.add(v.root);
  v.arms[1].rotation.z = 2.1;
  const bunch = grp(scene, 46.6, 1.75, -2.4);
  const balloons = [['#ff5a6a', -0.5, 2.0, 0], ['#ffd257', 0.35, 2.35, 0.2], ['#5fe08c', 0.05, 1.7, -0.45], ['#6fb4ff', -0.15, 2.7, -0.1], ['#ff8fe0', 0.55, 1.85, 0.4]].map(([c, bx2, by, bz2]) => {
    const b = grp(bunch);
    ball(b, 1, lum(c), bx2, by, bz2, [0.38, 0.47, 0.38]);
    rod(b, 0, 0, 0, bx2, by - 0.45, bz2, 0.012, '#e9eefc', 3);
    return b;
  });
  let flying = false;
  worldUpdaters.push((dt, t) => { bunch.rotation.z = Math.sin(t * 1.4) * 0.07; bunch.rotation.x = Math.sin(t * 1.1 + 1) * 0.05; });
  proxyBall('world', scene, 1.5, 46.6, 3.4, -2.6, '放一顆氣球', async () => {
    if (flying) return;
    flying = true;
    const b = balloons.shift();
    say(v.root, '飛吧！', 1.6, 2.8);
    await tween(4.5, k => { b.position.set(Math.sin(k * 9) * 0.6, k * 26, k * 4); }, linear);
    b.position.set(0, 0, 0);
    balloons.push(b);
    flying = false;
  });
  addCircle(46.6, -2.9, 0.5, 2.4);

  [[46.5, 5.9], [56.5, -1.8], [49.5, 3.8]].forEach(([x, z]) => lamp(g, x, z));
  [[47.5, -10, 2.2, '#ff6fa5'], [55, -11.6, 2.8, '#6fd36e'], [72.4, -1.6, 2.4, '#ffb347']].forEach(([x, z, h, c]) => { lollipop(g, x, z, h, c); addCircle(x, z, 0.45, h + 2); });
  makeSnowman(g, 56.2, 17.2, 0.85, -2.5);
  addCircle(56.2, 17.2, 0.7, 2.6);
  spill(56, 2, 18, '#ffc2d8', 0.2);
  bake(g);
}

