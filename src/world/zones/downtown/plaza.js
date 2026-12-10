// 市中心：巨大聖誕樹廣場與路人
import { GIFT_COLORS, LIGHT_COLORS, bench, giftBox, lamp, lightString } from '../../build/props.js'
import { ball, box, cone, cyl, lum, put, starGeo } from '../../build/shapes.js'
import { glowSprite, radialTex } from '../../build/textures.js'
import { makeSnowman } from '../../characters/figures.js'
import { makePerson, walkPose } from '../../characters/person.js'
import { addCircle, spill } from '../../core/colliders.js'
import { proxyBall, proxyBox } from '../../core/pickables.js'
import { scene } from '../../core/stage.js'
import { THREE } from '../../core/three.js'
import { worldUpdaters } from '../../core/updaters.js'
import { TAU, V3, lerp, pick, rand } from '../../core/utils.js'
import { say } from '../../effects/bubbles.js'
import { burst } from '../../effects/particles.js'
import { toast } from '../../ui.js'

/* ---- 巨大聖誕樹 ---- */
export const BIG_TIERS = [[7.4, 5.2, 2.0], [6.4, 4.9, 4.5], [5.45, 4.6, 7.0], [4.5, 4.2, 9.5], [3.55, 3.8, 11.9], [2.6, 3.4, 14.2], [1.7, 3.0, 16.3]];
export function tierRadius(tiers, y) {
  let r = 0;
  for (const [R, h, b] of tiers) if (y >= b && y <= b + h) r = Math.max(r, R * (1 - (y - b) / h));
  return r;
}
export const TREE_THEMES = [
  { name: '暖黃燈', c: ['#ffd9a0', '#ffbf62', '#fff2d4'] },
  { name: '繽紛彩燈', c: ['#ff5668', '#5fe58c', '#6fb4ff', '#ffd75a', '#ff8fe0'] },
  { name: '冰晶藍', c: ['#bfe6ff', '#ffffff', '#7fb2ff'] },
  { name: '紅白糖果', c: ['#ff4256', '#ffffff'] }
];
export let treeTheme = 1, twinkle = null;
export function cycleTreeLights() {
  treeTheme = (treeTheme + 1) % TREE_THEMES.length;
  toast(`廣場聖誕樹換成「${TREE_THEMES[treeTheme].name}」`);
  burst(scene, V3(0, 20, 0), { color: TREE_THEMES[treeTheme].c[0], count: 36, speed: 7, size: 1.1 });
}
export function buildPlazaTree(g) {
  cyl(g, 13.2, 13.2, 0.12, '#8c8bb2', 0, 0, 0, 56);
  cyl(g, 11.2, 11.2, 0.12, '#bcb8d6', 0, 0.012, 0, 56);
  cyl(g, 10.0, 10.0, 0.12, '#9291b8', 0, 0.024, 0, 56);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU;
    box(g, 0.09, 0.02, 1.8, '#c8c5e0', Math.cos(a) * 12.2, 0.075, Math.sin(a) * 12.2).rotation.y = -a + Math.PI / 2;
  }
  cyl(g, 0.95, 1.25, 2.5, '#5a3a26', 0, 1.25, 0, 10);
  BIG_TIERS.forEach(([R, h, b], i) => {
    cone(g, R, h, i % 2 ? '#1f7a58' : '#17684c', 0, b + h / 2, 0, 18).rotation.y = i * 0.4;
    const n = Math.round(R * 2.4);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + i * 0.7;
      ball(g, 1, '#e9f1ff', Math.cos(a) * R * 0.9, b + h * 0.11, Math.sin(a) * R * 0.9, [0.42, 0.16, 0.42]);
    }
  });
  const baubles = ['#e2364c', '#f3c04a', '#4a86e8', '#dfe6f5', '#e56fb0', '#9b6be0'];
  let made = 0;
  while (made < 120) {
    const y = rand(2.6, 18.2), r = tierRadius(BIG_TIERS, y);
    if (r < 0.5) continue;
    const a = rand(0, TAU);
    ball(g, rand(0.22, 0.34), pick(baubles), Math.cos(a) * (r + 0.12), y, Math.sin(a) * (r + 0.12));
    made++;
  }
  for (let i = 0; i < 230; i++) {
    const t = i / 229, y = lerp(2.5, 18.8, t), a = t * TAU * 6.5, r = Math.max(tierRadius(BIG_TIERS, y), lerp(5.4, 0.5, t)) + 0.14;
    ball(g, 0.1, lum('#ffd873'), Math.cos(a) * r, y, Math.sin(a) * r);
  }
  const pts = [];
  while (pts.length < 280) {
    const y = rand(2.4, 18.8), r = tierRadius(BIG_TIERS, y);
    if (r < 0.35) continue;
    const a = rand(0, TAU);
    pts.push([Math.cos(a) * (r + 0.3), y, Math.sin(a) * (r + 0.3), rand(0, TAU), rand(1.3, 3.6)]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(p => p.slice(0, 3)), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pts.length * 3), 3));
  twinkle = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.95, map: radialTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  scene.add(twinkle);
  const themeCache = TREE_THEMES.map(t => t.c.map(c => new THREE.Color(c)));
  const star = put(scene, starGeo(1.35, 0.6, 0.36), lum('#ffd54a'), 0, 20.25, 0);
  const halo = glowSprite(scene, '#ffd36a', 10, 0, 20.25, 0, 0.75);
  worldUpdaters.push((dt, t) => {
    const col = geo.attributes.color, set = themeCache[treeTheme];
    for (let i = 0; i < pts.length; i++) {
      const c = set[i % set.length], k = 0.35 + 0.75 * Math.max(0, Math.sin(t * pts[i][4] + pts[i][3]));
      col.setXYZ(i, c.r * k, c.g * k, c.b * k);
    }
    col.needsUpdate = true;
    star.rotation.y = t * 0.7;
    halo.scale.setScalar(10 + Math.sin(t * 2.2) * 1.1);
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + 0.15, r = i % 2 ? 6.5 : 7.7, s = rand(0.65, 1.2);
    giftBox(g, Math.cos(a) * r, 0.08, Math.sin(a) * r, s, GIFT_COLORS[i % 6], GIFT_COLORS[(i + 3) % 6] === '#3f6fd1' ? '#ffd257' : '#f6e3a1', rand(0, 1.5));
  }
  addCircle(0, 0, 8.3, 21);
  spill(0, 0, 19, '#ffd9a6', 0.5);
  proxyBox('world', scene, 11, 17, 11, 0, 10.5, 0, '點一下換聖誕樹燈色', () => cycleTreeLights(), { reach: 4.5, use: '換聖誕樹燈色' });
}

