// 步行：開始、結束、傳送、互動、每一幀
import { cameraConfig } from '../../config/camera.js'
import { WALK } from '../../config/movement.js'
import { UP } from '../activities/ride.js'
import { GEO } from '../build/shapes.js'
import { walkPose } from '../characters/person.js'
import { AREAS, flyToIsland } from '../control/areas.js'
import { camMove, clearCameraTween, moveCamera, portraitScale } from '../control/camera.js'
import { input } from '../control/input.js'
import { selectArea, syncHud, updateWhere } from '../control/modes.js'
import { toWorld } from '../core/colliders.js'
import { pickables, shownInScene } from '../core/pickables.js'
import { camera, controls, renderer } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { wait } from '../core/tween.js'
import { REDUCED, TOUCH, V3, angleDiff, clamp } from '../core/utils.js'
import { arrivalLocked, startArrival } from '../teleport/arrival.js'
import { distToRoad } from '../terrain/layout.js'
import { modalOpen, toast } from '../ui.js'
import { BAKERY } from '../zones/downtown/bakery.js'
import { POST } from '../zones/downtown/postOffice.js'
import { CABIN } from '../zones/lake.js'
import { mountainH } from '../zones/ski.js'
import { CAM_MAX, followRoom, followWalker, popIn, walkCamTo, walkCameraFit, walkLimits, walkPlace, walkSnapCamera } from './walkCamera.js'
import { freeSpot, groundAt, landOf, roomCollide, walkCollide } from './walkCollide.js'
import { PADS, applyWalker, buildWalker, dropPrint, gHit, gNdc, gPlane, gRay, placeWalker, sS, sV, walk, walkModel } from './walker.js'

