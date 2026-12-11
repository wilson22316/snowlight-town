// 駕駛與飛行：物理、碰撞、自動巡遊、跟拍鏡頭
import { VEH } from '../../config/vehicles.js'
import { endMission } from '../activities/mission.js'
import { clearCameraTween, moveCamera, portraitScale } from '../control/camera.js'
import { input, resetInput } from '../control/input.js'
import { setMode } from '../control/modes.js'
import { colliders } from '../core/colliders.js'
import { camera, controls, scene } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { tween } from '../core/tween.js'
import { TAU, TOUCH, V3, angleDiff, clamp, lerp, pick } from '../core/utils.js'
import { burst } from '../effects/particles.js'
import { ISLAND, LOOP, SLED, coastR, distToRoad, islandR } from '../terrain/layout.js'
import { toast } from '../ui.js'
import { walkNoteExit } from '../walk/walk.js'
import { walk } from '../walk/walker.js'
import { mountainH } from '../zones/ski.js'
import { applyOutfit, placeVehicle, vehicles } from './vehicles.js'

export const SKY_PTS = [[0, 14, 38], [-36, 15, 48], [-66, 18, 18], [-62, 22, -28], [-30, 36, -62], [10, 34, -70], [44, 26, -52], [66, 28, -18], [96, 18, 22], [128, 16, 52], [108, 15, 76], [66, 17, 62], [30, 14, 52]];
export let skyRoute = null;
export const drive = { v: null, auto: false, route: null, dir: 1, ri: 0, yaw: 0, target: null, onArrive: null, idle: 9, snap: 0, dragging: false, lastHeading: 0, spark: 0, stuck: 0, warned: 0 };
export let worldCam = null;   // 開車、搭設施前的鏡頭位置，結束時放回去
export function setWorldCam(c) { worldCam = c; }
export const saveCamera = () => ({ pos: camera.position.clone(), target: controls.target.clone() });
export function restoreCamera(s) { if (!s) return; camera.position.copy(s.pos); controls.target.copy(s.target); controls.update(); }

export function routeFor(key) {
  if (key === 'car') return LOOP;
  if (key === 'sled') return SLED;
  if (!skyRoute) skyRoute = new THREE.CatmullRomCurve3(SKY_PTS.map(([x, y, z]) => V3(x, y, z)), true, 'centripetal');
  return skyRoute;
}
export const routeCache = new Map();
export function routeSamples(curve) {
  let s = routeCache.get(curve);
  if (!s) { s = curve.getSpacedPoints(260); s.pop(); routeCache.set(curve, s); }
  return s;
}
export function nearestIndex(samples, v) {
  let best = 0, bd = 1e9;
  samples.forEach((p, i) => { const d = (p.x - v.x) ** 2 + (p.z - v.z) ** 2; if (d < bd) { bd = d; best = i; } });
  return { i: best, d: Math.sqrt(bd) };
}
/* 沿路線自動行駛：用「小數索引」表示車在路線上的位置，投影點與前視點都用線段內插，位置是連續的。
   （舊寫法取「最近的取樣點」，目標點每隔幾幀跳一格，車頭角度跟著一階一階跳，跟拍鏡頭又照抄車頭，畫面就會抖。） */
export const smoothBand = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const routeSpacingCache = new Map(), rPt = V3(), rNear = V3(), rFar = V3();
export function routeSpacing(curve) {
  let l = routeSpacingCache.get(curve);
  if (!l) { l = curve.getLength() / routeSamples(curve).length; routeSpacingCache.set(curve, l); }
  return l;
}
export function routeAt(s, f, out) {
  const n = s.length, fl = Math.floor(f), i = ((fl % n) + n) % n, a = s[i], b = s[(i + 1) % n], t = f - fl;
  return out.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
}
/* 在上一次位置附近，找離車最近的線段，回傳投影點的小數索引 */
export function routeProject(s, v, f0) {
  const n = s.length, i0 = Math.floor(f0);
  let best = f0, bd = 1e9;
  for (let k = -10; k <= 10; k++) {
    const i = (((i0 + k) % n) + n) % n, a = s[i], b = s[(i + 1) % n], abx = b.x - a.x, abz = b.z - a.z;
    const t = clamp(((v.x - a.x) * abx + (v.z - a.z) * abz) / (abx * abx + abz * abz || 1e-6), 0, 1);
    const ex = a.x + abx * t - v.x, ez = a.z + abz * t - v.z, d = ex * ex + ez * ez;
    if (d < bd) { bd = d; best = i0 + k + t; }
  }
  return { f: ((best % n) + n) % n, d: Math.sqrt(bd) };
}
export function setAuto(on) {
  const v = drive.v;
  drive.auto = !!on && !!v;
  drive.stuck = 0;
  drive.yaw = 0;
  if (!on) { drive.target = null; drive.onArrive = null; }
  if (drive.auto && !drive.target) {
    drive.route = routeFor(v.key);
    const s = routeSamples(drive.route), n = nearestIndex(s, v), t = drive.route.getTangentAt(n.i / s.length);
    drive.dir = t.x * Math.sin(v.heading) + t.z * Math.cos(v.heading) >= -0.2 ? 1 : -1;
    drive.ri = n.i;
  }
  hud.drive.auto = drive.auto;
}
export function flyTo(point, onArrive) {
  drive.target = point.clone();
  drive.onArrive = onArrive || null;
  setAuto(true);
}

