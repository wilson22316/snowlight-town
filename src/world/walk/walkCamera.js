// 步行：鏡頭跟隨與鏡頭碰撞
import { WALK } from '../../config/movement.js'
import { roomConfig } from '../../config/rooms.js'
import { clearCameraTween, moveCamera, portraitScale, spinOn } from '../control/camera.js'
import { colliders } from '../core/colliders.js'
import { camera, controls, scene } from '../core/stage.js'
import { tween } from '../core/tween.js'
import { V3, clamp, easeOut } from '../core/utils.js'
import { burst } from '../effects/particles.js'
import { ISLAND } from '../terrain/layout.js'
import { mountainH } from '../zones/ski.js'
import { groundAt, landOf } from './walkCollide.js'
import { applyWalker, wGoal, walk } from './walker.js'

/* ---- 放置、鏡頭 ---- */
export function walkPlace(x, z, h) {
  walk.x = x; walk.z = z; walk.y = groundAt(x, z);
  walk.jy = 0; walk.vy = 0; walk.heading = h; walk.speed = 0; walk.goal = null;
  walk.dir.x = Math.sin(h); walk.dir.z = Math.cos(h);
  walk.stick.x = 0; walk.stick.z = 0;
  walk.land = landOf(x, z, -1) || (Math.hypot(x - ISLAND.x, z - ISLAND.z) < 30 ? 'island' : 'main');
}
/* ---- 屋裡的鏡頭：像娃娃屋，從沒有牆的正面斜看下來，跟著角色移動（數值在 config/rooms.js） ---- */
const roomCamX = () => { const b = walk.room.bounds, e = roomConfig.camera.edge; return clamp(walk.x, Math.min(0, b.x0 + e), Math.max(0, b.x1 - e)); };
export function snapRoomCamera() {
  const c = roomConfig.camera;
  Object.assign(controls, { enabled: true, minDistance: c.min, maxDistance: c.max, minPolarAngle: c.minPolar, maxPolarAngle: c.maxPolar, minAzimuthAngle: -c.azimuth, maxAzimuthAngle: c.azimuth, enablePan: false, autoRotate: false });
  controls.target.set(roomCamX(), walk.y + c.y * walk.room.scale, walk.z);
  const portrait = camera.aspect < 1;
  camera.position.setFromSphericalCoords(portrait ? c.portraitDist : c.dist, portrait ? c.portraitPhi : c.phi, 0).add(controls.target);
  controls.update();
}
export function followRoom(dt) {
  const c = roomConfig.camera, k = 1 - Math.exp(-dt * c.follow);
  const dx = (roomCamX() - controls.target.x) * k, dy = (walk.y + c.y * walk.room.scale - controls.target.y) * k, dz = (walk.z - controls.target.z) * k;
  controls.target.x += dx; controls.target.y += dy; controls.target.z += dz;
  camera.position.x += dx; camera.position.y += dy; camera.position.z += dz;
}
/* 步行時，使用者用滾輪／雙指能縮放的鏡頭距離是 4.5～40。
   OrbitControls 的最小距離卻要放到 0.5：鏡頭被牆或樹擋住時會自己貼近人物（最近 CAM_NEAR），
   那個距離由下面的 walkCameraFit 決定；OrbitControls 的下限若比它大，會把鏡頭又推回牆裡。 */
