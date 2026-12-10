// 聖誕老人送禮任務
import { giftBox } from '../build/props.js'
import { grp } from '../build/shapes.js'
import { glowSprite } from '../build/textures.js'
import { makePerson } from '../characters/person.js'
import { resetInput } from '../control/input.js'
import { setMode } from '../control/modes.js'
import { proxyBox, removePickable } from '../core/pickables.js'
import { chimneyTargets } from '../core/registry.js'
import { controls, scene } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { tween, wait } from '../core/tween.js'
import { worldUpdaters } from '../core/updaters.js'
import { TAU, V3, linear } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { burst } from '../effects/particles.js'
import { enterByChimney } from '../interior/santaVisit.js'
import { openMissionDone, toast } from '../ui.js'
import { drive, flyTo, parkVehicle, setAuto, startDrive } from '../vehicles/drive.js'
import { applyOutfit, placeVehicle, vehicles } from '../vehicles/vehicles.js'
import { walkEnd } from '../walk/walk.js'
import { walk } from '../walk/walker.js'
import { stopRide } from './ride.js'

/* ===== 16 聖誕老人送禮任務 ===== */
export const mission = { active: false, jumping: false, done: new Set(), beacons: new Map(), next: null, acc: 0 };
export const remainingTargets = () => chimneyTargets.filter(t => !mission.done.has(t.id));
export const flatDist = t => Math.hypot(t.pos.x - vehicles.sleigh.x, t.pos.z - vehicles.sleigh.z);
export const nearestTarget = () => remainingTargets().sort((a, b) => flatDist(a) - flatDist(b))[0];
export const nearbyTarget = () => remainingTargets().find(t => flatDist(t) < 6 && vehicles.sleigh.alt - t.pos.y > -1 && vehicles.sleigh.alt - t.pos.y < 9);

export function makeBeacons() {
  chimneyTargets.forEach(t => {
    const g = grp(scene, t.pos.x, t.pos.y, t.pos.z);
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 15, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
    column.position.y = 7.6;
    g.add(column);
    const gift = grp(g, 0, 8.4, 0);
    giftBox(gift, 0, -0.55, 0, 1.35, '#d63a4c', '#ffd257');
    gift.traverse(o => { o.castShadow = false; });
    glowSprite(gift, '#ffe28a', 5.5, 0, 0, 0, 0.6);
    const proxy = proxyBox('world', g, 3.2, 9, 3.2, 0, 6.4, 0, `飛到${t.name}`, () => flyToHouse(t), { xray: true });
    mission.beacons.set(t.id, { g, gift, column, proxy });
  });
}
export function removeBeacon(id) {
  const b = mission.beacons.get(id);
  if (!b) return;
  removePickable('world', b.proxy);
  scene.remove(b.g);
  mission.beacons.delete(id);
}
worldUpdaters.push((dt, t) => mission.beacons.forEach(b => {
  b.gift.rotation.y = t * 1.5;
  b.gift.position.y = 8.4 + Math.sin(t * 2.2 + b.g.position.x) * 0.45;
  b.column.material.opacity = 0.17 + Math.sin(t * 3 + b.g.position.z) * 0.07;
}));

