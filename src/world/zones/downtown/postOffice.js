// 市中心：聖誕老人郵局與小精靈
import { GIFT_COLORS, giftBox, rod, windowFrame } from '../../build/props.js'
import { ball, box, cyl, grp, lum } from '../../build/shapes.js'
import { glowSprite, sign } from '../../build/textures.js'
import { makeElf, walkPose } from '../../characters/person.js'
import { addCircle, addRect, toWorld } from '../../core/colliders.js'
import { proxyBall, proxyBox } from '../../core/pickables.js'
import { camera, scene } from '../../core/stage.js'
import { THREE } from '../../core/three.js'
import { tween, wait } from '../../core/tween.js'
import { worldUpdaters } from '../../core/updaters.js'
import { TAU, V3, lerp, linear, pick, rand } from '../../core/utils.js'
import { say } from '../../effects/bubbles.js'
import { burst } from '../../effects/particles.js'
import { openLetter } from '../../ui.js'
import { facing, shop } from './shops.js'

/* ---- 聖誕老人郵局 ---- */
export const POST = { x: 16.2, z: -14.2, w: 11.2, h: 6, d: 7.4 };
POST.ry = facing(POST.x, POST.z);
export let postElves = [], mailboxSlot = null;
export function buildPostOffice(g) {
  const { x, z, ry, w, h, d } = POST;
  const s = shop(g, { key: 'post', x, z, ry, w, h, d, wall: '#b23a48', roof: '#2c6b56', name: '聖誕老人郵局', awning: ['#2f8a5c', '#f5f1e8'], doorX: 0, window: false });
  windowFrame(s, -3.25, 1.65, d / 2, 2.7, 1.75);
  windowFrame(s, 3.25, 1.65, d / 2, 2.7, 1.75);
  box(s, 1.5, 1.0, 0.12, '#fbf3df', 0, h + 2.15, d / 2 + 0.42);
  rod(s, -0.73, h + 2.62, d / 2 + 0.5, 0, h + 2.12, d / 2 + 0.5, 0.04, '#c9374a');
  rod(s, 0.73, h + 2.62, d / 2 + 0.5, 0, h + 2.12, d / 2 + 0.5, 0.04, '#c9374a');
  ball(s, 0.15, '#c9374a', 0, h + 2.12, d / 2 + 0.52);
  const mx = -4.5, mz = d / 2 + 2.55;
  cyl(s, 0.68, 0.72, 0.24, '#2b315a', mx, 0.14, mz, 16);
  cyl(s, 0.55, 0.55, 1.45, '#d7303f', mx, 0.98, mz, 16);
  ball(s, 1, '#d7303f', mx, 1.7, mz, [0.6, 0.36, 0.6]);
  ball(s, 1, '#eef3ff', mx, 2.0, mz, [0.34, 0.11, 0.34]);
  box(s, 0.62, 0.1, 0.12, '#15151d', mx, 1.43, mz + 0.5);
  sign(s, '寄給聖誕老人', mx, 0.98, mz + 0.585, 0.98, 0.34, { bg: '#fbf0d6', fg: '#a1212f', border: '#a1212f' });
  const mw = toWorld(x, z, ry, mx, mz);
  mailboxSlot = V3(mw.x, 1.5, mw.z);
  addCircle(mw.x, mw.z, 0.75, 2.4);
  glowSprite(scene, '#ff8d7a', 3, mw.x, 2.3, mw.z, 0.3);
  const px = 4.65, pz = d / 2 + 1.9;
  [[0, 0, 0, 1.05], [-0.95, 0, 0.45, 0.8], [0.15, 0.82, -0.05, 0.72], [0.8, 0, 0.9, 0.62], [-0.3, 0, 1.25, 0.5]].forEach(([dx, y, dz, sz], i) => giftBox(s, px + dx, y, pz + dz, sz, GIFT_COLORS[i], GIFT_COLORS[(i + 5) % 6], i * 0.6));
  const pw = toWorld(x, z, ry, px, pz + 0.4);
  addCircle(pw.x, pw.z, 1.5, 2);
  const tx = 2.15, tz = d / 2 + 2.75;
  box(s, 2.0, 0.11, 1.05, '#9a6a42', tx, 0.82, tz);
  [-0.88, 0.88].forEach(kx => [-0.42, 0.42].forEach(kz => box(s, 0.1, 0.8, 0.1, '#6d4428', tx + kx, 0.4, tz + kz)));
  for (let i = 0; i < 7; i++) {
    const e = box(s, 0.38, 0.035, 0.27, '#fbf6ea', tx - 0.7 + (i % 4) * 0.46, 0.9 + (i > 3 ? 0.04 : 0), tz + (i > 3 ? 0.22 : -0.15));
    e.rotation.y = rand(-0.5, 0.5);
    ball(s, 0.032, '#d63a4c', e.position.x, e.position.y + 0.03, e.position.z);
  }
  const tw = toWorld(x, z, ry, tx, tz);
  addRect(tw.x, tw.z, 1.05, 0.58, ry, 1.2);

  const dyn = grp(scene, x, 0, z, ry);
  const defs = [
    { type: 'walk', a: [3.5, d / 2 + 0.95], b: [-3.2, d / 2 + 3.9], v: 1.5, carry: true },
    { type: 'walk', a: [-0.4, d / 2 + 0.75], b: [-4.2, d / 2 + 1.55], v: 1.15, carry: false },
    { type: 'stamp', at: [tx - 0.1, tz - 0.86] },
    { type: 'wave', at: [1.15, d / 2 + 0.62] },
    { type: 'hop', at: [px + 0.15, pz - 0.05], y: 1.4 }
  ];
  const lines = ['信太多啦，快幫我分類！', '這封是寄給聖誕老人的嗎？', '禮物包裝中，請勿偷看。', '蓋章！蓋章！再蓋一個！', '馴鹿今天吃了三根紅蘿蔔。', '郵筒在左邊，投進去就好。'];
  postElves = defs.map((def, i) => {
    const p = makeElf(i);
    dyn.add(p.root);
    const elf = { p, def, k: i * 0.31, dir: 1, override: null };
    if (def.carry) giftBox(p.root, 0, 0.82, 0.5, 0.48, '#3f6fd1', '#ffd257');
    if (def.type === 'stamp') box(p.arms[1], 0.14, 0.22, 0.14, '#8a2a34', 0, -0.76, 0);
    if (def.at) p.root.position.set(def.at[0], def.y || 0, def.at[1]);
    proxyBall('world', p.root, 1.15, 0, 1.15, 0, '跟小精靈聊聊', () => say(p.root, pick(lines), 2.4, 2.4));
    return elf;
  });
  worldUpdaters.push((dt, t) => {
    postElves.forEach((e, i) => {
      const { p, def } = e;
      if (e.override) return;
      if (def.type === 'walk') {
        const len = Math.hypot(def.b[0] - def.a[0], def.b[1] - def.a[1]);
        e.k += (e.dir * def.v * dt) / len;
        if (e.k > 1) { e.k = 1; e.dir = -1; } else if (e.k < 0) { e.k = 0; e.dir = 1; }
        p.root.position.set(lerp(def.a[0], def.b[0], e.k), Math.abs(Math.sin(t * 8 + i)) * 0.06, lerp(def.a[1], def.b[1], e.k));
        p.root.rotation.y = Math.atan2((def.b[0] - def.a[0]) * e.dir, (def.b[1] - def.a[1]) * e.dir);
        walkPose(p, t * 8 + i, 0.55);
        if (def.carry) { p.arms[0].rotation.x = p.arms[1].rotation.x = -1.25; }
      } else if (def.type === 'stamp') {
        p.arms[1].rotation.x = -1.15 + Math.max(0, Math.sin(t * 5.2)) * -0.75;
        p.arms[0].rotation.x = -0.9;
      } else if (def.type === 'wave') {
        p.arms[1].rotation.z = 2.45 + Math.sin(t * 7) * 0.3;
        p.root.rotation.y = 0.15 * Math.sin(t * 0.8);
      } else {
        const j = Math.max(0, Math.sin(t * 3.4));
        p.root.position.y = def.y + j * 0.55;
        p.arms[0].rotation.z = -0.15 - j * 2; p.arms[1].rotation.z = 0.15 + j * 2;
      }
    });
  });
  const mp = toWorld(x, z, ry, mx, mz);
  proxyBox('world', scene, 1.5, 2.5, 1.5, mp.x, 1.25, mp.z, '寫信給聖誕老人', () => openLetter(), { ry });
  const bd = toWorld(x, z, ry, 0, 0);
  proxyBox('world', scene, w, 5, d + 0.5, bd.x, 4.9, bd.z, '寫信給聖誕老人', () => openLetter(), { ry });
}
/* 寄信動畫：信封飛進郵筒，小精靈跑來收 */
export async function deliverLetterAnimation() {
  const env = new THREE.Group();
  box(env, 0.9, 0.58, 0.06, lum('#fff8ea'), 0, 0, 0);
  rod(env, -0.43, 0.27, 0.05, 0, -0.03, 0.05, 0.016, lum('#c9a56a'));
  rod(env, 0.43, 0.27, 0.05, 0, -0.03, 0.05, 0.016, lum('#c9a56a'));
  ball(env, 0.08, lum('#d63a4c'), 0, -0.03, 0.06);
  scene.add(env);
  const dir = V3();
  camera.getWorldDirection(dir);
  const from = camera.position.clone().addScaledVector(dir, 8).add(V3(0, -1.2, 0));
  const to = mailboxSlot.clone();
  await tween(1.5, k => {
    env.position.lerpVectors(from, to, k);
    env.position.y += Math.sin(Math.PI * k) * 4;
    env.lookAt(camera.position);
    env.rotateZ(k * TAU * 2);
    env.scale.setScalar(1 - Math.max(0, k - 0.8) * 4);
  });
  scene.remove(env);
  burst(scene, to, { color: '#ffe28a', count: 24, speed: 3.5, size: 0.55 });
  const elf = postElves[1];
  if (!elf || elf.override) return;
  elf.override = true;
  const p = elf.p, start = p.root.position.clone(), box1 = V3(-3.85, 0, POST.d / 2 + 2.0), doorP = V3(0, 0, POST.d / 2 + 0.55);
  const run = async (a, b, sec) => {
    p.root.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    await tween(sec, k => { p.root.position.lerpVectors(a, b, k); walkPose(p, k * sec * 14, 0.8); }, linear);
  };
  await run(start, box1, 0.8);
  say(p.root, '收到信了！', 1.8, 2.4);
  const mini = box(p.root, 0.5, 0.33, 0.05, lum('#fff8ea'), 0, 1.0, 0.5);
  await wait(0.7);
  await run(box1, doorP, 1.1);
  p.root.remove(mini);
  await run(doorP, start, 0.4);
  elf.override = null;
}