export const CAM_MIN = 4.5, CAM_MAX = 40, CAM_NEAR = 0.9;
export function walkLimits(on) {
  Object.assign(controls, on ? { minDistance: 0.5, maxDistance: CAM_MAX, enablePan: false, autoRotate: false } : { minDistance: 8, maxDistance: 235, enablePan: true, autoRotate: spinOn() });
}
/* exact：照 theta 放，不自動換到空的方向（只有測試要精確角度時才用） */
export function walkSnapCamera(theta, exact) {
  controls.target.set(walk.x, walk.y + 1.45, walk.z);
  const dist = Math.min(CAM_MAX, WALK.dist * portraitScale());
  camera.position.setFromSphericalCoords(dist, WALK.phi, exact ? theta : walkBestTheta(theta, dist)).add(controls.target);
  controls.update();
  if (exact) { walk.camSync = false; walk.camWant = dist; walk.camLast = dist; }   // 當成一般的一幀：只套用碰撞拉近，不再轉方向
  else walk.camSync = true;
}
export function walkCamTo(theta, dur) {
  clearCameraTween();
  moveCamera(V3(walk.x, walk.y + 1.45, walk.z), WALK.dist, WALK.phi, walkBestTheta(theta), dur);
  walk.camSync = true;
}
export function followWalker(dt) {
  wGoal.set(walk.x, walk.y + 1.45, walk.z);
  const k = 1 - Math.exp(-dt * 9);
  const dx = (wGoal.x - controls.target.x) * k, dy = (wGoal.y - controls.target.y) * k, dz = (wGoal.z - controls.target.z) * k;
  controls.target.x += dx; controls.target.y += dy; controls.target.z += dz;
  camera.position.x += dx; camera.position.y += dy; camera.position.z += dz;
}
/* ---- 鏡頭碰撞：鏡頭不會穿進大的東西（房子、聖誕樹、雪山）。細的柱子、欄杆、小樹不算 ---- */
export const camBig = [];     // 這個範圍內、夠大的碰撞物
export function camGather(x0, x1, z0, z1) {
  camBig.length = 0;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i], circle = c.type === 'c';
    if (circle ? c.r < 1.2 : Math.min(c.hw, c.hd) < 0.8) continue;
    const m = (circle ? c.r : c.hw + c.hd) + 0.6;
    if (c.x < x0 - m || c.x > x1 + m || c.z < z0 - m || c.z > z1 + m) continue;
    camBig.push(c);
  }
}
export function camBlocked(x, y, z) {
  if (y < mountainH(x, z) + 0.5) return true;
  for (let i = 0; i < camBig.length; i++) {
    const c = camBig[i];
    if (c.h <= y) continue;
    const dx = x - c.x, dz = z - c.z;
    if (c.type === 'c') {
      const rr = c.r + 0.3;
      if (dx * dx + dz * dz < rr * rr) return true;
    } else {
      const cos = Math.cos(c.rot), sin = Math.sin(c.rot), lx = cos * dx - sin * dz, lz = sin * dx + cos * dz;
      if (Math.abs(lx) < c.hw + 0.3 && Math.abs(lz) < c.hd + 0.3) return true;
    }
  }
  return false;
}
/* 從人頭往鏡頭方向每 0.5 取樣；碰到東西就在那一段裡二分逼近，得到「最遠到哪」（連續變化，不會一格一格跳） */
export function camFree(T, ux, uy, uz, want) {
  let lo = 0, hi = -1;
  for (let d = 0.5; ; d += 0.5) {
    const dd = Math.min(d, want);
    if (camBlocked(T.x + ux * dd, T.y + uy * dd, T.z + uz * dd)) { hi = dd; break; }
    lo = dd;
    if (dd >= want) break;
  }
  if (hi < 0) return want;
  for (let k = 0; k < 5; k++) {
    const mid = (lo + hi) / 2;
    if (camBlocked(T.x + ux * mid, T.y + uy * mid, T.z + uz * mid)) hi = mid; else lo = mid;
  }
  return lo;
}
/* 鏡頭想放在 theta 這個方向（跟 setFromSphericalCoords 的 theta 一樣）；那邊被房子、樹、設施擋住、放不下 6 單位時，
   換成離它最近的、空得出來的方向。傳送、下車、下設施、從家裡出來這些「換位置」的時候用，讓人一出現就看得到自己。 */
