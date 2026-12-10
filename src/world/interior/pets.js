// 小貓小狗
import { bake } from '../build/bake.js'
import { rod } from '../build/props.js'
import { ball, grp, ring } from '../build/shapes.js'
import { canvasTexture } from '../build/textures.js'
import { makeCat, makeDog, trot } from '../characters/animals.js'
import { pickables, proxyBall } from '../core/pickables.js'
import { state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { tween } from '../core/tween.js'
import { insideUpdaters } from '../core/updaters.js'
import { V3, clamp, easeOut, lerp, linear } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { home } from './home.js'
import { santaVisit } from './santaVisit.js'

export const pets = { cat: null, dog: null, yarn: null, ball: null, trail: null };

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
export async function pokeCat() {
  const cat = pets.cat;
  if (!cat || cat.busy || santaVisit.active || state.mode !== 'inside') return;
  cat.busy = true;
  const m = cat.m;
  say(m.root, '喵～！', 1.3, 1.45);
  await tween(0.36, (e, k) => { m.body.position.y = Math.sin(k * Math.PI) * 0.55; }, linear);
  say(m.root, '毛線球！', 1.6, 1.45);
  for (let i = 0; i < 3; i++) {
    const yp = pets.yarn.position, dir = V3(yp.x - m.root.position.x, 0, yp.z - m.root.position.z).normalize();
    await petRun(cat, V3(yp.x - dir.x * 0.62, 0, yp.z - dir.z * 0.62), 4.4);
    await tween(0.26, (e, k) => { m.legs[i % 2].rotation.x = -Math.sin(k * Math.PI) * 1.5; m.head.rotation.x = Math.sin(k * Math.PI) * 0.25; }, linear);
    let to = null;
    for (let n = 0; n < 12; n++) { to = V3(-1.5 + Math.random() * 3.4, yp.y, -1.4 + Math.random() * 5); if (to.distanceTo(yp) > 1.7) break; }
    await rollYarn(to);
  }
  const yp = pets.yarn.position;
  await petRun(cat, V3(clamp(yp.x - 0.6, -2, 2.4), 0, clamp(yp.z + 0.1, -2, 4.1)), 3);
  m.root.rotation.y = Math.atan2(yp.x - m.root.position.x, yp.z - m.root.position.z);
  await tween(0.4, e => { m.body.position.y = -0.16 * e; m.legs[0].rotation.x = m.legs[1].rotation.x = -1.35 * e; m.legs[2].rotation.x = m.legs[3].rotation.x = 1.35 * e; });
  say(m.root, '呼嚕呼嚕…', 1.8, 1.25);
  hearts(m.root.position, 1.05, 4);
  await tween(1.7, (e, k) => { m.head.rotation.z = Math.sin(k * 9) * 0.16; }, linear);
  await tween(0.3, e => { const r = 1 - e; m.body.position.y = -0.16 * r; m.legs[0].rotation.x = m.legs[1].rotation.x = -1.35 * r; m.legs[2].rotation.x = m.legs[3].rotation.x = 1.35 * r; });
  m.head.rotation.set(0, 0, 0);
  cat.busy = false;
}
export async function playDog() {
  const dog = pets.dog;
  if (!dog || dog.busy || santaVisit.active || state.mode !== 'inside') return;
  dog.busy = true;
  const m = dog.m, ball2 = pets.ball;
  say(m.root, '汪！丟球丟球！', 1.5, 1.8);
  const from = V3(3.2, 2.7, 4.6), to = V3(-1.2 + Math.random() * 2.6, 0.17, -1.2 + Math.random() * 3.6);
  home.scene.add(ball2);
  ball2.visible = true;
  ball2.position.copy(from);
  await tween(0.85, (e, k) => { ball2.position.lerpVectors(from, to, k); ball2.position.y = lerp(from.y, to.y, k) + Math.sin(k * Math.PI) * 1.7; ball2.rotation.x = k * 9; }, linear);
  const bounce = tween(0.5, (e, k) => { ball2.position.y = to.y + Math.abs(Math.sin(k * Math.PI * 2)) * 0.5 * (1 - k); }, linear);
  const dir = V3(to.x - m.root.position.x, 0, to.z - m.root.position.z).normalize();
  await petRun(dog, V3(to.x - dir.x * 0.82, 0, to.z - dir.z * 0.82), 4.8);
  await bounce;
  await tween(0.22, (e, k) => { m.head.rotation.x = Math.sin(k * Math.PI) * 0.7; }, linear);
  m.head.add(ball2);
  ball2.position.set(0, -0.2, 0.46);
  await petRun(dog, dog.home.clone(), 3.6);
  m.root.rotation.y = 0.12;
  home.scene.add(ball2);
  ball2.position.set(m.root.position.x + 0.1, 0.17, m.root.position.z + 0.95);
  say(m.root, '汪汪！再一次！', 1.8, 1.8);
  hearts(m.root.position, 1.6, 5);
  await tween(1.1, (e, k) => { m.body.position.y = Math.abs(Math.sin(k * Math.PI * 3)) * 0.32; }, linear);
  m.body.position.y = 0;
  dog.busy = false;
}
export function buildPets() {
  const sc = home.scene;
  const cm = makeCat(), dm = makeDog();
  cm.root.position.set(0.9, 0.04, 2.2); cm.root.rotation.y = -0.7; cm.root.scale.setScalar(1.12);
  dm.root.position.set(4.5, 0, 2.9); dm.root.rotation.y = -0.45; dm.root.scale.setScalar(1.05);
  sc.add(cm.root, dm.root);
  pets.cat = { m: cm, busy: false };
  pets.dog = { m: dm, busy: false, home: dm.root.position.clone() };
  proxyBall('inside', cm.root, 0.75, 0, 0.5, 0, '戳小貓', () => pokeCat(), { xray: true });
  proxyBall('inside', dm.root, 0.95, 0, 0.7, 0.05, '跟小狗玩', () => playDog(), { xray: true });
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
    const c = pets.cat, d = pets.dog;
    c.m.tail.rotation.z = Math.sin(t * 2.1) * 0.35;
    d.m.tail.rotation.z = Math.sin(t * (d.busy ? 16 : 7)) * 0.55;
    if (!c.busy) { c.m.head.rotation.y = Math.sin(t * 0.55) * 0.55; c.m.body.scale.y = 1 + Math.sin(t * 2.6) * 0.018; }
    if (!d.busy) { d.m.head.rotation.y = Math.sin(t * 0.43 + 2) * 0.4; d.m.head.rotation.z = Math.max(0, Math.sin(t * 0.31)) * 0.2; }
    if (santaVisit.santa && !santaVisit.busy) santaVisit.santa.torso.rotation.y = Math.sin(t * 1.3) * 0.12;
  });
}
