// 家裡的貓狗：小橘、小灰一起玩毛線球，邊牧、薩摩耶一起追球
import { bake } from '../build/bake.js'
import { rod } from '../build/props.js'
import { ball, grp, ring } from '../build/shapes.js'
import { canvasTexture } from '../build/textures.js'
import { animalModel } from '../characters/animalModels.js'
import { makeCat, makeDog, trot } from '../characters/animals.js'
import { pickables, proxyBall } from '../core/pickables.js'
import { state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { tween, wait } from '../core/tween.js'
import { insideUpdaters } from '../core/updaters.js'
import { V3, clamp, easeOut, lerp, linear } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { home } from './home.js'
import { santaVisit } from './santaVisit.js'

export const pets = { cats: [], dogs: [], yarn: null, ball: null, trail: null };

export let heartTexCache = null;
export function heartTex() {
  if (!heartTexCache) heartTexCache = canvasTexture(64, 64, ctx => {
    ctx.fillStyle = '#ff6f8e';
    ctx.beginPath(); ctx.moveTo(32, 56);
    ctx.bezierCurveTo(4, 36, 4, 10, 20, 10); ctx.bezierCurveTo(28, 10, 32, 17, 32, 21);
    ctx.bezierCurveTo(32, 17, 36, 10, 44, 10); ctx.bezierCurveTo(60, 10, 60, 36, 32, 56);
    ctx.fill();
  });
  return heartTexCache;
}
export function hearts(at, y = 1.3, n = 5) {
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex(), transparent: true, depthWrite: false, toneMapped: false }));
    const x0 = at.x + (Math.random() - 0.5) * 0.9, y0 = y + Math.random() * 0.3;
    s.position.set(x0, y0, at.z + 0.3);
    s.scale.setScalar(0.24 + Math.random() * 0.14);
    home.scene.add(s);
    tween(1.3 + i * 0.14, (e, k) => { s.position.set(x0 + Math.sin(k * 6 + i) * 0.16, y0 + k * 1.4, at.z + 0.3); s.material.opacity = 1 - k * k; }, linear)
      .then(() => { home.scene.remove(s); s.material.dispose(); });
  }
}
export async function petRun(pet, to, speed) {
  const root = pet.m.root, from = root.position.clone(), d = from.distanceTo(to);
  if (d < 0.08) return;
  root.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
  await tween(d / speed, (e, k) => {
    root.position.lerpVectors(from, to, k);
    const ph = k * d * 7;
    trot(pet.m.legs, ph, 0.8);
    pet.m.body.position.y = Math.abs(Math.sin(ph)) * 0.08;
  }, linear);
  trot(pet.m.legs, 0, 0);
  pet.m.body.position.y = 0;
}
export function trailPiece(a, b) {
  const m = rod(pets.trail, a.x, 0.07, a.z, b.x, 0.07, b.z, 0.022, '#e45a9c', 4);
  m.castShadow = false;
  while (pets.trail.children.length > 80) pets.trail.remove(pets.trail.children[0]);
}
export async function rollYarn(to) {
  const y = pets.yarn, from = y.position.clone(), d = from.distanceTo(to);
  const side = V3(-(to.z - from.z), 0, to.x - from.x).normalize(), curl = (Math.random() - 0.5) * 1.1;
  const axis = side.clone();
  let last = from.clone();
  await tween(0.45 + d * 0.16, (e, k) => {
    const p = from.clone().lerp(to, e).addScaledVector(side, Math.sin(e * Math.PI) * curl);
    p.x = clamp(p.x, -1.8, 2.2); p.z = clamp(p.z, -1.9, 4.1);
    y.rotateOnWorldAxis(axis, p.distanceTo(last) / 0.27);
    y.position.copy(p);
    if (p.distanceTo(last) > 0.17) { trailPiece(last, p); last = p.clone(); }
  }, easeOut);
}
const toward = (pet, p) => V3(p.x - pet.m.root.position.x, 0, p.z - pet.m.root.position.z).normalize();
const facePoint = (pet, p) => { pet.m.root.rotation.y = Math.atan2(p.x - pet.m.root.position.x, p.z - pet.m.root.position.z); };
const inPlay = p => V3(clamp(p.x, -2, 2.4), 0, clamp(p.z, -2, 4.1));   // 貓玩毛線球的範圍
/* 趴下（e：0 站著 → 1 趴好） */
function lieDown(m, e) {
  m.body.position.y = -0.16 * e;
  m.legs[0].rotation.x = m.legs[1].rotation.x = -1.35 * e;
  m.legs[2].rotation.x = m.legs[3].rotation.x = 1.35 * e;
}
/* 兩隻貓一起玩毛線球：輪流撥，另一隻在旁邊等著接，最後一起窩在毛線球兩邊 */
export async function pokeCat() {
  const cats = pets.cats;
  if (!cats.length || cats.some(c => c.busy) || santaVisit.active || state.mode !== 'inside') return;
  cats.forEach(c => { c.busy = true; });
  say(cats[0].m.root, '喵～！', 1.3, CAT_SAY);
  await Promise.all(cats.map((c, i) => wait(i * 0.18).then(() => tween(0.36, (e, k) => { c.m.body.position.y = Math.sin(k * Math.PI) * 0.55; }, linear))));
  say(cats[1].m.root, '毛線球！', 1.6, CAT_SAY);
  for (let i = 0; i < 4; i++) {
    const c = cats[i % 2], o = cats[(i + 1) % 2], yp = pets.yarn.position, dir = toward(c, yp);
    const side = V3(-dir.z, 0, dir.x).multiplyScalar(Math.random() < 0.5 ? 1 : -1);
    await Promise.all([
      petRun(c, V3(yp.x - dir.x * 0.75, 0, yp.z - dir.z * 0.75), 4.4),
      petRun(o, inPlay(yp.clone().addScaledVector(side, 1.3).addScaledVector(dir, -0.4)), 3.6),
    ]);
    facePoint(o, yp);
    await tween(0.26, (e, k) => { c.m.legs[i % 2].rotation.x = -Math.sin(k * Math.PI) * 1.5; c.m.head.rotation.x = Math.sin(k * Math.PI) * 0.25; }, linear);
    let to = null;
    for (let n = 0; n < 12; n++) { to = V3(-1.5 + Math.random() * 3.4, yp.y, -1.4 + Math.random() * 5); if (to.distanceTo(yp) > 1.7) break; }
    await rollYarn(to);
  }
  const yp = pets.yarn.position;
  await Promise.all(cats.map((c, i) => petRun(c, inPlay(V3(yp.x + (i ? 0.85 : -0.85), 0, yp.z + 0.1)), 3)));
  cats.forEach(c => facePoint(c, yp));
  await tween(0.4, e => cats.forEach(c => lieDown(c.m, e)));
  say(cats[0].m.root, '呼嚕呼嚕…', 1.8, CAT_SAY - 0.2);
  cats.forEach(c => hearts(c.m.root.position, 1.05, 3));
  await tween(1.7, (e, k) => cats.forEach((c, i) => { c.m.head.rotation.z = Math.sin(k * 9 + i * 1.6) * 0.16; }), linear);
  await tween(0.3, e => cats.forEach(c => lieDown(c.m, 1 - e)));
  cats.forEach(c => { c.m.head.rotation.set(0, 0, 0); c.busy = false; });
}
/* 兩隻狗一起追球：先到的叼回來，另一隻慢一步在旁邊跳 */
export async function playDog() {
  const dogs = pets.dogs;
  if (!dogs.length || dogs.some(d => d.busy) || santaVisit.active || state.mode !== 'inside') return;
  dogs.forEach(d => { d.busy = true; });
  const ball2 = pets.ball, win = dogs[Math.random() < 0.5 ? 0 : 1], lose = dogs.find(d => d !== win) || win;
  say(dogs[0].m.root, '汪！丟球丟球！', 1.5, DOG_SAY);
  if (dogs[1]) say(dogs[1].m.root, '汪汪！', 1.2, DOG_SAY);
  const from = V3(3.2, 2.7, 4.6), to = V3(-1.2 + Math.random() * 2.6, 0.17, -1.2 + Math.random() * 3.6);
  home.scene.add(ball2);
  ball2.visible = true;
  ball2.position.copy(from);
  await tween(0.85, (e, k) => { ball2.position.lerpVectors(from, to, k); ball2.position.y = lerp(from.y, to.y, k) + Math.sin(k * Math.PI) * 1.7; ball2.rotation.x = k * 9; }, linear);
  const bounce = tween(0.5, (e, k) => { ball2.position.y = to.y + Math.abs(Math.sin(k * Math.PI * 2)) * 0.5 * (1 - k); }, linear);
  const dir = toward(win, to), dir2 = toward(lose, to), side = V3(-dir2.z, 0, dir2.x);
  const runLose = lose === win ? null : petRun(lose, V3(to.x - dir2.x * 1.5 + side.x * 0.7, 0, to.z - dir2.z * 1.5 + side.z * 0.7), 4.2);
  await petRun(win, V3(to.x - dir.x * 0.82, 0, to.z - dir.z * 0.82), 4.8);
  await bounce;
  await tween(0.22, (e, k) => { win.m.head.rotation.x = Math.sin(k * Math.PI) * 0.7; }, linear);
  win.m.head.add(ball2);
  ball2.position.copy(win.m.mouth || V3(0, -0.2, 0.46));
  if (runLose) {
    await runLose;
    facePoint(lose, win.m.root.position);
    say(lose.m.root, '汪！我也要！', 1.2, DOG_SAY);
    await tween(0.6, (e, k) => { lose.m.body.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * 0.25; }, linear);
  }
  await Promise.all(dogs.map((d, i) => wait(d === win ? 0 : 0.25).then(() => petRun(d, d.home.clone(), 3.6))));
  dogs.forEach(d => { d.m.root.rotation.y = d.rot; });
  home.scene.add(ball2);
  ball2.position.set(win.m.root.position.x + 0.1, 0.17, win.m.root.position.z + 0.95);
  say(win.m.root, '汪汪！再一次！', 1.8, DOG_SAY);
  dogs.forEach(d => hearts(d.m.root.position, 1.6, 4));
  await tween(1.1, (e, k) => dogs.forEach((d, i) => { d.m.body.position.y = Math.abs(Math.sin(k * Math.PI * 3 + i)) * 0.32; }), linear);
  dogs.forEach(d => { d.m.body.position.y = 0; d.busy = false; });
}
/* 家裡的貓狗：名字、模型、站的位置（模型沒載到就用程式生成的小貓小狗） */
const CAT_SAY = 1.45, DOG_SAY = 1.8;   // 對話泡泡的高度
const CAT_SCALE = 1.45, DOG_SCALE = 1.1;   // 和原本的小貓小狗差不多大（貓狗的比例照模型會差太多，貓會比毛線球還小）
const CATS = [
  { kind: 'orangeCat', name: '小橘', at: [0.9, 0.04, 2.2], rot: -0.7 },
  { kind: 'grayCat', name: '小灰', at: [-0.5, 0.04, 1.6], rot: 0.6 },
];
const DOGS = [
  { kind: 'collie', name: '邊牧', at: [4.5, 0, 2.9], rot: -0.45 },
  { kind: 'samoyed', name: '薩摩耶', at: [3.1, 0, 3.7], rot: 0.35 },
];
export function buildPets() {
  const sc = home.scene;
  pets.cats = CATS.map(c => {
    const m = animalModel(c.kind) || makeCat();
    m.root.position.set(...c.at); m.root.rotation.y = c.rot; m.root.scale.setScalar(CAT_SCALE);
    sc.add(m.root);
    proxyBall('inside', m.root, 0.52, 0, 0.36, 0, `戳${c.name}`, () => pokeCat(), { xray: true });
    return { m, name: c.name, busy: false };
  });
  pets.dogs = DOGS.map(d => {
    const m = animalModel(d.kind) || makeDog();
    m.root.position.set(...d.at); m.root.rotation.y = d.rot; m.root.scale.setScalar(DOG_SCALE);
    sc.add(m.root);
    proxyBall('inside', m.root, 0.95, 0, 0.7, 0.05, `跟${d.name}玩`, () => playDog(), { xray: true });
    return { m, name: d.name, busy: false, home: m.root.position.clone(), rot: d.rot };
  });
  const yarn = grp(sc, -0.8, 0.31, 3.3);
  ball(yarn, 0.27, '#d94f92');
  [[0, 0, 0], [1.2, 0.3, 0], [0.4, 1.3, 0.5], [2, 0.7, 1.1], [0.9, 2.2, 0.2]].forEach(([a, b, c]) => ring(yarn, 0.262, 0.018, '#f58ab8').rotation.set(a, b, c));
  bake(yarn);
  pets.yarn = yarn;
  proxyBall('inside', sc, 0.36, -0.8, 0.31, 3.3, '毛線球', () => pokeCat(), { xray: true }).userData.follow = yarn;
  const trail = grp(sc);
  pets.trail = trail;
  let prev = V3(-2.3, 0, 3.9);
  for (let i = 1; i <= 12; i++) { const k = i / 12, p = V3(lerp(-2.3, -0.8, k) + Math.sin(k * 11) * 0.22, 0, lerp(3.9, 3.3, k) + Math.sin(k * 7) * 0.26); trailPiece(prev, p); prev = p; }
  const b = grp(sc, 5.3, 0.17, 3.9);
  ball(b, 0.17, '#e0453c');
  ring(b, 0.168, 0.022, '#fff4d8').rotation.x = 1.1;
  bake(b);
  pets.ball = b;
  insideUpdaters.push((dt, t) => {
    pickables.inside.forEach(p => { if (p.userData.follow) p.position.copy(p.userData.follow.position); });
    pets.cats.forEach((c, i) => {
      c.m.tail.rotation.z = Math.sin(t * 2.1 + i * 1.3) * 0.35;
      if (!c.busy) { c.m.head.rotation.y = Math.sin(t * 0.55 + i * 2) * 0.55; c.m.body.scale.y = 1 + Math.sin(t * 2.6 + i) * 0.018; }
    });
    pets.dogs.forEach((d, i) => {
      d.m.tail.rotation.z = Math.sin(t * (d.busy ? 16 : 7) + i) * 0.55;
      if (!d.busy) { d.m.head.rotation.y = Math.sin(t * 0.43 + 2 + i * 1.7) * 0.4; d.m.head.rotation.z = Math.max(0, Math.sin(t * 0.31 + i * 2)) * 0.2; }
    });
    if (santaVisit.santa && !santaVisit.busy) santaVisit.santa.torso.rotation.y = Math.sin(t * 1.3) * 0.12;
  });
}
