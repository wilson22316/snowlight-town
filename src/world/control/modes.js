// 模式與地點：切換模式、偵測目前區域
import { stopRide } from '../activities/ride.js'
import { camera, controls } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { V3 } from '../core/utils.js'
import { renderHomeHud, resetConfirmClear } from '../interior/homeHud.js'
import { santaVisit } from '../interior/santaVisit.js'
import { drive, exitDrive } from '../vehicles/drive.js'
import { walkEnd, walkResume, walkSuspend, walkTeleport } from '../walk/walk.js'
import { walk } from '../walk/walker.js'
import { AREAS } from './areas.js'
import { applyLens, moveCamera, portraitScale } from './camera.js'

/* ---- 模式與地點 ---- */
export let currentArea = null;
export function updateWhere() {
  const a = AREAS.find(v => v.key === currentArea) || AREAS[0];
  hud.where = state.mode === 'drive' ? `駕駛中：${drive.v.name}` : state.mode === 'inside' ? (santaVisit.active ? santaVisit.target.variant.title : walk.room ? walk.room.title : '我的家') : state.mode === 'ride' ? '遊玩中' : walk.on ? `步行中・${a.name}` : a.name;
}
export function selectArea(key) {
  const a = AREAS.find(v => v.key === key);
  if (!a || currentArea === key) return;
  currentArea = key;
  hud.area = key;   // 情境卡與地點列由介面照著顯示
  updateWhere();
}
export function detectArea() {
  const radius = camera.position.distanceTo(controls.target), t = controls.target;
  let best = 'town', score = 1;
  if (radius < 105 * portraitScale()) AREAS.forEach(a => {
    if (!a.r || (a.minor && radius > 40 * portraitScale())) return;
    const s = Math.hypot(t.x - a.target[0], t.z - a.target[2]) / a.r;
    if (s < score) { score = s; best = a.key; }
  });
  selectArea(best);
}
export function goToArea(key) {
  const a = AREAS.find(v => v.key === key);
  if (!a || state.busy || state.mode === 'inside') return;
  if (state.mode === 'drive') exitDrive();
  if (state.mode === 'ride') stopRide();
  if (walk.on) {
    if (key !== 'town') { walkTeleport(key); return; }   // 人物視角：地名是「傳送」，人跟著過去
    walkEnd({ quiet: true });   // 全鎮：變成鳥瞰，看整個小鎮
  }
  selectArea(key);
  moveCamera(V3(...a.target), a.dist, a.phi, a.theta, 1.6);
}
/* 地圖上的地點、情境卡的「傳送到這裡」：不管在鳥瞰、人物視角或車上，都把角色傳送過去 */
export function teleportTo(key) {
  if (state.busy || state.mode === 'inside') return;
  if (state.mode === 'drive') exitDrive();
  if (state.mode === 'ride') stopRide();
  walkTeleport(key);
}
/* 依目前的模式顯示對應的操作列（步行是戶外模式裡的一種操控方式，有自己的操作列） */
export function syncHud() {
  const mode = state.mode, walking = walk.on && (mode === 'world' || (mode === 'inside' && !!walk.room));
  hud.walking = walking;   // 各操作列、地名標籤、自動旋轉與地圖按鈕由介面照著 mode 與 walking 顯示
  hud.room = mode === 'inside' && walk.room ? walk.room.key : null;   // 走進去的是我的家（home）還是哪一間店
}
export function setMode(mode) {
  /* 步行時上車、搭設施：先收起角色；回到戶外（world）就接著走。走進屋裡（walk.room）時角色跟著進去 */
  if (mode !== 'world' && (walk.on || walk.parked) && !walk.room) walkSuspend();
  state.mode = mode;
  if (mode === 'world' && walk.resume) walkResume();
  syncHud();
  hud.tooltip = null;
  resetConfirmClear();
  applyLens();
  if (mode === 'inside') renderHomeHud();
  updateWhere();
}