export const bT = V3();
export function walkBestTheta(theta, want = WALK.dist * portraitScale(), cosPhi = Math.cos(WALK.phi), T = null) {
  want = Math.min(CAM_MAX, want);
  const sp = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi)), need = Math.min(want, 6);
  if (!T) T = bT.set(walk.x, walk.y + 1.45, walk.z);
  camGather(T.x - want, T.x + want, T.z - want, T.z + want);
  let best = theta, bestF = -1;
  for (const off of [0, 0.52, -0.52, 1.05, -1.05, 1.57, -1.57, 2.1, -2.1, 2.62, -2.62, Math.PI]) {
    const th = theta + off, f = camFree(T, sp * Math.sin(th), cosPhi, sp * Math.cos(th), want);
    if (f > bestF + 0.01) { bestF = f; best = th; }
    if (f >= need) { best = th; break; }
  }
  return best;
}
/* 每幀在 followWalker 之後呼叫（OrbitControls 的 update 在它後面）：
   1. 使用者縮放時 OrbitControls 會改鏡頭距離；這裡用「距離的變化比例」去改 camWant（使用者想要的距離，有記憶）
   2. 鏡頭被擋住：很快拉近；擋住的東西不見了：慢慢放回 camWant
   3. 貼得太近（不到 1.9）就把人物藏起來，像第一人稱，免得人物的後腦勺塞滿畫面 */
export function walkCameraFit(dt) {
  const T = controls.target, dx = camera.position.x - T.x, dy = camera.position.y - T.y, dz = camera.position.z - T.z, r = Math.hypot(dx, dy, dz);
  if (r < 0.3) return;
  const sync = walk.camSync;
  walk.camSync = false;
  walk.camWant = sync ? clamp(r, CAM_MIN, CAM_MAX) : clamp(walk.camWant * (r / walk.camLast), CAM_MIN, CAM_MAX);
  const want = walk.camWant, uy = dy / r;
  let ux = dx / r, uz = dz / r;
  camGather(Math.min(T.x, T.x + ux * want), Math.max(T.x, T.x + ux * want), Math.min(T.z, T.z + uz * want), Math.max(T.z, T.z + uz * want));
  let free = camFree(T, ux, uy, uz, want);
  if (sync && free < Math.min(want, 5.5)) {          // 剛換位置，這個方向太擠：轉到旁邊空一點的方向
    const th = walkBestTheta(Math.atan2(dx, dz), want, uy, T), sp = Math.sqrt(Math.max(0, 1 - uy * uy));
    ux = sp * Math.sin(th); uz = sp * Math.cos(th);
    camGather(Math.min(T.x, T.x + ux * want), Math.max(T.x, T.x + ux * want), Math.min(T.z, T.z + uz * want), Math.max(T.z, T.z + uz * want));
    free = camFree(T, ux, uy, uz, want);
  }
  const goal = Math.min(want, Math.max(CAM_NEAR, free));
  /* sync：剛換位置或鏡頭剛飛完，直接放到不被擋住的距離，不要讓人看到鏡頭縮進來 */
  const R = sync ? Math.min(r, goal) : r + (goal - r) * (1 - Math.exp(-dt * (goal < r ? 16 : 2.2)));
  camera.position.set(T.x + ux * R, T.y + uy * R, T.z + uz * R);
  walk.camLast = R;
  walk.camPull = want - R;
  const close = walk.close ? R < 2.6 : R < 1.9;      // 進出各留一段緩衝，不會在邊界上一閃一閃
  if (close !== walk.close) { walk.close = close; applyWalker(); }
}
export function popIn() {
  burst(scene, V3(walk.x, walk.y + 1.1, walk.z), { color: '#ffe28a', count: 26, speed: 2.6, size: 0.5 });
  walk.avatars.traveler.root.scale.setScalar(0.01);
  walk.avatars.santa.root.scale.setScalar(0.01);
  tween(0.45, e => { const s = Math.max(0.01, e); walk.avatars.traveler.root.scale.setScalar(s); walk.avatars.santa.root.scale.setScalar(s); }, easeOut);
}
