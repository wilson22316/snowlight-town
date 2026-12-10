// 湖邊小屋與溜冰的人
import { bake } from '../build/bake.js'
import { GIFT_COLORS, LIGHT_COLORS, windowFrame, wreath } from '../build/props.js'
import { ball, box, cone, cyl, grp, lum, ring, snowRoof } from '../build/shapes.js'
import { glowSprite } from '../build/textures.js'
import { makeSnowman } from '../characters/figures.js'
import { makePerson } from '../characters/person.js'
import { addCircle, addRect, spill, toWorld } from '../core/colliders.js'
import { proxyBall, proxyBox } from '../core/pickables.js'
import { chimneyTargets } from '../core/registry.js'
import { scene } from '../core/stage.js'
import { THREE } from '../core/three.js'
import { worldUpdaters } from '../core/updaters.js'
import { TAU, V3, angleDiff, pick, rand } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { burst, smokeAt } from '../effects/particles.js'
import { pine } from '../terrain/forest.js'
import { LAKE } from '../terrain/layout.js'
import { toast } from '../ui.js'

/* ---- 湖邊小屋 ---- */
export const CABIN = { x: -48.5, z: 44.5 };
CABIN.ry = Math.atan2(LAKE.x - CABIN.x, LAKE.z - CABIN.z);
export let skaters = [];
export const lakeR = a => LAKE.r * (1 + 0.035 * Math.sin(3 * a + 1) + 0.025 * Math.sin(5 * a));
export function buildLake() {
  const g = grp(scene);
  const shape = new THREE.Shape();
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * TAU, r = lakeR(a), x = Math.cos(a) * r, y = -Math.sin(a) * r;
    if (i) shape.lineTo(x, y); else shape.moveTo(x, y);
  }
  const iceGeo = new THREE.ShapeGeometry(shape);
  iceGeo.rotateX(-Math.PI / 2);
  const ice = new THREE.Mesh(iceGeo, new THREE.MeshPhongMaterial({ color: '#8fc6e8', specular: '#cfe8ff', shininess: 60 }));
  ice.position.set(LAKE.x, 0.062, LAKE.z);
  ice.receiveShadow = true;
  scene.add(ice);
  for (let i = 0; i < 16; i++) {
    const m = ring(g, 1 + (i % 5) * 0.7, 0.022, '#d6f0fd', LAKE.x + rand(-7, 7), 0.072, LAKE.z + rand(-7, 7), 1.6 + (i % 3) * 0.8, 28);
    m.rotation.set(Math.PI / 2, 0, rand(0, TAU));
  }
  const du = { x: CABIN.x - LAKE.x, z: CABIN.z - LAKE.z };
  const dl = Math.hypot(du.x, du.z); du.x /= dl; du.z /= dl;
  const dockA = Math.atan2(du.z, du.x);
  for (let i = 0; i < 76; i++) {
    const a = (i / 76) * TAU;
    if (Math.abs(angleDiff(a, dockA)) < 0.17) continue;
    const r = lakeR(a) + 0.55;
    ball(g, 1, '#eef3ff', LAKE.x + Math.cos(a) * r, 0.01, LAKE.z + Math.sin(a) * r, [rand(0.7, 1.35), rand(0.2, 0.38), rand(0.7, 1.35)]);
  }
  const dry = Math.atan2(du.x, du.z);
  for (let t = 9.6, i = 0; t <= 17.4; t += 0.58, i++) {
    box(g, 2.2, 0.14, 0.5, i % 2 ? '#8d6038' : '#9c6c40', LAKE.x + du.x * t, 0.34, LAKE.z + du.z * t).rotation.y = dry;
    if (i % 3 === 0) [-1.05, 1.05].forEach(k => cyl(g, 0.13, 0.13, 0.95, '#5d3d26', LAKE.x + du.x * t + du.z * k, 0.4, LAKE.z + du.z * t - du.x * k, 7));
  }

  const { x, z, ry } = CABIN, W = 8, D = 6.4, H = 4.05;
  const s = grp(g, x, 0, z, ry);
  box(s, W - 0.4, H, D - 0.4, '#5d3a27', 0, H / 2, 0);
  for (let k = 0; k < 8; k++) {
    const y = 0.27 + k * 0.5, c = k % 2 ? '#84562f' : '#774b2a';
    [-1, 1].forEach(m => {
      cyl(s, 0.27, 0.27, W + 0.55, c, 0, y, m * (D / 2 - 0.12), 9).rotation.z = Math.PI / 2;
      cyl(s, 0.27, 0.27, D + 0.55, c, m * (W / 2 - 0.12), Math.min(y + 0.2, H), 0, 9).rotation.x = Math.PI / 2;
    });
  }
  snowRoof(s, W + 1.7, 3.2, D + 1.4, '#573424', H + 0.2, 0.78);
  cyl(s, 0.5, 0.5, 0.12, lum('#ffd183'), 0, H + 1.45, D / 2 + 0.73, 16).rotation.x = Math.PI / 2;
  ring(s, 0.54, 0.09, '#8d6038', 0, H + 1.45, D / 2 + 0.8);
  box(s, 1.5, 2.5, 0.14, '#d9b98c', -1.35, 1.34, D / 2 + 0.18);
  box(s, 1.26, 2.34, 0.18, '#3f2517', -1.35, 1.26, D / 2 + 0.2);
  wreath(s, -1.35, 1.8, D / 2 + 0.34);
  windowFrame(s, 1.75, 2.0, D / 2 + 0.17, 2.1, 1.45, '#ffcb70');
  [-1, 1].forEach(m => { box(s, 0.14, 1.5, 1.8, '#d9b98c', m * (W / 2 + 0.16), 2.05, 0.9); box(s, 0.18, 1.3, 1.6, lum('#ffcb70'), m * (W / 2 + 0.17), 2.05, 0.9); box(s, 0.22, 1.3, 0.09, '#6d4a30', m * (W / 2 + 0.18), 2.05, 0.9); });
  windowFrame(grp(s, 0, 0, 0, Math.PI), 0, 2.0, D / 2 + 0.17, 1.8, 1.3, '#ffcb70');
  box(s, W + 0.5, 0.22, 1.9, '#7a5133', 0, 0.11, D / 2 + 1.1);
  [-W / 2 + 0.15, 0.1, W / 2 - 0.15].forEach(px => cyl(s, 0.13, 0.13, 2.9, '#6a4429', px, 1.55, D / 2 + 1.92, 8));
  const pr = grp(s, 0, 3.12, D / 2 + 1.15); pr.rotation.x = 0.2;
  box(pr, W + 0.9, 0.16, 2.2, '#573424'); box(pr, W + 0.95, 0.14, 2.1, '#eef3ff', 0, 0.14, -0.05);
  for (let i = 0; i <= 16; i++) ball(s, 0.085, lum(LIGHT_COLORS[i % 4]), -W / 2 - 0.2 + i * ((W + 0.4) / 16), 2.82 - (i % 2) * 0.13, D / 2 + 2.2);
  box(s, 1.25, 8.6, 1.25, '#8b89a2', W / 2 + 0.42, 4.3, -1.15);
  for (let i = 0; i < 22; i++) box(s, 0.5, 0.3, 0.1, i % 2 ? '#74728c' : '#a09db6', W / 2 + 0.42 + ((i % 2) - 0.5) * 0.52, 0.4 + i * 0.37, -0.5);
  box(s, 1.55, 0.32, 1.55, '#eef3ff', W / 2 + 0.42, 8.7, -1.15);
  box(s, 0.78, 0.1, 0.78, '#1d1216', W / 2 + 0.42, 8.89, -1.15);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) {
    cyl(s, 0.22, 0.22, 1.4, '#8d6038', -W / 2 - 1.15, 0.24 + r * 0.38, -1.2 + i * 0.46 + r * 0.23, 8).rotation.z = Math.PI / 2;
    cyl(s, 0.17, 0.17, 1.44, '#dcb47e', -W / 2 - 1.15, 0.24 + r * 0.38, -1.2 + i * 0.46 + r * 0.23, 8).rotation.z = Math.PI / 2;
  }
  const lp = toWorld(x, z, ry, 0.1, D / 2 + 2.1);
  glowSprite(scene, '#ffbc63', 4.5, lp.x, 2.4, lp.z, 0.42);
  spill(lp.x, lp.z, 7, '#ffcb8c', 0.62);
  addRect(x, z, W / 2 + 0.85, D / 2 + 0.35, ry, 8);
  const ch = toWorld(x, z, ry, W / 2 + 0.42, -1.15);
  smokeAt(ch, 9.4);
  chimneyTargets.push({ id: 'cabin', name: '湖邊小屋', pos: V3(ch.x, 9.05, ch.z), variant: { title: '湖邊小屋裡', wall: '#8a5b38', low: '#6b4327', rug: '#2f7a5c' } });
  const cp = toWorld(x, z, ry, 0, 0);
  proxyBox('world', scene, W + 1, 5.5, D + 1, cp.x, 2.9, cp.z, '湖邊小屋', () => toast('小屋裡的壁爐正旺，窗邊晾著一雙溜冰鞋。'), { ry });

  const fire = toWorld(x, z, ry, -3.6, 6.4);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ball(g, 0.25, '#8b89a2', fire.x + Math.cos(a) * 0.82, 0.12, fire.z + Math.sin(a) * 0.82, [1, 0.75, 1]); }
  [0, 1.05, 2.1].forEach(a => cyl(g, 0.12, 0.12, 1.25, '#5d3d26', fire.x, 0.22, fire.z, 7).rotation.set(0, a, Math.PI / 2));
  [[1.9, 0.6], [-1.7, 1.1], [0.2, -2.0]].forEach(([dx, dz]) => cyl(g, 0.3, 0.32, 0.5, '#7a5133', fire.x + dx, 0.25, fire.z + dz, 10));
  const flames = [['#ff7a2a', 0.38, 1.15], ['#ffc13d', 0.25, 0.85], ['#fff0a0', 0.13, 0.52]].map(([c, r, h], i) => {
    const m = cone(scene, r, h, lum(c), fire.x + (i - 1) * 0.13, 0.25 + h / 2, fire.z + (i % 2) * 0.12, 7);
    m.castShadow = false;
    return { m, h, r };
  });
  const fireGlow = glowSprite(scene, '#ff8a35', 4.6, fire.x, 0.9, fire.z, 0.6);
  const fireLight = new THREE.PointLight('#ff8c42', 1.0, 18, 1.4);
  fireLight.position.set(fire.x, 1.6, fire.z);
  scene.add(fireLight);
  worldUpdaters.push((dt, t) => {
    flames.forEach((f, i) => { const k = 0.82 + Math.sin(t * (11 + i * 4) + i) * 0.17 + Math.sin(t * 23 + i * 2) * 0.07; f.m.scale.set(f.r * (1.1 - k * 0.1), f.h * k, f.r * (1.1 - k * 0.1)); f.m.position.y = 0.25 + (f.h * k) / 2; });
    fireGlow.material.opacity = 0.5 + Math.sin(t * 9) * 0.1;
    fireLight.intensity = 1.0 + Math.sin(t * 13) * 0.14 + Math.sin(t * 7.3) * 0.1;
  });
  spill(fire.x, fire.z, 7, '#ffab6a', 0.7);
  addCircle(fire.x, fire.z, 1.05, 1.5);
  proxyBox('world', scene, 2, 1.6, 2, fire.x, 0.8, fire.z, '在營火邊取暖', () => { toast('營火劈啪作響，棉花糖烤到剛好金黃。'); burst(scene, V3(fire.x, 1.4, fire.z), { color: '#ffb04a', count: 22, speed: 2.8, size: 0.35, gravity: -1.5 }); });

  skaters = [[5.2, 0.52, '#d63a4c'], [8.3, -0.38, '#3f6fd1'], [10.9, 0.3, '#8b52b8']].map(([r, v, coat], i) => {
    const p = makePerson({ coat, hatColor: GIFT_COLORS[(i + 2) % 6], scale: i === 1 ? 0.76 : 0.95 });
    scene.add(p.root);
    box(p.legs[0], 0.06, 0.07, 0.62, '#dfe6f5', 0, -0.76, 0.05);
    box(p.legs[1], 0.06, 0.07, 0.62, '#dfe6f5', 0, -0.76, 0.05);
    const sk = { p, r, v, a: i * 2.2, spin: 0 };
    proxyBall('world', p.root, 1.2, 0, 1.1, 0, '請他轉一圈', () => { sk.spin = 1.7; say(p.root, pick(['看我的旋轉！', '冰面好滑！', '一起來溜嘛！']), 2, 2.6); });
    return sk;
  });
  worldUpdaters.push((dt, t) => skaters.forEach((k, i) => {
    if (k.spin > 0) k.spin -= dt; else k.a += k.v * dt;
    const wob = Math.sin(k.a * 3 + i) * 0.7, r = k.r + wob;
    k.p.root.position.set(LAKE.x + Math.cos(k.a) * r, 0.17, LAKE.z + Math.sin(k.a) * r);
    const d = Math.sign(k.v), head = Math.atan2(-Math.sin(k.a) * d, Math.cos(k.a) * d);
    k.p.root.rotation.set(0, k.spin > 0 ? head + (1.7 - k.spin) * 15 : head, Math.sin(t * 3.4 + i) * 0.1);
    const g1 = Math.sin(t * 3.4 + i);
    k.p.legs[0].rotation.x = k.spin > 0 ? 0 : g1 * 0.42; k.p.legs[1].rotation.x = k.spin > 0 ? -0.9 : -g1 * 0.42;
    k.p.arms[0].rotation.z = k.spin > 0 ? -2.3 : -0.7 - g1 * 0.2; k.p.arms[1].rotation.z = k.spin > 0 ? 2.3 : 0.7 - g1 * 0.2;
  }));
  [[-55.5, 52, 1.2], [-56, 40, 1], [-52.5, 58.5, 1.35], [-44, 63.5, 1.05], [-37, 70.5, 0.9], [-53, 33.5, 0.9], [-20, 73.5, 1.1], [-59, 46, 1.3], [-47, 69, 0.8]].forEach(([px, pz, sc]) => { pine(g, px, pz, sc); addCircle(px, pz, 0.55, 4 * sc); });
  makeSnowman(g, -39.5, 63.5, 0.9, -2.2);
  addCircle(-39.5, 63.5, 0.75, 3);
  bake(g);
}