/* 圓形（車身）對上圓形與旋轉矩形的碰撞，回傳推開量 */
export function pushOut(x, z, radius, alt) {
  let hit = false;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (alt !== null && alt >= c.h) continue;
    const dx = x - c.x, dz = z - c.z;
    if (c.type === 'c') {
      const min = c.r + radius, d2 = dx * dx + dz * dz;
      if (d2 >= min * min) continue;
      const d = Math.sqrt(d2) || 0.001;
      x = c.x + (dx / d) * min; z = c.z + (dz / d) * min; hit = true;
    } else {
      const reach = c.hw + c.hd + radius;
      if (Math.abs(dx) > reach || Math.abs(dz) > reach) continue;
      const cos = Math.cos(c.rot), sin = Math.sin(c.rot);
      let lx = cos * dx - sin * dz, lz = sin * dx + cos * dz;
      const ex = lx - clamp(lx, -c.hw, c.hw), ez = lz - clamp(lz, -c.hd, c.hd), d = Math.hypot(ex, ez);
      if (d >= radius) continue;
      if (d > 0.001) { lx += (ex / d) * (radius - d); lz += (ez / d) * (radius - d); }
      else if (c.hw - Math.abs(lx) < c.hd - Math.abs(lz)) lx = Math.sign(lx || 1) * (c.hw + radius);
      else lz = Math.sign(lz || 1) * (c.hd + radius);
      x = c.x + cos * lx + sin * lz; z = c.z - sin * lx + cos * lz; hit = true;
    }
  }
  return { x, z, hit };
}
export const overSea = (x, z) => Math.hypot(x, z) > coastR(Math.atan2(z, x)) && Math.hypot(x - ISLAND.x, z - ISLAND.z) > islandR(Math.atan2(z - ISLAND.z, x - ISLAND.x));
export function minAltitude(x, z, heading) {
  let g = Math.max(mountainH(x, z), mountainH(x + Math.sin(heading) * 5, z + Math.cos(heading) * 5));
  if (g > 0.05) g += 1.8;
  return overSea(x, z) ? 1 : g;
}