/* ---- 人物視角與鳥瞰、暫停與接著走 ---- */
/* 一開始：角色站在廣場（鳥瞰看得到，頭上有金色標記） */
export function walkParkAt(x, z, h) {
  buildWalker();
  const spot = freeSpot(x, z) || { x, z };
  walkPlace(spot.x, spot.z, h);
  walk.parked = true; walk.shown = true; walk.appear = 0;
  walkStandStill();
}
/* 停下來站好（鳥瞰時角色不動） */
function walkStandStill() {
  walk.goal = null; walk.speed = 0; walk.jy = 0; walk.vy = 0; walk.close = false;
  [walk.avatars.traveler, walk.avatars.santa].forEach(p => walkPose(p, 0, 0));
  placeWalker();
  applyWalker();
}
/* 回到人物：鏡頭從鳥瞰飛回角色背後，接著走 */
export function walkStart() {
  if (state.busy || state.mode !== 'world' || walk.on) return;
  if (!walk.parked) walkParkAt(...SPAWNS.downtown, Math.PI);
  /* 鏡頭照鳥瞰最後的方向飛下去，不用轉一圈；從上面看到的東西回到地面還在同一邊 */
  const theta = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)).theta;
  walk.parked = false;
  walk.on = true; walk.resume = false; walk.shown = true; walk.appear = 0; walk.exitAt = null; walk.close = false;
  walkLimits(true);
  syncHud();
  updateWhere();
  applyWalker();
  placeWalker();
  walkCamTo(theta, 1.2);
  if (!walk.hinted) {
    walk.hinted = true;
    toast(PADS ? '用左下角的搖桿走路，也可以直接點地面。走近東西會出現互動按鈕。' : 'WASD 或方向鍵走路、Shift 跑、空白鍵跳。走到東西旁邊按 E 互動，B 或 Esc 鳥瞰。');
  }
}
export function walkLeave() {
  walk.on = false; walk.shown = false; walk.near = null; walk.goal = null; walk.speed = 0; walk.close = false;
  walkStickReset();
  if (walk.mark) walk.mark.visible = false;
  applyWalker();
  hud.use = null;
}
/* 鳥瞰：角色留在原地，鏡頭升上去（quiet：鏡頭不動） */
export function walkEnd(o = {}) {
  if (!walk.on || state.busy || walk.room) return;
  walk.on = false; walk.parked = true; walk.near = null; walk.exitAt = null;
  walkStickReset();
  if (walk.mark) walk.mark.visible = false;
  hud.use = null;
  walkStandStill();
  walkLimits(false);
  syncHud();
  updateWhere();
  if (!o.quiet) {
    const theta = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)).theta, b = cameraConfig.birdsEye;
    clearCameraTween();
    moveCamera(V3(walk.x, walk.y + 1.5, walk.z), b.dist * portraitScale(), b.phi, theta, b.seconds);
  }
}
/* 人物視角已經拉到最遠，再往外滾滾輪就變成鳥瞰 */
export function bindWalkZoom() {
  let ticks = 0, last = 0;
  renderer.domElement.addEventListener('wheel', e => {
    if (!walk.on || state.mode !== 'world' || state.busy || e.deltaY <= 0 || walk.camWant < CAM_MAX * 0.9) { ticks = 0; return; }   // 滾輪的縮放是乘比例，拉不到剛好 CAM_MAX
    const now = performance.now();
    if (now - last > 600) ticks = 0;
    last = now;
    if (++ticks >= cameraConfig.birdsEye.pullTicks) { ticks = 0; walkEnd(); }
  }, { passive: true });
}
/* 上車、搭設施、進屋：先把角色收起來，回到戶外再接著走 */
export function walkSuspend() {
  /* 從鳥瞰上車、搭設施：回來時站在原本停的地方（下車、出家門會再改成那裡） */
  if (walk.parked && !walk.exitAt) walk.exitAt = { x: walk.x, z: walk.z, h: walk.heading, delay: 0 };
  walk.parked = false;
  walk.resume = true;
  walkLeave();
  Object.assign(controls, { minDistance: 8, maxDistance: 235 });   // 開車、搭設施用原本的鏡頭範圍
}
export function walkResume() {
  walk.on = true; walk.resume = false; walk.close = false;
  walkLimits(true);
  const e = walk.exitAt;
  walk.exitAt = null;
  if (e) {
    const s = freeSpot(e.x, e.z) || { x: e.x, z: e.z };
    walkPlace(s.x, s.z, e.h);
    walk.appear = e.delay || 0;
    walk.shown = walk.appear <= 0;
    placeWalker();
    applyWalker();
    if (walk.shown) popIn();
    walkCamTo(e.cam !== undefined ? e.cam : e.h + Math.PI, 0.9);
  } else {
    walk.shown = true;
    walk.camSync = true;
    placeWalker();
    applyWalker();
  }
}
/* 下車：站在駕駛那一側。雪橇還在空中降落的話，等牠落地才現身 */
export function walkNoteExit(v) {
  if (!walk.resume) return;
  const p = v.parkAt || { x: v.x, z: v.z, h: v.heading }, sin = Math.sin(p.h), cos = Math.cos(p.h);
  const side = v.key === 'car' ? 2.5 : 2.7, fwd = v.key === 'car' ? 0 : v.key === 'sled' ? -1.7 : -0.4;
  walk.exitAt = { x: p.x - cos * side + sin * fwd, z: p.z + sin * side + cos * fwd, h: p.h, delay: v.key === 'sleigh' && v.alt > 0.05 ? 1.3 : 0 };
}
/* 地圖、地名標籤：在步行時是「傳送」。人會站在各地點的落腳點（被擋住就找最近的空位） */
export const SPAWNS = {
  town: [0, 11.5], downtown: [0, 11.5], gingerbread: [40.3, -35], residential: [-55, -6], home: [-56.95, -7.6], farm: [27, 40.75], ski: [3, -41], park: [52, -1],
  bakery: () => { const p = toWorld(BAKERY.x, BAKERY.z, BAKERY.ry, -1.1, BAKERY.d / 2 + 4.4); return [p.x, p.z]; },
  post: () => { const p = toWorld(POST.x, POST.z, POST.ry, 0, POST.d / 2 + 4); return [p.x, p.z]; },
  lake: () => { const p = toWorld(CABIN.x, CABIN.z, CABIN.ry, -1.35, 6.8); return [p.x, p.z]; }
};
export const spawnOf = a => { const s = SPAWNS[a.key]; return typeof s === 'function' ? s() : s || [a.target[0], a.target[2]]; };
/* 傳送：淡出，全黑時把角色放到落點、鏡頭放到背後，淡入時播聖誕老人送你過去的動畫（鳥瞰時也會回到人物） */
export async function walkTeleport(key) {
  const a = AREAS.find(v => v.key === key);
  if (!a || state.busy || state.mode !== 'world' || (!walk.on && !walk.parked)) return;
  if (key === 'island') {
    flyToIsland();   // 小島只有飛天雪橇到得了：雪橇載你過去，下雪橇後接著走
    return;
  }
  const [sx, sz] = spawnOf(a), spot = freeSpot(sx, sz);
  if (!spot) { toast('那裡暫時走不到。'); return; }
  const far = Math.hypot(a.target[0] - spot.x, a.target[2] - spot.z) > 1.5;
  state.busy = true;
  hud.fade = true;
  await wait(0.38);
  if (walk.parked) {
    walk.parked = false;
    walk.on = true; walk.resume = false; walk.exitAt = null;
    walkLimits(true);
  }
  walk.near = null;
  hud.use = null;
  walkPlace(spot.x, spot.z, far ? Math.atan2(a.target[0] - spot.x, a.target[2] - spot.z) : walk.heading);
  clearCameraTween();
  walkSnapCamera(walk.heading + Math.PI);
  walk.shown = true;
  placeWalker();
  applyWalker();
  selectArea(key);
  syncHud();
  updateWhere();
  if (!REDUCED) startArrival({ x: walk.x, y: walk.y, z: walk.z });
  await wait(0.08);
  hud.fade = false;
  if (!arrivalLocked()) state.busy = false;   // 有動畫時，角色落地才交還操作
}

