// 傳送動畫（做法照 little-noel 的 arrival.js）：畫面全黑時開始，淡入的同時演出，角色落地後才交還操作
// - 聖誕老人駕飛天馴鹿雪橇沿畫面的左右方向，從落點上空飛過，禮物袋從雪橇上掉下來
// - 袋子落地彈一下、抖一抖，袋口打開，角色跳出來落到落點，袋口噴出彩紙和雪花，袋子縮小消失
// - 鏡頭就站在平常跟拍的位置（已經避開房子和樹），先抬頭看雪橇上的袋子、再看角色；落地前慢慢轉回平常的視線
// 雪橇、袋子、彩紙只做一次，之後每次傳送重複使用
import { teleportConfig } from '../../config/teleport.js'
import { trot } from '../characters/animals.js'
import { clearCameraTween } from '../control/camera.js'
import { colliders } from '../core/colliders.js'
import { camera, controls, scene } from '../core/stage.js'
import { state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { TAU, V3, clamp } from '../core/utils.js'
import { makeSleighModel } from '../vehicles/sleigh.js'
import { applyWalker, placeWalker, walk } from '../walk/walker.js'
import { mountainH } from '../zones/ski.js'
import { makeConfetti } from './confetti.js'
import { makeGiftBag } from './giftBag.js'

const AR_HALF = 0.5, AR_PEAK = 4;   // 4u(1-u) 在 u = 0.5 時是 1：拋物線的高度乘上這個
const AR_UP = V3(0, 1, 0);
const tp = { sleigh: null, bag: null, confetti: null, show: null };
const arAim = V3(), arShotQ = new THREE.Quaternion(), arRigQ = new THREE.Quaternion(), arM = new THREE.Matrix4(), arCargo = V3();

export function buildTeleport() {
  const sleigh = makeSleighModel();
  sleigh.drivers.traveler.root.visible = false;   // 駕駛是聖誕老人；角色在袋子裡
  sleigh.root.rotation.order = 'YXZ';
  sleigh.root.visible = false;
  const bag = makeGiftBag();
  bag.root.rotation.order = 'YXZ';
  bag.root.visible = false;
  const confetti = makeConfetti();
  scene.add(sleigh.root, bag.root, confetti.mesh);
  Object.assign(tp, { sleigh, bag, confetti });
}
/* 角色還不能動（還沒落地） */
export const arrivalLocked = () => !!tp.show && !tp.show.released;

/**
 * 開始演出（畫面全黑、角色已經放到落點、鏡頭已經放到平常跟拍的位置之後呼叫）
 * @param {{ x: number, y: number, z: number }} spot 角色的落點
 */
export function startArrival(spot) {
  endArrival();
  const t = teleportConfig, rig = { pos: camera.position.clone(), target: controls.target.clone() };
  /* away：從鏡頭往角色看的水平方向；right：畫面的右邊（雪橇往這邊飛） */
  const away = V3(rig.target.x - rig.pos.x, 0, rig.target.z - rig.pos.z);
  if (away.lengthSq() < 1e-6) away.set(Math.sin(walk.heading), 0, Math.cos(walk.heading));
  away.normalize();
  const bagSpot = V3(spot.x, 0, spot.z).addScaledVector(away, -t.drop.behind);   // 角色從袋子往前跳到落點
  bagSpot.y = mountainH(bagSpot.x, bagSpot.z);
  const { right, alt } = pickFlight(bagSpot, V3(-away.z, 0, away.x));

  const { sleigh, bag } = tp;
  sleigh.root.rotation.set(0, Math.atan2(right.x, right.z), 0);
  arCargo.set(0, t.flight.cargo.y, t.flight.cargo.z);
  placeTpSleigh(bagSpot, right, 0, alt);
  const dropFrom = arCargo.clone().applyMatrix4(sleigh.root.matrixWorld);   // 雪橇飛到落點正上方時袋子的位置
  placeTpSleigh(bagSpot, right, -t.flight.approach, alt);
  sleigh.root.visible = true;
  bag.setOpen(0);
  bag.root.rotation.set(0, Math.atan2(away.x, away.z), 0);   // 抖動時才是左右晃

  /* 時間軸（秒，從淡入開始算） */
  const fallTime = Math.sqrt((2 * (dropFrom.y - bagSpot.y)) / t.drop.gravity);
  const drop = t.flight.approach / t.flight.speed, land = drop + fallTime, settle = land + t.bounce.seconds;
  const shake = settle + t.settleSeconds, pop = shake + t.shake.seconds, hop = pop + t.pop.openSeconds, landed = hop + t.pop.hopSeconds;

  walk.shown = false;   // 角色躲在袋子裡
  applyWalker();
  clearCameraTween();
  controls.enabled = false;
  state.busy = true;
  tp.show = {
    spot: V3(spot.x, spot.y, spot.z), right, alt, bagSpot, dropFrom, fallTime, rig, aimReady: false,
    times: { drop, land, settle, shake, pop, hop, landed, blend: landed - t.camera.blendSeconds },
    clock: 0, sleighOn: true, bagOn: true, hopped: false, burst: false, released: false
  };
}
/* 每幀（在 controls.update 之後、畫面繪製之前） */
export function stepArrival(dt, t) {
  const s = tp.show;
  if (!s) return;
  s.clock += dt;
  const k = s.clock;
  stepTpSleigh(s, k, t);
  stepTpBag(s, k);
  stepTpWalker(s, k);
  stepTpCamera(s, k, dt);
  if (!s.burst && k >= s.times.hop) {
    s.burst = true;
    tp.confetti.burstFrom(V3(s.bagSpot.x, s.bagSpot.y + tp.bag.mouthHeight, s.bagSpot.z), s.bagSpot.y);
  }
  const flying = tp.confetti.update(dt);
  if (!s.released && k >= s.times.landed) releaseArrival(s);   // 落地：交還操作（彩紙還會再飛一下）
  if (s.released && !flying && !s.bagOn && !s.sleighOn) tp.show = null;
}
/* 收掉演出（還沒落地就直接交還操作） */
export function endArrival() {
  const s = tp.show;
  if (!s) return;
  tp.sleigh.root.visible = false;
  tp.bag.root.visible = false;
  tp.confetti.mesh.visible = false;
  if (!s.released) releaseArrival(s);
  tp.show = null;
}
function releaseArrival(s) {
  s.released = true;
  walk.shown = true;
  applyWalker();
  placeWalker();
  camera.position.copy(s.rig.pos);
  controls.target.copy(s.rig.target);
  controls.enabled = true;
  controls.update();
  walk.camSync = true;
  state.busy = false;
}

/* 挑雪橇的路線：從畫面的左右方向（screenRight）開始，試幾個角度、兩個方向，挑不會撞到房子和樹、又飛得最低的 */
function pickFlight(center, screenRight) {
  const f = teleportConfig.flight;
  let best = null;
  for (const flip of [1, -1]) for (const turn of f.turns) {
    const a = Math.atan2(screenRight.x, screenRight.z) + turn + (flip < 0 ? Math.PI : 0), right = V3(Math.sin(a), 0, Math.cos(a));
    const alt = flightAltitude(center, right) + (turn || flip < 0 ? f.preferStraight : 0);   // 照畫面左右飛的路線優先
    if (!best || alt < best.alt - 0.01) best = { right, alt };
  }
  best.alt = flightAltitude(center, best.right);
  return best;
}
/* 沿路線每公尺看底下最高的東西（碰撞體的高度、山），算出經過落點正上方時至少要飛多高 */
function flightAltitude(center, right) {
  const f = teleportConfig.flight, m = f.clearance.side;
  let need = f.altitude;
  for (let d = -f.approach; d <= f.exit; d += 1) {
    const x = center.x + right.x * d, z = center.z + right.z * d, u = d / (d < 0 ? f.approach : f.exit);
    let top = 0;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.h <= top) continue;
      const dx = x - c.x, dz = z - c.z;
      if (c.type === 'c') { if (dx * dx + dz * dz > (c.r + m) * (c.r + m)) continue; }
      else {
        const cos = Math.cos(c.rot), sin = Math.sin(c.rot);
        if (Math.abs(cos * dx - sin * dz) > c.hw + m || Math.abs(sin * dx + cos * dz) > c.hd + m) continue;
      }
      top = c.h;
    }
    need = Math.max(need, mountainH(x, z) + top + f.clearance.above - center.y - f.swoop * u * u);
  }
  return need;
}
/* 雪橇沿著 right 飛：d 是離落點多遠（負的是還沒到），經過落點正上方時離地 alt，兩端再高一點 */
function placeTpSleigh(center, right, d, alt) {
  const f = teleportConfig.flight, side = d < 0 ? f.approach : f.exit, u = d / side, o = tp.sleigh.root;
  o.position.copy(center).addScaledVector(right, d);
  o.position.y = center.y + alt + f.swoop * u * u;
  o.rotation.x = -Math.atan((2 * f.swoop * d) / (side * side));   // 往上飛時車頭朝上
  o.updateMatrixWorld();
}
function stepTpSleigh(s, k, t) {
  if (!s.sleighOn) return;
  const f = teleportConfig.flight, d = -f.approach + f.speed * k;
  if (d > f.exit) { tp.sleigh.root.visible = false; s.sleighOn = false; return; }
  placeTpSleigh(s.bagSpot, s.right, d, s.alt);
  tp.sleigh.deer.forEach((dr, i) => {   // 和飛天雪橇在空中時一樣的跑法
    trot(dr.legs, t * 8.5 + (i % 2) * 0.9 + (i > 1 ? 1.7 : 0), 0.85);
    dr.root.position.y = Math.sin(t * 4.2 + i * 1.6) * 0.17;
    dr.head.rotation.x = -0.12;
  });
}
function stepTpBag(s, k) {
  if (!s.bagOn) return;
  const t = teleportConfig, T = s.times, o = tp.bag.root;
  o.rotation.x = 0; o.rotation.z = 0;
  o.visible = true;
  if (k < T.drop) {   // 還放在雪橇上
    o.position.copy(arCargo).applyMatrix4(tp.sleigh.root.matrixWorld);
    o.scale.setScalar(t.bag.inSleigh);
    return;
  }
  if (k < T.land) {   // 往下掉：越掉越快、拉長、左右晃，水平慢慢移到落點正上方，大小變回原本的
    const time = k - T.drop, u = time / s.fallTime;
    o.position.lerpVectors(s.dropFrom, s.bagSpot, 1 - (1 - u) * (1 - u));
    o.position.y = s.dropFrom.y - AR_HALF * t.drop.gravity * time * time;
    const size = t.bag.inSleigh + (1 - t.bag.inSleigh) * u, stretch = 1 + t.drop.stretch * u;
    o.scale.set(size / Math.sqrt(stretch), size * stretch, size / Math.sqrt(stretch));
    o.rotation.z = Math.sin(time * t.drop.tumbleSpeed) * t.drop.tumble * (1 - u);
    return;
  }
  /* 落地彈一下；每次落地都壓扁再回彈 */
  const b = t.bounce;
  o.position.copy(s.bagSpot);
  if (k < T.settle) { const u = (k - T.land) / b.seconds; o.position.y += AR_PEAK * b.height * u * (1 - u); }
  let squash = tpSpring(k - T.land, b.squash);
  if (k >= T.settle) squash += tpSpring(k - T.settle, b.secondSquash);
  /* 抖動（角色在裡面動）：越抖越大，一邊鼓起來 */
  let bulge = 0;
  if (k >= T.shake && k < T.pop) {
    const time = k - T.shake, ramp = time / (T.pop - T.shake), phase = TAU * t.shake.frequency * time;
    o.rotation.z = Math.sin(phase) * t.shake.angle * ramp;
    o.rotation.x = Math.sin(phase * t.shake.cross.frequency) * t.shake.angle * t.shake.cross.amount * ramp;
    bulge = Math.abs(Math.sin(phase)) * t.shake.pulse * ramp;
  }
  /* 袋口打開；角色跳出來後縮小消失 */
  if (k >= T.pop) tp.bag.setOpen(1 - (1 - clamp((k - T.pop) / t.pop.openSeconds, 0, 1)) ** 2);
  const shrinkFrom = T.hop + t.pop.shrinkDelay, size = k > shrinkFrom ? 1 - (k - shrinkFrom) / t.pop.shrinkSeconds : 1;
  if (size <= 0) { o.visible = false; s.bagOn = false; return; }
  const h = 1 - squash, w = (size * (1 + bulge)) / Math.sqrt(h);   // 壓扁時往旁邊鼓（體積差不多不變）
  o.scale.set(w, size * h, w);
}
/* 角色：跳出來之前躲在袋子裡（不畫），跳出來後沿拋物線落到落點 */
function stepTpWalker(s, k) {
  if (k < s.times.hop || k >= s.times.landed) return;
  if (!s.hopped) { s.hopped = true; walk.shown = true; applyWalker(); }
  tpHopPoint(s, (k - s.times.hop) / teleportConfig.pop.hopSeconds, arAim);
  [walk.avatars.traveler, walk.avatars.santa].forEach(p => { p.root.position.copy(arAim); p.root.rotation.y = walk.heading; });
}
function tpHopPoint(s, u, out) {
  const p = teleportConfig.pop, a = Math.min(1, u), from = s.bagSpot.y - p.crouch, to = s.spot.y;
  const arc = AR_PEAK * (p.hopHeight + p.crouch * AR_HALF) * a * (1 - a);
  return out.set(s.bagSpot.x + (s.spot.x - s.bagSpot.x) * a, from + (to - from) * a + arc, s.bagSpot.z + (s.spot.z - s.bagSpot.z) * a);
}
/* 鏡頭：站在平常跟拍的位置，看著雪橇上的袋子 → 掉下來的袋子 → 跳出來的角色；落地前轉回平常的視線 */
function stepTpCamera(s, k, dt) {
  if (s.released) return;
  const T = s.times, c = teleportConfig.camera, goal = V3();
  if (k < T.hop && s.bagOn) {
    const o = tp.bag.root;
    goal.copy(o.position);
    goal.y += tp.bag.mouthHeight * o.scale.y * AR_HALF;
  } else {
    tpHopPoint(s, (k - T.hop) / teleportConfig.pop.hopSeconds, goal);
    goal.y += 1.2;
  }
  if (!s.aimReady) { s.aim = goal.clone(); s.aimReady = true; } else s.aim.lerp(goal, 1 - Math.exp(-c.followRate * dt));
  arM.lookAt(s.rig.pos, s.aim, AR_UP);
  arShotQ.setFromRotationMatrix(arM);
  arM.lookAt(s.rig.pos, s.rig.target, AR_UP);
  arRigQ.setFromRotationMatrix(arM);
  camera.position.copy(s.rig.pos);
  camera.quaternion.slerpQuaternions(arShotQ, arRigQ, THREE.MathUtils.smoothstep(k, T.blend, T.landed));
}
/* 落地壓扁後回彈：會衰減的彈簧 */
function tpSpring(time, amount) {
  const b = teleportConfig.bounce;
  return amount * Math.exp(-b.damping * time) * Math.cos(b.wobble * time);
}
