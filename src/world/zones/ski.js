// 聖誕滑雪場：雪山、雪道、纜椅、滑雪旅館
import { bake } from '../build/bake.js'
import { GIFT_COLORS, LIGHT_COLORS, door, lamp, rod, windowFrame } from '../build/props.js'
import { ball, box, cyl, grp, lum, prism, put, snowRoof, starGeo } from '../build/shapes.js'
import { sign } from '../build/textures.js'
import { makePerson, sitPose } from '../characters/person.js'
import { addCircle, addRect, spill } from '../core/colliders.js'
import { proxyBall, proxyBox } from '../core/pickables.js'
import { chimneyTargets, rides } from '../core/registry.js'
import { scene } from '../core/stage.js'
import { THREE } from '../core/three.js'
import { worldUpdaters } from '../core/updaters.js'
import { TAU, V3, angleDiff, clamp, lerp, pick, rand } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { smokeAt } from '../effects/particles.js'
import { pine } from '../terrain/forest.js'
import { valueNoise } from '../terrain/ground.js'
import { MOUNTAIN } from '../terrain/layout.js'
import { toast } from '../ui.js'

export const mountainR = th => MOUNTAIN.r * (1 + 0.07 * Math.sin(3 * th + 1) + 0.035 * Math.sin(7 * th));
export function mountainH(x, z) {
  const dx = x - MOUNTAIN.x, dz = z - MOUNTAIN.z, d = Math.hypot(dx, dz), th = Math.atan2(dz, dx);
  const t = 1 - d / mountainR(th);
  if (t <= 0) return 0;
  const bump = (Math.sin(5 * th + 0.28 * d) * 1.1 + Math.sin(9 * th - 0.5 * d) * 0.5) * Math.sin(Math.PI * t);
  return Math.max(0, MOUNTAIN.h * Math.pow(t, 1.22) + bump);
}
export function skiPath(phase, amp) {
  const pts = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const th = Math.PI / 2 + Math.sin(3.2 * Math.PI * t + phase) * amp * Math.sin(Math.PI * t) - 0.5 * t * t;
    const d = lerp(1.2, 0.98 * mountainR(th), t);
    const x = MOUNTAIN.x + Math.cos(th) * d, z = MOUNTAIN.z + Math.sin(th) * d;
    pts.push(V3(x, mountainH(x, z) + 0.12, z));
  }
  pts.push(V3(-0.4, 0.12, -45.6), V3(1.4, 0.12, -43.8));
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
}
export const LIFT_A = { x: 3, z: -46.5 }, LIFT_B = { x: -9.5, z: -62.5 };
export const LIFT_NODES = [0, 0.34, 0.67, 1].map(u => {
  const x = lerp(LIFT_A.x, LIFT_B.x, u), z = lerp(LIFT_A.z, LIFT_B.z, u);
  return { u, x, z, ground: mountainH(x, z) };
});
export function liftPoint(u, side, out) {
  let k = 0;
  while (k < LIFT_NODES.length - 2 && u > LIFT_NODES[k + 1].u) k++;
  const a = LIFT_NODES[k], b = LIFT_NODES[k + 1], f = (u - a.u) / (b.u - a.u);
  const dx = LIFT_B.x - LIFT_A.x, dz = LIFT_B.z - LIFT_A.z, l = Math.hypot(dx, dz);
  return out.set(lerp(a.x, b.x, f) - (dz / l) * 1.1 * side, lerp(a.ground, b.ground, f) + 5.2, lerp(a.z, b.z, f) + (dx / l) * 1.1 * side);
}