export function stepDrive(dt, t) {
  const v = drive.v;
  if (!v) return;
  const S = VEH[v.key], flying = v.key === 'sleigh';
  const manual = input.up || input.down || input.left || input.right || input.rise || input.sink;
  if (manual && drive.auto && !state.busy) setAuto(false);
  let turn = 0, vy = 0;
  if (state.busy) {
    v.speed *= Math.pow(0.05, dt);
  } else if (drive.auto && drive.target) {
    const tg = drive.target, dx = tg.x - v.x, dz = tg.z - v.z, d = Math.hypot(dx, dz);
    const want = d > 0.4 ? Math.atan2(dx, dz) : v.heading, diff = angleDiff(want, v.heading);
    drive.yaw += (clamp(diff * 3.2, -1.9, 1.9) - drive.yaw) * (1 - Math.exp(-dt * 7));   // 轉向速度也平滑變化，不會一下子起轉、一下子停
    v.heading += drive.yaw * dt;
    turn = clamp(drive.yaw / 1.9, -1, 1);
    const cruiseAlt = d > 16 ? Math.max(tg.y + 5, 26) : tg.y;
    const dy = cruiseAlt - v.alt;
    vy = clamp(dy * 1.4, -9, 9);
    v.alt += vy * dt;
    if (d > 9) {
      const spd = clamp(d * 0.55, 6, 19) * (1 - 0.65 * smoothBand(0.6, 1.2, Math.abs(diff)));
      v.speed += (spd - v.speed) * Math.min(1, dt * 2);
      v.x += Math.sin(v.heading) * v.speed * dt;
      v.z += Math.cos(v.heading) * v.speed * dt;
    } else {
      const k = Math.min(1, dt * 1.7);
      v.speed = d * 1.2;
      v.x += dx * k; v.z += dz * k;
      if (d < 0.5 && Math.abs(tg.y - v.alt) < 0.6) {
        v.speed = 0;
        const done = drive.onArrive;
        setAuto(false);
        if (done) done();
      }
    }
  } else {
    let throttle = (input.up ? 1 : 0) - (input.down ? 1 : 0);
    turn = (input.left ? 1 : 0) - (input.right ? 1 : 0);
    let max = S.max;
    if (v.key === 'car' && distToRoad(v.x, v.z) > 2.8) max = S.off;
    if (drive.auto) {
      const s = routeSamples(drive.route), sp = routeSpacing(drive.route), dir = drive.dir;
      let pr = routeProject(s, v, drive.ri);
      if (pr.d > 14) { const g = nearestIndex(s, v); pr = { f: g.i, d: g.d }; }   // 離路線太遠（被撞開、剛啟動）：重新找最近的位置
      drive.ri = pr.f;
      /* 純追蹤：看前方一段距離外的路線上的點，朝它畫圓弧（曲率 = 2·sin(α) / 距離）。前視距離隨速度加長 */
      const Ld = Math.max(S.look, Math.abs(v.speed) * 0.7);
      routeAt(s, pr.f + (dir * Ld) / sp, rPt);
      const dx = rPt.x - v.x, dz = rPt.z - v.z, dist = Math.max(Math.hypot(dx, dz), 1), alpha = angleDiff(Math.atan2(dx, dz), v.heading);
      const sinA = Math.abs(alpha) > 1.3 ? Math.sign(alpha) : Math.sin(alpha);
      const wMax = S.turn * 1.15, wCmd = clamp(((2 * sinA) / dist) * Math.max(Math.abs(v.speed), 4), -wMax, wMax);
      drive.yaw += (wCmd - drive.yaw) * (1 - Math.exp(-dt * 7));   // 轉向速度平滑變化：車頭角度是連續的，輪子也會跟著轉
      v.heading += drive.yaw * dt;
      turn = clamp(drive.yaw / S.turn, -1, 1);
      /* 前面的彎越急、車頭離路線越偏就越慢，連續變化，不會忽快忽慢 */
      routeAt(s, pr.f + (dir * Ld * 0.5) / sp, rNear);
      routeAt(s, pr.f + (dir * Ld * 1.8) / sp, rFar);
      const bend = Math.abs(angleDiff(Math.atan2(rFar.x - rPt.x, rFar.z - rPt.z), Math.atan2(rPt.x - rNear.x, rPt.z - rNear.z)));
      const spd = S.cruise * (1 - 0.45 * smoothBand(0.3, 1.0, bend)) * (1 - 0.45 * smoothBand(0.5, 1.4, Math.abs(alpha)));
      v.speed += clamp(spd - v.speed, -S.brake * dt, S.acc * dt);
      if (flying) { vy = clamp((rPt.y - v.alt) * 1.2, -7, 7); }
    } else {
      if (throttle > 0) v.speed += S.acc * dt * (v.speed < 0 ? 2 : 1);
      else if (throttle < 0) v.speed -= (v.speed > 0.2 ? S.brake : S.acc * 0.7) * dt;
      else v.speed *= Math.exp(-S.drag * dt);
      if (v.speed > max) v.speed = Math.max(max, v.speed - S.brake * dt);
      v.speed = Math.max(v.speed, -S.rev);
      const grip = flying ? Math.max(0.65, Math.min(1, Math.abs(v.speed) / 5)) : clamp(v.speed / 4, -1, 1);
      v.heading += turn * S.turn * grip * dt;
      if (flying) vy = ((input.rise ? 1 : 0) - (input.sink ? 1 : 0)) * 9;
    }
    v.x += Math.sin(v.heading) * v.speed * dt;
    v.z += Math.cos(v.heading) * v.speed * dt;
    if (flying) {
      if (drive.lift) { vy = Math.max(vy, 7); if (v.alt >= 8 || input.sink) drive.lift = false; }
      v.alt = clamp(v.alt + vy * dt, 0, 48);
      const floor = minAltitude(v.x, v.z, v.heading);
      if (v.alt < floor) v.alt = Math.min(floor, v.alt + 22 * dt);
    }
    /* 碰撞 */
    const before = Math.abs(v.speed);
    let r = pushOut(v.x, v.z, S.radius, flying ? v.alt : null);
    v.x = r.x; v.z = r.z;
    let hit = r.hit;
    if (v.key === 'sled') {
      const fx = v.x + Math.sin(v.heading) * 4.4, fz = v.z + Math.cos(v.heading) * 4.4;
      const f = pushOut(fx, fz, 0.9, null);
      if (f.hit) { v.x += (f.x - fx) * 0.7; v.z += (f.z - fz) * 0.7; hit = true; }
    }
    if (hit) v.speed *= Math.pow(0.12, dt);
    if (hit && before > 7 && drive.warned <= 0) { drive.warned = 2.5; burst(scene, V3(v.x + Math.sin(v.heading) * 2, v.alt + 0.8, v.z + Math.cos(v.heading) * 2), { color: '#ffffff', count: 18, speed: 3, size: 0.4 }); }
    const R = Math.hypot(v.x, v.z), limit = flying ? 170 : coastR(Math.atan2(v.z, v.x)) - 2.8;
    if (R > limit) {
      v.x *= limit / R; v.z *= limit / R; v.speed *= Math.pow(0.2, dt);
      if (drive.warned <= 0) { drive.warned = 4; toast(flying ? '再飛就離小鎮太遠囉，掉頭吧。' : '前面就是海了！'); }
    }
    /* 自動駕駛卡住時，把車放回路線上 */
    if (drive.auto && !flying) {
      drive.stuck = hit ? drive.stuck + dt : Math.max(0, drive.stuck - dt);
      if (drive.stuck > 1.4) {
        const s = routeSamples(drive.route), n = nearestIndex(s, v), p = s[n.i], q = s[(n.i + drive.dir * 3 + s.length) % s.length];
        burst(scene, V3(v.x, 1, v.z), { color: '#cfe3ff', count: 26, speed: 4, size: 0.5 });
        v.x = p.x; v.z = p.z; v.heading = Math.atan2(q.x - p.x, q.z - p.z); drive.stuck = 0; drive.ri = n.i; drive.yaw = 0;
        toast('幫你把車開回路線上了。');
      }
    }
  }
  if (drive.warned > 0) drive.warned -= dt;
  v.steerAngle += (turn - v.steerAngle) * Math.min(1, dt * 8);
  const bank = flying && v.alt > 0.6 ? -v.steerAngle * 0.3 : 0;
  v.bank += (bank - v.bank) * Math.min(1, dt * 3);
  const pitch = flying ? clamp(-vy * 0.032, -0.32, 0.32) : 0;
  v.pitch += (pitch - v.pitch) * Math.min(1, dt * 3);
  placeVehicle(v);
  if (flying && v.alt > 1.5 && Math.abs(v.speed) > 3) {
    drive.spark -= dt;
    if (drive.spark <= 0) {
      drive.spark = 0.07;
      burst(scene, V3(v.x - Math.sin(v.heading) * 2.1, v.alt + 0.6, v.z - Math.cos(v.heading) * 2.1), { color: pick(['#ffe28a', '#fff6d8', '#9fd8ff']), count: 4, speed: 0.9, size: 0.45, gravity: 0.9, life: 1.2 });
    }
  }
  followCamera(dt, v, S);
}
export const camSph = new THREE.Spherical(), camOff = new THREE.Vector3(), camGoal = new THREE.Vector3();
export function followCamera(dt, v, S) {
  camGoal.set(v.x + Math.sin(v.heading) * 1.6, v.alt + 1.5, v.z + Math.cos(v.heading) * 1.6);
  const k = 1 - Math.exp(-dt * 9);
  const dx = (camGoal.x - controls.target.x) * k, dy = (camGoal.y - controls.target.y) * k, dz = (camGoal.z - controls.target.z) * k;
  controls.target.x += dx; controls.target.y += dy; controls.target.z += dz;
  camera.position.x += dx; camera.position.y += dy; camera.position.z += dz;
  camOff.copy(camera.position).sub(controls.target);
  camSph.setFromVector3(camOff);
  camSph.theta += angleDiff(v.heading, drive.lastHeading);
  drive.lastHeading = v.heading;
  drive.idle = drive.dragging ? 0 : drive.idle + dt;
  if (drive.snap > 0) drive.snap -= dt;
  if (!drive.dragging && (drive.snap > 0 || (drive.idle > 2.5 && Math.abs(v.speed) > 1))) {
    const q = 1 - Math.exp(-dt * (drive.snap > 0 ? 4.5 : 1.4));
    camSph.theta += angleDiff(v.heading + Math.PI, camSph.theta) * q;
    camSph.phi += (S.phi - camSph.phi) * q;
    camSph.radius += (S.dist * portraitScale() - camSph.radius) * q;
  }
  camera.position.copy(controls.target).add(camOff.setFromSpherical(camSph));
  const floor = mountainH(camera.position.x, camera.position.z) + 1.6;
  if (camera.position.y < floor) camera.position.y = floor;
}