export function buildPlazaLife(g) {
  const lampAt = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map(d => [Math.cos(d * Math.PI / 180) * 12.45, Math.sin(d * Math.PI / 180) * 12.45]);
  lampAt.forEach(([x, z]) => lamp(g, x, z));
  lampAt.forEach(([x, z], i) => { const [nx, nz] = lampAt[(i + 1) % 8]; lightString(g, [x, 3.95, z], [nx, 3.95, nz], 0.75, 16); });
  [0, 180, 225, 315].forEach(d => {
    const a = d * Math.PI / 180;
    bench(g, Math.cos(a) * 11.4, Math.sin(a) * 11.4, Math.atan2(-Math.cos(a), -Math.sin(a)));
  });
  makeSnowman(g, -8.3, 8.3, 1.05, 2.4);
  addCircle(-8.3, 8.3, 0.85, 3);
  const coats = ['#2f6fb0', '#7d4fa8', '#d8862f', '#2e8b6f', '#b5445a', '#4a5a8c'];
  const walkers = [];
  for (let i = 0; i < 9; i++) {
    const p = makePerson({ coat: coats[i % 6], hatColor: coats[(i + 3) % 6], scarf: LIGHT_COLORS[i % 4], scale: i % 4 === 3 ? 0.72 : 0.94 });
    scene.add(p.root);
    walkers.push({ p, r: i % 2 ? 9.35 : 10.55, a: (i / 9) * TAU + rand(0, 0.4), v: (i % 2 ? -1 : 1) * rand(0.09, 0.14), ph: rand(0, 6), hop: 0 });
    const w = walkers[i];
    proxyBall('world', p.root, 1.15, 0, 1.1, 0, '打招呼', () => {
      w.hop = 0.7;
      say(p.root, pick(['聖誕快樂！', '那棵樹好高喔！', '麵包店剛出爐了！', '要不要一起堆雪人？', '好冷好冷～']), 2.2, 2.6);
    });
  }
  worldUpdaters.push((dt, t) => {
    walkers.forEach(w => {
      if (w.hop > 0) w.hop -= dt; else w.a += w.v * dt;
      const x = Math.cos(w.a) * w.r, z = Math.sin(w.a) * w.r;
      w.p.root.position.set(x, 0.08 + (w.hop > 0 ? Math.abs(Math.sin(w.hop * 9)) * 0.45 : 0), z);
      const dir = Math.sign(w.v);
      w.p.root.rotation.y = Math.atan2(-Math.sin(w.a) * dir, Math.cos(w.a) * dir);
      walkPose(w.p, t * 6 + w.ph, w.hop > 0 ? 0 : 0.5);
    });
  });
}

