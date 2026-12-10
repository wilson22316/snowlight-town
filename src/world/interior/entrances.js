// 走進屋裡：戶外的門走近就打開，走進門就到屋裡；屋裡走到門口就出門
// 屋裡比房子的外觀大很多，所以走進門時畫面淡出、淡入，角色站在屋裡的門邊
import { roomConfig } from '../../config/rooms.js'
import { SHOP_ROOMS } from '../../data/shops.js'
import { stopRide } from '../activities/ride.js'
import { clearCameraTween } from '../control/camera.js'
import { syncHud, updateWhere } from '../control/modes.js'
import { scene } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { clamp } from '../core/utils.js'
import { arrivalLocked } from '../teleport/arrival.js'
import { exitDrive } from '../vehicles/drive.js'
import { walkStickReset } from '../walk/walk.js'
import { snapRoomCamera, walkLimits, walkPlace, walkSnapCamera } from '../walk/walkCamera.js'
import { freeSpot } from '../walk/walkCollide.js'
import { applyWalker, placeWalker, walk } from '../walk/walker.js'
import { applyVariant, fadeThrough, goInside, goOutside } from './doors.js'
import { HOME_VARIANT } from './home.js'
import { santaVisit } from './santaVisit.js'
import { themeShop } from './shopRoom.js'

/* 戶外走得進去的門（我的家、市中心的店），建模時登記
   x, z：門在牆面上的中心　ry：房子的方向（門朝房子的 +z，轉 ry）　pivot：門板（往屋裡推開）
   depth：角色離牆多近就進門（房子的碰撞框加上角色半徑，再多一點）　stand：出門時站在門外多遠 */
export const entrances = [];
export function addEntrance(o) {
  entrances.push({ depth: 0.85, stand: 1.8, ...o, nx: Math.sin(o.ry), nz: Math.cos(o.ry), open: 0 });
}
/* 屋裡：rooms.home（我的家）、rooms.shop（7 間店共用），建模時登記
   scene、pick（pickables 的哪一組）、scale（角色放大幾倍）、bounds（牆）、boxes／circles（家具）、door（門）、greet（進門時） */
export const rooms = {};
export function addRoom(key, o) { rooms[key] = o; }

const easeDoor = k => k * k * (3 - 2 * k);
/* 一扇門：active 時角色在門前就打開；開到一半以上、角色往門走、離牆夠近就 onEnter。
   n 是角色從哪一邊走過來（戶外：門外；屋裡：屋裡）；sign 是門板轉的方向（戶外往屋裡推，屋裡往屋裡拉） */
function stepDoor(d, active, scale, sign, dt, onEnter) {
  const C = roomConfig.door, dx = walk.x - d.x, dz = walk.z - d.z;
  const out = dx * d.nx + dz * d.nz, lat = Math.abs(dx * d.nz - dz * d.nx);
  const near = active && out > -0.3 && out < C.range && lat < C.wide;   // 屋裡不放大：房間不大，放大了站在櫃檯前門也會開
  d.open = clamp(d.open + (near ? 1 : -1) * C.speed * dt, 0, 1);
  d.pivot.rotation.y = sign * easeDoor(d.open) * C.angle;
  if (near && d.open > 0.6 && out < d.depth * scale && lat < 0.6 * scale && walk.speed > 0.3 && -(walk.dir.x * d.nx + walk.dir.z * d.nz) > 0.35) onEnter();
}
/* 每一幀：戶外的門、屋裡的門 */
export function stepDoors(dt) {
  if (!walk.avatars) return;
  const free = walk.on && !state.busy && !arrivalLocked();
  const R = walk.room;
  if (rooms.home) stepDoor(rooms.home.door, free && R === rooms.home, rooms.home.scale, -1, dt, leaveRoom);
  if (rooms.shop) stepDoor(rooms.shop.door, free && R === rooms.shop, rooms.shop.scale, -1, dt, leaveRoom);
  entrances.forEach(e => stepDoor(e, free && !R && state.mode === 'world', 1, 1, dt, () => enterRoom(e.key)));
}

/* 角色、點地面的記號搬到另一個場景，並放大或縮回原來大小 */
function moveWalker(sc, s) {
  [walk.avatars.traveler, walk.avatars.santa].forEach(p => { sc.add(p.root); p.root.scale.setScalar(s); });
  sc.add(walk.mark);
  walk.mark.visible = false;
}
/* 進屋（key 是 'home' 或店的 key）：從鳥瞰、開車中、走路中都可以（情境卡「進我家」、點房子、走進門） */
export function enterRoom(key) {
  if (state.busy || state.mode === 'inside') return;
  const R = key === 'home' ? rooms.home : rooms.shop, e = entrances.find(v => v.key === key);
  if (!R || !e) return;
  if (state.mode === 'ride') stopRide();
  if (state.mode === 'drive') exitDrive();
  clearCameraTween();
  fadeThrough(() => {
    if (key === 'home') { santaVisit.active = false; applyVariant(HOME_VARIANT, false); }
    else themeShop(key);
    R.key = key;
    R.title = key === 'home' ? HOME_VARIANT.title : SHOP_ROOMS.find(s => s.key === key).name;
    /* 出門時站在門外、面向街道；鏡頭從街道的側面看，不會被房子擋住 */
    const h = Math.atan2(e.nx, e.nz);
    walk.exitAt = { x: e.x + e.nx * e.stand, z: e.z + e.nz * e.stand, h, cam: h + Math.PI / 2 };
    walk.room = R;
    Object.assign(walk, { on: true, parked: false, resume: false, appear: 0, shown: true, close: false, near: null });
    hud.use = null;
    walkStickReset();
    moveWalker(R.scene, R.scale);
    const d = R.door;
    walkPlace(d.x + d.nx * 1.7 * R.scale, d.z + d.nz * 1.7 * R.scale, Math.atan2(d.nx, d.nz));
    d.open = 1;   // 身後的門還開著，走遠了自己關上
    goInside(R.scene);
    snapRoomCamera();
    placeWalker();
    applyWalker();
    syncHud();
    updateWhere();
  }).then(() => { if (walk.room === R && R.greet) R.greet(); });
}
/* 出門：站在門外，接著走（走到屋裡的門口、按「出門」或 Esc） */
export function leaveRoom() {
  if (state.busy || !walk.room || state.mode !== 'inside') return;
  const R = walk.room, e = entrances.find(v => v.key === R.key);
  fadeThrough(() => {
    walk.room = null;
    walk.near = null;
    hud.use = null;
    walkStickReset();
    moveWalker(scene, 1);
    goOutside();
    const x = walk.exitAt || { x: e.x + e.nx * e.stand, z: e.z + e.nz * e.stand, h: Math.atan2(e.nx, e.nz) };
    walk.exitAt = null;
    const s = freeSpot(x.x, x.z, 4) || x;
    walkLimits(true);
    walkPlace(s.x, s.z, x.h);
    walkSnapCamera(x.cam !== undefined ? x.cam : x.h + Math.PI);
    if (e) e.open = 1;   // 身後的門還開著，走遠了自己關上
    placeWalker();
    applyWalker();
    syncHud();
    updateWhere();
  });
}