export function startDrive(key, o = {}) {
  if (state.busy || (state.mode !== 'world' && state.mode !== 'drive')) return;
  const v = vehicles[key];
  if (state.mode === 'drive') {
    if (drive.v === v) return;
    endMission();
    parkVehicle();
  } else worldCam = saveCamera();
  clearCameraTween();
  drive.v = v;
  drive.snap = 1.5; drive.idle = 9; drive.lastHeading = v.heading; drive.spark = 0; drive.warned = 0;
  drive.lift = key === 'sleigh' && v.alt < 7 && !o.noLift;
  v.proxy.visible = false;
  v.speed = 0;
  setAuto(false);
  controls.enablePan = false;
  controls.autoRotate = false;
  setMode('drive');
  applyOutfit();   // 坐上去：駕駛出現
  const flying = key === 'sleigh';
  hud.drive = { key, name: v.name, auto: drive.auto };   // 介面照著 key 換「下車／下雪橇」與升降鈕
  const how = TOUCH ? '用下方的箭頭' : '方向鍵或 WASD ';
  if (!o.quiet) toast(flying ? `起飛！${how}駕駛，${TOUCH ? '「升」「降」控制高度' : '空白鍵上升、Shift 下降'}。` : key === 'sled' ? '出發！哈士奇們等不及了。按「自動駕駛」可以讓牠們帶路。' : `發動！${how}開車，按「自動駕駛」可以沿街兜風。`);
}
export function landable(x, z) {
  if (overSea(x, z) || mountainH(x, z) > 0.05) return false;
  return !pushOut(x, z, 4.5, null).hit;
}
/* 正下方不能停就往外一圈圈找最近的空地 */
export function landingSpot(x, z) {
  for (let r = 0; r <= 14; r += 2) {
    for (let i = 0; i < (r ? 16 : 1); i++) {
      const a = (i / 16) * TAU, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (landable(px, pz)) return { x: px, z: pz };
    }
  }
  return null;
}
export function parkVehicle() {
  const v = drive.v;
  if (!v) return;
  setAuto(false);
  resetInput();
  v.speed = 0; v.steerAngle = 0; v.bank = 0; v.pitch = 0;
  v.proxy.visible = true;
  v.parkAt = { x: v.x, z: v.z, h: v.heading };   // 最後停的位置，步行的角色下車時用得到
  if (v.key === 'sleigh' && v.alt > 0.05) {
    const spot = landingSpot(v.x, v.z);
    if (spot) {
      v.parkAt = { x: spot.x, z: spot.z, h: v.heading };
      const from = V3(v.x, v.alt, v.z);
      v.landing = true;   // 降落時駕駛還在雪橇上，落地才下來（角色在旁邊現身）
      tween(1.2, e => { if (drive.v !== v) { v.x = lerp(from.x, spot.x, e); v.z = lerp(from.z, spot.z, e); v.alt = from.y * (1 - e); placeVehicle(v); } }).then(() => { v.landing = false; applyOutfit(); });
    } else {
      burst(scene, V3(v.x, v.alt + 1, v.z), { color: '#ffe28a', count: 40, speed: 5, size: 0.6 });
      v.x = v.home.x; v.z = v.home.z; v.heading = v.home.h; v.alt = 0;
      v.parkAt = { x: v.x, z: v.z, h: v.heading };
      toast('馴鹿雪橇自己飛回停機坪了。');
    }
  }
  placeVehicle(v);
  drive.v = null;
  applyOutfit();   // 下車：停著的交通工具是空的
}
export function exitDrive() {
  if (state.mode !== 'drive' || state.busy) return;
  endMission();
  const v = drive.v, at = V3(v.x, 1.5, v.z);
  parkVehicle();
  walkNoteExit(v);   // 開車前是步行的話，下車後接著走：站在車旁
  controls.enablePan = true;
  setMode('world');
  if (walk.on) return;   // 鏡頭已經交給 walkResume
  const off = camera.position.clone().sub(controls.target), s = new THREE.Spherical().setFromVector3(off);
  moveCamera(at, 40, 1.05, s.theta, 1.0);
}