export function toggleOutfit() {
  if (mission.active) { toast('任務中要穿聖誕老人裝喔。'); return; }
  state.outfit = state.outfit === 'santa' ? 'traveler' : 'santa';
  applyOutfit();
  const v = drive.v, spark = { color: state.outfit === 'santa' ? '#ff6f7e' : '#9fd8ff', count: 34, speed: 3.4, size: 0.45 };
  if (v) burst(scene, V3(v.x, v.alt + 1.8, v.z), spark);
  else if (walk.on) burst(scene, V3(walk.x, walk.y + walk.jy + 1.3, walk.z), spark);
}
export function startMission() {
  if (state.busy || state.mode === 'inside') return;
  if (mission.active) { toast('任務進行中，跟著金色光柱飛吧！'); return; }
  if (walk.on) walkEnd({ quiet: true });   // 送禮任務用飛天雪橇，先結束步行
  if (state.mode === 'ride') stopRide();
  if (state.mode === 'drive') { parkVehicle(); controls.enablePan = true; setMode('world'); }
  const v = vehicles.sleigh;
  state.outfit = 'santa';
  applyOutfit();
  Object.assign(v, { x: -34, z: 19, alt: 22, heading: -Math.PI / 2, speed: 0 });
  placeVehicle(v);
  startDrive('sleigh', { quiet: true, noLift: true });
  Object.assign(mission, { active: true, jumping: false, next: null, acc: 0 });
  mission.done.clear();
  makeBeacons();
  hud.mission.on = true;
  updateMissionUi();
  toast('任務開始！跟著金色光柱，把禮物送進 6 戶人家的煙囪。');
}
export function endMission() {
  if (!mission.active) return;
  mission.active = false;
  Array.from(mission.beacons.keys()).forEach(removeBeacon);
  hud.mission.on = false;
  if (drive.target) setAuto(false);
}
export function updateMissionUi() {
  const near = nearbyTarget();
  const goal = drive.target && mission.next && !mission.done.has(mission.next.id) ? mission.next : nearestTarget();
  if (!goal) return;
  const text = near ? `就在${near.name}上空！按「跳進煙囪」。` : `已送達 ${mission.done.size}/${chimneyTargets.length}。${drive.target ? '正飛往' : '最近的是'}${goal.name}，約 ${Math.round(flatDist(goal))} 公尺。`;
  if (hud.mission.text !== text) hud.mission.text = text;
}
export function stepMission(dt) {
  if (!mission.active) return;
  const canJump = !state.busy && !!nearbyTarget();
  if (hud.mission.canJump !== canJump) hud.mission.canJump = canJump;
  mission.acc -= dt;
  if (mission.acc <= 0) { mission.acc = 0.3; updateMissionUi(); }
}
export function flyToHouse(t) {
  if (!mission.active || state.busy || state.mode !== 'drive') return;
  mission.next = t;
  flyTo(V3(t.pos.x, t.pos.y + 3.2, t.pos.z), () => jumpDown(t));
  updateMissionUi();
  toast(`馴鹿們正飛往${t.name}…`);
}
export async function jumpDown(t) {
  if (state.busy || mission.jumping || !mission.active) return;
  mission.jumping = true;
  state.busy = true;
  setAuto(false);
  resetInput();
  hud.mission.canJump = false;
  const v = vehicles.sleigh, santa = makePerson({ santa: true, scale: 1.05 });
  v.speed = 0;
  v.drivers.santa.root.visible = false;
  scene.add(santa.root);
  const from = V3(v.x, v.alt + 1, v.z), top = V3(t.pos.x, t.pos.y + 0.35, t.pos.z);
  santa.root.position.copy(from);
  say(santa.root, '我下去囉！', 1.3, 2.7);
  santa.arms[0].rotation.z = -2.6; santa.arms[1].rotation.z = 2.6;
  await tween(1.05, (e, k) => { santa.root.position.lerpVectors(from, top, k); santa.root.position.y += Math.sin(k * Math.PI) * 3; santa.root.rotation.y = k * TAU; }, linear);
  await tween(0.6, e => { santa.root.position.y = top.y - e * 1.5; santa.root.scale.setScalar(1.05 * Math.max(0.01, 1 - e * 0.85)); });
  burst(scene, top, { color: '#ffe28a', count: 36, speed: 4, size: 0.7 });
  scene.remove(santa.root);
  state.busy = false;
  enterByChimney(t, climbOut);
}
export async function climbOut(t) {
  state.busy = true;
  const v = vehicles.sleigh, santa = makePerson({ santa: true, scale: 1.05 });
  scene.add(santa.root);
  const top = V3(t.pos.x, t.pos.y - 0.7, t.pos.z), seat = V3(v.x, v.alt + 0.4, v.z);
  santa.root.position.copy(top);
  burst(scene, V3(t.pos.x, t.pos.y + 0.5, t.pos.z), { color: '#ffe28a', count: 36, speed: 4, size: 0.7 });
  await tween(1.1, (e, k) => { santa.root.position.lerpVectors(top, seat, e); santa.root.position.y += Math.sin(k * Math.PI) * 3.4; santa.root.scale.setScalar(1.05 * (0.25 + 0.75 * Math.min(1, k * 2.5))); santa.root.rotation.y = -k * TAU; }, linear);
  scene.remove(santa.root);
  applyOutfit();
  mission.done.add(t.id);
  removeBeacon(t.id);
  mission.jumping = false;
  mission.next = null;
  state.busy = false;
  if (!remainingTargets().length) finishMission();
  else { toast(`${t.name}送達！還有 ${remainingTargets().length} 戶。`); updateMissionUi(); }
}
export async function finishMission() {
  endMission();
  toast('六戶人家都收到禮物了！');
  const v = vehicles.sleigh, colors = ['#ff6f7e', '#ffd75a', '#6fe8a0', '#7fc2ff', '#ff9be4'];
  for (let i = 0; i < 18; i++) {
    wait(i * 0.22).then(() => {
      const a = Math.random() * TAU, r = 8 + Math.random() * 22;
      burst(scene, V3(v.x + Math.cos(a) * r, v.alt + Math.random() * 16, v.z + Math.sin(a) * r), { color: colors[i % 5], count: 70, speed: 9, size: 1.15, life: 1.8, gravity: 3 });
    });
  }
  await wait(3.2);
  openMissionDone();
}
