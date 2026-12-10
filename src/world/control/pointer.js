// 點擊與滑過 3D 物件
import { cameraConfig } from '../../config/camera.js'
import { ride } from '../activities/ride.js'
import { pickables, shownInScene } from '../core/pickables.js'
import { activeScene, camera, controls, renderer } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { clamp } from '../core/utils.js'
import { drive } from '../vehicles/drive.js'
import { walkTapGround } from '../walk/walk.js'
import { markActive } from '../walk/walkCamera.js'
import { walk } from '../walk/walker.js'
import { clearCameraTween } from './camera.js'

/* ---- 點擊與滑過 ---- */
export const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
export function pickAt(cx, cy, checkWalls) {
  const rect = renderer.domElement.getBoundingClientRect();
  ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const key = state.mode === 'inside' ? activeScene.userData.pick || 'inside' : 'world';   // 我的家是 inside，店裡是 shop
  const hits = ray.intersectObjects(pickables[key].filter(shownInScene), false);
  if (!hits.length) return null;
  if (!checkWalls) return hits[0];
  let wall = Infinity;
  if (!hits[0].object.userData.xray) {
    const solid = [];
    activeScene.traverse(o => { if (o.isMesh && o.userData.baked && shownInScene(o)) solid.push(o); });
    const w = ray.intersectObjects(solid, false)[0];
    if (w) wall = w.distance;
  }
  return hits.find(h => h.object.userData.xray || h.distance < wall + 1.1) || null;
}
export function bindPointer() {
  const el = renderer.domElement;
  const active = new Map();
  let click = null, lastHover = 0;
  /* 滾輪和雙指縮放的靈敏度分開：OrbitControls 只有一個 zoomSpeed，在它處理事件之前換上對的值（capture 先跑） */
  el.addEventListener('wheel', () => { markActive(); controls.zoomSpeed = cameraConfig.view.wheelZoom; }, { passive: true, capture: true });
  el.addEventListener('pointerdown', e => {
    markActive();
    controls.zoomSpeed = cameraConfig.view.pinchZoom;
    active.set(e.pointerId, { x: e.clientX, y: e.clientY });
    click = active.size === 1 && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null;
    hud.tooltip = null;
  });
  el.addEventListener('pointermove', e => {
    const p = active.get(e.pointerId);
    if (p) {
      if (state.mode === 'ride') {
        ride.yaw -= (e.clientX - p.x) * 0.005;
        ride.pitch = clamp(ride.pitch + (e.clientY - p.y) * 0.004, -1, 1);
      }
      p.x = e.clientX; p.y = e.clientY;
      return;
    }
    if (e.pointerType !== 'mouse' || performance.now() - lastHover < 70) return;
    lastHover = performance.now();
    const hit = state.busy || state.mode === 'ride' ? null : pickAt(e.clientX, e.clientY, false);
    el.style.cursor = hit ? 'pointer' : 'grab';
    hud.tooltip = hit ? { text: hit.object.userData.tip, x: e.clientX, y: e.clientY } : null;   // 介面把提示放在滑鼠右下方
  });
  const release = e => {
    active.delete(e.pointerId);
    if (!click || click.id !== e.pointerId) return;
    const c = click;
    click = null;
    if (e.type !== 'pointerup' || Math.hypot(e.clientX - c.x, e.clientY - c.y) > 7 || performance.now() - c.t > 600) return;
    if (state.busy || state.mode === 'ride') return;
    const hit = pickAt(e.clientX, e.clientY, true);
    if (hit) hit.object.userData.action(hit, { x: e.clientX, y: e.clientY });
    else if (walk.on && (state.mode === 'world' || walk.room)) walkTapGround(e.clientX, e.clientY);   // 步行中點空地：走過去
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  el.addEventListener('pointerleave', () => { hud.tooltip = null; });
  controls.addEventListener('start', () => { drive.dragging = true; clearCameraTween(); });
  controls.addEventListener('end', () => { drive.dragging = false; drive.idle = 0; });
}