/* ---- 靠近可以互動的東西 ---- */
export function walkScan() {
  let best = null, bd = Infinity;
  const sc = walk.room ? walk.room.scale : 1, ax = walk.x, az = walk.z, ay = walk.y + 0.9 * sc, boxGeo = GEO.box();
  pickables[walk.room ? walk.room.pick : 'world'].forEach(m => {
    const u = m.userData;
    if ((u.xray && !walk.room) || u.quiet || !shownInScene(m)) return;   // 屋裡的小貓、小狗是 xray，也要走得近
    m.getWorldScale(sS);
    let d;
    if (m.geometry === boxGeo) {
      sV.set(ax, ay, az);
      m.worldToLocal(sV);
      if (Math.max(Math.abs(sV.y) - 0.5, 0) * sS.y > 2.5 * sc) return;
      d = Math.hypot(Math.max(Math.abs(sV.x) - 0.5, 0) * sS.x, Math.max(Math.abs(sV.z) - 0.5, 0) * sS.z);
    } else {
      m.getWorldPosition(sV);
      if (Math.abs(sV.y - ay) > 4.5 * sc) return;
      d = Math.max(0, Math.hypot(sV.x - ax, sV.z - az) - sS.x);
    }
    if (d <= (u.reach || WALK.reach) * sc && d < bd) { bd = d; best = m; }
  });
  walk.near = best;
  const label = !best || state.busy ? null : (TOUCH ? '' : 'E　') + (best.userData.use || best.userData.tip);
  if (hud.use !== label) hud.use = label;
  return best;
}
export function walkUse() {
  if (!walk.on || (state.mode !== 'world' && !walk.room) || state.busy || walk.appear > 0 || modalOpen()) return;
  const m = walkScan();
  if (!m) { toast('附近沒有可以互動的東西，走近一點試試。'); return; }
  m.userData.action({ object: m }, null);
}
/* 點地面：走過去 */
export function walkTapGround(cx, cy) {
  if (!walk.on || state.busy || walk.appear > 0 || (camMove && !walk.room)) return;
  const rect = renderer.domElement.getBoundingClientRect();
  gNdc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
  gRay.setFromCamera(gNdc, camera);
  if (walk.room) {   // 屋裡：地板是平的，點在牆裡面才走
    const b = walk.room.bounds;
    gPlane.set(UP, 0);
    if (!gRay.ray.intersectPlane(gPlane, gHit) || gHit.x < b.x0 || gHit.x > b.x1 || gHit.z < b.z0 || gHit.z > b.z1) return;
    walk.goal = { x: gHit.x, z: gHit.z };
    walk.goalT = 0; walk.goalD = Infinity; walk.tries = 0; walk.detour = 0;
    return;
  }
  let y = walk.y;
  for (let i = 0; i < 3; i++) {
    gPlane.set(UP, -y);
    if (!gRay.ray.intersectPlane(gPlane, gHit)) return;
    y = mountainH(gHit.x, gHit.z);
  }
  if (Math.hypot(gHit.x - walk.x, gHit.z - walk.z) > 90) return;
  const spot = freeSpot(gHit.x, gHit.z, 3);
  if (!spot || !landOf(spot.x, spot.z, 1.8) || (landOf(spot.x, spot.z, 1.8) !== walk.land)) return;
  walk.goal = { x: spot.x, z: spot.z };
  walk.goalT = 0; walk.goalD = Infinity; walk.tries = 0; walk.detour = 0;
}

