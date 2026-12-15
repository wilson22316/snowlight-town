// 我的造型：打開面板（鏡頭轉到角色正面）、換裝改色、轉身看背面、面板蓋住畫面時把畫面往上推、關掉後屋裡的鏡頭退回原位
import { cameraConfig } from '../../config/camera.js'
import { cleanLook } from '../../data/wardrobe.js'
import { setPlayerLook } from '../characters/wardrobe.js'
import { applyLens, clearCameraTween, lens, moveCamera, portraitScale } from '../control/camera.js'
import { resetInput } from '../control/input.js'
import { save, state } from '../core/state.js'
import { tween } from '../core/tween.js'
import { V3, angleDiff, clamp } from '../core/utils.js'
import { openWardrobeSheet, toast } from '../ui.js'
import { applyOutfit } from '../vehicles/vehicles.js'
import { roomCamTo, walkBestTheta } from '../walk/walkCamera.js'
import { walk } from '../walk/walker.js'
import { mission } from './mission.js'

/* 角色轉到 h 這個方向（步行每一幀照 walk.heading 擺角色） */
function turnTo(h) {
  const from = walk.heading, d = angleDiff(h, from);
  return tween(cameraConfig.wardrobe.turn, e => { walk.heading = from + d * e; });
}
/** 步行中才能打開；穿著聖誕老人裝就先換回自己的造型 */
export function openWardrobe() {
  if (state.busy || !walk.on || !walk.shown) return;
  if (mission.active) { toast('任務中要穿聖誕老人裝喔。'); return; }
  if (state.outfit === 'santa') { state.outfit = 'traveler'; applyOutfit(); }
  resetInput();
  walk.goal = null;
  const c = cameraConfig.wardrobe;
  if (walk.room) {   // 屋裡是娃娃屋鏡頭（從正面看）：拉到最近，角色轉過來面向鏡頭
    roomCamTo(true, c.seconds);
    turnTo(0);
  } else {           // 戶外：鏡頭飛到角色正面（那邊被擋住就換個空的方向），角色轉過來
    const th = walkBestTheta(walk.heading, c.dist * portraitScale());
    walk.free = false;
    clearCameraTween();
    moveCamera(V3(walk.x, walk.y + 1.45, walk.z), c.dist, c.phi, th, c.seconds);
    walk.camSync = true;
    turnTo(th);
  }
  openWardrobeSheet();
}
/** 介面送來新的造型（整份）：檢查過才套用、存檔 */
export function setLook(look) {
  state.look = cleanLook(look);
  setPlayerLook(state.look);
  save();
}
export function turnAround() {
  if (walk.on) turnTo(walk.heading + Math.PI);
}
/** 面板蓋住畫面下方的比例（0～0.7） */
export function setViewInset(f) {
  lens.inset = clamp(+f || 0, 0, 0.7);
  applyLens();
}
/** 面板關掉了：畫面放回來，屋裡的鏡頭退回平常的距離 */
export function closeWardrobe() {
  setViewInset(0);
  if (walk.on && walk.room) roomCamTo(false, cameraConfig.wardrobe.seconds);
}
