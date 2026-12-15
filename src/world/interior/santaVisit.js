// 聖誕老人從煙囪進屋送禮
import { bake } from '../build/bake.js'
import { GIFT_COLORS, giftBox } from '../build/props.js'
import { ball, grp, ring } from '../build/shapes.js'
import { walkPose } from '../characters/person.js'
import { makeSanta } from '../characters/santaModel.js'
import { state } from '../core/state.js'
import { tween } from '../core/tween.js'
import { V3, lerp, linear } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { burst } from '../effects/particles.js'
import { toast } from '../ui.js'
import { applyVariant, fadeThrough, goInside, goOutside } from './doors.js'
import { home } from './home.js'
import { renderHomeHud } from './homeHud.js'

export const santaVisit = { active: false, target: null, placed: 0, busy: false, santa: null, gifts: [], onLeave: null, ate: false };

/* ---- 聖誕老人進屋 ---- */
export const FIRE_AT = () => V3(-3.2, 0.2, -4.55);
export const GIFT_SPOTS = [[1.15, -2.0], [2.75, -1.4], [4.45, -2.1]];
export async function santaWalk(to, speed = 3.2) {
  const s = santaVisit.santa, from = s.root.position.clone(), d = from.distanceTo(to);
  if (d < 0.1) return;
  s.root.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
  await tween(d / speed, (e, k) => { s.root.position.lerpVectors(from, to, k); walkPose(s, k * d * 4.6, 0.6); }, linear);
  walkPose(s, 0, 0);
}
export function enterByChimney(target, onLeave) {
  fadeThrough(() => {
    Object.assign(santaVisit, { active: true, target, placed: 0, busy: true, onLeave, ate: false, gifts: [] });
    applyVariant(target.variant, true);
    const s = makeSanta({ scale: 1.32 });
    const sack = grp(s.torso, 0, 1.18 - s.torso.position.y, -0.52);   // 位置以腳底為準（模型的 torso 原點在腰）
    ball(sack, 1, '#9a7448', 0, 0, 0, [0.4, 0.46, 0.34]);
    ring(sack, 0.13, 0.04, '#e8b84a', 0, 0.42, 0.05).rotation.x = Math.PI / 2;
    bake(sack);
    santaVisit.santa = s;
    s.root.position.copy(FIRE_AT());
    s.root.scale.setScalar(0.01);
    home.scene.add(s.root);
    home.cookies.forEach(c => { c.visible = true; });
    goInside();
  }).then(async () => {
    const s = santaVisit.santa, from = FIRE_AT(), to = V3(-1.3, 0, -1.6);
    burst(home.scene, V3(from.x, 1.2, from.z + 0.2), { color: '#d8d2e8', count: 46, speed: 3, size: 0.34, gravity: 0.5 });
    await tween(0.8, (e, k) => { s.root.position.lerpVectors(from, to, e); s.root.position.y = lerp(from.y, 0, e) + Math.sin(k * Math.PI) * 1.1; s.root.scale.setScalar(1.32 * Math.max(0.01, e)); });
    s.root.rotation.y = 0.25;
    say(s.root, '呵呵呵！', 1.8, 3.4);
    santaVisit.busy = false;
    renderHomeHud();
  });
}
export async function placeGift() {
  const v = santaVisit;
  if (!v.active || v.busy || v.placed >= 3 || state.busy) return;
  v.busy = true;
  renderHomeHud();
  const [gx, gz] = GIFT_SPOTS[v.placed], s = v.santa;
  await santaWalk(V3(gx - 0.35, 0, gz + 1.25));
  s.root.rotation.y = Math.atan2(gx - s.root.position.x, gz - s.root.position.z);
  const g = grp(home.scene);
  giftBox(g, 0, 0, 0, 0.72 - v.placed * 0.07, GIFT_COLORS[v.placed], GIFT_COLORS[v.placed + 3], v.placed * 0.8);
  bake(g);
  v.gifts.push(g);
  const from = V3(s.root.position.x, 2.2, s.root.position.z), to = V3(gx, 0, gz);
  await tween(0.7, (e, k) => { g.position.lerpVectors(from, to, k); g.position.y = lerp(from.y, 0, k) + Math.sin(k * Math.PI) * 0.8; g.scale.setScalar(0.35 + 0.65 * k); s.torso.rotation.x = Math.sin(k * Math.PI) * 0.35; s.arms[1].rotation.x = -Math.sin(k * Math.PI) * 1.7; }, linear);
  burst(home.scene, V3(gx, 0.7, gz + 0.2), { color: '#ffe28a', count: 26, speed: 2, size: 0.24, life: 1 });
  v.placed++;
  v.busy = false;
  if (v.placed >= 3) { say(s.root, '禮物都放好了！', 2, 3.4); toast('完成！按「爬回煙囪」回到雪橇上。'); }
  renderHomeHud();
}
export async function santaCookie() {
  const v = santaVisit;
  if (!v.active || v.busy || v.ate) return;
  v.busy = true; v.ate = true;
  renderHomeHud();
  await santaWalk(V3(5.1, 0, -3.5));
  const s = v.santa;
  s.root.rotation.y = Math.atan2(6.1 - 5.1, -4.9 + 3.5);
  await tween(0.7, (e, k) => { s.arms[1].rotation.x = -Math.sin(k * Math.PI) * 2.1; }, linear);
  const c = home.cookies.slice().reverse().find(o => o.visible);
  if (c) c.visible = false;
  state.cookies++;
  say(s.root, '好吃！呵呵呵～', 2, 3.4);
  v.busy = false;
  renderHomeHud();
}
export async function leaveByChimney() {
  const v = santaVisit;
  if (!v.active || v.busy || v.placed < 3 || state.busy) return;
  v.busy = true;
  renderHomeHud();
  const s = v.santa;
  await santaWalk(V3(-3.2, 0, -3.1), 3.6);
  s.root.rotation.y = 0;
  const from = s.root.position.clone(), to = FIRE_AT();
  await tween(0.75, (e, k) => { s.root.position.lerpVectors(from, to, e); s.root.position.y = Math.sin(k * Math.PI) * 0.7 + k * k * 1.3; s.root.scale.setScalar(1.32 * Math.max(0.01, 1 - e * e)); });
  burst(home.scene, V3(to.x, 1.5, to.z + 0.2), { color: '#ffe28a', count: 40, speed: 3, size: 0.3 });
  await fadeThrough(() => {
    home.scene.remove(s.root);
    v.gifts.forEach(g => home.scene.remove(g));
    v.active = false; v.santa = null; v.gifts = [];
    goOutside();
  });
  if (v.onLeave) v.onLeave(v.target);
}
