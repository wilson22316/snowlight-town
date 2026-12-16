// 進出屋子
import { ORNAMENTS } from '../../data/ornaments.js'
import { SPECIES } from '../../data/trees.js'
import { setInsideCamera, setOutsideLimits } from '../control/camera.js'
import { setMode } from '../control/modes.js'
import { scene, setActiveScene } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { wait } from '../core/tween.js'
import { pick, rand } from '../core/utils.js'
import { clearBubbles } from '../effects/bubbles.js'
import { toast } from '../ui.js'
import { restoreCamera, saveCamera } from '../vehicles/drive.js'
import { walk } from '../walk/walker.js'
import { enterRoom, leaveRoom } from './entrances.js'
import { HOME_VARIANT, home, rebuildHomeTree } from './home.js'
import { pets } from './pets.js'
import { santaVisit } from './santaVisit.js'

/* ---- 進出屋子 ---- */
export let outsideCam = null, outsideMode = 'world';
export async function fadeThrough(fn) {
  state.busy = true;
  hud.fade = true;
  await wait(0.38);
  fn();
  await wait(0.08);
  hud.fade = false;
  state.busy = false;
}
export function applyVariant(v, isSanta) {
  home.wallMat.color.set(v.wall);
  home.lowMat.color.set(v.low || HOME_VARIANT.low);
  home.rugMat.color.set(v.rug);
  [...pets.cats, ...pets.dogs].forEach(p => { p.m.root.visible = !isSanta; });
  pets.yarn.visible = pets.trail.visible = pets.ball.visible = !isSanta;
  home.gifts.visible = !isSanta;
  home.fireOut = isSanta;
  home.override = isSanta ? {
    species: pick(Object.keys(SPECIES)),
    ornaments: Array.from({ length: 16 }, () => ({ type: pick(ORNAMENTS).k, hf: rand(0.18, 0.86), a: Math.PI / 2 + rand(-1.3, 1.3) }))
  } : null;
  rebuildHomeTree();
}
export function goInside(sc = home.scene) {
  outsideCam = saveCamera();
  outsideMode = state.mode;
  clearBubbles();
  setActiveScene(sc);
  if (!walk.room) setInsideCamera();   // 走進屋裡時的鏡頭由 enterRoom 設定
  setMode('inside');
}
export function goOutside() {
  clearBubbles();
  setActiveScene(scene);
  setOutsideLimits(outsideMode);
  restoreCamera(outsideCam);
  setMode(outsideMode);
}
/* 回家（情境卡、點房子、點頭上的標記）：角色站在屋裡的門邊，可以在家裡走動 */
export function enterHome() {
  enterRoom('home');
}
export function exitHome() {
  if (state.busy || state.mode !== 'inside') return;
  if (santaVisit.active) { toast('聖誕老人要從煙囪離開喔，別走大門。'); return; }
  if (walk.room) { leaveRoom(); return; }
  fadeThrough(() => goOutside());
}
