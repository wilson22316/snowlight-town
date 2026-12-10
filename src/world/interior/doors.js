// 進出屋子
import { ORNAMENTS } from '../../data/ornaments.js'
import { SPECIES } from '../../data/trees.js'
import { stopRide } from '../activities/ride.js'
import { clearCameraTween, setInsideCamera, setOutsideLimits } from '../control/camera.js'
import { setMode } from '../control/modes.js'
import { scene, setActiveScene } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { wait } from '../core/tween.js'
import { pick, rand } from '../core/utils.js'
import { clearBubbles } from '../effects/bubbles.js'
import { toast } from '../ui.js'
import { exitDrive, restoreCamera, saveCamera } from '../vehicles/drive.js'
import { walkNoteHome } from '../walk/walk.js'
import { walk } from '../walk/walker.js'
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
  pets.cat.m.root.visible = pets.dog.m.root.visible = !isSanta;
  pets.yarn.visible = pets.trail.visible = pets.ball.visible = !isSanta;
  home.gifts.visible = !isSanta;
  home.fireOut = isSanta;
  home.override = isSanta ? {
    species: pick(Object.keys(SPECIES)),
    ornaments: Array.from({ length: 16 }, () => ({ type: pick(ORNAMENTS).k, hf: rand(0.18, 0.86), a: Math.PI / 2 + rand(-1.3, 1.3) }))
  } : null;
  rebuildHomeTree();
}
export function goInside() {
  outsideCam = saveCamera();
  outsideMode = state.mode;
  clearBubbles();
  setActiveScene(home.scene);
  setInsideCamera();
  setMode('inside');
}
export function goOutside() {
  clearBubbles();
  setActiveScene(scene);
  setOutsideLimits(outsideMode);
  restoreCamera(outsideCam);
  setMode(outsideMode);
}
export function enterHome() {
  if (state.busy || state.mode === 'inside') return;
  if (state.mode === 'ride') stopRide();
  if (state.mode === 'drive') { exitDrive(); }
  clearCameraTween();
  fadeThrough(() => {
    santaVisit.active = false;
    applyVariant(HOME_VARIANT, false);
    if (walk.on || walk.parked) walkNoteHome();   // 出來就站在自家門階前
    goInside();
    toast('歡迎回家！點小貓、小狗、聖誕樹和蠟燭試試看。');
  });
}
export function exitHome() {
  if (state.busy || state.mode !== 'inside') return;
  if (santaVisit.active) { toast('聖誕老人要從煙囪離開喔，別走大門。'); return; }
  fadeThrough(() => goOutside());
}