/* ---- 每一幀 ---- */
export function stepWalk(dt, t) {
  if (!walk.on || (state.mode !== 'world' && !walk.room)) return;
  if (walk.appear > 0) {
    walk.appear -= dt;
    if (walk.appear <= 0) { walk.appear = 0; walk.shown = true; applyWalker(); placeWalker(); popIn(); }
    return;
  }
  const p = walkModel(), locked = state.busy || !!camMove;
  /* 輸入：鍵盤、搖桿，或點地面的目標 */
  let ix = 0, iz = 0, manual = false;
  if (!locked) {
    const kx = (input.right ? 1 : 0) - (input.left ? 1 : 0), kz = (input.up ? 1 : 0) - (input.down ? 1 : 0);
    if (kx || kz) { const l = Math.hypot(kx, kz); ix = kx / l; iz = kz / l; manual = true; }
    else if (walk.stick.x || walk.stick.z) { ix = walk.stick.x; iz = walk.stick.z; manual = true; }
  }
  let run = !!input.sink, want = 0, mx = 0, mz = 0;
  const sc = walk.room ? walk.room.scale : 1;   // 屋裡角色放大，走路也跟著快一點
  if (manual) {
    walk.goal = null;
    const fx0 = controls.target.x - camera.position.x, fz0 = controls.target.z - camera.position.z, fl = Math.hypot(fx0, fz0) || 1, fx = fx0 / fl, fz = fz0 / fl;
    mx = fx * iz - fz * ix; mz = fz * iz + fx * ix;        // 鏡頭的右邊是 (-fz, fx)
    want = (run ? WALK.run : WALK.speed) * sc * Math.min(1, Math.hypot(ix, iz));
  } else if (walk.goal && !locked) {
    const gx = walk.goal.x - walk.x, gz = walk.goal.z - walk.z, d = Math.hypot(gx, gz);
    if (d < 0.4) walk.goal = null;
    else {
      mx = gx / d; mz = gz / d;
      if (walk.detour > 0) {                 // 被擋住了（例如正前方有根燈柱）：先往旁邊走一小段，繞過去再朝目標走
        const a = walk.detourSide * 1.1, ca = Math.cos(a), sa = Math.sin(a), rx = mx * ca - mz * sa, rz = mx * sa + mz * ca;
        mx = rx; mz = rz;
        walk.detour -= dt;
        if (walk.detour <= 0) { walk.goalD = d; walk.goalT = 0; }
      }
      run = run || d > 16;
      want = (run ? WALK.run : WALK.speed) * sc * Math.min(1, d / 1.2 + 0.25);   // 快到了就減速
      if (walk.detour <= 0) {
        walk.goalT += dt;
        if (walk.goalT > 0.7) {
          if (walk.goalD - d < 0.3) {             // 0.7 秒幾乎沒前進
            if (++walk.tries > 3) walk.goal = null;                          // 試了幾次還是過不去，放棄
            else { walk.detourSide = walk.tries % 2 ? 1 : -1; walk.detour = 0.6; }
          }
          walk.goalD = d; walk.goalT = 0;
        }
      }
    }
  }
  if (want > 0.05) {
    const l = Math.hypot(mx, mz) || 1;
    walk.dir.x = mx / l; walk.dir.z = mz / l;
    walk.heading += angleDiff(Math.atan2(walk.dir.x, walk.dir.z), walk.heading) * (1 - Math.exp(-dt * 14));
  }
  walk.speed += (want - walk.speed) * (1 - Math.exp(-dt * (want > walk.speed ? 12 : 18)));
  if (want === 0 && walk.speed < 0.05) walk.speed = 0;
  /* 移動：分成小段，才不會穿過細的欄杆 */
  let moved = 0;
  if (walk.speed > 0.01) {
    let sp = walk.speed;
    const rise = groundAt(walk.x + walk.dir.x * 0.8, walk.z + walk.dir.z * 0.8) - walk.y;
    if (rise > 0) sp *= clamp(1 - rise * 0.5, 0.35, 1);          // 上坡變慢
    const dist = sp * dt, n = Math.max(1, Math.ceil(dist / 0.3), 1), sx = walk.x, sz = walk.z;
    for (let i = 0; i < n; i++) {
      const nx = walk.x + (walk.dir.x * dist) / n, nz = walk.z + (walk.dir.z * dist) / n, c = walk.room ? roomCollide(nx, nz) : walkCollide(nx, nz);
      walk.x = c.x; walk.z = c.z;
    }
    moved = Math.hypot(walk.x - sx, walk.z - sz);
    walk.y = groundAt(walk.x, walk.z);
  }
  /* 跳 */
  if (!locked && input.rise && walk.jy === 0 && walk.vy === 0) walk.vy = WALK.jump;
  if (walk.vy !== 0 || walk.jy > 0) {
    walk.vy -= WALK.gravity * dt;
    walk.jy += walk.vy * dt;
    if (walk.jy <= 0) { walk.jy = 0; walk.vy = 0; }
  }
  const air = walk.jy > 0.03;
  /* 動作 */
  walk.phase += moved * 3.1;
  const k = clamp(walk.speed / (WALK.run * sc), 0, 1);
  walkPose(p, walk.phase / sc, air ? 0 : clamp(walk.speed / (2.2 * sc), 0, 1) * (0.5 + k * 0.45));
  if (air) { p.legs[0].rotation.x = 0.5; p.legs[1].rotation.x = -0.35; }
  p.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z += ((air ? s * 2.5 : s * 0.14) - a.rotation.z) * Math.min(1, dt * 16); });
  const bob = moved > 0 && !air ? Math.abs(Math.sin(walk.phase)) * 0.06 * (0.6 + k) : 0;
  p.body.position.y += (bob - p.body.position.y) * Math.min(1, dt * 20);
  walk.lean += ((walk.speed > (WALK.speed + 1) * sc ? 0.2 : walk.speed > 1 ? 0.06 : 0) - walk.lean) * Math.min(1, dt * 8);
  p.body.rotation.x = walk.lean;
  walk.look += ((walk.speed < 0.3 ? Math.sin(t * 0.7) * 0.2 : 0) - walk.look) * Math.min(1, dt * 4);
  p.torso.rotation.y = walk.look;
  placeWalker();
  /* 雪地腳印 */
  walk.printT += moved;
  if (walk.printT > 0.75) {
    walk.printT = 0;
    if (!walk.room && !air && walk.y < 0.05 && Math.hypot(walk.x, walk.z) > 12.9 && distToRoad(walk.x, walk.z) > 2.7) dropPrint();
  }
  /* 點地面的目標記號 */
  walk.mark.visible = !!walk.goal;
  if (walk.goal) {
    walk.mark.position.set(walk.goal.x, groundAt(walk.goal.x, walk.goal.z) + 0.08, walk.goal.z);
    walk.mark.scale.setScalar(1 + Math.sin(t * 6) * 0.12);
  }
  if (walk.room) followRoom(dt);
  else if (camMove) walk.camSync = true;
  else { followWalker(dt); walkCameraFit(dt); }
  walk.scanT -= dt;
  if (walk.scanT <= 0) { walk.scanT = 0.2; walkScan(); }
}

/* ---- 手機搖桿（介面的搖桿把推的方向交進來：x 往右、z 往前，-1～1） ---- */
export function walkStickReset() {
  walk.stick.x = 0; walk.stick.z = 0;
}
export function setStick(x, z) {
  walk.stick.x = x; walk.stick.z = z;
}