export const skiers = [];
export function buildMountainMesh() {
  const rings = 22, segs = 64, pos = [], col = [];
  const P = (i, j) => {
    const th = (j / segs) * TAU, t = i / rings, d = mountainR(th) * t;
    const x = MOUNTAIN.x + Math.cos(th) * d, z = MOUNTAIN.z + Math.sin(th) * d;
    return V3(x, mountainH(x, z) - 0.07 * t, z);
  };
  const n = V3(), e = V3(), c = new THREE.Color();
  const tri = (a, b, d) => {
    n.subVectors(b, a).cross(e.subVectors(d, a)).normalize();
    const y = (a.y + b.y + d.y) / 3, noise = valueNoise((a.x + b.x) * 0.21, (a.z + d.z) * 0.21);
    const steep = Math.abs(n.y) < 0.56 + (noise - 0.5) * 0.28;
    if (steep && y > 1.6) c.set(noise > 0.5 ? '#8797c9' : '#7384b9');
    else c.set('#e8eefc').lerp(new THREE.Color('#c3d3f4'), clamp((noise - 0.4) * 1.7, 0, 1));
    [a, b, d].forEach(p => { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); });
  };
  for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) {
    const a = P(i, j), b = P(i + 1, j), d = P(i + 1, j + 1), f = P(i, j + 1);
    tri(a, d, b);
    if (i) tri(a, f, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
}
export function slopeRibbon(curve, width) {
  const n = 90, pts = curve.getSpacedPoints(n), pos = [];
  const edge = i => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], p = pts[i];
    let tx = b.x - a.x, tz = b.z - a.z;
    const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const q = s => { const x = p.x + tz * s, z = p.z - tx * s; return [x, mountainH(x, z) + 0.13, z]; };
    return [q(-width / 2), q(0), q(width / 2)];
  };
  for (let i = 0; i < n; i++) {
    const a = edge(i), b = edge(i + 1);
    for (let k = 0; k < 2; k++) pos.push(...a[k], ...b[k + 1], ...a[k + 1], ...a[k], ...b[k], ...b[k + 1]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: '#cfddfb', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.receiveShadow = true;
  scene.add(m);
}
export function makeSkier(coat, hatColor) {
  const p = makePerson({ coat, hatColor, scarf: '#ffd257' });
  p.legs.forEach(l => { box(l, 0.17, 0.06, 1.85, hatColor, 0, -0.74, 0.12); box(l, 0.17, 0.06, 0.26, hatColor, 0, -0.68, 1.12).rotation.x = -0.6; });
  p.arms.forEach((a, i) => rod(a, 0, -0.6, 0, (i ? 0.12 : -0.12), -1.25, -0.55, 0.022, '#c9d2e6', 4));
  p.root.rotation.order = 'YXZ';
  scene.add(p.root);
  return p;
}
export function buildSki() {
  buildMountainMesh();
  addCircle(MOUNTAIN.x, MOUNTAIN.z, MOUNTAIN.r - 1.5, 0);
  const g = grp(scene);
  const paths = [skiPath(0, 0.5), skiPath(2.6, 0.38)];
  paths.forEach((curve, pi) => {
    slopeRibbon(curve, 2.5);
    for (let i = 2; i <= 22; i += 3) {
      const u = i / 26, p = curve.getPointAt(u), t = curve.getTangentAt(u);
      const l = Math.hypot(t.x, t.z) || 1, s = (i + pi) % 2 ? 1 : -1;
      const x = p.x + (t.z / l) * 1.65 * s, z = p.z - (t.x / l) * 1.65 * s, y = mountainH(x, z);
      cyl(g, 0.045, 0.045, 1.3, '#2b315a', x, y + 0.65, z, 5);
      box(g, 0.5, 0.32, 0.05, lum(s > 0 ? '#ff5a6a' : '#5aa0ff'), x + 0.27, y + 1.15, z);
    }
  });
  const sample = paths.flatMap(c => c.getSpacedPoints(44));
  const dl = Math.hypot(LIFT_B.x - LIFT_A.x, LIFT_B.z - LIFT_A.z);
  let made = 0, tries = 0;
  while (made < 38 && tries++ < 1500) {
    const a = rand(0, TAU), d = rand(7, 22.5), x = MOUNTAIN.x + Math.cos(a) * d, z = MOUNTAIN.z + Math.sin(a) * d, y = mountainH(x, z);
    if (y < 0.3 || y > 13) continue;
    if (sample.some(p => Math.hypot(p.x - x, p.z - z) < 2.9)) continue;
    const cross = Math.abs((x - LIFT_A.x) * (LIFT_B.z - LIFT_A.z) - (z - LIFT_A.z) * (LIFT_B.x - LIFT_A.x)) / dl;
    if (cross < 3) continue;
    pine(g, x, z, rand(0.55, 0.95), y - 0.35);
    made++;
  }
  const top = mountainH(MOUNTAIN.x, MOUNTAIN.z);
  cyl(g, 0.09, 0.09, 3.4, '#e9eefc', MOUNTAIN.x, top + 1.5, MOUNTAIN.z, 6);
  box(g, 1.5, 0.85, 0.07, lum('#ff5468'), MOUNTAIN.x + 0.8, top + 2.75, MOUNTAIN.z);
  put(g, starGeo(0.4, 0.18, 0.16), lum('#ffd54a'), MOUNTAIN.x, top + 3.55, MOUNTAIN.z);

  /* 纜椅 */
  LIFT_NODES.forEach(nd => {
    const y = nd.ground;
    cyl(g, 0.2, 0.28, 5.6, '#39426e', nd.x, y + 2.6, nd.z, 8);
    const bar = box(g, 2.8, 0.18, 0.28, '#39426e', nd.x, y + 5.35, nd.z);
    bar.rotation.y = Math.atan2(LIFT_B.x - LIFT_A.x, LIFT_B.z - LIFT_A.z);
    ball(g, 0.16, lum('#ffd257'), nd.x, y + 5.62, nd.z);
  });
  const va = V3(), vb = V3();
  [-1, 1].forEach(side => {
    for (let k = 0; k < LIFT_NODES.length - 1; k++) {
      liftPoint(LIFT_NODES[k].u, side, va); liftPoint(LIFT_NODES[k + 1].u, side, vb);
      rod(g, va.x, va.y, va.z, vb.x, vb.y, vb.z, 0.035, '#232a50', 4);
    }
  });
  addCircle(LIFT_A.x, LIFT_A.z, 0.6, 6);
  const heading = Math.atan2(LIFT_B.x - LIFT_A.x, LIFT_B.z - LIFT_A.z);
  const chairs = [];
  for (let i = 0; i < 10; i++) {
    const c = grp(scene);
    rod(c, 0, 0, 0, 0, -1.5, -0.25, 0.04, '#2b315a', 4);
    box(c, 1.1, 0.1, 0.5, '#c9374a', 0, -1.55, 0);
    box(c, 1.1, 0.55, 0.08, '#c9374a', 0, -1.25, -0.27);
    bake(c);
    if (i % 3 === 0) {
      const p = makePerson({ coat: GIFT_COLORS[(i + 1) % 6], hatColor: GIFT_COLORS[(i + 3) % 6], scale: 0.78 });
      sitPose(p);
      p.root.position.set(0, -2.08, 0.04);
      c.add(p.root);
    }
    chairs.push({ c, s: (i / 10) * 2 });
  }
  worldUpdaters.push(dt => chairs.forEach(ch => {
    ch.s = (ch.s + dt * 0.075) % 2;
    const up = ch.s < 1, u = up ? ch.s : 2 - ch.s;
    liftPoint(u, up ? 1 : -1, ch.c.position);
    ch.c.rotation.y = up ? heading : heading + Math.PI;
  }));

  /* 滑雪的人 */
  [['#e0483f', '#2f8a5c', 0, 0.05], ['#3f6fd1', '#ffd257', 1, 0.42], ['#8b52b8', '#f4ecdc', 0, 0.55], ['#2f8a5c', '#ff8fb0', 1, 0.86], ['#e0912f', '#3f6fd1', 0, 0.8]].forEach(([coat, hat, pi, u]) => {
    const p = makeSkier(coat, hat);
    const sk = { p, curve: paths[pi], len: paths[pi].getLength(), u, v: 0, hop: 0, pos: V3(), tan: V3() };
    skiers.push(sk);
    proxyBall('world', p.root, 1.2, 0, 1.1, 0, '替他加油', () => { sk.hop = 0.9; say(p.root, pick(['看我的轉彎！', '呀呼——！', '好快好快！']), 1.8, 2.6); });
  });
  worldUpdaters.push(dt => skiers.forEach(s => {
    s.curve.getTangentAt(Math.min(0.999, s.u), s.tan);
    const target = s.u > 0.93 ? 2.2 : 4.5 + Math.max(0, -s.tan.y) * 9;
    s.v += (target - s.v) * Math.min(1, dt * 1.6);
    s.u += (s.v * dt) / s.len;
    if (s.u >= 1) { s.u = 0; s.v = 2; }
    s.curve.getPointAt(s.u, s.pos);
    if (s.hop > 0) s.hop -= dt;
    s.p.root.position.set(s.pos.x, s.pos.y + 0.04 + (s.hop > 0 ? Math.sin((0.9 - s.hop) / 0.9 * Math.PI) * 1.4 : 0), s.pos.z);
    const hd = Math.atan2(s.tan.x, s.tan.z), turn = s.prev === undefined ? 0 : angleDiff(hd, s.prev) / Math.max(dt, 0.001);
    s.prev = hd;
    s.p.root.rotation.set(Math.atan2(-s.tan.y, Math.hypot(s.tan.x, s.tan.z)), hd, clamp(-turn * 0.22, -0.4, 0.4));
    s.p.legs.forEach(l => { l.rotation.x = 0; });
    s.p.arms[0].rotation.x = s.p.arms[1].rotation.x = -0.55;
    s.p.torso.rotation.x = 0.18;
  }));
  const skiEye = V3(), skiAim = V3(), skiBack = V3();
  rides.ski = {
    name: '跟著滑雪者下山',
    lastU: -1,
    begin() {
      const lead = skiers[0];
      lead.u = 0; lead.v = 2; lead.curve.getPointAt(0, lead.pos);
      /* 同一條雪道的人速度規律一樣，一旦疊在一起就分不開，出發時先拉開距離 */
      skiers.filter(s => s !== lead && s.curve === lead.curve).forEach((s, i) => { s.u = 0.36 + i * 0.32; s.v = 6; });
      this.lastU = -1;
    },
    pose(eye, fwd) {
      const s = skiers[0], back = 6 / s.len;
      /* 鏡頭沿著雪道跟在後面；起點後面沒有雪道，就沿起點方向往後延伸 */
      if (s.u > back) s.curve.getPointAt(s.u - back, eye);
      else {
        s.curve.getPointAt(0, eye);
        s.curve.getTangentAt(0, skiBack).setY(0).normalize();
        eye.addScaledVector(skiBack, (s.u - back) * s.len);
      }
      /* 剛出發時鏡頭往右偏一點，才不會被山頂的旗桿正面擋住 */
      s.curve.getTangentAt(Math.min(s.u, 0.999), skiBack).setY(0).normalize();
      const aside = 3 * clamp(2 - s.u / back, 0, 1);
      eye.x -= skiBack.z * aside;
      eye.z += skiBack.x * aside;
      eye.y = Math.max(eye.y, mountainH(eye.x, eye.z)) + 3.4;
      skiAim.set(s.pos.x, s.pos.y + 0.9, s.pos.z);
      /* 視線被山脊擋到就把鏡頭抬高 */
      let rise = 0;
      for (let f = 0.1; f < 0.86; f += 0.075) {
        const x = lerp(eye.x, skiAim.x, f), z = lerp(eye.z, skiAim.z, f);
        rise = Math.max(rise, (mountainH(x, z) + 0.5 - lerp(eye.y, skiAim.y, f)) / (1 - f));
      }
      eye.y += rise;
      if (this.lastU < 0 || s.u < this.lastU) skiEye.copy(eye); else skiEye.lerp(eye, 0.15);   // 回到山頂時直接跳過去
      this.lastU = s.u;
      eye.copy(skiEye);
      fwd.subVectors(skiAim, eye).normalize();
    }
  };

  /* 滑雪旅館 */
  const lx = 14, lz = -52;
  const s = grp(g, lx, 0, lz);
  box(s, 9, 2.9, 7, '#8a5c3a', 0, 1.45, 0);
  for (let k = 0; k < 5; k++) box(s, 9.08, 0.08, 7.08, '#6d462c', 0, 0.45 + k * 0.55, 0);
  box(s, 9.2, 0.5, 7.2, '#6a6884', 0, 0.25, 0);
  snowRoof(s, 10.6, 6.2, 8, '#5a3327', 2.9, 0.82);
  box(s, 3.1, 1.5, 0.1, '#e8cfa4', 0, 5.15, 4.03);
  box(s, 2.85, 1.28, 0.12, lum('#ffd183'), 0, 5.15, 4.05);
  prism(s, 3.1, 1.35, 0.1, lum('#ffd183'), 0, 5.9, 4.03);
  [-0.72, 0, 0.72].forEach(x => box(s, 0.09, 1.9, 0.08, '#8a5c3a', x, 5.4, 4.13));
  sign(s, '滑雪場', 0, 3.72, 4.14, 3.8, 0.86, { bg: '#26407c' });
  door(s, 0, 3.5, '#4a2c1c');
  windowFrame(s, -2.75, 1.65, 3.5, 2.0, 1.35, '#ffcd77');
  windowFrame(s, 2.75, 1.65, 3.5, 2.0, 1.35, '#ffcd77');
  [-1, 1].forEach(k => [-1.6, 1.6].forEach(z => box(s, 0.12, 1.2, 1.5, lum('#ffcd77'), k * 4.52, 1.7, z)));
  box(s, 0.95, 3.9, 0.95, '#8b89a2', 3.1, 6.25, -1);
  box(s, 1.2, 0.24, 1.2, '#eef3ff', 3.1, 8.3, -1);
  box(s, 0.6, 0.08, 0.6, '#1d1216', 3.1, 8.45, -1);
  for (let i = 0; i <= 20; i++) ball(s, 0.09, lum(LIGHT_COLORS[i % 4]), -4.8 + i * 0.48, 2.9 - (i % 2) * 0.12, 4.08);
  addRect(lx, lz, 4.6, 3.6, 0, 9.5);
  spill(lx, lz + 6, 8, '#ffd092', 0.6);
  smokeAt({ x: lx + 3.1, z: lz - 1 }, 8.9);
  chimneyTargets.push({ id: 'lodge', name: '滑雪場旅館', pos: V3(lx + 3.1, 8.65, lz - 1), variant: { title: '滑雪場旅館裡', wall: '#7a4f33', low: '#5d3b26', rug: '#26407c' } });
  proxyBox('world', scene, 9.2, 5.4, 7.2, lx, 2.9, lz, '滑雪場旅館', () => toast('旅館大廳飄著熱巧克力的香味，大家的手套都掛在爐邊。'));
  const rx = 20.2, rz = -48.4;
  [-1.2, 1.2].forEach(k => box(g, 0.14, 1.1, 0.14, '#6d462c', rx + k, 0.55, rz));
  box(g, 2.6, 0.12, 0.14, '#6d462c', rx, 1.05, rz);
  for (let i = 0; i < 6; i++) box(g, 0.13, 2.1, 0.06, GIFT_COLORS[i], rx - 0.95 + i * 0.38, 1.05, rz + 0.16).rotation.x = -0.14;
  addRect(rx, rz, 1.35, 0.3, 0, 2);
  lamp(g, 8.2, -48.2);
  lamp(g, -1.8, -42.6);
  [[22, -56, 1.1], [23.5, -49, 0.85], [9, -58.5, 1.2], [17.5, -60.5, 1], [4.5, -40.5, 0.7]].forEach(([x, z, sc]) => { pine(g, x, z, sc); addCircle(x, z, 0.55 * sc, 4 * sc); });
  bake(g);
}

